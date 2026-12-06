// GET /api/indexnow -> sends every URL in sitemap.xml to IndexNow (Bing, Yandex and others).
// Safe to call publicly: it only ever submits this site's own sitemap URLs.
const KEY = 'a5d55bc0ecb6218f7d59398afeef48cf';

function makeHandler({ fetchImpl = fetch } = {}) {
  return async function handler(req, res) {
    const site = (process.env.SITE_URL || 'https://dv-copilot.vercel.app').replace(/\/$/, '');
    const host = new URL(site).host;
    try {
      const xml = await (await fetchImpl(site + '/sitemap.xml')).text();
      const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim()).filter(u => new URL(u).host === host);
      if (!urlList.length) return res.status(500).json({ error: 'No URLs found in sitemap.xml' });
      const r = await fetchImpl('https://api.indexnow.org/indexnow', {
        method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host, key: KEY, keyLocation: site + '/' + KEY + '.txt', urlList }),
      });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ submitted: urlList.length, indexnowStatus: r.status, ok: r.status === 200 || r.status === 202 });
    } catch (err) {
      return res.status(502).json({ error: String(err && err.message || err) });
    }
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
