// GET /api/kit?order_id=... -> the paid letter kit. Captures an approved PayPal order on first visit.
// The letter text lives here (not in a public file). Names and addresses are filled in on the kit page,
// in the buyer's browser, from the {tenant}, {tenantAddress}, {landlord}, {landlordAddress} and {property} tokens.
const paypal = require('../lib/paypal');
const RULES = require('../rules.js');
const C = require('../calc.js');

function letter(rule, c, a, today) {
  const replyBy = C.fmtDate(C.addDays(today, 14));
  const P = [];
  P.push(`I rented {property} from you and moved out on ${C.fmtDate(C.parse(c.moveOut))}. I paid a security deposit of ${C.usd(c.deposit)}. ` +
    (c.returned > 0 ? `You returned ${C.usd(c.returned)} and kept ${C.usd(a.withheld)}.` : `You have not returned any of it.`));
  P.push(`${rule.name} law sets the rules for returning a deposit (${rule.cite}). ${rule.deadlineText}` + (rule.itemized ? ` ${rule.itemizedText}` : ''));
  if (a.deadline && a.late) {
    P.push(`Counting from my move-out date, the deadline was ${C.fmtDate(a.deadline)}. ` + (c.heard ? `I did not hear from you until ${C.fmtDate(C.parse(c.heard))}, after the deadline.` : `As of today, I have not received my deposit or an itemized list of deductions.`) +
      (rule.forfeit === 'yes' || rule.forfeit === 'partly' ? ` ${rule.forfeitText}` : ''));
  } else if (!c.heard && c.returned > 0) {
    P.push(`I dispute the ${C.usd(a.withheld)} you kept. ` + (rule.itemized ? 'I have not received a written, itemized list that justifies each deduction.' : 'You have not shown that the deductions were for damage I caused rather than normal use.'));
  } else if (c.heard) {
    P.push(`I received your response on ${C.fmtDate(C.parse(c.heard))}. I dispute the deductions you made, because they are not supported${rule.wearTear ? ' and include normal wear and tear, which the law does not allow you to charge' : ''}.`);
  }
  P.push(`Please return ${C.usd(a.withheld)} to me by ${replyBy}, by check to the address below or by the same method I paid the deposit.` +
    (rule.wearTear ? ' The law does not allow deductions for normal wear and tear.' : ''));
  P.push(`If I do not receive the money by that date, I intend to file a claim in ${rule.name} small claims court for the amount withheld and any additional amount the law allows. ${rule.penaltyText}`);
  P.push(`My forwarding address is: {tenantAddress}. I am keeping a copy of this letter.`);
  return { subject: 'Demand for return of security deposit: {property}', paragraphs: P, replyBy };
}

function guide(rule, a) {
  const limit = rule.scLimit ? C.usd(rule.scLimit) : null;
  return {
    send: [
      'Fill in the names and addresses, then read the letter once more. Delete anything that doesn’t match what happened.',
      'Send it by certified mail with return receipt, or another way that gives you proof of delivery. Keep the receipt and a copy.',
      'If you have the landlord’s email, also send it by email the same day. It creates a dated record.',
      rule.forwarding ? `Your letter gives your forwarding address in writing, which ${rule.name} law asks for: ${rule.forwardingText}` : 'Your letter gives your forwarding address in writing, so the landlord can’t say they didn’t know where to send it.',
    ],
    evidence: [
      'The lease and any move-in checklist or condition report',
      'Move-in and move-out photos or video, with dates',
      'Proof you paid the deposit (receipt, bank statement, lease clause)',
      'The landlord’s itemized list, if you got one, and the date it arrived (keep the envelope)',
      'Proof you gave your forwarding address, and the date you returned the keys',
      'Messages with the landlord about the deposit or repairs',
    ],
    court: [
      limit ? `Small claims in ${rule.name}: ${rule.scNote} The limit is ${limit}${a.penaltyMax && a.penaltyMax > rule.scLimit ? '. Your full claim with the penalty may be above it, so you may have to claim only up to the limit or file in a higher court' : ''}.` : `Look up your county’s small claims court for ${rule.name}.`,
      'File in the county where the rental is. The court’s website or clerk lists the form and the filing fee, which you can usually add to your claim.',
      `Ask for the amount withheld (${C.usd(a.withheld)})` + (a.penaltyMax ? `, and the penalty the law allows, up to about ${C.usd(a.penaltyMax)} in total, citing ${rule.cite}` : `, citing ${rule.cite}`) + '.',
      'Bring three copies of your evidence: one for you, one for the judge, one for the landlord. Put it in date order.',
      'Many landlords pay once a court date is set. If they offer to settle, get it in writing before you drop the case.',
    ],
  };
}

function makeHandler({ fetchImpl = fetch, now = () => new Date() } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    const id = String((req.query && (req.query.order_id || req.query.token)) || '');
    if (!paypal.isOrderId(id)) return res.status(400).json({ error: 'Missing or invalid order link.' });
    if (!paypal.configured()) return res.status(500).json({ error: 'The kit service is not set up yet.' });
    let p;
    try { p = await paypal.getPaidOrder(id, { fetchImpl }); }
    catch (err) { console.error('paypal failed', err && err.message); return res.status(503).json({ error: 'We couldn’t confirm the payment with PayPal. Please reload in a minute.', retry: true }); }
    if (p.notFound) return res.status(404).json({ error: 'We couldn’t find this order.' });
    if (p.declined) return res.status(402).json({ error: 'PayPal didn’t complete the payment (' + p.declined + '). Go back and try another card or PayPal account.' });
    if (p.pending) return res.status(402).json({ error: 'PayPal is still processing your payment. Reload this page in a few minutes.', retry: true });
    if (!p.paid) return res.status(402).json({ error: 'This order hasn’t been paid yet.' });
    const v = paypal.orderCase(p.order);
    if (v.error) return res.status(500).json({ error: 'The order is missing case details.' });
    const c = v.value, rule = RULES[c.state];
    const today = C.parse(C.iso(now()));
    const a = C.assess(rule, Object.assign({}, c, { today: C.iso(today) }));
    return res.status(200).json({ order: id, case: c, rule: { name: rule.name, cite: rule.cite, slug: rule.slug }, assessment: Object.assign({}, a, { deadline: a.deadline ? C.iso(a.deadline) : null }),
      summary: C.summary(rule, a), letter: letter(rule, c, a, today), guide: guide(rule, a) });
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
module.exports._letter = letter;
