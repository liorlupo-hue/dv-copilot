// POST /api/contact -> emails a support message or an appraiser referral request to the owner.
// Replies go straight to the visitor (reply-to). A hidden "website" field catches bots.
const { send, mailer } = require('../lib/mail');

const hits = new Map(); // per warm instance: max 5 messages per IP per hour
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
function safeJson(s) { try { return JSON.parse(s); } catch (e) { return {}; } }

const feedback = require('../lib/feedback');

function makeHandler({ sendImpl = send, feedbackHandler = feedback } = {}) {
  return async function handler(req, res) {
    // Website feedback from the chat bubble (all three sites) arrives here via the /api/feedback rewrite.
    if ((req.query && req.query.feedback) || /^\/api\/feedback/.test(String(req.url || ''))) return feedbackHandler(req, res);
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const b = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
    if (b.website) return res.status(200).json({ sent: true }); // bot trap
    const f = { name: clean(b.name, 80), email: clean(b.email, 120), order: clean(b.order, 40), topic: clean(b.topic, 60), message: clean(b.message, 3000),
      phone: clean(b.phone, 30), state: clean(b.state, 30), car: clean(b.car, 80), offer: clean(b.offer, 20), consent: b.consent === true };
    if (!f.name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) return res.status(400).json({ error: 'Enter your name and a valid email.' });
    const appraisal = /apprais/i.test(f.topic);
    if (appraisal && !f.consent) return res.status(400).json({ error: 'Please agree to share your details with an appraiser.' });
    if (!appraisal && !f.message) return res.status(400).json({ error: 'Write your message.' });
    if (!mailer()) return res.status(503).json({ error: 'Messaging isn’t set up yet.', fallback: true });

    const ip = String((req.headers && (req.headers['x-forwarded-for'] || '')) || '').split(',')[0].trim() || 'unknown';
    const recent = (hits.get(ip) || []).filter(t => t > Date.now() - 3600e3);
    if (recent.length >= 5) return res.status(429).json({ error: 'Too many messages. Try again in an hour.' });

    const lines = appraisal
      ? ['*** APPRAISER REFERRAL REQUEST ***', '', 'Name: ' + f.name, 'Email: ' + f.email, 'Phone: ' + (f.phone || 'not given'), 'Car: ' + (f.car || 'not given'),
         'State: ' + (f.state || 'not given'), 'Insurer offer so far: ' + (f.offer || 'not given'), 'Order: ' + (f.order || 'none'), '',
         'Consent: the customer agreed to have their details shared with a licensed appraiser.', '', f.message || '(no message)', '',
         'Next: forward to a partner appraiser in their state, or reply to this email to talk to the customer.']
      : ['Name: ' + f.name, 'Email: ' + f.email, 'Order: ' + (f.order || 'not given'), 'Topic: ' + f.topic, '', f.message];
    try {
      await sendImpl({ to: process.env.OWNER_EMAIL || 'lior.lupo@gmail.com', replyTo: f.email,
        subject: (appraisal ? 'Appraiser referral: ' + (f.car || f.name) + (f.state ? ', ' + f.state : '') : 'Support: ' + (f.topic || 'message') + ' from ' + f.name),
        text: lines.join('\n') });
    } catch (err) {
      console.error('contact send failed', err && err.message);
      return res.status(502).json({ error: 'We couldn’t send your message right now.', fallback: true });
    }
    recent.push(Date.now()); hits.set(ip, recent);
    return res.status(200).json({ sent: true });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
