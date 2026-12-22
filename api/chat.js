// POST /api/chat {messages:[{role,content}], page}  -> {reply, mode:'ai'|'faq'}
// The support bubble. Uses a small, cheap model through Vercel AI Gateway; if the AI isn't available,
// answers from a built-in FAQ so the bubble always works. Nothing is stored.
const ai = require('../lib/ai');
const intake = require('../lib/intake');

const MODEL = () => process.env.CHAT_MODEL || 'anthropic/claude-haiku-5.5';
const hits = new Map(); // per warm instance: max 30 messages per IP per hour
const storyHits = new Map(); // story intake: max 20 per IP per hour

const SYSTEM = `You are the support assistant on Divi Copilot AI (divicopilot.com), a self-help website for US drivers. Be friendly, brief (2-5 short sentences, or a short list), and accurate. Answer in the language the visitor writes in.

What Divi Copilot AI is: self-help software. It is NOT a law firm, insurer, public adjuster or licensed appraiser, it never files, negotiates or handles claims, and nothing it says is legal advice.

Products and prices (USD, paid once through PayPal by card or PayPal account; no subscription):
- Free check (/#check): the insurer's likely 17c offer vs. what you can likely claim, and your state's rules.
- Diminished value report, $49: the car's pre-accident value from live comparable listings near the customer (each linked), the 17c math broken down, a repair estimate checker that flags structural work, demand / reply-to-low-offer / final-notice letters the customer sends themselves, loss of use and other costs, and a small claims kit with a court script. PDF to download or email.
- Total loss report, $49 (/total-loss-calculator): the insurer's total loss offer vs. comparable cars for sale nearby, gap, tax and fees, a counter-offer letter and an appraisal-clause letter. Free total loss calculator on the same page.
- Letter review add-on, +$24: an automated, AI-assisted written review of the customer's finished letter, shown on the report page and emailed.
- Sell-ready kit, $29 alone or +$19 added to a report (/sell-car-with-accident-history): price by trade-in / instant offer / private sale, a listing that discloses the accident honestly, buyer Q&A, and a repair proof PDF for buyers. Free selling estimator on that page.
- Results guarantee (/guarantee): for the value and total loss reports, if the insurer's final written answer isn't at least $49 more than its first written offer, the customer gets a full refund. They must have sent a letter from the report first, and claim within 12 months from the Track & small claims tab, attaching the insurer's letters; we check and reply within 3 business days. Not for the sell-ready kit bought alone.
- Comparables guarantee: if we can't find at least 5 comparable cars for sale near the customer, they get an instant full refund from a button on their report. Other refund questions go to support.
- Claim copilot: when the insurer replies, the customer pastes the reply into the report's Letters tab ("They replied? Answer them"); it spots the reasons given (17c, not sold, final offer, needs an appraisal, leased car, mileage, valuation report, tax and fees, no answer...) and writes a letter answering each one.
- Certified appraiser referral: free request at /support?topic=appraisal; appraisers set their own fees.

How it works: pay through PayPal, then the report opens right away at a private link (/report?order=...). Customers should bookmark it. Lost the link, report didn't open, or a payment problem: contact /support with the email used at PayPal.

Diminished value basics: after a not-at-fault accident, a repaired car with an accident on its history sells for less; the at-fault driver's insurer may owe that loss. Many insurers use the "17c" formula: 10% cap of the car's value × a damage multiplier (1.00 severe structural to 0.00 none) × a mileage multiplier (1.00 under 20,000 miles down to 0 at 100,000+). It usually pays far less than the real market loss (often 10-25% of value depending on damage). Answer a low offer in writing with market evidence. Don't sign a release covering all property damage before the diminished value is settled. Small claims court is an option.
State notes: In Nebraska and North Dakota, damage to a repairable car is measured as repair cost plus loss of use, so diminished value on top of repairs is generally not allowed. New York and Tennessee courts generally don't award lost value after a full repair, and since a 2025 ruling the standard Massachusetts policy excludes it (a claim against the driver personally is still possible but harder). Michigan caps vehicle damage claims at $3,000 (mini-tort). Georgia also allows claims against your own insurer. In Alabama, Maryland, North Carolina, Virginia and DC, any fault of yours can bar the claim (contributory negligence). Deadlines and small claims limits vary by state; point to the state guides at /diminished-value.
Guides: /diminished-value-guide, /diminished-value-offer-too-low, /diminished-value-appraisal, /total-loss-guide, /insurers (State Farm, GEICO, Progressive, Allstate, USAA), /es (Spanish).

Rules:
- Never give legal advice for a specific case, predict an outcome, or promise what an insurer will pay. Give general information and point to the right tool or guide.
- Never ask for or accept card numbers, passwords, SSNs or other sensitive data. For order-specific problems, send them to /support.
- If you don't know, say so and suggest /support. Don't invent prices, features, laws or deadlines.
- Use site paths like /support or /#check so visitors can tap them. No markdown headings or tables.`;

// Built-in answers when the AI isn't available.
const FAQ = [
  [/(price|cost|how much|\$|fee|cuánto|precio)/i, 'The free check is $0. The diminished value report and the total loss report are $49 each, paid once through PayPal (card or PayPal account). Add-ons: letter review +$24, sell-ready kit +$19 (or $29 on its own). See /#pricing.'],
  [/(refund|money back|guarantee|reembolso|garant)/i, 'Two guarantees: if the insurer’s final answer isn’t at least $49 more than its first offer, you get your money back (claim it from your report’s Track & small claims tab). And if we can’t find 5 comparable cars near you, you get an instant refund. Terms: /guarantee'],
  [/(replied|reply|response|answered|adjuster said|they said|excuse|denied)/i, 'Paste the adjuster’s reply into your report’s Letters tab under “They replied? Answer them”. It picks out the reasons they gave, like 17c, “you haven’t sold the car” or “final offer”, and writes a letter that answers each one.'],
  [/(lost|link|didn.?t open|can.?t find|access|open my report)/i, 'Your report opens at a private link right after payment. If you lost it or it didn’t open, send us the email you used at PayPal through /support and we’ll send it again.'],
  [/(17c|formula|offer.*low|lowball|too low)/i, 'Many insurers use the 17c formula: 10% of the car’s value × a damage factor × a mileage factor. It usually pays much less than the real market loss. Answer in writing with market evidence: see /diminished-value-offer-too-low, or run the free check at /#check.'],
  [/(total(ed)?|total loss)/i, 'If your car was totaled, compare the insurer’s offer with similar cars for sale using the free calculator at /total-loss-calculator. The $49 total loss report adds local comparable listings and counter-offer letters.'],
  [/(sell|selling|trade.?in|carvana|carmax)/i, 'Selling a repaired car? The free estimator at /sell-car-with-accident-history shows what it may bring by trade-in, instant offer or private sale. The sell-ready kit ($29) adds a listing, buyer answers and a repair proof PDF.'],
  [/(appraiser|appraisal)/i, 'You can request a free referral to a certified diminished value appraiser at /support?topic=appraisal. Appraisers set their own fees. When is one worth it? See /diminished-value-appraisal.'],
  [/(nebraska|north dakota|tennessee|new york|massachusetts|michigan|georgia|virginia|maryland|north carolina|alabama|state)/i, 'Rules differ by state: Nebraska and North Dakota generally don’t allow lost value on top of repairs, New York, Tennessee and Massachusetts make these claims hard to win, Michigan caps them at $3,000, and in AL, MD, NC, VA and DC any fault of yours can bar the claim. Check your state at /diminished-value or run /#check.'],
  [/(lawyer|attorney|legal advice|sue|court|small claims)/i, 'Divi Copilot AI is self-help software, not a law firm, so we can’t give legal advice for your case. The report includes a small claims kit with your state’s limit and deadline. For advice on your situation, talk to a local attorney.'],
  [/(what is|diminished value|lost value|worth less)/i, 'Diminished value is the resale value your car lost because it now has an accident on its history, even after a good repair. The at-fault driver’s insurer may owe it. Read /diminished-value-guide or check yours free at /#check.'],
  [/(review|letter)/i, 'The report includes demand, reply-to-a-low-offer and final-notice letters you send yourself. The +$24 letter review checks your finished letter and emails you suggested fixes.'],
];
function faq(text) {
  for (const [re, a] of FAQ) if (re.test(text)) return a;
  return 'I can help with pricing, how diminished value and total loss claims work, your report, refunds and state rules. For anything about a specific order, write to us at /support.';
}

const clip = (s, n) => String(s == null ? '' : s).replace(/\u0000/g, '').slice(0, n);

// The visitor's own free-check numbers, so "explain my result" can use them. Whitelisted: only known
// states and options and plain numbers get into the prompt.
function ctxLine(c) {
  if (!c || typeof c !== 'object') return '';
  const n = v => { const x = Number(v); return Number.isFinite(x) && x >= 0 && x < 5e6 ? Math.round(x) : null; }, usd = v => '$' + v.toLocaleString('en-US'), out = [];
  if (intake.STATES.includes(c.state)) out.push('state ' + c.state);
  const F = { no: 'other driver at fault', part: 'shared or unsure fault', me: 'visitor at fault' }; if (Object.hasOwn(F, c.fault)) out.push(F[c.fault]);
  if (n(c.value)) out.push('car value ' + usd(n(c.value)));
  if (n(c.miles) != null) out.push('mileage ' + n(c.miles).toLocaleString('en-US'));
  if ([0, 0.25, 0.5, 0.75, 1].includes(c.dmg)) out.push('17c damage multiplier ' + c.dmg);
  if ([0, 0.2, 0.4, 0.6, 0.8, 1].includes(c.mult)) out.push('17c mileage multiplier ' + c.mult);
  if (n(c.offer) != null) out.push('likely 17c offer ' + usd(n(c.offer)));
  if (c.blocked === true) out.push('the free check says a claim generally is not possible here');
  else if (n(c.lo) != null && n(c.hi)) out.push('likely claim range ' + usd(n(c.lo)) + ' to ' + usd(n(c.hi)));
  if (!out.length) return '';
  return '\n\nThe visitor’s free-check result on screen' + (c.example === true ? ' (the car value is still the page’s example, not theirs: say so and ask them to enter their own)' : '') + ': ' + out.join('; ') + '. These are estimates. When they ask about “my result”, “my offer” or “my car”, explain with these exact numbers in everyday words, one step at a time, and end with one clear next step. Do not make up other figures.';
}

function makeHandler({ chatImpl = ai.chat, fetchImpl = fetch } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET') {
      // Private health check: GET /api/chat?key=STATS_KEY
      const key = String((req.query && req.query.key) || ''), want = String(process.env.STATS_KEY || '');
      if (!want || key.length !== want.length || !require('crypto').timingSafeEqual(Buffer.from(key), Buffer.from(want))) return res.status(401).json({ error: 'Wrong key.' });
      try { const t = await chatImpl({ system: 'Reply with OK.', messages: [{ role: 'user', content: 'ping' }], model: MODEL(), maxTokens: 5, oidc: req.headers && req.headers['x-vercel-oidc-token'], fetchImpl }); return res.status(200).json({ ok: true, model: MODEL(), reply: t.slice(0, 10) }); }
      catch (e) { return res.status(502).json({ ok: false, error: String(e && e.message).slice(0, 300) }); }
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    let body = req.body || {}; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    // Story intake: POST {mode:'intake', text} -> {fields, missing, warnings, mode}. The text is read, not stored.
    if (body.mode === 'intake') {
      const text = clip(body.text, 4000), images = intake.cleanImages(body.images);
      if (Array.isArray(body.images) && body.images.length && !images.length) return res.status(400).json({ error: 'We couldn’t open that photo. Try a JPG or PNG, or a screenshot.' });
      // fast:true is the instant rule-based pass shown while the AI is still reading. No AI, no cost.
      if (body.fast === true) return text.length < 8 ? res.status(400).json({ error: 'Too short.' }) : res.status(200).json(await intake.read(text, {}));
      if (text.length < 15 && !images.length) return res.status(400).json({ error: 'Tell us a little more about what happened.' });
      const ip = String((req.headers && (req.headers['x-forwarded-for'] || '')).split(',')[0] || 'x').trim();
      const hour = Date.now() - 3600e3, recent = (storyHits.get(ip) || []).filter(t => t > hour);
      if (recent.length >= 20) return res.status(429).json({ error: 'Too many tries. Please wait an hour, or fill in the form yourself.' });
      recent.push(Date.now()); storyHits.set(ip, recent);
      const oidc = req.headers && req.headers['x-vercel-oidc-token'];
      const out = await intake.read(text, { chatImpl, model: process.env.INTAKE_MODEL || MODEL(), oidc, fetchImpl, images, aiOk: ai.configured(oidc) || chatImpl !== ai.chat });
      if (images.length && !out.photosRead && text.length < 15) return res.status(502).json({ error: 'We couldn’t read the photo just now. Please try again, or type what it says.' });
      return res.status(200).json(out);
    }
    const msgs = (Array.isArray(body.messages) ? body.messages : [])
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-10).map(m => ({ role: m.role, content: clip(m.content, 1200) }));
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ error: 'Type a question.' });
    const last = msgs[msgs.length - 1].content;

    const ip = String((req.headers && (req.headers['x-forwarded-for'] || '')).split(',')[0] || 'x').trim();
    const hour = Date.now() - 3600e3, recent = (hits.get(ip) || []).filter(t => t > hour);
    if (recent.length >= 30) return res.status(429).json({ reply: 'You’ve sent a lot of messages. Please try again in an hour, or write to us at /support.', mode: 'limit' });
    recent.push(Date.now()); hits.set(ip, recent);

    const oidc = req.headers && req.headers['x-vercel-oidc-token'];
    if (ai.configured(oidc) || chatImpl !== ai.chat) {
      try {
        const page = clip(body.page, 120);
        const reply = await chatImpl({ system: SYSTEM + (page ? '\n\nThe visitor is on page: ' + page : '') + ctxLine(body.ctx), messages: msgs, model: MODEL(), maxTokens: 400, temperature: 0.2, oidc, fetchImpl, timeoutMs: 20000 });
        return res.status(200).json({ reply: clip(reply, 2000), mode: 'ai' });
      } catch (e) { console.error('chat AI failed', e && e.message); }
    }
    return res.status(200).json({ reply: faq(last), mode: 'faq' });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
module.exports.faq = faq;
module.exports.ctxLine = ctxLine;
module.exports.SYSTEM = SYSTEM;
