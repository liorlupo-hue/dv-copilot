// PayPal Orders v2: create a $49 order, capture it when the buyer returns, refund under the guarantee.
// Env: PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, optional PAYPAL_ENV=sandbox for testing.
// The case details ride on the order itself (reference_id), so no database is needed.
const { STATES, validateCase, priceOf } = require('./dv');
const { isFreeId, getFreeOrder } = require('./free');

const env = k => String(process.env[k] || '').trim().replace(/^['"`]+|['"`]+$/g, '').trim();
const base = () => env('PAYPAL_ENV').toLowerCase() === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
const configured = () => Boolean(env('PAYPAL_CLIENT_ID') && env('PAYPAL_CLIENT_SECRET'));
const isOrderId = id => /^[A-Z0-9]{10,30}$/.test(String(id || ''));

let cached = null;
async function token(fetchImpl) {
  if (cached && cached.exp > Date.now() + 60000) return cached.value;
  const r = await fetchImpl(base() + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(env('PAYPAL_CLIENT_ID') + ':' + env('PAYPAL_CLIENT_SECRET')).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error('paypal auth ' + r.status + ' ' + (j.error || '') + ' (' + (base().includes('sandbox') ? 'sandbox' : 'live') + ' endpoint, client id ' + env('PAYPAL_CLIENT_ID').length + ' chars)');
  cached = { value: j.access_token, exp: Date.now() + (Number(j.expires_in) || 300) * 1000 };
  return cached.value;
}

async function api(fetchImpl, method, path, body, extraHeaders) {
  const r = await fetchImpl(base() + path, {
    method,
    headers: Object.assign({ Authorization: 'Bearer ' + await token(fetchImpl), 'Content-Type': 'application/json', Prefer: 'return=representation' }, extraHeaders || {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, body: j };
}

// Case <-> compact string (reference_id allows 256 characters).
const clip = (s, n) => String(s || '').replace(/[|]/g, ' ').slice(0, n);
function encodeCase(c) {
  return ['v2', c.year, clip(c.make, 40), clip(c.model, 40), clip(c.trim, 40), c.zip, STATES.indexOf(c.state), c.fault, c.damage, c.miles, c.value || '', c.vin || '', c.product === 'tl' ? 't' : c.product === 'sk' ? 's' : 'd', c.review ? 1 : 0, c.offer || '', c.sell ? 1 : 0, c.upgrade ? 'u' : ''].join('|').slice(0, 256);
}
function decodeCase(s) {
  const p = String(s || '').split('|');
  if (!/^v[12]$/.test(p[0]) || p.length < 12) return { error: 'bad case' };
  return validateCase({ year: p[1], make: p[2], model: p[3], trim: p[4], zip: p[5], state: STATES[Number(p[6])], fault: p[7], damage: p[8], miles: p[9], value: p[10], vin: p[11],
    product: p[12] === 't' ? 'tl' : p[12] === 's' ? 'sk' : 'dv', review: p[13] === '1', offer: p[14] || '', sell: p[15] === '1', upgrade: p[16] === 'u' });
}

async function createOrder(c, { origin, method = 'card', fetchImpl = fetch }) {
  const car = [c.year, c.make, c.model].join(' ');
  const res = await api(fetchImpl, 'POST', '/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: encodeCase(c),
      description: clip((c.product === 'sk' ? 'Divi Copilot AI sell-ready kit' : c.product === 'tl' ? 'Divi Copilot AI total loss value report' : 'Divi Copilot AI vehicle value report') + (c.review ? ' + letter review' : '') + (c.sell && c.product !== 'sk' ? ' + sell-ready kit' : '') + ' (self-help): ' + car + ', ' + c.state, 127),
      soft_descriptor: 'DVCOPILOT',
      amount: { currency_code: 'USD', value: priceOf(c).toFixed(2) },
    }],
    payment_source: { paypal: { experience_context: {
      brand_name: 'Divi Copilot AI', shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW',
      // 'card' opens PayPal's guest card form directly; 'paypal' opens the PayPal login.
      landing_page: method === 'paypal' ? 'LOGIN' : 'GUEST_CHECKOUT',
      return_url: origin + '/report', cancel_url: origin + '/?checkout=cancelled#check',
    } } },
  });
  if (!res.ok) throw new Error('paypal create ' + res.status + ' ' + JSON.stringify(res.body).slice(0, 300));
  const link = (res.body.links || []).find(l => l.rel === 'payer-action' || l.rel === 'approve');
  if (!link) throw new Error('paypal create: no approval link');
  return { id: res.body.id, url: link.href };
}

const captureOf = o => { const pu = (o.purchase_units || [])[0] || {}; return ((pu.payments || {}).captures || [])[0] || null; };

// Returns { paid, order, capture, justCaptured } and captures an approved order on first visit.
async function getPaidOrder(id, { fetchImpl = fetch, store } = {}) {
  if (isFreeId(id)) return getFreeOrder(id, { store });
  let res = await api(fetchImpl, 'GET', '/v2/checkout/orders/' + id);
  if (res.status === 404) return { notFound: true };
  if (!res.ok) throw new Error('paypal get ' + res.status);
  let order = res.body, justCaptured = false;
  if (order.status === 'APPROVED') {
    const cap = await api(fetchImpl, 'POST', '/v2/checkout/orders/' + id + '/capture', {}, { 'PayPal-Request-Id': 'dvc-cap-' + id });
    if (cap.ok) { order = cap.body; justCaptured = cap.status === 201; }
    else {
      const issue = ((cap.body.details || [])[0] || {}).issue;
      if (issue !== 'ORDER_ALREADY_CAPTURED') return { paid: false, order, declined: issue || String(cap.status) };
      order = (await api(fetchImpl, 'GET', '/v2/checkout/orders/' + id)).body;
    }
  }
  const capture = captureOf(order);
  const paid = order.status === 'COMPLETED' && capture && ['COMPLETED', 'REFUNDED', 'PARTIALLY_REFUNDED'].includes(capture.status);
  return { paid: Boolean(paid), pending: capture && capture.status === 'PENDING', order, capture, justCaptured };
}

async function refundCapture(captureId, orderId, { fetchImpl = fetch, note = 'Divi Copilot AI money-back guarantee: fewer than 5 comparable cars found.', key = 'dvc-guarantee-' } = {}) {
  const res = await api(fetchImpl, 'POST', '/v2/payments/captures/' + captureId + '/refund', { note_to_payer: note }, { 'PayPal-Request-Id': key + orderId });
  if (res.ok) return { refunded: true, status: res.body.status };
  const issue = ((res.body.details || [])[0] || {}).issue;
  if (issue === 'CAPTURE_FULLY_REFUNDED') return { refunded: true, already: true };
  throw new Error('paypal refund ' + res.status + ' ' + (issue || ''));
}

const payerEmail = o => (o && o.payer && o.payer.email_address) || ((((o || {}).payment_source || {}).paypal || {}).email_address) || null;
const orderCase = o => decodeCase((((o || {}).purchase_units || [])[0] || {}).reference_id);

module.exports = { configured, isOrderId, createOrder, getPaidOrder, refundCapture, payerEmail, orderCase, encodeCase, decodeCase, _reset: () => { cached = null; } };
