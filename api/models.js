// GET /api/models?make=Toyota&year=2022 -> { models: ["4Runner", "Camry", ...] }
// Model names come from NHTSA's free vPIC database (no key needed). Cached at the edge for a week.
const VPIC = 'https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear';

function makeHandler({ fetchImpl = fetch } = {}) {
  return async function handler(req, res) {
    const q = req.query || {};
    const make = String(q.make || '').trim();
    const year = Number(q.year);
    const maxYear = new Date().getFullYear() + 1;
    if (!/^[A-Za-z0-9][A-Za-z0-9 .&'-]{0,39}$/.test(make)) return res.status(400).json({ error: 'Invalid make.' });
    if (!Number.isInteger(year) || year < 1990 || year > maxYear) return res.status(400).json({ error: 'Invalid year.' });

    try {
      const r = await fetchImpl(`${VPIC}/make/${encodeURIComponent(make)}/modelyear/${year}?format=json`, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(`vPIC ${r.status}`);
      const data = await r.json();
      const names = new Map();
      // vPIC matches makes by partial name ("Ford" also returns "Bradford", "Stafford's Trailers"),
      // so keep only rows whose make is exactly the one asked for.
      const want = make.toLowerCase();
      for (const row of data.Results || []) {
        if (row.Make_Name && String(row.Make_Name).trim().toLowerCase() !== want) continue;
        const n = String(row.Model_Name || '').trim();
        if (/chassis|motorhome|stripped|cutaway|^'\d+$/i.test(n)) continue; // not cars people claim on
        if (n && !names.has(n.toLowerCase())) names.set(n.toLowerCase(), n);
      }
      const models = [...names.values()].sort((a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }));
      res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
      return res.status(200).json({ models });
    } catch (err) {
      console.error('vpic failed', err && err.message);
      // The form falls back to typing the model, so this is not fatal.
      return res.status(502).json({ error: 'Model list unavailable.', models: [] });
    }
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
