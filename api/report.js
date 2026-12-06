// GET /api/report?session_id=cs_...  -> the paid report, after Stripe confirms payment.
const Stripe = require('stripe');
const { validateCase, eligibility, formula17c, claimEstimate, DAMAGE } = require('../lib/dv');
const { findComps, MIN_COMPS } = require('../lib/marketcheck');
const { send, mailer } = require('../lib/mail');

// Tells the owner about each new sale, once: the first time the paid value report opens
// (Stripe sends every buyer straight here). A flag on the PaymentIntent prevents repeats.
async function notifyOwner(stripe, session, c, sendImpl) {
  const to = process.env.OWNER_EMAIL || 'lior.lupo@gmail.com';
  const pi = session.payment_intent && typeof session.payment_intent === 'object' ? session.payment_intent : null;
  if (!pi || (pi.metadata || {}).owner_notified || !mailer()) return;
  try { await stripe.paymentIntents.update(pi.id, { metadata: { owner_notified: '1' } }); } catch (e) { return; }
  const amount = session.amount_total != null ? '$' + (session.amount_total / 100).toFixed(2) : '$49';
  const site = process.env.SITE_URL || 'https://dv-copilot.vercel.app';
  try {
    await sendImpl({ to,
      subject: 'New sale: ' + amount + ' DV value report (' + [c.year, c.make, c.model].join(' ') + ', ' + c.state + ')' + (session.livemode ? '' : ' [TEST]'),
      text: ['A customer just paid for a value report.', '',
        'Amount: ' + amount + (session.livemode ? '' : ' (Stripe test mode)'),
        'Customer email: ' + ((session.customer_details && session.customer_details.email) || 'not given'),
        'Car: ' + [c.year, c.make, c.model, c.trim].filter(Boolean).join(' ') + ', ' + Number(c.miles).toLocaleString('en-US') + ' miles',
        'State / ZIP: ' + c.state + ' / ' + c.zip,
        'Paid: ' + new Date((session.created || Date.now() / 1000) * 1000).toUTCString(),
        'Order: ' + session.id, '',
        'Their value report: ' + site + '/report?session_id=' + session.id,
        'Stripe: https://dashboard.stripe.com/' + (session.livemode ? '' : 'test/') + 'payments/' + pi.id].join('\n') });
  } catch (e) { console.error('owner notify failed', e && e.message); }
}

function makeHandler({ stripeFactory = () => Stripe(process.env.STRIPE_SECRET_KEY), fetchImpl = fetch, sendImpl = send } = {}) {
  return async function handler(req, res) {
    const id = String((req.query && req.query.session_id) || '');
    if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    if (!process.env.STRIPE_SECRET_KEY || !process.env.MARKETCHECK_API_KEY) {
      return res.status(500).json({ error: 'The report service is not configured yet.' });
    }

    let session;
    const stripe = stripeFactory();
    try {
      session = await stripe.checkout.sessions.retrieve(id, { expand: ['payment_intent'] });
    } catch (err) {
      return res.status(404).json({ error: 'We couldn’t find this order.' });
    }
    if (session.payment_status !== 'paid') return res.status(402).json({ error: 'This order hasn’t been paid yet.' });

    const v = validateCase(session.metadata || {});
    if (v.error) return res.status(500).json({ error: 'The order is missing case details.' });
    const c = v.value;
    await notifyOwner(stripe, session, c, sendImpl);

    let market;
    try {
      market = await findComps(c, { apiKey: process.env.MARKETCHECK_API_KEY, fetchImpl });
    } catch (err) {
      console.error('marketcheck failed', err && err.message);
      return res.status(503).json({ error: 'Market data is temporarily unavailable. Please reload in a few minutes.', retry: true });
    }

    const enough = market && market.found >= MIN_COMPS && market.value;
    const valueSource = enough ? 'market' : (c.value ? 'owner' : 'none');
    const value = enough ? market.value : c.value;

    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({
      orderId: session.id,
      paidAt: session.created ? new Date(session.created * 1000).toISOString() : null,
      email: (session.customer_details && session.customer_details.email) || null,
      vehicle: { year: c.year, make: c.make, model: c.model, trim: c.trim || null, miles: c.miles, zip: c.zip, vin: c.vin || null },
      state: c.state,
      fault: c.fault,
      damage: { key: c.damage, label: DAMAGE[c.damage].label },
      eligibility: eligibility(c.state, c.fault),
      market: market ? { found: market.found, radius: market.radius, trimMatched: market.trimMatched, anyMileage: market.anyMileage, cleanTitle: market.cleanTitle, comps: market.comps } : null,
      value, valueSource,
      // Money-back guarantee: fewer than MIN_COMPS comparable listings means a full refund (see /api/refund).
      guarantee: { minComps: MIN_COMPS, eligible: !enough },
      formula17c: value ? formula17c(value, c.damage, c.miles, c.state) : null,
      claim: value ? claimEstimate(value, c.damage, c.state) : null,
      generatedAt: new Date().toISOString(),
    });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
