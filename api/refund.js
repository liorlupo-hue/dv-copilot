// POST /api/refund {session_id} -> full refund under the money-back guarantee.
// Guarantee: if the value report can't find at least MIN_COMPS comparable listings, the $49 comes back.
// We re-run the search here, so the decision never relies on what the browser says.
const Stripe = require('stripe');
const { validateCase } = require('../lib/dv');
const { findComps, MIN_COMPS } = require('../lib/marketcheck');

function makeHandler({ stripeFactory = () => Stripe(process.env.STRIPE_SECRET_KEY), fetchImpl = fetch } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
    const id = String(body.session_id || '');
    if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    if (!process.env.STRIPE_SECRET_KEY || !process.env.MARKETCHECK_API_KEY) return res.status(500).json({ error: 'Refunds are not configured yet. Contact support.' });

    const stripe = stripeFactory();
    let session;
    try { session = await stripe.checkout.sessions.retrieve(id, { expand: ['payment_intent.latest_charge'] }); }
    catch (err) { return res.status(404).json({ error: 'We couldn’t find this order.' }); }
    if (session.payment_status !== 'paid' || !session.payment_intent) return res.status(402).json({ error: 'This order wasn’t paid, so there’s nothing to refund.' });

    const pi = session.payment_intent;
    const charge = pi && typeof pi === 'object' ? pi.latest_charge : null;
    if (charge && typeof charge === 'object' && charge.refunded) return res.status(200).json({ refunded: true, already: true });

    const v = validateCase(session.metadata || {});
    if (v.error) return res.status(500).json({ error: 'The order is missing case details. Contact support.' });

    let market;
    try { market = await findComps(v.value, { apiKey: process.env.MARKETCHECK_API_KEY, fetchImpl }); }
    catch (err) { return res.status(503).json({ error: 'We couldn’t check the listings right now. Try again in a few minutes.' }); }
    if (market && market.found >= MIN_COMPS && market.value) {
      return res.status(409).json({ error: `We now find ${market.found} comparable listings for your car, so the guarantee doesn’t apply. Reload the page to see them.` });
    }

    try {
      const refund = await stripe.refunds.create(
        { payment_intent: typeof pi === 'object' ? pi.id : pi, reason: 'requested_by_customer', metadata: { reason: 'too_few_comparables', found: String(market ? market.found : 0) } },
        { idempotencyKey: 'dvc-guarantee-' + session.id });
      return res.status(200).json({ refunded: true, status: refund.status });
    } catch (err) {
      if (err && err.code === 'charge_already_refunded') return res.status(200).json({ refunded: true, already: true });
      console.error('refund failed', err && err.message);
      return res.status(502).json({ error: 'The refund didn’t go through. Contact support and we’ll handle it.' });
    }
  };
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
