// "First 10 reports free" in exchange for feedback. A free report gets its own order id (FREE + 20 hex characters)
// and then works like a paid order everywhere: see getPaidOrder in lib/paypal.js.
// Served by /api/checkout (GET ?free=1 for how many are left, POST {free:true,...} to claim one).
const crypto = require('crypto');
const { validateCase, eligibility } = require('./dv');
const { send, mailer } = require('./mail');
const { blobStore } = require('./blob');

const MAX_FREE = 10;
const isFreeId = id => /^FREE[A-F0-9]{20}$/.test(String(id || ''));
const pathOf = id => 'free/orders/' + id + '.json';
const testPath = id => 'free/test/' + id + '.json'; // claims with the owner's own email: work the same, don't use one of the 10
const SITE = () => process.env.SITE_URL || 'https://divicopilot.com';
const OWNER = () => process.env.OWNER_EMAIL || 'lior.lupo@gmail.com';
const emailKey = e => 'free/emails/' + crypto.createHash('sha256').update(e.toLowerCase()).digest('hex').slice(0, 40) + '.json';
const hits = new Map(); // per warm instance: at most 5 tries per IP per hour

async function getFreeOrder(id, { store = blobStore() } = {}) {
  const rec = await store.get(pathOf(id)) || await store.get(testPath(id));
  if (!rec) return { notFound: true };
  return { paid: true, free: true, capture: null, justCaptured: false,
    order: { id, status: 'COMPLETED', create_time: rec.createdAt, payer: { email_address: rec.email }, purchase_units: [{ reference_id: rec.ref }] } };
}

const T = {
  en: { full: 'All 10 free reports have been claimed. The free check is still open to everyone.', email: 'Enter a valid email. We send the report there.', dup: 'This email already has a free report. Check your inbox and spam folder for the link.',
    limit: 'Too many tries. Please wait an hour.', down: 'We couldn’t send the email right now. Please try again in a few minutes.',
    subject: 'Your free report: ', body: (car, link) => ['Hi,', '', 'Your free report for the ' + car + ' is ready:', link, '', 'This link is private. Keep this email so you can come back to it.', '',
      'What we ask in return: when the insurer answers, reply to this email and tell us what they said, even if the answer was no. If you want to leave a review, there’s a form at the bottom of the report. Say what you really think, good or bad.', '',
      'Divi Copilot AI is self-help software, not a law firm, insurer, public adjuster or appraiser. You send the letters yourself, and nothing here is legal advice.', '', 'Divi Copilot AI'] },
  es: { full: 'Ya se entregaron los 10 informes gratis. La revisión gratis sigue abierta para todos.', email: 'Escriba un correo válido. Ahí le enviamos el informe.', dup: 'Este correo ya recibió un informe gratis. Busque el enlace en su bandeja de entrada y en spam.',
    limit: 'Demasiados intentos. Espere una hora.', down: 'No pudimos enviar el correo. Intente de nuevo en unos minutos.',
    subject: 'Su informe gratis: ', body: (car, link) => ['Hola:', '', 'Su informe gratis del ' + car + ' está listo (el informe y las cartas están en inglés, para enviarlos a la aseguradora):', link, '', 'Este enlace es privado. Guarde este correo para volver a abrirlo.', '',
      'Lo que pedimos a cambio: cuando la aseguradora responda, conteste este correo y cuéntenos qué dijo, aunque haya dicho que no. Si quiere dejar una reseña, hay un formulario al final del informe. Diga lo que de verdad piensa, bueno o malo.', '',
      'Divi Copilot AI es un programa de autoayuda. No es un bufete de abogados, aseguradora, ajustador público ni tasador. Usted envía las cartas, y esto no es asesoría legal.', '', 'Divi Copilot AI'] },
};

function makeFree({ store, sendImpl = send, fetchImpl = fetch, mailReady = () => Boolean(mailer()) } = {}) {
  const st = () => store || (store = blobStore());
  const count = async () => (await st().list('free/orders/')).length;

  async function left(res) {
    let n = 0;
    try { if (st().configured() && mailReady()) n = Math.max(0, MAX_FREE - await count()); } catch (e) { console.error('free count', e && e.message); }
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({ left: n, max: MAX_FREE });
  }

  async function claim(body, req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const es = body.lang === 'es', t = es ? T.es : T.en;
    if (body.website) return res.status(200).json({ ok: true }); // bot filled the hidden field
    const email = String(body.email || '').trim().slice(0, 120);
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(email)) return res.status(400).json({ error: t.email, field: 'email' });
    const v = validateCase({ ...body, product: body.product === 'tl' ? 'tl' : 'dv', review: false, sell: false, upgrade: false });
    if (v.error) return res.status(400).json({ error: v.error });
    const c = v.value, e = eligibility(c.state, c.fault);
    if (c.product === 'dv' && e.status === 'no') return res.status(400).json({ error: e.title + '. ' + e.detail });
    const ip = String((req.headers && req.headers['x-forwarded-for'] || '').split(',')[0] || 'x').trim();
    const recent = (hits.get(ip) || []).filter(x => x > Date.now() - 3600e3);
    if (recent.length >= 5) return res.status(429).json({ error: t.limit });
    recent.push(Date.now()); hits.set(ip, recent);

    const own = email.toLowerCase() === OWNER().toLowerCase();
    const key = emailKey(email), id = 'FREE' + crypto.randomBytes(10).toString('hex').toUpperCase(), path = own ? testPath(id) : pathOf(id);
    let n;
    try {
      if (!st().configured() || !mailReady()) return res.status(503).json({ error: t.down });
      if (!own && await st().get(key)) return res.status(409).json({ error: t.dup });
      n = await count();
      if (!own && n >= MAX_FREE) return res.status(410).json({ error: t.full, full: true });
      const { encodeCase } = require('./paypal');
      await st().put(path, { ref: encodeCase(c), email, lang: es ? 'es' : 'en', createdAt: new Date().toISOString() });
      if (!own) await st().put(key, { id });
    } catch (err) { console.error('free claim', err && err.message); return res.status(503).json({ error: t.down }); }

    const car = [c.year, c.make, c.model].join(' '), link = SITE() + '/report?order=' + id;
    try { await sendImpl({ to: email, replyTo: OWNER(), fetchImpl, subject: t.subject + car, text: t.body(car, link).join('\n') }); }
    catch (err) { console.error('free email', err && err.message); await st().del(path); if (!own) await st().del(key); return res.status(502).json({ error: t.down }); }
    if (!own) try {
      await sendImpl({ to: OWNER(), replyTo: email, fetchImpl, subject: 'Free report ' + (n + 1) + ' of ' + MAX_FREE + ': ' + car + ', ' + c.state,
        text: ['Someone claimed a free ' + (c.product === 'tl' ? 'total loss' : 'diminished value') + ' report.', '', 'Email: ' + email, 'Language: ' + (es ? 'Spanish' : 'English'), 'Car: ' + car + ', ' + Number(c.miles).toLocaleString('en-US') + ' miles', 'State / ZIP: ' + c.state + ' / ' + c.zip,
          c.offer ? 'Insurer offer: $' + c.offer.toLocaleString('en-US') : 'Insurer offer: not given', '', 'Their report: ' + link, '', 'Reply to this email in about 3 weeks to ask what the insurer answered.'].join('\n') });
    } catch (err) { console.error('free owner email', err && err.message); }
    return res.status(200).json({ ok: true });
  }
  return { left, claim };
}

module.exports = { MAX_FREE, isFreeId, getFreeOrder, makeFree };
