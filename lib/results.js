// Results guarantee: if the insurer's final answer isn't at least GUARANTEE_MIN more than its first written
// offer, the buyer gets the whole order refunded. Claims are checked by the owner (from the email links)
// before the PayPal refund runs, because the evidence is the insurer's letters.
const crypto = require('crypto');
const paypal = require('./paypal');
const { send } = require('./mail');
const { blobStore } = require('./blob');

const GUARANTEE_MIN = 49;                 // the report price
const WINDOW_DAYS = 365;                  // claim within a year of buying
const MAX_FILE = 3 * 1024 * 1024, MAX_FILES = 3, MAX_TOTAL = 3 * 1024 * 1024; // base64 must stay under the 4.5 MB request limit
const TYPES = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' };
const OWNER = () => process.env.OWNER_EMAIL || 'lior.lupo@gmail.com';
const SITE = () => process.env.SITE_URL || 'https://dv-copilot.vercel.app';
const usd = n => '$' + Math.round(n).toLocaleString('en-US');
const money = v => { const n = Number(String(v == null ? '' : v).replace(/[^0-9.]/g, '')); return Number.isFinite(n) ? Math.round(n) : NaN; };
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const sig = (a, id) => crypto.createHmac('sha256', String(process.env.STATS_KEY || '')).update('results:' + a + ':' + id).digest('hex').slice(0, 32);
const sigOk = (a, id, s) => { const w = sig(a, id), g = String(s || ''); return Boolean(process.env.STATS_KEY) && g.length === w.length && crypto.timingSafeEqual(Buffer.from(g), Buffer.from(w)); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = (res, code, title, msg) => { res.statusCode = code; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end('<!doctype html><meta name="viewport" content="width=device-width"><title>' + esc(title) + '</title><body style="font:17px/1.5 system-ui;max-width:600px;margin:40px auto;padding:0 16px"><h1>' + esc(title) + '</h1><p>' + esc(msg) + '</p>'); };

// Pure decision used by the server and mirrored in the browser.
function evaluate({ firstOffer, finalAmount }) {
  const increase = finalAmount - firstOffer;
  return { increase, qualifies: increase < GUARANTEE_MIN };
}

function makeHandler({ fetchImpl = fetch, sendImpl = send, store } = {}) {
  const st = () => store || (store = blobStore());

  async function claim(body, req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const id = String(body.order_id || '');
    if (!paypal.isOrderId(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    const firstOffer = money(body.first_offer), finalAmount = body.outcome === 'denied' ? 0 : money(body.final_amount);
    if (!Number.isFinite(firstOffer) || firstOffer < 0) return res.status(400).json({ error: 'Enter the insurer’s first written offer (0 if they offered nothing).', field: 'first_offer' });
    if (!Number.isFinite(finalAmount) || finalAmount < 0) return res.status(400).json({ error: 'Enter the final amount the insurer paid or offered.', field: 'final_amount' });
    if (body.sent_letter !== true) return res.status(400).json({ error: 'The guarantee applies after you sent the insurer a letter from your report.', field: 'sent_letter' });
    if (body.final_answer !== true) return res.status(400).json({ error: 'The guarantee applies once you have the insurer’s final answer in writing.', field: 'final_answer' });
    const files = Array.isArray(body.files) ? body.files.slice(0, MAX_FILES) : [];
    if (!files.length) return res.status(400).json({ error: 'Attach the insurer’s letters or emails (photos or PDFs).', field: 'files' });
    const bufs = []; let total = 0;
    for (const f of files) {
      const type = String(f && f.type || ''); if (!TYPES[type]) return res.status(400).json({ error: 'Attach PDFs or photos (JPG, PNG).', field: 'files' });
      const buf = Buffer.from(String(f.data || ''), 'base64'); total += buf.length;
      if (!buf.length || buf.length > MAX_FILE || total > MAX_TOTAL) return res.status(400).json({ error: 'The files are too big. Use photos or PDFs up to 3 MB in total.', field: 'files' });
      bufs.push({ buf, type, name: clip(f.name, 80) || 'file.' + TYPES[type] });
    }
    const e = evaluate({ firstOffer, finalAmount });
    if (!e.qualifies) return res.status(409).json({ error: 'The insurer’s final answer is ' + usd(e.increase) + ' more than its first offer, so the guarantee doesn’t apply. Congratulations on the result!' });
    if (!st().configured() || !paypal.configured()) return res.status(503).json({ error: 'Claims aren’t available right now. Contact support and we’ll handle it.' });

    let p;
    try { p = await paypal.getPaidOrder(id, { fetchImpl }); } catch (err) { return res.status(503).json({ error: 'We couldn’t reach PayPal. Try again in a minute.' }); }
    if (p.notFound) return res.status(404).json({ error: 'We couldn’t find this order.' });
    if (!p.paid || !p.capture) return res.status(402).json({ error: 'This order wasn’t paid.' });
    if (p.capture.status === 'REFUNDED') return res.status(200).json({ ok: true, already: true });
    const v = paypal.orderCase(p.order); if (v.error) return res.status(500).json({ error: 'The order is missing details. Contact support.' });
    const c = v.value;
    if (c.product === 'sk') return res.status(400).json({ error: 'The results guarantee covers the value and total loss reports, not the sell-ready kit on its own.' });
    const paidAt = Date.parse(p.capture.create_time || '') || Date.now();
    if (Date.now() - paidAt > WINDOW_DAYS * 864e5) return res.status(400).json({ error: 'Results guarantee claims must be made within 12 months of buying the report.' });
    if (await st().get('guarantee/' + id + '/claim.json')) return res.status(409).json({ error: 'We already have your claim and will reply by email within 3 business days.' });

    const paths = [];
    for (let i = 0; i < bufs.length; i++) { const path = 'guarantee/' + id + '/' + (i + 1) + '.' + TYPES[bufs[i].type]; await st().putFile(path, bufs[i].buf, bufs[i].type); paths.push({ path, name: bufs[i].name }); }
    const amount = (p.capture.amount && p.capture.amount.value) || '';
    const record = { order: id, product: c.product, car: [c.year, c.make, c.model].join(' '), state: c.state, firstOffer, finalAmount, outcome: body.outcome === 'denied' ? 'denied' : 'paid',
      answerDate: clip(body.answer_date, 20), note: clip(body.note, 1500), files: paths, amount, email: paypal.payerEmail(p.order) || '', createdAt: new Date().toISOString() };
    await st().put('guarantee/' + id + '/claim.json', record);
    const link = a => SITE() + '/api/refund?action=' + a + '&id=' + id + '&sig=' + sig(a, id);
    try {
      await sendImpl({ to: OWNER(), replyTo: record.email || undefined, fetchImpl,
        subject: 'Results guarantee claim: ' + record.car + ' (' + (c.product === 'tl' ? 'total loss' : 'value report') + ')',
        text: ['A customer asked for a refund under the results guarantee.', '',
          'Order: ' + id + ' (' + (amount ? '$' + amount : '?') + ')', 'Car: ' + record.car + ', ' + record.state, 'Buyer: ' + (record.email || '?'), '',
          'First written offer: ' + usd(firstOffer), 'Final answer: ' + (record.outcome === 'denied' ? 'denied ($0)' : usd(finalAmount)) + (record.answerDate ? ' on ' + record.answerDate : ''),
          'Increase: ' + usd(finalAmount - firstOffer) + ' (guarantee applies under ' + usd(GUARANTEE_MIN) + ')', '',
          record.note ? 'Customer note: ' + record.note + '\n' : '',
          'Their documents:', ...paths.map((f, i) => '  ' + f.name + ': ' + link('file') + '&n=' + (i + 1)), '',
          'Check that the letters match the amounts, then:', 'Refund the order: ' + link('approve'), 'Decline (then reply to the buyer to explain): ' + link('reject')].join('\n') });
    } catch (err) { console.error('guarantee email failed', err && err.message); }
    return res.status(200).json({ ok: true });
  }

  async function owner(req, res) {
    const q = req.query || {}, id = String(q.id || ''), action = String(q.action || '');
    if (!['approve', 'reject', 'file'].includes(action) || !paypal.isOrderId(id) || !sigOk(action, id, q.sig)) return page(res, 403, 'Link not valid', 'This link is wrong or incomplete.');
    const rec = await st().get('guarantee/' + id + '/claim.json');
    if (!rec) return page(res, 404, 'No claim', 'There is no guarantee claim for this order.');
    if (action === 'file') {
      const f = (rec.files || [])[Number(q.n) - 1]; const got = f && await st().getFile(f.path);
      if (!got) return page(res, 404, 'File not found', 'This document is no longer available.');
      res.statusCode = 200; res.setHeader('Content-Type', got.type); res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Disposition', 'inline; filename="' + String(f.name).replace(/[^\w.\- ]/g, '') + '"'); return res.end(got.buf);
    }
    if (rec.status) return page(res, 200, 'Already handled', 'This claim was already ' + rec.status + '.');
    if (action === 'reject') { await st().put('guarantee/' + id + '/claim.json', { ...rec, status: 'declined', handledAt: new Date().toISOString() }); return page(res, 200, 'Declined', 'No refund was made. Reply to the buyer’s email to explain why.'); }
    let p;
    try { p = await paypal.getPaidOrder(id, { fetchImpl }); } catch (err) { return page(res, 503, 'PayPal unavailable', 'Try the link again in a minute.'); }
    if (!p.paid || !p.capture) return page(res, 400, 'Not paid', 'This order has no payment to refund.');
    try {
      await paypal.refundCapture(p.capture.id, id, { fetchImpl, note: 'Divi Copilot AI results guarantee: the insurer did not pay at least $49 more than its first offer.', key: 'dvc-results-' });
    } catch (err) { return page(res, 502, 'Refund failed', 'PayPal did not accept the refund. You can refund it from your PayPal account instead.'); }
    await st().put('guarantee/' + id + '/claim.json', { ...rec, status: 'refunded', handledAt: new Date().toISOString() });
    if (rec.email) {
      try { await sendImpl({ to: rec.email, fetchImpl, subject: 'Your Divi Copilot AI refund is on its way',
        text: 'Hi,\n\nWe checked your claim under the Divi Copilot AI results guarantee and refunded your order in full. PayPal usually shows the refund within a few days.\n\nWe’re sorry the insurer didn’t move more. You keep your report and letters, and the small claims kit is still there if you decide to go further.\n\nDivi Copilot AI' }); }
      catch (err) { console.error('refund email failed', err && err.message); }
    }
    return page(res, 200, 'Refunded', 'The order was refunded in full and the buyer was emailed.');
  }

  return { claim, owner };
}

module.exports = { makeHandler, evaluate, GUARANTEE_MIN, WINDOW_DAYS, _sig: sig };
