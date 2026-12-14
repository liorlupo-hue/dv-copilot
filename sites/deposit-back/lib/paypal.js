// PayPal Orders v2 for the $19 letter kit. Same approach as Divi Copilot AI: the case rides on the order
// (reference_id), so no database is needed. Env: PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, optional PAYPAL_ENV=sandbox.
const RULES = require('../rules.js');

const PRICE = 19;
const env = k => String(process.env[k] || '').trim().replace(/^['"`]+|['"`]+$/g, '').trim();
const base = () => env('PAYPAL_ENV').toLowerCase() === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
const configured = () => Boolean(env('PAYPAL_CLIENT_ID') && env('PAYPAL_CLIENT_SECRET'));
const isOrderId = id => /^[A-Z0-9]{10,30}$/.test(String(id || ''));
const NAMES = Object.keys(RULES).sort();

let cached = null;
async function token(fetchImpl) {
  if (cached && cached.exp > Date.now() + 60000) return cached.value;
  const r = await fetchImpl(base() + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(env('PAYPAL_CLIENT_ID') + ':' + env('PAYPAL_CLIENT_SECRET')).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error('paypal auth ' + r.status + ' ' + (j.error || ''));
  cached = { value: j.access_token, exp: Date.now() + (Number(j.expires_in) || 300) * 1000 };
  return cached.value;
}

async function api(fetchImpl, method, path, body, extraHeaders) {
  const r = await fetchImpl(base() + path, {
    method,
    headers: Object.assign({ Authorization: 'Bearer ' + await token(fetchImpl), 'Content-Type': 'application/json', Prefer: 'return=representation' }, extraHeaders || {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: r.status, ok: r.ok, body: await r.json().catch(() => ({})) };
}

// The case: state, amounts and dates only. Names and addresses never go to PayPal; the buyer types them on the kit page.
const date = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? String(s) : '';
function validateCase(b) {
  const state = String(b.state || '');
  if (!RULES[state]) return { error: 'Choose your state.' };
  const deposit = Math.round(Number(String(b.deposit || '').replace(/[^0-9.]/g, '')) || 0);
  const returned = Math.round(Number(String(b.returned || '').replace(/[^0-9.]/g, '')) || 0);
  if (deposit < 50 || deposit > 100000) return { error: 'Enter the deposit you paid.' };
  if (returned < 0 || returned >= deposit) return { error: 'This kit is for a deposit that wasn’t fully returned.' };
  const moveOut = date(b.moveOut);
  if (!moveOut) return { error: 'Enter your move-out date.' };
  return { value: { state, deposit, returned, moveOut, heard: date(b.heard) } };
}
const encodeCase = c => ['d1', NAMES.indexOf(c.state), c.deposit, c.returned, c.moveOut, c.heard].join('|');
function decodeCase(s) {
  const p = String(s || '').split('|');
  if (p[0] !== 'd1' || p.length < 6) return { error: 'bad case' };
  return validateCase({ state: NAMES[Number(p[1])], deposit: p[2], returned: p[3], moveOut: p[4], heard: p[5] });
}

async function createOrder(c, { origin, method = 'card', fetchImpl = fetch }) {
  const res = await api(fetchImpl, 'POST', '/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: encodeCase(c),
      description: ('Deposit Back letter kit (self-help): ' + c.state).slice(0, 127),
      soft_descriptor: 'DEPOSITBACK',
      amount: { currency_code: 'USD', value: PRICE.toFixed(2) },
    }],
    payment_source: { paypal: { experience_context: {
      brand_name: 'Deposit Back', shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW',
      landing_page: method === 'paypal' ? 'LOGIN' : 'GUEST_CHECKOUT',
      return_url: origin + '/kit', cancel_url: origin + '/?checkout=cancelled#check',
    } } },
  });
  if (!res.ok) throw new Error('paypal create ' + res.status + ' ' + JSON.stringify(res.body).slice(0, 300));
  const link = (res.body.links || []).find(l => l.rel === 'payer-action' || l.rel === 'approve');
  if (!link) throw new Error('paypal create: no approval link');
  return { id: res.body.id, url: link.href };
}

const captureOf = o => { const pu = (o.purchase_units || [])[0] || {}; return ((pu.payments || {}).captures || [])[0] || null; };

async function getPaidOrder(id, { fetchImpl = fetch } = {}) {
  let res = await api(fetchImpl, 'GET', '/v2/checkout/orders/' + id);
  if (res.status === 404) return { notFound: true };
  if (!res.ok) throw new Error('paypal get ' + res.status);
  let order = res.body;
  if (order.status === 'APPROVED') {
    const cap = await api(fetchImpl, 'POST', '/v2/checkout/orders/' + id + '/capture', {}, { 'PayPal-Request-Id': 'db-cap-' + id });
    if (cap.ok) order = cap.body;
    else {
      const issue = ((cap.body.details || [])[0] || {}).issue;
      if (issue !== 'ORDER_ALREADY_CAPTURED') return { paid: false, declined: issue || String(cap.status) };
      order = (await api(fetchImpl, 'GET', '/v2/checkout/orders/' + id)).body;
    }
  }
  const capture = captureOf(order);
  const paid = order.status === 'COMPLETED' && capture && ['COMPLETED', 'REFUNDED', 'PARTIALLY_REFUNDED'].includes(capture.status);
  return { paid: Boolean(paid), pending: Boolean(capture && capture.status === 'PENDING'), order, capture };
}

const orderCase = o => decodeCase((((o || {}).purchase_units || [])[0] || {}).reference_id);

module.exports = { PRICE, configured, isOrderId, validateCase, encodeCase, decodeCase, createOrder, getPaidOrder, orderCase, _reset: () => { cached = null; } };
