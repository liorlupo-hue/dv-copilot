// Shared support-chat handler for the Japan sites (copied into each site's lib/ by tools/chat/sync.sh).
// AI through Vercel AI Gateway; built-in FAQ when the AI isn't available. Nothing is stored.
const ai = require('./ai');
const clip = (s, n) => String(s == null ? '' : s).replace(/\u0000/g, '').slice(0, n);

function makeChat({ system, faq, fallback, limitMsg, model }) {
  const hits = new Map();
  const answer = t => { for (const [re, a] of faq) if (re.test(t)) return a; return fallback; };
  function makeHandler({ chatImpl = ai.chat, fetchImpl = fetch } = {}) {
    return async function handler(req, res) {
      res.setHeader('Cache-Control', 'no-store');
      if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
      let body = req.body || {}; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
      const msgs = (Array.isArray(body.messages) ? body.messages : [])
        .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
        .slice(-10).map(m => ({ role: m.role, content: clip(m.content, 1200) }));
      if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ error: 'empty' });
      const ip = String((req.headers && (req.headers['x-forwarded-for'] || '')).split(',')[0] || 'x').trim();
      const hour = Date.now() - 3600e3, recent = (hits.get(ip) || []).filter(t => t > hour);
      if (recent.length >= 30) return res.status(429).json({ reply: limitMsg, mode: 'limit' });
      recent.push(Date.now()); hits.set(ip, recent);
      const oidc = req.headers && req.headers['x-vercel-oidc-token'];
      if (ai.configured(oidc) || chatImpl !== ai.chat) {
        try {
          const page = clip(body.page, 120);
          const reply = await chatImpl({ system: system + (page ? '\n\nThe visitor is on page: ' + page : ''), messages: msgs, model: process.env.CHAT_MODEL || model || 'anthropic/claude-haiku-5.5', maxTokens: 500, temperature: 0.2, oidc, fetchImpl, timeoutMs: 20000 });
          return res.status(200).json({ reply: clip(reply, 2000), mode: 'ai' });
        } catch (e) { console.error('chat AI failed', e && e.message); }
      }
      return res.status(200).json({ reply: answer(msgs[msgs.length - 1].content), mode: 'faq' });
    };
  }
  const h = makeHandler(); h.makeHandler = makeHandler; h.faq = answer; h.SYSTEM = system;
  return h;
}
module.exports = { makeChat };
