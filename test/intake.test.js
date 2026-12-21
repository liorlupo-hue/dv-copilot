const test = require('node:test');
const assert = require('node:assert');
const intake = require('../lib/intake');
const { makeHandler } = require('../api/chat');

const res = () => { const r = { code: 0, body: null, headers: {} }; r.setHeader = (k, v) => { r.headers[k] = v; }; r.status = c => { r.code = c; return r; }; r.json = b => { r.body = b; return r; }; return r; };

test('reads a full diminished value story', async () => {
  const { fields: f, missing, mode } = await intake.read('On March 3 a guy ran a red light and t-boned my 2021 Toyota Camry SE with 28,000 miles in Dallas, TX 75201. Frame damage and the airbags went off. Repair bill was $14,200. His insurer is State Farm, claim number 53-8X21-447, adjuster Pat Rivera (pat.rivera@statefarm.com). They offered $900. Car was worth about $27,500. I was without my car for 18 days.');
  assert.equal(mode, 'basic');
  assert.deepEqual([f.product, f.state, f.zip, f.fault, f.year, f.make, f.model, f.trim, f.miles], ['dv', 'Texas', '75201', 'no', '2021', 'Toyota', 'Camry', 'SE', 28000]);
  assert.deepEqual([f.value, f.repairCost, f.offer, f.damage], [27500, 14200, 900, 'severe']);
  assert.deepEqual([f.insurer, f.claimNo, f.adjuster, f.adjusterEmail, f.rentalDays], ['State Farm', '53-8X21-447', 'Pat Rivera', 'pat.rivera@statefarm.com', 18]);
  assert.match(f.accidentDate, /^\d{4}-03-03$/);
  assert.deepEqual(missing, []);
});

test('spots a total loss, a sale, Spanish and fault', async () => {
  const tl = (await intake.read('My 2019 Honda Accord was totaled in Phoenix. Progressive offered 18,500. I still owe $15,000 on the loan. 61,000 miles.')).fields;
  assert.deepEqual([tl.product, tl.state, tl.offer, tl.loan, tl.miles], ['tl', 'Arizona', 18500, 15000, 61000]);
  const sell = (await intake.read('I want to sell my 2020 Ford F-150 Lariat, 45k miles, zip 33101 in Florida. Bumper replaced for $4,300. KBB says $38,000.')).fields;
  assert.deepEqual([sell.product, sell.model, sell.trim, sell.value, sell.repairCost], ['sell', 'F-150', 'Lariat', 38000, 4300]);
  const es = (await intake.read('Me chocaron el 5 de octubre en Houston, Texas. Mi carro es un 2022 Nissan Altima con 30,000 millas. GEICO me ofreció $600.')).fields;
  assert.deepEqual([es.lang, es.fault, es.state, es.make, es.offer], ['es', 'no', 'Texas', 'Nissan', 600]);
  const me = await intake.read('I rear-ended someone in my 2020 Kia Soul in Ohio');
  assert.equal(me.fields.fault, 'me'); assert.ok(me.warnings.includes('fault-me'));
});

test('cleans AI output: unknown keys, bad values and future dates are dropped', () => {
  const r = intake.clean({ product: 'hack', state: 'tx', year: '1890', make: 'chevy', miles: -5, offer: '$1,200', vin: 'bad', accidentDate: '2999-01-01', adjusterEmail: 'x<script>@a.com', evil: 'x' });
  assert.deepEqual([r.product, r.state, r.year, r.make, r.miles, r.offer, r.vin, r.accidentDate, r.adjusterEmail, r.evil], ['dv', 'Texas', '', 'Chevrolet', '', 1200, '', '', '', undefined]);
});

test('/api/chat mode:intake uses the AI when available and falls back when it fails', async () => {
  const good = makeHandler({ chatImpl: async () => '```json\n{"product":"tl","state":"Ohio","year":"2018","make":"Honda","model":"Civic","offer":9000,"summary":"Your Civic was totaled."}\n```' });
  let r = res(); await good({ method: 'POST', headers: {}, body: { mode: 'intake', text: 'my civic got totaled in ohio, they offered 9000' } }, r);
  assert.equal(r.code, 200); assert.equal(r.body.mode, 'ai'); assert.equal(r.body.fields.product, 'tl'); assert.equal(r.body.fields.offer, 9000); assert.equal(r.body.fields.summary, 'Your Civic was totaled.');
  const bad = makeHandler({ chatImpl: async () => { throw new Error('403'); } });
  r = res(); await bad({ method: 'POST', headers: { 'x-forwarded-for': '9.9.9.9' }, body: { mode: 'intake', text: 'my 2018 Honda Civic got totaled in Ohio, they offered $9,000' } }, r);
  assert.equal(r.code, 200); assert.equal(r.body.mode, 'basic'); assert.equal(r.body.fields.offer, 9000);
  r = res(); await bad({ method: 'POST', headers: {}, body: { mode: 'intake', text: 'hi' } }, r);
  assert.equal(r.code, 400);
});

test('reasoning models get no temperature and more tokens', () => {
  const { body } = require('../lib/ai');
  const a = body('openai/gpt-5-mini', 700, 0, []);
  assert.equal(a.temperature, undefined); assert.ok(a.max_tokens >= 2000); assert.equal(a.reasoning_effort, 'low');
  const b = body('anthropic/claude-haiku-5.5', 700, 0.2, []);
  assert.equal(b.temperature, 0.2); assert.equal(b.max_tokens, 700);
});
