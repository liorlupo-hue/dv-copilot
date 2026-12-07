const test = require('node:test');
const assert = require('node:assert');
const R = require('../sites/deposit-back/rules.js');
const C = require('../sites/deposit-back/calc.js');
const paypal = require('../sites/deposit-back/lib/paypal.js');

test('deposit rules: 51 jurisdictions, each with a cite and a penalty rule', () => {
  assert.equal(Object.keys(R).length, 51);
  for (const r of Object.values(R)) { assert.ok(r.cite, r.name); assert.ok(r.penaltyText, r.name); assert.ok(r.deadlineText, r.name); }
});

test('assess: Texas, late landlord, 3x + $100', () => {
  const a = C.assess(R.Texas, { deposit: 1800, returned: 0, moveOut: '2026-10-01', heard: '', today: '2026-12-07' });
  assert.equal(a.withheld, 1800);
  assert.equal(C.iso(a.deadline), '2026-10-31');
  assert.equal(a.late, true);
  assert.equal(a.penaltyMax, 1800 * 3 + 100);
  assert.ok(C.summary(R.Texas, a).some(([k, t]) => k === 'warn' && /late/.test(t)));
});

test('assess: Arizona counts business days; no deadline in Kentucky', () => {
  const a = C.assess(R.Arizona, { deposit: 1000, returned: 0, moveOut: '2026-12-04', today: '2026-12-07' });
  assert.equal(C.iso(a.deadline), '2026-12-24'); // 14 business days after Fri Dec 4
  assert.equal(a.waiting, true);
  const k = C.assess(R.Kentucky, { deposit: 1000, returned: 0, moveOut: '2026-10-01', today: '2026-12-07' });
  assert.equal(k.deadline, null);
});

test('assess: full refund means nothing to claim', () => {
  const a = C.assess(R.Ohio, { deposit: 900, returned: 900, moveOut: '2026-10-01', today: '2026-12-07' });
  assert.equal(a.withheld, 0);
  assert.match(C.summary(R.Ohio, a)[0][1], /full deposit/);
});

test('deposit order case: encodes without personal data and round-trips', () => {
  const v = paypal.validateCase({ state: 'New York', deposit: '$2,000', returned: '500', moveOut: '2026-11-01', heard: '' });
  assert.ok(v.value);
  const s = paypal.encodeCase(v.value);
  assert.ok(s.length < 256 && !/New York/.test(s));
  assert.deepEqual(paypal.decodeCase(s).value, v.value);
  assert.ok(paypal.validateCase({ state: 'Ohio', deposit: 900, returned: 900, moveOut: '2026-10-01' }).error);
  assert.ok(paypal.validateCase({ state: 'Atlantis', deposit: 900, moveOut: '2026-10-01' }).error);
});

test('kit API: paid order returns the letter with name tokens and the state guide', async () => {
  process.env.PAYPAL_CLIENT_ID = 'x'; process.env.PAYPAL_CLIENT_SECRET = 'y'; paypal._reset();
  const ref = paypal.encodeCase({ state: 'California', deposit: 2400, returned: 0, moveOut: '2026-10-01', heard: '' });
  const order = { id: 'ORDER123456', status: 'COMPLETED', purchase_units: [{ reference_id: ref, payments: { captures: [{ id: 'CAP1', status: 'COMPLETED' }] } }] };
  const fetchImpl = async (u) => ({ ok: true, status: 200, json: async () => (String(u).includes('oauth2') ? { access_token: 't', expires_in: 300 } : order) });
  const { makeHandler } = require('../sites/deposit-back/api/kit.js');
  const res = { code: 0, body: null, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await makeHandler({ fetchImpl, now: () => new Date('2026-12-07T12:00:00Z') })({ query: { order_id: 'ORDER123456' } }, res);
  assert.equal(res.code, 200);
  assert.equal(res.body.rule.name, 'California');
  assert.ok(res.body.letter.paragraphs.join(' ').includes('{property}'));
  assert.ok(res.body.letter.paragraphs.join(' ').includes('$2,400'));
  assert.ok(res.body.guide.court.length >= 3);
  // unpaid
  order.status = 'CREATED'; order.purchase_units[0].payments = {};
  await makeHandler({ fetchImpl })({ query: { order_id: 'ORDER123456' } }, res);
  assert.equal(res.code, 402);
  delete process.env.PAYPAL_CLIENT_ID; delete process.env.PAYPAL_CLIENT_SECRET;
});

test('assess: partial refund with no date asks for the date instead of calling it late', () => {
  const a = C.assess(R.Texas, { deposit: 1800, returned: 300, moveOut: '2026-10-01', heard: '', today: '2026-12-07' });
  assert.equal(a.late, null); assert.equal(a.needHeard, true);
  assert.ok(C.summary(R.Texas, a).some(([, t]) => /Add the date/.test(t)));
});
