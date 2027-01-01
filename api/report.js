// GET /api/report?order_id=...  -> the paid report. Captures an approved PayPal order on first visit.
const { eligibility, formula17c, claimEstimate, sellEstimate, DAMAGE } = require('../lib/dv');
const { findComps, MIN_COMPS } = require('../lib/marketcheck');
const { send, mailer } = require('../lib/mail');
const paypal = require('../lib/paypal');

// Tells the owner about each new sale, once: right after the payment is captured.
async function notifyOwner(order, capture, c, sendImpl) {
  if (!mailer()) return;
  const test = process.env.PAYPAL_ENV === 'sandbox';
  const amount = capture && capture.amount ? '$' + capture.amount.value : '$49.00';
  const site = process.env.SITE_URL || 'https://divicopilot.com';
  try {
    await sendImpl({ to: process.env.OWNER_EMAIL || 'lior.lupo@gmail.com',
      subject: 'New sale: ' + amount + (c.product === 'sk' ? ' sell-ready kit (' : c.product === 'tl' ? ' total loss report (' : ' DV value report (') + [c.year, c.make, c.model].join(' ') + ', ' + c.state + ')' + (test ? ' [TEST]' : ''),
      text: ['A customer just paid for a ' + (c.product === 'sk' ? 'sell-ready kit' + (c.upgrade ? ' (add-on to an earlier report).' : '.') : c.product === 'tl' ? 'total loss report.' : 'value report.'), '',
        ...(c.sell && c.product !== 'sk' ? ['Sell-ready kit add-on included.', ''] : []),
        ...(c.review ? ['Letter review add-on paid: the review is automatic (you get a copy by email). Nothing to do.', ''] : []),
        ...(c.product === 'tl' && c.offer ? ['Insurer total loss offer: $' + Number(c.offer).toLocaleString('en-US'), ''] : []),
        'Amount: ' + amount + (test ? ' (PayPal sandbox)' : ''),
        'Customer email: ' + (paypal.payerEmail(order) || 'not given'),
        'Car: ' + [c.year, c.make, c.model, c.trim].filter(Boolean).join(' ') + ', ' + Number(c.miles).toLocaleString('en-US') + ' miles',
        'State / ZIP: ' + c.state + ' / ' + c.zip,
        'Paid: ' + new Date(capture && capture.create_time || Date.now()).toUTCString(),
        'PayPal order: ' + order.id + (capture ? ' (transaction ' + capture.id + ')' : ''), '',
        'Their value report: ' + site + '/report?order=' + order.id,
        'PayPal activity: https://www.' + (test ? 'sandbox.' : '') + 'paypal.com/activities'].join('\n') });
  } catch (e) { console.error('owner notify failed', e && e.message); }
}

function makeHandler({ fetchImpl = fetch, sendImpl = send } = {}) {
  return async function handler(req, res) {
    const id = String((req.query && (req.query.order_id || req.query.token)) || '');
    if (!paypal.isOrderId(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    if (!paypal.configured() || !process.env.MARKETCHECK_API_KEY) return res.status(500).json({ error: 'The report service is not configured yet.' });

    let p;
    try { p = await paypal.getPaidOrder(id, { fetchImpl }); }
    catch (err) { console.error('paypal failed', err && err.message); return res.status(503).json({ error: 'We couldn’t confirm the payment with PayPal. Please reload in a minute.', retry: true }); }
    if (p.notFound) return res.status(404).json({ error: 'We couldn’t find this order.' });
    if (p.declined) return res.status(402).json({ error: 'PayPal didn’t complete the payment (' + p.declined + '). Go back and try another card or PayPal account.' });
    if (p.pending) return res.status(402).json({ error: 'PayPal is still processing your payment. Reload this page in a few minutes.', retry: true });
    if (!p.paid) return res.status(402).json({ error: 'This order hasn’t been paid yet.' });

    const v = paypal.orderCase(p.order);
    if (v.error) return res.status(500).json({ error: 'The order is missing case details.' });
    const c = v.value;
    if (p.justCaptured) await notifyOwner(p.order, p.capture, c, sendImpl);

    let market;
    try { market = await findComps(c, { apiKey: process.env.MARKETCHECK_API_KEY, fetchImpl }); }
    catch (err) {
      console.error('marketcheck failed', err && err.message);
      return res.status(503).json({ error: 'Market data is temporarily unavailable. Please reload in a few minutes.', retry: true });
    }

    const enough = market && market.found >= MIN_COMPS && market.value;
    const valueSource = enough ? 'market' : (c.value ? 'owner' : 'none');
    const value = enough ? market.value : c.value;

    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({
      orderId: p.order.id,
      paidAt: (p.capture && p.capture.create_time) || null,
      free: Boolean(p.free),
      email: paypal.payerEmail(p.order),
      refunded: Boolean(p.capture && p.capture.status === 'REFUNDED'),
      vehicle: { year: c.year, make: c.make, model: c.model, trim: c.trim || null, miles: c.miles, zip: c.zip, vin: c.vin || null },
      state: c.state,
      fault: c.fault,
      damage: { key: c.damage, label: DAMAGE[c.damage].label },
      eligibility: eligibility(c.state, c.fault),
      market: market ? { found: market.found, radius: market.radius, trimMatched: market.trimMatched, anyMileage: market.anyMileage, cleanTitle: market.cleanTitle, comps: market.comps } : null,
      value, valueSource,
      // Money-back guarantee: fewer than MIN_COMPS comparable listings means a full refund (see /api/refund).
      guarantee: { minComps: MIN_COMPS, eligible: !enough && !p.free },
      formula17c: value && c.product === 'dv' ? formula17c(value, c.damage, c.miles, c.state) : null,
      claim: value && c.product === 'dv' ? claimEstimate(value, c.damage, c.state) : null,
      product: c.product, review: c.review, offer: c.offer || null,
      sellKit: c.product === 'sk' || c.sell,
      sell: value && (c.product === 'sk' || c.sell) ? sellEstimate(value, c.damage) : null,
      generatedAt: new Date().toISOString(),
    });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
