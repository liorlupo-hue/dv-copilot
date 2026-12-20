// GET /api/stats?key=...  -> visitor numbers from Vercel Web Analytics, for the owner only.
// Env: STATS_KEY (the password for /stats), VERCEL_TOKEN (a Vercel access token with read access).
const TEAM = process.env.VERCEL_TEAM_ID || 'team_5BVS0mFAUDPBAyRV2dTByTGj';
const PROJECT = process.env.VERCEL_PROJECT_ID || 'prj_8HA1za5Thv1jtphOaa0nCmAZAL99';
const API = 'https://api.vercel.com/v1/query/web-analytics/visits/';

function safeEqual(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function makeHandler({ fetchImpl = fetch, now = () => new Date() } = {}) {
  const NOT_FUNNEL = "not startswith(requestPath, '/_f/')";
  // Funnel steps, minus the per-state markers (/_f/st-...), which get their own query.
  const FUNNEL = "startswith(requestPath, '/_f/') and not startswith(requestPath, '/_f/st-')";
  const STATES = "startswith(requestPath, '/_f/st-')";
  // AI assistant and letter-sending events, queried on their own so they never fall outside the funnel's top 100.
  const AI = "startswith(requestPath, '/_f/story-') or startswith(requestPath, '/_f/letter-')";
  const WHY = "startswith(requestPath, '/_f/why-')";
  // The steps where someone actually tried to buy: opened checkout or an order form, clicked pay, reached PayPal.
  const TRIED = ['dv-2-checkout-open', 'tl-2-order-form-started', 'sk-2-order-form-started',
    'dv-3-pay-click-card', 'dv-3-pay-click-paypal', 'tl-3-pay-click-card', 'tl-3-pay-click-paypal', 'sk-3-pay-click-card', 'sk-3-pay-click-paypal',
    'dv-4-sent-to-paypal', 'tl-4-sent-to-paypal', 'sk-4-sent-to-paypal'];
  const TRIED_F = TRIED.map(s => `requestPath eq '/_f/${s}'`).join(' or ');
  async function q(path, params) {
    params = Object.assign({ filter: NOT_FUNNEL }, params);
    const u = new URL(API + path);
    for (const [k, v] of Object.entries(Object.assign({ projectId: PROJECT, teamId: TEAM }, params))) {
      for (const x of [].concat(v)) u.searchParams.append(k, x);
    }
    const r = await fetchImpl(u, { headers: { Authorization: 'Bearer ' + process.env.VERCEL_TOKEN } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && (j.error.code || j.error.message)) || ('HTTP ' + r.status));
    return j;
  }
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    const key = (req.headers && req.headers['x-stats-key']) || (req.query && req.query.key);
    if (!process.env.STATS_KEY || !process.env.VERCEL_TOKEN) return res.status(503).json({ error: 'Stats aren’t set up yet: add STATS_KEY and VERCEL_TOKEN in Vercel.' });
    if (!safeEqual(key, process.env.STATS_KEY)) return res.status(401).json({ error: 'Wrong password.' });

    // Vercel rounds 'until' down to the start of a day, so ask for tomorrow to include today.
    const t = now();
    const until = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1, 23, 59)).toISOString();
    const ago = d => new Date(t.getTime() - d * 864e5).toISOString();
    const startOfToday = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())).toISOString();
    try {
      const [today, week, month, daily, pages, referrers, countries, devices, funnel7, funnel30, tryCountry, tryState, allPages, ai7, ai30, why30] = await Promise.all([
        q('count', { since: startOfToday, until }),
        q('count', { since: ago(7), until }),
        q('count', { since: ago(30), until }),
        q('aggregate', { by: 'day', since: ago(30), until, limit: 31 }),
        q('aggregate', { by: 'requestPath', since: ago(30), until, limit: 10 }),
        q('aggregate', { by: 'referrerHostname', since: ago(30), until, limit: 10 }),
        q('aggregate', { by: 'country', since: ago(30), until, limit: 10 }),
        q('aggregate', { by: 'deviceType', since: ago(30), until, limit: 5 }),
        q('aggregate', { by: 'requestPath', since: ago(7), until, limit: 100, filter: FUNNEL }),
        q('aggregate', { by: 'requestPath', since: ago(30), until, limit: 100, filter: FUNNEL }),
        q('aggregate', { by: ['requestPath', 'country'], since: ago(30), until, limit: 100, filter: TRIED_F }),
        q('aggregate', { by: 'requestPath', since: ago(30), until, limit: 100, filter: STATES }),
        q('aggregate', { by: 'requestPath', since: ago(30), until, limit: 100 }),
        q('aggregate', { by: 'requestPath', since: ago(7), until, limit: 60, filter: AI }),
        q('aggregate', { by: 'requestPath', since: ago(30), until, limit: 60, filter: AI }),
        q('aggregate', { by: 'requestPath', since: ago(90), until, limit: 60, filter: WHY }),
      ]);
      return res.status(200).json({ generatedAt: t.toISOString(), today, week, month, daily, pages, referrers, countries, devices, funnel7, funnel30, tryCountry, tryState, allPages, ai7, ai30, why30 });
    } catch (err) {
      const msg = String(err && err.message || err);
      console.error('stats failed', msg);
      return res.status(502).json({ error: /not_enabled/.test(msg) ? 'Web Analytics isn’t enabled for this project yet.' : /forbidden|unauthor|invalid_token|403|401/i.test(msg) ? 'The Vercel token was refused. Create a new one and update VERCEL_TOKEN.' : 'Couldn’t load the numbers: ' + msg });
    }
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
