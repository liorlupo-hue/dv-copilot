// POST /api/checkout  -> creates a $49 PayPal order and returns the PayPal approval URL.
const { validateCase, eligibility } = require('../lib/dv');
const paypal = require('../lib/paypal');
const { makeFree } = require('../lib/free');

function makeHandler({ fetchImpl = fetch, free = makeFree() } = {}) {
  return async function handler(req, res) {
    if (req.method === 'GET' && req.query && req.query.free) return free.left(res);
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
    if (body.free === true) return free.claim(body, req, res);
    const v = validateCase(body);
    if (v.error) return res.status(400).json({ error: v.error });
    const c = v.value;

    // Don't sell a report the driver can't use.
    const e = eligibility(c.state, c.fault);
    if (c.product === 'dv' && e.status === 'no') return res.status(400).json({ error: `${e.title}. ${e.detail}` });

    if (!paypal.configured()) return res.status(500).json({ error: 'Payments are not configured yet.' });

    // A report buyer adding the sell-ready kit later pays the add-on price. Only a paid order for the same car qualifies.
    c.upgrade = false;
    if (c.product === 'sk' && paypal.isOrderId(String(body.parent || ''))) {
      try {
        const parent = await paypal.getPaidOrder(String(body.parent), { fetchImpl });
        const pv = parent && parent.paid ? paypal.orderCase(parent.order) : null;
        const pc = pv && pv.value;
        if (pc && pc.product !== 'sk' && !pc.sell && pc.year === c.year && pc.make.toLowerCase() === c.make.toLowerCase() && pc.model.toLowerCase() === c.model.toLowerCase()) c.upgrade = true;
      } catch (e) { /* fall back to the full price */ }
    }
    const origin = (process.env.SITE_URL || `https://${req.headers.host}`).replace(/\/$/, '');
    try {
      const order = await paypal.createOrder(c, { origin, method: body.method === 'paypal' ? 'paypal' : 'card', fetchImpl });
      return res.status(200).json({ url: order.url, orderId: order.id });
    } catch (err) {
      console.error('checkout failed', err && err.message);
      return res.status(502).json({ error: 'Could not start the payment. Please try again.' });
    }
  };
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
