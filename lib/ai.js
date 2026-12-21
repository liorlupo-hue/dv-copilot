// Calls a model through Vercel AI Gateway (OpenAI-compatible chat API).
// Auth: AI_GATEWAY_API_KEY, or the Vercel OIDC token that deployments get automatically.
const ENDPOINT = 'https://ai-gateway.vercel.sh/v1/chat/completions';
const MODEL = () => process.env.REVIEW_MODEL || 'anthropic/claude-sonnet-5.5';

// On Vercel, each function request carries a short-lived OIDC token in the x-vercel-oidc-token header.
const token = oidc => String(process.env.AI_GATEWAY_API_KEY || oidc || process.env.VERCEL_OIDC_TOKEN || '').trim();
const configured = oidc => Boolean(token(oidc));

// Reasoning models (OpenAI gpt-5*, o-series) reject a custom temperature and spend part of
// max_tokens on hidden reasoning, so give them headroom and keep their effort low for speed.
const reasoning = m => /^openai\/(gpt-5|o\d)/.test(String(m));
function body(model, maxTokens, temperature, messages) {
  if (!reasoning(model)) return { model, max_tokens: maxTokens, temperature, messages };
  return { model, max_tokens: Math.max(maxTokens * 3, 2000), reasoning_effort: 'low', messages };
}

async function chat({ system, user, messages, model, oidc, maxTokens = 2500, temperature = 0.3, fetchImpl = fetch, timeoutMs = 50000 }) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetchImpl(ENDPOINT, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token(oidc) },
      body: JSON.stringify(body(model || MODEL(), maxTokens, temperature, [{ role: 'system', content: system }].concat(messages || [{ role: 'user', content: user }]))),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('AI gateway ' + r.status + ': ' + String((j.error && (j.error.message || j.error)) || '').slice(0, 200));
    const text = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!text || typeof text !== 'string') throw new Error('AI gateway returned no text');
    return text.trim();
  } finally { clearTimeout(t); }
}

module.exports = { configured, chat, MODEL, body };
