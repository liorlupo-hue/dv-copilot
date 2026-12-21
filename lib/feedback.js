// POST /api/feedback (rewritten to /api/contact?feedback=1, to stay under the plan's function limit) {kind, message, email?, page, site, website(honeypot)} — website feedback from the chat bubble.
// Emails the owner. Also accepts posts from the two Japan sites (CORS), so one inbox gets everything.
const { send } = require('./mail');

const ORIGINS = ['https://divicopilot.com', 'https://www.divicopilot.com', 'https://dv-copilot.vercel.app', 'https://kakuochi-navi.vercel.app', 'https://japan-car-help.vercel.app'];
const SITES = { dv: 'Divi Copilot AI', kn: 'Kakuochi Navi', jch: 'Japan Car Help' };
const KINDS = { idea: 'Idea / suggestion', bug: 'Something is broken', like: 'Something I liked', other: 'Other', whynot: 'Why I didn’t buy' };
const hits = new Map();
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);

function makeHandler({ sendImpl = send, fetchImpl = fetch } = {}) {
  return async function handler(req, res) {
    const origin = req.headers && req.headers.origin;
    if (origin && ORIGINS.includes(origin)) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    let b = req.body || {}; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    if (b.website) return res.status(200).json({ ok: true }); // bot filled the hidden field
    const message = clip(b.message, 3000);
    if (message.length < 3) return res.status(400).json({ error: 'empty', field: 'message' });
    const email = clip(b.email, 120);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'email', field: 'email' });
    const ip = String((req.headers && req.headers['x-forwarded-for'] || '').split(',')[0] || 'x').trim();
    const recent = (hits.get(ip) || []).filter(t => t > Date.now() - 3600e3);
    if (recent.length >= 8) return res.status(429).json({ error: 'limit' });
    recent.push(Date.now()); hits.set(ip, recent);
    const site = SITES[b.site] || SITES.dv, kind = KINDS[b.kind] || KINDS.other, page = clip(b.page, 200);
    try {
      await sendImpl({ to: process.env.OWNER_EMAIL || 'lior.lupo@gmail.com', replyTo: email || undefined, fetchImpl,
        subject: 'Website feedback (' + site + '): ' + kind,
        text: [site + ' — feedback from the chat bubble', '', 'Type: ' + kind, 'Page: ' + (page || '?'), 'Reply to: ' + (email || 'not given'), '', message].join('\n') });
    } catch (e) { console.error('feedback email failed', e && e.message); return res.status(502).json({ error: 'send' }); }
    return res.status(200).json({ ok: true });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
