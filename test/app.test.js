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
const listings = n => Array.from({ length: n }, (_, i) => ({ heading: '2022 Toyota Camry SE', price: 24000 + i * 100, miles: 25000 + i * 500, vdp_url: 'https://dealer.example/' + i, dealer: { city: 'Dallas', state: 'TX' } }));

test('report: paid session returns market value and 17c offer', async () => {
  process.env.MARKETCHECK_API_KEY = 'mc_x';
  const urls = [];
  const fetchImpl = async u => { urls.push(u); return { ok: true, json: async () => ({ num_found: 37, listings: listings(20), stats: { price: { median: 24990 } } }) }; };
  const r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession), fetchImpl })({ query: { session_id: paidSession.id } }, r);
  assert.equal(r.code, 200);
  assert.equal(r.body.value, 24990);
  assert.equal(r.body.valueSource, 'market');
  assert.equal(r.body.formula17c.offer, 1000);
  assert.equal(r.body.market.comps.length, 10);
  assert.equal(urls.length, 1);
  const q = new URL(urls[0]).searchParams;
  assert.equal(q.get('miles_range'), '13000-43000');
  assert.equal(q.get('trim'), 'SE');
  assert.equal(q.get('carfax_clean_title'), 'true');
});

test('report: widens the search, then falls back to the owner value', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls++; return { ok: true, json: async () => ({ num_found: 2, listings: listings(2) }) }; };
  const r = res();
  await makeReport({ stripeFactory: stripeWith(paidSession), fetchImpl })({ query: { session_id: paidSession.id } }, r);
  assert.equal(calls, 4); // free plan, 100 miles: trim, model, model without the clean-title filter, then any mileage
  assert.equal(r.body.valueSource, 'owner');
  assert.equal(r.body.value, 32000);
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

const { makeHandler: makeModels } = require('../api/models');
test('models: lists unique sorted models from vPIC, and validates input', async () => {
  let asked;
  const fetchImpl = async u => { asked = u; return { ok: true, json: async () => ({ Results: ['RAV4', 'Camry', '4Runner', 'camry', 'Corolla Cross', 'Corolla'].map(Model_Name => ({ Model_Name })) }) }; };
  const h = makeModels({ fetchImpl });
  let r = res();
  await h({ query: { make: 'Toyota', year: '2022' } }, r);
  assert.equal(r.code, 200);
  assert.deepEqual(r.body.models, ['4Runner', 'Camry', 'Corolla', 'Corolla Cross', 'RAV4']);
  assert.match(asked, /GetModelsForMakeYear\/make\/Toyota\/modelyear\/2022\?format=json$/);
  r = res(); await h({ query: { make: '../x', year: '2022' } }, r); assert.equal(r.code, 400);
  r = res(); await h({ query: { make: 'Toyota', year: '1950' } }, r); assert.equal(r.code, 400);
  r = res(); await makeModels({ fetchImpl: async () => ({ ok: false, status: 503 }) })({ query: { make: 'Toyota', year: '2022' } }, r);
  assert.equal(r.code, 502); assert.deepEqual(r.body.models, []);
});

const EST = require('../public/estimate.js');
test('estimate: flags structural lines and suggests the damage level', () => {
  const r = EST.analyze(`1 Setup & Pull  Frame Machine Benchmark / 3-Dimensional Measuring 4.5
2 Cut & Replace Left Rear Quarter Panel Outer Uniside Assembly 6.8
3 Replace Steering Wheel Airbag Module & Clockspring SRS 1.8
4 Blend Refinish Left Rear Door Blend & Clear Coat 3.2
5 Replace & Align Left Rear Lower Control Arm & Knuckle Assembly 2.4
Grand Total $4,635.50`);
  assert.equal(r.level, 'severe');
  assert.deepEqual(r.groups.map(g => g.id), ['frame', 'section', 'airbag', 'suspension']);
  assert.equal(r.total, 4635.5);
  const light = EST.analyze('Front bumper cover R&I and refinish 2.5\nHeadlamp assembly replace 0.4');
  assert.equal(light.level, 'minor');
  assert.equal(EST.analyze('').level, 'none');
});

test('letters: itemizes other losses, skips loss of use when a rental was paid, writes a court script', () => {
  const L = require('../public/letters.js');
  const report = { vehicle: { year: 2022, make: 'Toyota', model: 'Camry', trim: 'SE', zip: '75201' }, valueSource: 'market', value: 24990, market: { found: 37, radius: 100 } };
  const d = { report, demand: 3000, louDays: 10, louRate: 40, oop: 120, structural: [{ label: 'Frame or unibody straightening', lines: ['Frame pull'] }] };
  assert.equal(L.totalOf(d), 3520);
  assert.match(L.demand(d), /\$3,520, made up of:/);
  assert.match(L.demand(d), /Loss of use \(10 days at \$40 a day\): \$400/);
  assert.match(L.demand(d), /treat as structural damage/);
  assert.equal(L.totalOf({ ...d, rentalCovered: 'yes' }), 3120);
  assert.match(L.demand({ report, demand: 3000 }), /I request payment of \$3,000 for the diminished value/);
  const s = L.courtScript({ ...d, name: 'Jo Lee', insuredName: 'Sam Roe' });
  assert.match(s, /^Your Honor, my name is Jo Lee/);
  assert.match(s, /judgment of \$3,520/);
  assert.doesNotMatch(s, /§|Restatement|Supreme Court/);
});

test('vin: decodes through vPIC, title-cases the make, rejects bad VINs', async () => {
  const { makeHandler: makeVin } = require('../api/vin');
  let asked;
  const h = makeVin({ fetchImpl: async u => { asked = u; return { ok: true, json: async () => ({ Results: [{ ModelYear: '2022', Make: 'TOYOTA', Model: 'Camry', Trim: 'SE' }] }) }; } });
  let r = res(); await h({ query: { vin: '4t1g11ak5nu123456' } }, r);
  assert.equal(r.code, 200);
  assert.deepEqual(r.body, { vin: '4T1G11AK5NU123456', year: 2022, make: 'Toyota', model: 'Camry', trim: 'SE' });
  assert.match(asked, /DecodeVinValues\/4T1G11AK5NU123456\?format=json$/);
  r = res(); await h({ query: { vin: 'IOQ12345678901234' } }, r); assert.equal(r.code, 400);
  const m = makeVin({ fetchImpl: async () => ({ ok: true, json: async () => ({ Results: [{ ModelYear: '', Make: 'MERCEDES-BENZ', Model: '' }] }) }) });
  r = res(); await m({ query: { vin: '4T1G11AK5NU123456' } }, r); assert.equal(r.code, 404);
  assert.equal(dv.validateCase({ ...CASE, vin: 'bad' }).value.vin, '');
  assert.equal(dv.validateCase({ ...CASE, vin: '4t1g11ak5nu123456' }).value.vin, '4T1G11AK5NU123456');
});

test('refund: refunds only when the search still finds too few listings, once', async () => {
  process.env.MARKETCHECK_API_KEY = 'mc_x'; process.env.STRIPE_SECRET_KEY = 'sk_test_x';
  const { makeHandler: makeRefund } = require('../api/refund');
  const session = (refunded) => ({ ...paidSession, payment_intent: { id: 'pi_1', latest_charge: { refunded } } });
  const calls = [];
  const stripe = (s) => () => ({ checkout: { sessions: { retrieve: async () => s } }, refunds: { create: async (p, o) => { calls.push([p, o]); return { status: 'succeeded' }; } } });
  const few = async () => ({ ok: true, json: async () => ({ num_found: 2, stats: { price: { median: 24000 } }, listings: listings(2) }) });
  const many = async () => ({ ok: true, json: async () => ({ num_found: 30, stats: { price: { median: 24000 } }, listings: listings(12) }) });
  const req = { method: 'POST', body: { session_id: paidSession.id } };

  let r = res(); await makeRefund({ stripeFactory: stripe(session(false)), fetchImpl: few })(req, r);
  assert.equal(r.code, 200); assert.equal(r.body.refunded, true);
  assert.equal(calls[0][0].payment_intent, 'pi_1');
  assert.equal(calls[0][1].idempotencyKey, 'dvc-guarantee-' + paidSession.id);

  r = res(); await makeRefund({ stripeFactory: stripe(session(false)), fetchImpl: many })(req, r);
  assert.equal(r.code, 409); assert.equal(calls.length, 1);

  r = res(); await makeRefund({ stripeFactory: stripe(session(true)), fetchImpl: few })(req, r);
  assert.equal(r.body.already, true); assert.equal(calls.length, 1);

  r = res(); await makeRefund({ stripeFactory: stripe({ ...paidSession, payment_status: 'unpaid' }), fetchImpl: few })(req, r);
  assert.equal(r.code, 402);
  r = res(); await makeRefund({ stripeFactory: stripe(session(false)), fetchImpl: few })({ method: 'GET' }, r);
  assert.equal(r.code, 405);
});

test('eligibility: contributory-negligence states warn about any shared fault', () => {
  assert.match(dv.eligibility('North Carolina', 'part').detail, /contributory negligence/);
  assert.doesNotMatch(dv.eligibility('Texas', 'part').detail, /contributory/);
});

test('models: drops partial make matches (Ford vs Bradford)', async () => {
  const { makeHandler: makeModels } = require('../api/models');
  const rows = [['FORD','F-150'],['FORD','Mustang'],['FORD','Motorhome Chassis'],['FORD',"'34"],['BRADFORD BUILT','Bradford Built'],["STAFFORD'S TRAILERS","Stafford's Trailers"]].map(([Make_Name, Model_Name]) => ({ Make_Name, Model_Name }));
  const r = res(); await makeModels({ fetchImpl: async () => ({ ok: true, json: async () => ({ Results: rows }) }) })({ query: { make: 'Ford', year: '2021' } }, r);
  assert.deepEqual(r.body.models, ['F-150', 'Mustang']);
});

test('email-report: sends the PDF only to the checkout email, and caps resends', async () => {
  const { makeHandler } = require('../api/email-report');
  process.env.STRIPE_SECRET_KEY = 'sk_test_x'; process.env.SMTP_USER = 'me@gmail.com'; process.env.SMTP_PASS = 'x';
  const pdf = Buffer.from('%PDF-1.3\n' + 'x'.repeat(200)).toString('base64');
  const sent = [], updates = [];
  const stripe = (count) => () => ({ checkout: { sessions: { retrieve: async () => ({ ...paidSession, payment_intent: { id: 'pi_1', metadata: { pdf_emails: String(count) } } }) } },
    paymentIntents: { update: async (id, p) => { updates.push(p); } } });
  let r = res();
  await makeHandler({ stripeFactory: stripe(0), sendImpl: async (m) => sent.push(m) })({ method: 'POST', body: { session_id: paidSession.id, pdf, to: 'evil@x.com' } }, r);
  assert.equal(r.code, 200); assert.equal(sent[0].to, 'a@b.co'); assert.equal(updates[0].metadata.pdf_emails, '1');
  r = res();
  await makeHandler({ stripeFactory: stripe(5), sendImpl: async (m) => sent.push(m) })({ method: 'POST', body: { session_id: paidSession.id, pdf } }, r);
  assert.equal(r.code, 429); assert.equal(sent.length, 1);
  r = res();
  await makeHandler({ stripeFactory: stripe(0), sendImpl: async () => {} })({ method: 'POST', body: { session_id: paidSession.id, pdf: Buffer.from('hello').toString('base64') } }, r);
  assert.equal(r.code, 400);
  delete process.env.SMTP_USER; delete process.env.SMTP_PASS;
  r = res();
  await makeHandler({ stripeFactory: stripe(0) })({ method: 'POST', body: { session_id: paidSession.id, pdf } }, r);
  assert.equal(r.code, 503); assert.equal(r.body.fallback, true);
});

test('report: emails the owner once per sale', async () => {
  process.env.SMTP_USER = 'me@gmail.com'; process.env.SMTP_PASS = 'x'; process.env.STRIPE_SECRET_KEY = 'sk_test_x'; process.env.MARKETCHECK_API_KEY = 'k';
  const sent = [], meta = {};
  const session = () => ({ ...paidSession, amount_total: 4900, livemode: false, payment_intent: { id: 'pi_9', metadata: { ...meta } } });
  const stripe = () => ({ checkout: { sessions: { retrieve: async () => session() } }, paymentIntents: { update: async (id, p) => Object.assign(meta, p.metadata) } });
  const fetchImpl = async () => ({ ok: true, json: async () => ({ num_found: 9, listings: [], stats: { price: { median: 30000 } } }) });
  const h = makeReport({ stripeFactory: stripe, fetchImpl, sendImpl: async m => sent.push(m) });
  let r = res(); await h({ query: { session_id: paidSession.id } }, r); assert.equal(r.code, 200);
  r = res(); await h({ query: { session_id: paidSession.id } }, r); assert.equal(r.code, 200);
  assert.equal(sent.length, 1); assert.equal(sent[0].to, 'lior.lupo@gmail.com');
  assert.match(sent[0].subject, /New sale: \$49\.00 .*2022 Toyota Camry.*\[TEST\]/); assert.match(sent[0].text, /a@b\.co/);
  delete process.env.SMTP_USER; delete process.env.SMTP_PASS;
});

test('claim estimate: market-loss range by damage level, Michigan cap', () => {
  assert.deepEqual(dv.claimEstimate(32000, 'moderate', 'Texas'), { low: 3200, high: 4800, mid: 4000, pctLow: 0.10, pctHigh: 0.15, capped: false });
  const mi = dv.claimEstimate(60000, 'severe', 'Michigan');
  assert.equal(mi.high, 3000); assert.equal(mi.capped, true);
  assert.ok(dv.claimEstimate(25000, 'minor', 'Florida').mid > dv.formula17c(25000, 'minor', 28000, 'Florida').offer);
});
