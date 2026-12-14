// Outgoing email: Resend (RESEND_API_KEY + EMAIL_FROM) or SMTP such as Gmail (SMTP_USER + SMTP_PASS).
// Also accept the STMP_ spelling, as set in this project's Vercel settings.
for (const k of ['USER', 'PASS', 'HOST', 'PORT']) if (!process.env['SMTP_' + k] && process.env['STMP_' + k]) process.env['SMTP_' + k] = process.env['STMP_' + k];

function mailer() {
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) return 'resend';
  if (process.env.SMTP_USER && process.env.SMTP_PASS) return 'smtp';
  return null;
}

async function send({ to, subject, text, filename, pdf, replyTo: replyOverride, fetchImpl = fetch }) {
  const kind = mailer();
  const replyTo = replyOverride || process.env.SUPPORT_EMAIL || process.env.SMTP_USER || undefined;
  if (kind === 'resend') {
    const r = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], reply_to: replyTo, subject, text,
        attachments: pdf ? [{ filename, content: pdf.toString('base64') }] : undefined }),
    });
    if (!r.ok) throw new Error('resend ' + r.status + ' ' + (await r.text()).slice(0, 200));
    return;
  }
  const nodemailer = require('nodemailer');
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com', port: Number(process.env.SMTP_PORT || 465), secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await t.sendMail({ from: process.env.EMAIL_FROM || ('Divi Copilot AI <' + process.env.SMTP_USER + '>'), to, replyTo, subject, text,
    attachments: pdf ? [{ filename, content: pdf, contentType: 'application/pdf' }] : [] });
}


module.exports = { send, mailer };
