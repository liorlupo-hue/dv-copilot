// POST /api/refund {order_id} -> full refund under the comparables guarantee.
// Guarantee: if the value report can't find at least MIN_COMPS comparable listings, the $49 comes back.
// We re-run the search here, so the decision never relies on what the browser says.
//
// POST /api/refund {order_id, kind:'results', ...} -> a results-guarantee claim (see lib/results.js and /guarantee).
// GET  /api/refund?action=approve|reject|file&id=&sig=  -> owner links from the claim email.
const { findComps, MIN_COMPS } = require('../lib/marketcheck');
const paypal = require('../lib/paypal');
const results = require('../lib/results');

function makeHandler({ fetchImpl = fetch, sendImpl, store } = {}) {
  const rh = results.makeHandler({ fetchImpl, sendImpl, store });
  return async function handler(req, res) {
    if (req.method === 'GET' && req.query && req.query.action) return rh.owner(req, res);
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
    if (body.kind === 'results') return rh.claim(body, req, res);
    const id = String(body.order_id || '');
    if (!paypal.isOrderId(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    if (!paypal.configured() || !process.env.MARKETCHECK_API_KEY) return res.status(500).json({ error: 'Refunds are not configured yet. Contact support.' });

    let p;
    try { p = await paypal.getPaidOrder(id, { fetchImpl }); }
    catch (err) { return res.status(503).json({ error: 'We couldn’t reach PayPal. Try again in a minute.' }); }
    if (p.notFound) return res.status(404).json({ error: 'We couldn’t find this order.' });
    if (!p.paid || !p.capture) return res.status(402).json({ error: 'This order wasn’t paid, so there’s nothing to refund.' });
    if (p.capture.status === 'REFUNDED') return res.status(200).json({ refunded: true, already: true });

    const v = paypal.orderCase(p.order);
    if (v.error) return res.status(500).json({ error: 'The order is missing case details. Contact support.' });

    let market;
    try { market = await findComps(v.value, { apiKey: process.env.MARKETCHECK_API_KEY, fetchImpl }); }
    catch (err) { return res.status(503).json({ error: 'We couldn’t check the listings right now. Try again in a few minutes.' }); }
    if (market && market.found >= MIN_COMPS && market.value) {
      return res.status(409).json({ error: `We now find ${market.found} comparable listings for your car, so the guarantee doesn’t apply. Reload the page to see them.` });
    }

    try {
      const r = await paypal.refundCapture(p.capture.id, id, { fetchImpl });
      return res.status(200).json(r);
    } catch (err) {
      console.error('refund failed', err && err.message);
      return res.status(502).json({ error: 'The refund didn’t go through. Contact support and we’ll handle it.' });
    }
  };
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
