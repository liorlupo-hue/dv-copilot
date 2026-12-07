const test = require('node:test');
const assert = require('node:assert/strict');
const dv = require('../lib/dv');
const letters = require('../public/letters');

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
  assert.equal(dv.eligibility('North Dakota', 'no').status, 'no');
  assert.equal(dv.eligibility('Massachusetts', 'no').status, 'unclear');
  assert.match(dv.eligibility('Massachusetts', 'no').detail, /2025/);
  assert.equal(dv.eligibility('Tennessee', 'no').status, 'unclear');
  assert.equal(dv.eligibility('Ohio', 'no').status, 'yes');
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

test('claim estimate: market-loss range by damage level, Michigan cap', () => {
  assert.deepEqual(dv.claimEstimate(32000, 'moderate', 'Texas'), { low: 3200, high: 4800, mid: 4000, pctLow: 0.10, pctHigh: 0.15, capped: false });
  const mi = dv.claimEstimate(60000, 'severe', 'Michigan');
  assert.equal(mi.high, 3000); assert.equal(mi.capped, true);
  assert.ok(dv.claimEstimate(25000, 'minor', 'Florida').mid > dv.formula17c(25000, 'minor', 28000, 'Florida').offer);
});
