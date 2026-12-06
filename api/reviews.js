// Customer reviews.
//   POST /api/reviews {order_id, rating, text, name, outcome, amount, consent}  — only from a paid PayPal order
//   GET  /api/reviews                                                         — public list of approved reviews
//   GET  /api/reviews?action=approve|reject&id=<order>&sig=<hmac>               — owner moderation link (from email)
// Reviews are kept in a private Vercel Blob store. Nothing goes public until the owner approves it.
const crypto = require('crypto');
const paypal = require('../lib/paypal');
const { send } = require('../lib/mail');

const OWNER = () => process.env.OWNER_EMAIL || 'lior.lupo@gmail.com';
const SITE = () => process.env.SITE_URL || 'https://dv-copilot.vercel.app';
const OUTCOMES = { paid: 'Got paid', waiting: 'Waiting to hear back', denied: 'Insurer said no', notyet: 'Haven’t sent it yet' };
const PRODUCTS = { dv: 'Diminished value report', tl: 'Total loss report', sk: 'Sell-ready kit' };
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, n);

function blobStore() {
  const b = require('@vercel/blob');
  return {
    configured: () => Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    put: (path, obj) => b.put(path, JSON.stringify(obj), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }),
    get: async path => {
      const r = await b.get(path, { access: 'private', useCache: false }).catch(e => { if (e && e.name === 'BlobNotFoundError') return null; throw e; });
      if (!r || r.statusCode !== 200) return null;
      return JSON.parse(await new Response(r.stream).text());
    },
    del: path => b.del(path).catch(() => {}),
    list: async prefix => (await b.list({ prefix, limit: 1000 })).blobs.map(x => x.pathname),
  };
}

const sig = (action, id) => crypto.createHmac('sha256', String(process.env.STATS_KEY || '')).update(action + ':' + id).digest('hex').slice(0, 32);
const sigOk = (action, id, s) => { const want = sig(action, id), got = String(s || ''); return Boolean(process.env.STATS_KEY) && got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want)); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = (res, code, title, msg) => { res.statusCode = code; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end('<!doctype html><meta name="viewport" content="width=device-width"><title>' + esc(title) + '</title><body style="font:17px/1.5 system-ui;max-width:560px;margin:40px auto;padding:0 16px"><h1>' + esc(title) + '</h1><p>' + esc(msg) + '</p><p><a href="/reviews">See the reviews page</a></p>'); };

// What the public sees: first name (or "Verified customer"), state, product, rating, text, outcome. Never the order or email.
const publicView = r => ({ name: r.name || 'Verified customer', state: r.state, product: PRODUCTS[r.product] || PRODUCTS.dv, car: r.car, rating: r.rating, text: r.text, outcome: OUTCOMES[r.outcome] || '', amount: r.outcome === 'paid' && r.amount > 0 ? r.amount : 0, date: (r.approvedAt || r.createdAt || '').slice(0, 10) });

function makeHandler({ fetchImpl = fetch, sendImpl = send, store = blobStore() } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const q = req.query || {};

    if (req.method === 'GET' && q.action) {
      const id = String(q.id || ''), action = String(q.action);
      if (!['approve', 'reject'].includes(action) || !paypal.isOrderId(id) || !sigOk(action, id, q.sig)) return page(res, 403, 'Link not valid', 'This moderation link is wrong or incomplete.');
      const pending = await store.get('reviews/pending/' + id + '.json');
      if (!pending) {
        const live = await store.get('reviews/approved/' + id + '.json');
        return page(res, 200, live ? 'Already published' : 'Nothing to do', live ? 'This review is already on the reviews page.' : 'This review was already handled.');
      }
      if (action === 'approve') {
        await store.put('reviews/approved/' + id + '.json', { ...pending, approvedAt: new Date().toISOString() });
        await store.del('reviews/pending/' + id + '.json');
        return page(res, 200, 'Published', 'The review is now live on the reviews page (it may take up to 5 minutes to appear).');
      }
      await store.del('reviews/pending/' + id + '.json');
      return page(res, 200, 'Rejected', 'The review was removed and will not be published.');
    }

    if (req.method === 'GET') {
      if (!store.configured()) return res.status(200).json({ reviews: [], count: 0 });
      try {
        const paths = (await store.list('reviews/approved/')).slice(0, 300);
        const all = (await Promise.all(paths.map(p => store.get(p).catch(() => null)))).filter(Boolean)
          .sort((a, b) => String(b.approvedAt || '').localeCompare(String(a.approvedAt || '')));
        const reviews = all.map(publicView);
        const avg = reviews.length ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length * 10) / 10 : 0;
        res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
        return res.status(200).json({ reviews, count: reviews.length, avg });
      } catch (e) { console.error('reviews list', e && e.message); return res.status(200).json({ reviews: [], count: 0 }); }
    }

    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    let body = req.body || {}; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const id = String(body.order_id || '');
    if (!paypal.isOrderId(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    const rating = Number(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ error: 'Pick a rating from 1 to 5 stars.', field: 'rating' });
    const text = clip(body.text, 1000).replace(/\s+/g, ' ');
    if (text.length < 15) return res.status(400).json({ error: 'Write at least a sentence about your experience.', field: 'text' });
    if (body.consent !== true) return res.status(400).json({ error: 'Please tick the box so we can publish your review.', field: 'consent' });
    const outcome = OUTCOMES[body.outcome] ? body.outcome : '';
    const amount = outcome === 'paid' ? Math.max(0, Math.min(1e6, Math.round(Number(String(body.amount || '').replace(/[^0-9.]/g, '')) || 0))) : 0;
    // First name only (plus optional last initial); anything else is dropped.
    const name = clip(body.name, 40).replace(/[^\p{L}\p{M}' .-]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2)
      .map((w, i) => i === 0 ? w.slice(0, 20) : w[0].toUpperCase() + '.').join(' ');
    if (!store.configured() || !paypal.configured()) return res.status(503).json({ error: 'Reviews aren’t available right now. Please try again later.' });

    let p;
    try { p = await paypal.getPaidOrder(id, { fetchImpl }); }
    catch (e) { return res.status(503).json({ error: 'We couldn’t reach PayPal. Try again in a minute.' }); }
    if (p.notFound) return res.status(404).json({ error: 'We couldn’t find this order.' });
    if (!p.paid) return res.status(402).json({ error: 'Only paid orders can leave a review.' });
    const v = paypal.orderCase(p.order);
    if (v.error) return res.status(500).json({ error: 'The order is missing details.' });
    const c = v.value;

    if (await store.get('reviews/approved/' + id + '.json')) return res.status(409).json({ error: 'Your review is already published. Thank you!' });
    const review = { order: id, name, state: c.state, product: c.product || 'dv', car: [c.year, c.make].filter(Boolean).join(' '), rating, text, outcome, amount, createdAt: new Date().toISOString() };
    await store.put('reviews/pending/' + id + '.json', review);

    const link = a => SITE() + '/api/reviews?action=' + a + '&id=' + id + '&sig=' + sig(a, id);
    try {
      await sendImpl({ to: OWNER(), replyTo: paypal.payerEmail(p.order) || undefined, fetchImpl,
        subject: 'New review: ' + '★'.repeat(rating) + '☆'.repeat(5 - rating) + ' — ' + (PRODUCTS[review.product] || ''),
        text: [
          'A verified customer left a review (order ' + id + ').', '',
          'Rating: ' + rating + '/5', 'Name shown: ' + (name || 'Verified customer') + ', ' + c.state, 'Car: ' + review.car,
          'Outcome: ' + (OUTCOMES[outcome] || 'not given') + (amount ? ' — $' + amount.toLocaleString('en-US') : ''), '',
          '"' + text + '"', '',
          'Publish it: ' + link('approve'), 'Reject it: ' + link('reject'), '',
          'Publish every genuine review, including negative ones. Under the FTC’s rule on consumer reviews, hiding reviews because they are negative is not allowed. Only reject spam, abuse, or reviews containing private details.',
        ].join('\n') });
    } catch (e) { console.error('review email failed', e && e.message); }
    return res.status(200).json({ ok: true });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
module.exports.publicView = publicView;
module.exports._sig = sig;
