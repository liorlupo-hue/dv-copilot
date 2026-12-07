// POST /api/checkout -> creates the $19 PayPal order and returns the approval URL.
const paypal = require('../lib/paypal');

function makeHandler({ fetchImpl = fetch } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
    const v = paypal.validateCase(body);
    if (v.error) return res.status(400).json({ error: v.error });
    if (!paypal.configured()) return res.status(500).json({ error: 'Payments are not set up yet. Please try again later.' });
    const origin = (process.env.SITE_URL || `https://${req.headers.host}`).replace(/\/$/, '');
    try {
      const order = await paypal.createOrder(v.value, { origin, method: body.method === 'paypal' ? 'paypal' : 'card', fetchImpl });
      return res.status(200).json({ url: order.url, orderId: order.id });
    } catch (err) {
      console.error('checkout failed', err && err.message);
      return res.status(502).json({ error: 'Could not start the payment. Please try again.' });
    }
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
