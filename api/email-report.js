// POST /api/email-report {session_id, pdf}  -> emails the PDF case file to the address used at checkout.
// The recipient always comes from Stripe, never from the browser, so this can't be used to mail strangers.
// Sending: Resend (RESEND_API_KEY + EMAIL_FROM) or any SMTP account such as Gmail (SMTP_USER + SMTP_PASS).
const Stripe = require('stripe');

const MAX_SENDS = 5;            // per order, counted on the PaymentIntent's metadata
const MAX_BYTES = 3.2 * 1024 * 1024; // base64 must stay under Vercel's 4.5 MB request limit

// Also accept the STMP_ spelling, as set in this project's Vercel settings.
for (const k of ['USER', 'PASS', 'HOST', 'PORT']) if (!process.env['SMTP_' + k] && process.env['STMP_' + k]) process.env['SMTP_' + k] = process.env['STMP_' + k];

function safeJson(s) { try { return JSON.parse(s); } catch (e) { return {}; } }

function mailer() {
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) return 'resend';
  if (process.env.SMTP_USER && process.env.SMTP_PASS) return 'smtp';
  return null;
}

async function send({ to, subject, text, filename, pdf, fetchImpl }) {
  const kind = mailer();
  const replyTo = process.env.SUPPORT_EMAIL || process.env.SMTP_USER || undefined;
  if (kind === 'resend') {
    const r = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], reply_to: replyTo, subject, text,
        attachments: [{ filename, content: pdf.toString('base64') }] }),
    });
    if (!r.ok) throw new Error('resend ' + r.status + ' ' + (await r.text()).slice(0, 200));
    return;
  }
  const nodemailer = require('nodemailer');
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com', port: Number(process.env.SMTP_PORT || 465), secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await t.sendMail({ from: process.env.EMAIL_FROM || ('DV Copilot <' + process.env.SMTP_USER + '>'), to, replyTo, subject, text,
    attachments: [{ filename, content: pdf, contentType: 'application/pdf' }] });
}

function makeHandler({ stripeFactory = () => Stripe(process.env.STRIPE_SECRET_KEY), fetchImpl = fetch, sendImpl = send } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
    const id = String(body.session_id || '');
    if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    if (!process.env.STRIPE_SECRET_KEY || !mailer()) return res.status(503).json({ error: 'Email isn’t set up yet. Use Download PDF instead.', fallback: true });

    const pdf = Buffer.from(String(body.pdf || ''), 'base64');
    if (pdf.length < 100 || pdf.length > MAX_BYTES || pdf.subarray(0, 5).toString() !== '%PDF-') return res.status(400).json({ error: 'The PDF couldn’t be created. Try Download PDF instead.' });

    const stripe = stripeFactory();
    let session;
    try { session = await stripe.checkout.sessions.retrieve(id, { expand: ['payment_intent'] }); }
    catch (err) { return res.status(404).json({ error: 'We couldn’t find this order.' }); }
    if (session.payment_status !== 'paid') return res.status(402).json({ error: 'This order hasn’t been paid yet.' });
    const to = session.customer_details && session.customer_details.email;
    if (!to) return res.status(400).json({ error: 'There’s no email on this order. Use Download PDF instead.', fallback: true });

    const pi = session.payment_intent && typeof session.payment_intent === 'object' ? session.payment_intent : null;
    const sent = pi ? Number((pi.metadata || {}).pdf_emails || 0) : 0;
    if (sent >= MAX_SENDS) return res.status(429).json({ error: 'This case file has already been emailed ' + MAX_SENDS + ' times. Use Download PDF instead.', fallback: true });

    const m = session.metadata || {};
    const car = [m.year, m.make, m.model].filter(Boolean).join(' ') || 'your car';
    const link = (process.env.SITE_URL || 'https://dv-copilot.vercel.app') + '/report?session_id=' + id;
    try {
      await sendImpl({
        to, fetchImpl, pdf,
        subject: 'Your diminished value case file: ' + car,
        filename: 'DV-case-file-' + id.slice(-8) + '.pdf',
        text: [
          'Hi,', '',
          'Your diminished value case file for the ' + car + ' is attached as a PDF. It includes the market value, the comparable listings (Exhibit C), the insurer’s likely 17c offer and your demand letter.', '',
          'Next: fill in anything in [brackets], sign the letter and send it to the insurer with your repair estimate, photos and receipts.', '',
          'Your online case file, with the reply letters, estimate checker and small claims kit, stays here:', link, '',
          'Questions? Just reply to this email.', '', 'DV Copilot', '',
          'DV Copilot is not a law firm and this is not legal advice.',
        ].join('\n'),
      });
    } catch (err) {
      console.error('email-report failed', err && err.message);
      return res.status(502).json({ error: 'We couldn’t send the email right now. Use Download PDF, or try again later.', fallback: true });
    }
    if (pi) { try { await stripe.paymentIntents.update(pi.id, { metadata: { pdf_emails: String(sent + 1) } }); } catch (e) { console.error('pdf_emails count', e && e.message); } }
    return res.status(200).json({ sent: true, to: to.replace(/^(.).*(@.*)$/, '$1***$2') });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
