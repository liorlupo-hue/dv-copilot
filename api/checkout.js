// POST /api/checkout  -> creates a $49 Stripe Checkout session and returns its URL.
const Stripe = require('stripe');
const { validateCase, eligibility, toMetadata } = require('../lib/dv');

const PRICE_CENTS = 4900;

function makeHandler({ stripeFactory = () => Stripe(process.env.STRIPE_SECRET_KEY) } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
    const v = validateCase(body);
    if (v.error) return res.status(400).json({ error: v.error });
    const c = v.value;

    // Don't sell a report the driver can't use.
    const e = eligibility(c.state, c.fault);
    if (e.status === 'no') return res.status(400).json({ error: `${e.title}. ${e.detail}` });

    if (!process.env.STRIPE_SECRET_KEY) return res.status(500).json({ error: 'Payments are not configured yet.' });
    const origin = (process.env.SITE_URL || `https://${req.headers.host}`).replace(/\/$/, '');
    try {
      const session = await stripeFactory().checkout.sessions.create({
        mode: 'payment',
        line_items: [{
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: PRICE_CENTS,
            product_data: { name: 'DV Copilot vehicle value report and letter templates (self-help)', description: `${c.year} ${c.make} ${c.model}, ${c.state}` },
          },
        }],
        allow_promotion_codes: true,
        metadata: toMetadata(c),
        success_url: `${origin}/report.html?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/#check`,
      });
      return res.status(200).json({ url: session.url });
    } catch (err) {
      console.error('checkout failed', err && err.message);
      return res.status(502).json({ error: 'Could not start the payment. Please try again.' });
    }
  };
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
