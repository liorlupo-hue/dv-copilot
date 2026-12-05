const test = require('node:test');
const assert = require('node:assert/strict');
const dv = require('../lib/dv');
const letters = require('../public/letters');
const { makeHandler: makeCheckout } = require('../api/checkout');
const { makeHandler: makeReport } = require('../api/report');

const res = () => ({ code: 0, body: null, headers: {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, setHeader(k, v) { this.headers[k] = v; } });
const CASE = { year: '2022', make: 'Toyota', model: 'Camry', trim: 'SE', zip: '75201', state: 'Texas', fault: 'no', damage: 'moderate', miles: '28000', value: '32000' };

test('17c formula and mileage bands', () => {
  assert.equal(dv.mileageMultiplier(0), 1);
  assert.equal(dv.mileageMultiplier(19999), 1);
  assert.equal(dv.mileageMultiplier(20000), 0.8);
  assert.equal(dv.mileageMultiplier(99999), 0.2);
  assert.equal(dv.mileageMultiplier(100000), 0);
  assert.deepEqual(dv.formula17c(32000, 'moderate', 28000, 'Texas'), { base: 3200, damageMultiplier: 0.5, mileageMultiplier: 0.8, offer: 1280, capped: false });
  assert.equal(dv.formula17c(90000, 'severe', 5000, 'Michigan').offer, 3000);
  assert.equal(dv.formula17c(90000, 'severe', 5000, 'Michigan').capped, true);
});

test('eligibility by state and fault', () => {
  assert.equal(dv.eligibility('Nebraska', 'no').status, 'no');
  assert.equal(dv.eligibility('Texas', 'me').status, 'no');
  assert.equal(dv.eligibility('Massachusetts', 'no').status, 'unclear');
  assert.equal(dv.eligibility('New York', 'no').status, 'unclear');
  assert.equal(dv.eligibility('Michigan', 'no').status, 'limited');
  assert.match(dv.eligibility('Georgia', 'part').detail, /own insurer.*Shared fault/);
});

test('case validation', () => {
  assert.ok(dv.validateCase(CASE).value);
  assert.match(dv.validateCase({ ...CASE, zip: '123' }).error, /ZIP/);
  assert.match(dv.validateCase({ ...CASE, state: 'Narnia' }).error, /state/);
  assert.equal(dv.validateCase({ ...CASE, value: '' }).value.value, null);
});

test('checkout: creates a $49 session with case metadata', async () => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_x';
  process.env.SITE_URL = 'https://dvcopilot.example';
  let sent;
  const h = makeCheckout({ stripeFactory: () => ({ checkout: { sessions: { create: async p => { sent = p; return { url: 'https://checkout.stripe.com/c/pay/cs_test_1' }; } } } }) });
  const r = res();
  await h({ method: 'POST', body: CASE, headers: {} }, r);
  assert.equal(r.code, 200);
  assert.equal(r.body.url, 'https://checkout.stripe.com/c/pay/cs_test_1');
  assert.equal(sent.line_items[0].price_data.unit_amount, 4900);
  assert.equal(sent.metadata.make, 'Toyota');
  assert.equal(sent.success_url, 'https://dvcopilot.example/report.html?session_id={CHECKOUT_SESSION_ID}');
});

test('checkout: refuses claims that cannot be made', async () => {
  const h = makeCheckout({ stripeFactory: () => { throw new Error('should not be called'); } });
  const r = res();
  await h({ method: 'POST', body: { ...CASE, state: 'Nebraska' }, headers: {} }, r);
  assert.equal(r.code, 400);
  assert.match(r.body.error, /Nebraska/);
});

const paidSession = { id: 'cs_test_abcdefghijkl', payment_status: 'paid', created: 1764900000, customer_details: { email: 'a@b.co' }, metadata: dv.toMetadata(dv.validateCase(CASE).value) };
const stripeWith = s => () => ({ checkout: { sessions: { retrieve: async () => s } } });
const listings = n => Array.from({ length: n }, (_, i) => ({ listing_title: '2022 Toyota Camry SE', listing_price: 24000 + i * 100, listing_mileage: 25000 + i * 500, listing_vdp_url: 'https://dealer.example/' + i, city: 'Dallas', region: 'TX' }));

test('report: paid session returns market value and 17c offer', async () => {
  process.env.VINAUDIT_API_KEY = 'va_x';
  const urls = [];
  // 20 in range plus 3 far outside the ±15,000-mile window, which must be dropped
  const far = [0, 1, 2].map(i => ({ listing_title: 'far', listing_price: 9000, listing_mileage: 120000, city: 'Dallas', region: 'TX' }));
  const fetchImpl = async u => { urls.push(u); return { ok: true, json: async () => ({ success: true, pagination: { query_total: 23 }, listings: [...listings(20), ...far] }) }; };
  const r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession), fetchImpl })({ query: { session_id: paidSession.id } }, r);
  assert.equal(r.code, 200);
  assert.equal(r.body.value, 24950);
  assert.equal(r.body.valueSource, 'market');
  assert.equal(r.body.market.found, 20);
  assert.equal(r.body.market.comps.length, 10);
  assert.equal(r.body.market.comps[0].location, 'Dallas, TX');
  assert.equal(urls.length, 1);
  const q = new URL(urls[0]).searchParams;
  assert.equal(q.get('spec_id'), '2022_toyota_camry_se');
  assert.equal(q.get('postal'), '75201');
  assert.equal(q.get('listing_type'), 'Used');
  assert.equal(q.get('key'), 'va_x');
});

test('report: widens the search, then falls back to the owner value', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls++; return { ok: true, json: async () => ({ success: true, listings: { listing: listings(2) } }) }; };
  const r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession), fetchImpl })({ query: { session_id: paidSession.id } }, r);
  assert.equal(calls, 4);
  assert.equal(r.body.valueSource, 'owner');
  assert.equal(r.body.value, 32000);
});

test('report: respects a radius cap and treats auth errors as an outage', async () => {
  const radii = [];
  const fetchImpl = async u => { const rad = new URL(u).searchParams.get('radius'); radii.push(rad);
    return { ok: true, json: async () => rad === '250' ? { success: false, error: 'radius_too_large' } : { success: true, listings: listings(1) } }; };
  let r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession), fetchImpl })({ query: { session_id: paidSession.id } }, r);
  assert.deepEqual(radii, ['100', '250', '100']);
  assert.equal(r.code, 200);
  r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession), fetchImpl: async () => ({ ok: true, json: async () => ({ success: false, error: 'unauthorized_request' }) }) })({ query: { session_id: paidSession.id } }, r);
  assert.equal(r.code, 503);
});

test('report: unpaid, bad id and data outage', async () => {
  let r = res();
  await makeReport({ stripeFactory: stripeWith({ ...paidSession, payment_status: 'unpaid' }) })({ query: { session_id: paidSession.id } }, r);
  assert.equal(r.code, 402);
  r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession) })({ query: { session_id: 'nope' } }, r);
  assert.equal(r.code, 400);
  r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession), fetchImpl: async () => ({ ok: false, status: 500 }) })({ query: { session_id: paidSession.id } }, r);
  assert.equal(r.code, 503);
});

test('letters fill in the facts', () => {
  const report = { vehicle: { year: 2022, make: 'Toyota', model: 'Camry', trim: 'SE', zip: '75201' }, value: 24990, valueSource: 'market', market: { radius: 100, found: 37 } };
  const d = { report, name: 'Jane Doe', insurer: 'Acme Insurance', claimNo: 'C-123', insuredName: 'John Roe', accidentDate: 'October 2, 2026', demand: 3500, theirOffer: 1000, theirMethod: '17c', theirBase: 21000, repairCost: 6200 };
  const a = letters.demand(d);
  assert.match(a, /Claim C-123/); assert.match(a, /\$3,500/); assert.match(a, /\$6,200/); assert.match(a, /median asking price of \$24,990 \(37 listings/);
  const b = letters.counter(d);
  assert.match(b, /offer of \$1,000/); assert.match(b, /Mabry v\. State Farm/); assert.match(b, /\$3,990 below/);
  const c = letters.finalNotice(d);
  assert.match(c, /14 days/); assert.match(c, /John Roe/);
  assert.doesNotMatch(a + b + c, /undefined|NaN/);
});
