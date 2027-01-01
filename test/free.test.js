// The "first 10 reports free" offer: limit, one per email, works like a paid order, never refunds money.
const test = require('node:test'), assert = require('node:assert');
const { makeFree, MAX_FREE, isFreeId } = require('../lib/free');
const paypal = require('../lib/paypal');
const mk = () => { const mem = new Map(); return { mem, configured: () => true, put: async (p, o) => mem.set(p, JSON.parse(JSON.stringify(o))), get: async p => mem.get(p) || null, del: async p => mem.delete(p), list: async pre => [...mem.keys()].filter(k => k.startsWith(pre)) }; };
const res = () => ({ h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } });
const car = { free: true, product: 'dv', year: '2021', make: 'Honda', model: 'CR-V', miles: '34,200', zip: '75201', state: 'Texas', fault: 'no', damage: 'major', email: 'a@b.com' };
let ip = 0; const req = () => ({ headers: { 'x-forwarded-for': '10.0.0.' + (++ip) } });

test('free report: emailed link only, works as a paid order, one per email, stops at the limit', async () => {
  const store = mk(), sent = [], f = makeFree({ store, sendImpl: async m => sent.push(m), mailReady: () => true });
  let r = res(); await f.claim(car, req(), r);
  assert.equal(r.code, 200); assert.ok(!JSON.stringify(r.body).includes('FREE'));
  const id = sent[0].text.match(/order=(FREE[A-F0-9]{20})/)[1];
  assert.ok(isFreeId(id) && paypal.isOrderId(id)); assert.equal(sent[0].to, 'a@b.com'); assert.match(sent[1].subject, /1 of 10/);
  const p = await paypal.getPaidOrder(id, { store });
  assert.equal(p.paid, true); assert.equal(p.free, true); assert.equal(p.capture, null);
  assert.equal(paypal.payerEmail(p.order), 'a@b.com'); assert.equal(paypal.orderCase(p.order).value.model, 'CR-V');
  assert.equal((await paypal.getPaidOrder('FREE' + 'A'.repeat(20), { store })).notFound, true);
  r = res(); await f.claim({ ...car, email: 'A@B.com' }, req(), r); assert.equal(r.code, 409);
  for (let i = 1; i < MAX_FREE; i++) { r = res(); await f.claim({ ...car, email: 'u' + i + '@b.com' }, req(), r); assert.equal(r.code, 200); }
  r = res(); await f.claim({ ...car, email: 'late@b.com' }, req(), r); assert.equal(r.code, 410); assert.equal(r.body.full, true);
  r = res(); await f.left(r); assert.equal(r.body.left, 0);
  // the owner's own test still works and uses no slot
  const before = (await store.list('free/orders/')).length; r = res(); await f.claim({ ...car, email: process.env.OWNER_EMAIL || 'lior.lupo@gmail.com' }, req(), r); assert.equal(r.code, 200);
  assert.equal((await store.list('free/orders/')).length, before); assert.equal((await paypal.getPaidOrder(sent.at(-1).text.match(/order=(FREE[A-F0-9]{20})/)[1], { store })).paid, true);
});

test('free report: bad input, no-claim states, bots and failed email use no slot; paid add-ons are never included', async () => {
  const store = mk(), sent = []; let f = makeFree({ store, sendImpl: async m => sent.push(m), mailReady: () => true });
  for (const [b, code] of [[{ ...car, email: 'x' }, 400], [{ ...car, zip: '1' }, 400], [{ ...car, state: 'Nebraska' }, 400], [{ ...car, fault: 'me' }, 400], [{ ...car, product: 'tl' }, 400], [{ ...car, website: 'spam' }, 200]]) { const r = res(); await f.claim(b, req(), r); assert.equal(r.code, code); }
  assert.equal(store.mem.size, 0); assert.equal(sent.length, 0);
  let r = res(); await f.claim({ ...car, product: 'sk', review: true, sell: true }, req(), r); assert.equal(r.code, 200);
  const c = paypal.decodeCase([...store.mem.values()].find(x => x.ref).ref).value; assert.equal(c.product, 'dv'); assert.equal(c.review, false); assert.equal(c.sell, false);
  store.mem.clear(); f = makeFree({ store, sendImpl: async () => { throw new Error('smtp'); }, mailReady: () => true });
  r = res(); await f.claim(car, req(), r); assert.equal(r.code, 502); assert.equal(store.mem.size, 0);
});
