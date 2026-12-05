// Pre-accident market value from live dealer listings (VinAudit Market Listings API).
// Docs: https://data.vinaudit.com/docs/api/market/listings
const { median } = require('./dv');

const BASE = 'https://marketlistings.vinaudit.com/v1/listings';
const MIN_COMPS = 5;
const MILES_WINDOW = 15000;
// Errors that mean the service itself is unusable right now, so retrying wider won't help.
const FATAL = new Set(['unauthorized_request', 'rate_limit_exceeded', 'billing_limit_exceeded', 'ip_banned', 'internal_error']);

const slug = s => String(s || '').toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function specId(c, withTrim) {
  const parts = [String(c.year), slug(c.make), slug(c.model)];
  if (withTrim && c.trim) parts.push(slug(c.trim));
  return parts.join('_');
}

// The JSON shape mirrors the XML one, so listings may arrive as an array or as { listing: [...] }.
function listingsOf(data) {
  const l = data && data.listings;
  if (Array.isArray(l)) return l;
  if (l && Array.isArray(l.listing)) return l.listing;
  if (l && l.listing && typeof l.listing === 'object') return [l.listing];
  return [];
}

function toComp(l) {
  const title = l.listing_title || [l.vehicle_year, l.vehicle_make, l.vehicle_model, l.vehicle_trim].filter(Boolean).join(' ');
  const url = typeof l.listing_vdp_url === 'string' && l.listing_vdp_url.startsWith('https://') ? l.listing_vdp_url : null;
  return {
    heading: title,
    price: Number(l.listing_price) || null,
    miles: Number(l.listing_mileage) || null,
    location: [l.city, l.region].filter(Boolean).join(', '),
    url,
  };
}

// Widens the search step by step until there are enough comparable listings.
async function findComps(c, { apiKey, fetchImpl = fetch }) {
  const tries = [];
  if (c.trim) tries.push({ radius: 100, trim: true }, { radius: 250, trim: true });
  tries.push({ radius: 100, trim: false }, { radius: 250, trim: false });
  let best = null, maxRadius = Infinity;
  for (const t of tries) {
    if (t.radius > maxRadius) continue;
    const p = new URLSearchParams({
      key: apiKey, format: 'json', country: 'usa', listing_type: 'Used',
      spec_id: specId(c, t.trim), postal: c.zip, radius: String(t.radius), page_size: '100', page: '1',
    });
    const r = await fetchImpl(`${BASE}?${p}`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`VinAudit ${r.status}`);
    const data = await r.json();
    if (data && data.success === false) {
      const code = String(data.error || data.data || data.message || 'failed_request');
      if (FATAL.has(code)) throw new Error(`VinAudit ${code}`);
      if (code === 'radius_too_large') { maxRadius = t.radius - 1; continue; }
      continue; // e.g. a trim name VinAudit doesn't recognise: try the next, wider search
    }
    // The API has no mileage filter, so keep listings within ±15,000 miles of the customer's car.
    const comps = listingsOf(data).map(toComp)
      .filter(x => x.price > 0 && (x.miles == null || Math.abs(x.miles - c.miles) <= MILES_WINDOW))
      .sort((a, b) => Math.abs((a.miles ?? c.miles) - c.miles) - Math.abs((b.miles ?? c.miles) - c.miles));
    const m = median(comps.map(x => x.price));
    const result = {
      value: m ? Math.round(m) : null,
      found: comps.length,
      radius: t.radius,
      trimMatched: t.trim,
      comps: comps.slice(0, 10),
    };
    if (!best || result.found > best.found) best = result;
    if (result.found >= MIN_COMPS) return result;
  }
  return best || { value: null, found: 0, radius: Math.min(250, maxRadius), trimMatched: false, comps: [] };
}

module.exports = { findComps, MIN_COMPS, specId };
