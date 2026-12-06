// POST /api/email-report {order_id, pdf}  -> emails the PDF value report to the PayPal buyer's email.
// The recipient always comes from PayPal, never from the browser, so this can't be used to mail strangers.
const paypal = require('../lib/paypal');
const { send, mailer } = require('../lib/mail');

const MAX_BYTES = 3.2 * 1024 * 1024; // base64 must stay under Vercel's 4.5 MB request limit
const sends = new Map();               // per warm instance: at most 5 emails per order per hour

function safeJson(s) { try { return JSON.parse(s); } catch (e) { return {}; } }

function makeHandler({ fetchImpl = fetch, sendImpl = send } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
    const id = String(body.order_id || '');
    if (!paypal.isOrderId(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    if (!paypal.configured() || !mailer()) return res.status(503).json({ error: 'Email isn’t set up yet. Use Download PDF instead.', fallback: true });

    const pdf = Buffer.from(String(body.pdf || ''), 'base64');
    if (pdf.length < 100 || pdf.length > MAX_BYTES || pdf.subarray(0, 5).toString() !== '%PDF-') return res.status(400).json({ error: 'The PDF couldn’t be created. Try Download PDF instead.' });

    const recent = (sends.get(id) || []).filter(t => t > Date.now() - 3600e3);
    if (recent.length >= 5) return res.status(429).json({ error: 'This report was just emailed several times. Use Download PDF instead.', fallback: true });

    let p;
    try { p = await paypal.getPaidOrder(id, { fetchImpl }); }
    catch (err) { return res.status(503).json({ error: 'We couldn’t reach PayPal. Use Download PDF, or try again later.', fallback: true }); }
    if (p.notFound) return res.status(404).json({ error: 'We couldn’t find this order.' });
    if (!p.paid) return res.status(402).json({ error: 'This order hasn’t been paid yet.' });
    const to = paypal.payerEmail(p.order);
    if (!to) return res.status(400).json({ error: 'There’s no email on this order. Use Download PDF instead.', fallback: true });

    const link = (process.env.SITE_URL || 'https://dv-copilot.vercel.app') + '/report?order=' + id;
    const v = paypal.orderCase(p.order);
    const car = v.value ? [v.value.year, v.value.make, v.value.model].join(' ') : 'your car';

    // Expert review add-on: the PDF goes to the owner, and a reply goes straight to the buyer.
    if (body.mode === 'review') {
      if (!(v.value && v.value.review)) return res.status(403).json({ error: 'The expert review wasn’t part of this order.' });
      const note = String(body.note || '').slice(0, 2000);
      try {
        await sendImpl({ to: process.env.OWNER_EMAIL || 'lior.lupo@gmail.com', replyTo: to, fetchImpl, pdf,
          subject: 'Expert review request: ' + car + ' (order ' + id.slice(-8) + ')',
          filename: 'DV-review-' + id.slice(-8) + '.pdf',
          text: ['A customer sent their letter for the paid expert review.', '', 'Customer: ' + to, 'Order: ' + id,
            'Their online report: ' + link, '', 'Their note:', note || '(none)', '',
            'Reply to this email to answer them directly. Promised turnaround: 2 business days.'].join('\n') });
      } catch (err) {
        console.error('review send failed', err && err.message);
        return res.status(502).json({ error: 'We couldn’t send it right now. Try again in a few minutes.' });
      }
      recent.push(Date.now()); sends.set(id, recent);
      return res.status(200).json({ sent: true, review: true });
    }
    try {
      await sendImpl({
        to, fetchImpl, pdf,
        subject: 'Your diminished value report: ' + car,
        filename: 'DV-value-report-' + id.slice(-8) + '.pdf',
        text: [
          'Hi,', '',
          'Your diminished value report for the ' + car + ' is attached as a PDF. It includes the market value, the comparable listings (Exhibit C), the insurer’s likely 17c offer and your demand letter template.', '',
          'Next: fill in anything in [brackets], sign the letter and send it to the insurer yourself, with your repair estimate, photos and receipts.', '',
          'Your online value report, with the reply letters, estimate checker and small claims kit, stays here:', link, '',
          'Questions? Just reply to this email.', '', 'DV Copilot', '',
          'DV Copilot is self-help software. We don’t file or handle claims, and this is not legal advice.',
        ].join('\n'),
      });
    } catch (err) {
      console.error('email-report failed', err && err.message);
      return res.status(502).json({ error: 'We couldn’t send the email right now. Use Download PDF, or try again later.', fallback: true });
    }
    recent.push(Date.now()); sends.set(id, recent);
    return res.status(200).json({ sent: true, to: to.replace(/^(.).*(@.*)$/, '$1***$2') });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
