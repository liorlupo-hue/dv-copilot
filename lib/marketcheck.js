// Pre-accident market value from live listings (MarketCheck Inventory Search API).
// Docs: https://docs.marketcheck.com/docs/api/cars/inventory/inventory-search
const { median } = require('./dv');

const BASE = 'https://api.marketcheck.com/v2/search/car/active';
const MIN_COMPS = 5;

function toComp(l) {
  const d = l.dealer || {};
  return {
    heading: l.heading || [l.build && l.build.year, l.build && l.build.make, l.build && l.build.model].filter(Boolean).join(' '),
    price: Number(l.price) || null,
    miles: Number(l.miles) || null,
    location: [d.city, d.state].filter(Boolean).join(', '),
    url: typeof l.vdp_url === 'string' && l.vdp_url.startsWith('https://') ? l.vdp_url : null,
  };
}

// Widens the search step by step until there are enough comparable listings.
async function findComps(c, { apiKey, fetchImpl = fetch }) {
  const tries = [];
  if (c.trim) tries.push({ radius: 100, trim: c.trim }, { radius: 250, trim: c.trim });
  tries.push({ radius: 100 }, { radius: 250 });
  let best = null;
  for (const t of tries) {
    const p = new URLSearchParams({
      api_key: apiKey, car_type: 'used', year: String(c.year), make: c.make, model: c.model,
      zip: c.zip, radius: String(t.radius),
      miles_range: `${Math.max(0, c.miles - 15000)}-${c.miles + 15000}`,
      carfax_clean_title: 'true', rows: '20', stats: 'price',
    });
    if (t.trim) p.set('trim', t.trim);
    const r = await fetchImpl(`${BASE}?${p}`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`MarketCheck ${r.status}`);
    const data = await r.json();
    const comps = (data.listings || []).map(toComp).filter(x => x.price > 0);
    const statMedian = data.stats && data.stats.price && Number(data.stats.price.median);
    const result = {
      value: Number.isFinite(statMedian) && statMedian > 0 ? Math.round(statMedian) : (median(comps.map(x => x.price)) && Math.round(median(comps.map(x => x.price)))),
      found: Number(data.num_found) || comps.length,
      radius: t.radius,
      trimMatched: Boolean(t.trim),
      comps: comps.slice(0, 10),
    };
    if (!best || result.found > best.found) best = result;
    if (result.found >= MIN_COMPS) return result;
  }
  return best;
}

module.exports = { findComps, MIN_COMPS };
