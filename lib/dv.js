// Core rules: the 17c formula, state eligibility, and case validation.
// Pure functions, no I/O, so they are easy to test.

const STATES = ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana',
  'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah',
  'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'];

// 17c damage modifiers (Mabry v. State Farm settlement formula)
const DAMAGE = {
  severe: { mult: 1.0, label: 'Severe structural damage' },
  major: { mult: 0.75, label: 'Major structural and panel damage' },
  moderate: { mult: 0.5, label: 'Moderate structural and panel damage' },
  minor: { mult: 0.25, label: 'Minor structural and panel damage' },
  none: { mult: 0, label: 'No structural damage or replaced panels' },
};

const MILEAGE_BANDS = [[20000, 1.0], [40000, 0.8], [60000, 0.6], [80000, 0.4], [100000, 0.2]];
const MICHIGAN_CAP = 3000;

function mileageMultiplier(miles) {
  for (const [limit, mult] of MILEAGE_BANDS) if (miles < limit) return mult;
  return 0;
}

function formula17c(value, damage, miles, state) {
  const damageMultiplier = DAMAGE[damage].mult;
  const mileage = mileageMultiplier(miles);
  const base = value * 0.10;
  let offer = base * damageMultiplier * mileage;
  const capped = state === 'Michigan' && offer > MICHIGAN_CAP;
  if (capped) offer = MICHIGAN_CAP;
  return { base: Math.round(base), damageMultiplier, mileageMultiplier: mileage, offer: Math.round(offer), capped };
}

// What a claim backed by market evidence typically asks for: the share of value a reported
// accident usually takes off resale, by damage level (industry pricing research puts it at 5-25%).
const MARKET_LOSS = { severe: [0.20, 0.25], major: [0.15, 0.20], moderate: [0.10, 0.15], minor: [0.05, 0.10], none: [0.02, 0.05] };
function claimEstimate(value, damage, state) {
  const [lo, hi] = MARKET_LOSS[damage] || MARKET_LOSS.none;
  const cap = state === 'Michigan' ? MICHIGAN_CAP : Infinity;
  const r = n => Math.min(cap, Math.round(n / 50) * 50);
  return { low: r(value * lo), high: r(value * hi), mid: r(value * (lo + hi) / 2), pctLow: lo, pctHigh: hi, capped: cap !== Infinity && value * hi > cap };
}

// Prices in USD. The automated letter review and the sell-ready kit are optional add-ons.
// The kit alone costs SK_PRICE; added to a $49 report (or bought later by a report buyer) it costs SELL_ADDON.
const BASE_PRICE = 49, REVIEW_PRICE = 24, SK_PRICE = 29, SELL_ADDON = 19;
const priceOf = c => {
  if (!c) return BASE_PRICE;
  if (c.product === 'sk') return c.upgrade ? SELL_ADDON : SK_PRICE;
  return BASE_PRICE + (c.review ? REVIEW_PRICE : 0) + (c.sell ? SELL_ADDON : 0);
};

// Rough guide to what a repaired car with an accident on its history brings, by where it is sold.
// Rules of thumb, not data: dealers and instant-offer buyers price in the worst case and their resale margin;
// a private buyer who can see the repair records usually discounts less.
function sellEstimate(value, damage) {
  const [lo, hi] = MARKET_LOSS[damage] || MARKET_LOSS.none;
  const r = n => Math.max(0, Math.round(n / 50) * 50);
  const mid = (lo + hi) / 2;
  const channels = [
    { key: 'privateDocs', label: 'Private sale, with full repair records', low: r(value * (1 - mid)), high: r(value * (1 - lo * 0.6)) },
    { key: 'private', label: 'Private sale, no records', low: r(value * (1 - hi)), high: r(value * (1 - mid)) },
    { key: 'instant', label: 'Instant online offer (Carvana, CarMax and similar)', low: r(value * 0.86 * (1 - hi * 1.1)), high: r(value * 0.90 * (1 - hi)) },
    { key: 'tradeIn', label: 'Dealer trade-in', low: r(value * 0.80 * (1 - hi * 1.2)), high: r(value * 0.86 * (1 - hi)) },
  ];
  const ask = r(channels[0].high * 1.04);
  return { cleanValue: r(value), pctLow: lo, pctHigh: hi, channels, askingPrice: ask, floorPrice: channels[0].low };
}

// Third-party claims (against the at-fault driver's insurer).
function eligibility(state, fault) {
  if (fault === 'me') return { status: 'no', title: 'A claim against the other insurer usually isn’t possible',
    detail: 'Diminished value claims are made against the at-fault driver’s insurer. If you caused the accident, there is usually no one to claim from.' };
  if (state === 'Nebraska') return { status: 'no', title: 'Generally not available in Nebraska',
    detail: 'Nebraska’s Supreme Court measures damage to a repairable car as repair cost plus loss of use, so lost value on top of repairs is generally not allowed.' };
  if (state === 'North Dakota') return { status: 'no', title: 'Generally not available in North Dakota',
    detail: 'North Dakota law measures damage to a repairable car as repair cost plus loss of use, and its Supreme Court has refused lost value on top of paid repairs.' };
  if (state === 'Massachusetts') return { status: 'unclear', title: 'Hard to win in Massachusetts',
    detail: 'Since a 2025 court ruling, the standard Massachusetts auto policy excludes diminished value, so the at-fault driver’s insurer usually won’t pay it. A claim against the driver personally is still possible, but harder.' };
  if (state === 'Tennessee') return { status: 'unclear', title: 'Hard to win in Tennessee',
    detail: 'Tennessee courts award either the repair cost or the drop in market value, not both, so lost value on top of a full repair is hard to get.' };
  if (state === 'New York') return { status: 'unclear', title: 'Hard to win in New York',
    detail: 'New York appeals courts generally don’t award lost resale value once a car is fully repaired, except for rare cars that were rising in value. Insurers may still negotiate, but a court is unlikely to order it.' };
  const r = state === 'Michigan'
    ? { status: 'limited', title: 'You can claim, up to $3,000', detail: 'Michigan limits this claim to $3,000 under its mini-tort law.' }
    : { status: 'yes', title: 'You can likely claim', detail: 'Your state allows diminished value claims against the at-fault driver’s insurer.' };
  if (state === 'Georgia') r.detail += ' Georgia also lets you claim from your own insurer.';
  if (fault === 'part') r.detail += ['Alabama','Maryland','North Carolina','Virginia','District of Columbia'].includes(state)
    ? ` ${state} uses contributory negligence: if you were even partly at fault, you may recover nothing.`
    : ' Shared fault can reduce or rule out what you recover, depending on your state.';
  return r;
}

function median(nums) {
  const a = nums.filter(n => Number.isFinite(n)).sort((x, y) => x - y);
  if (!a.length) return null;
  const mid = Math.floor(a.length / 2);
  return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
}

const str = (v, max) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim()).slice(0, max);

// Validates checkout input (JSON body) or a decoded order (all strings). Returns {value} or {error}.
// 17 characters, no I, O or Q (they're never used in VINs).
const isVin = v => /^[A-HJ-NPR-Z0-9]{17}$/.test(String(v || '').toUpperCase());

function validateCase(input) {
  const thisYear = new Date().getFullYear();
  const c = {
    year: parseInt(input.year, 10),
    make: str(input.make, 40),
    model: str(input.model, 40),
    trim: str(input.trim, 40),
    miles: parseInt(String(input.miles).replace(/[^0-9]/g, ''), 10),
    zip: str(input.zip, 5),
    state: str(input.state, 30),
    fault: str(input.fault, 4),
    damage: str(input.damage, 10),
    value: input.value === undefined || input.value === '' ? null : parseInt(String(input.value).replace(/[^0-9]/g, ''), 10),
    vin: str(input.vin, 17).toUpperCase(),
    product: ['tl', 'sk'].includes(input.product) ? input.product : 'dv',
    sell: input.sell === true || input.sell === 'true' || input.sell === '1' || input.sell === 1,
    upgrade: input.upgrade === true,
    review: input.review === true || input.review === 'true' || input.review === '1' || input.review === 1,
    offer: input.offer === undefined || input.offer === '' || input.offer === null ? null : parseInt(String(input.offer).replace(/[^0-9]/g, ''), 10),
  };
  // A total loss report doesn't depend on fault or damage level.
  if (c.product === 'tl') { if (!c.fault) c.fault = 'no'; if (!c.damage) c.damage = 'severe'; }
  // The sell-ready kit is about the car's history, not the claim: fault doesn't matter, and it has no letter review.
  if (c.product === 'sk') { if (!c.fault) c.fault = 'no'; c.review = false; c.sell = true; }
  if (c.product !== 'sk') c.upgrade = false;
  if (!isVin(c.vin)) c.vin = '';
  if (!(c.year >= 1990 && c.year <= thisYear + 1)) return { error: 'Enter the car’s model year.' };
  if (!c.make || !c.model) return { error: 'Enter the car’s make and model.' };
  if (!(c.miles >= 0 && c.miles <= 400000)) return { error: 'Enter the mileage.' };
  if (!/^\d{5}$/.test(c.zip)) return { error: 'Enter a 5-digit ZIP code.' };
  if (!STATES.includes(c.state)) return { error: 'Choose your state.' };
  if (!['no', 'part', 'me'].includes(c.fault)) return { error: 'Choose who was at fault.' };
  if (!DAMAGE[c.damage]) return { error: 'Choose the damage level.' };
  if (c.value !== null && !(c.value > 0 && c.value < 2000000)) c.value = null;
  if (c.offer !== null && !(c.offer > 0 && c.offer < 2000000)) c.offer = null;
  if (c.product === 'tl' && !c.offer) return { error: 'Enter the insurer’s total loss offer.' };
  return { value: c };
}

// Stripe metadata values must be strings.
function toMetadata(c) {
  const m = {};
  for (const [k, v] of Object.entries(c)) if (v !== null && v !== '') m[k] = String(v);
  return m;
}

module.exports = {
  isVin, STATES, DAMAGE, BASE_PRICE, REVIEW_PRICE, SK_PRICE, SELL_ADDON, priceOf, sellEstimate, MARKET_LOSS, mileageMultiplier, formula17c, claimEstimate, eligibility, median, validateCase, toMetadata };
