// Deposit Back: the free checker's math, shared by the browser and the paid kit (server).
// Works from the sourced state rules in rules.js. It never says "you will win": it says what the
// law sets and whether the dates the renter entered fall past the landlord's deadline.
(function (root) {
  const DAY = 864e5;
  const iso = d => d.toISOString().slice(0, 10);
  const parse = s => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return null; const d = new Date(s + 'T00:00:00Z'); return isNaN(d) ? null : d; };
  const usd = n => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  const fmtDate = d => d ? d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }) : '';

  function addDays(d, n, business) {
    const x = new Date(d.getTime());
    if (!business) { x.setUTCDate(x.getUTCDate() + n); return x; }
    let left = n;
    while (left > 0) { x.setUTCDate(x.getUTCDate() + 1); const w = x.getUTCDay(); if (w !== 0 && w !== 6) left--; }
    return x;
  }

  // input: { deposit, returned, moveOut: 'YYYY-MM-DD', heard: 'YYYY-MM-DD' | '' (date the refund or itemized list arrived), today }
  function assess(rule, input) {
    const deposit = Math.max(0, Number(input.deposit) || 0), returned = Math.min(deposit, Math.max(0, Number(input.returned) || 0));
    const withheld = Math.max(0, deposit - returned);
    const moveOut = parse(input.moveOut), heard = parse(input.heard), today = parse(input.today) || parse(iso(new Date()));
    const out = { deposit, returned, withheld, deadline: null, late: null, daysLate: 0, penaltyMax: null, notes: [] };
    if (rule && rule.days && moveOut) {
      out.deadline = addDays(moveOut, rule.days, rule.business);
      if (!heard && returned > 0) { out.needHeard = true; }
      else {
        const end = heard || today;
        out.late = end > out.deadline;
        out.daysLate = out.late ? Math.round((end - out.deadline) / DAY) : 0;
        out.waiting = !heard && !out.late;
      }
    }
    if (rule && withheld > 0) {
      const m = Number(rule.mult) || 1, flat = /^\$[\d,]+$/.test(rule.extra || '') ? Number(rule.extra.replace(/[$,]/g, '')) : 0;
      if (m > 1 || flat) out.penaltyMax = Math.round(withheld * Math.max(m, 1) + flat);
    }
    return out;
  }

  // Plain-language summary lines for the result box. Each line: [kind, text]. kind = good | warn | info
  function summary(rule, a) {
    const L = [];
    if (!rule) return L;
    if (a.withheld <= 0) { L.push(['good', 'Your landlord returned the full deposit. Nothing to claim.']); return L; }
    L.push(['info', `Your landlord kept ${usd(a.withheld)} of your ${usd(a.deposit)} deposit.`]);
    if (a.deadline) {
      const when = `${rule.days} ${rule.business ? 'business ' : ''}days ${rule.from}`;
      if (a.late) L.push(['warn', `${rule.name}’s deadline is ${when}. Counting from your move-out date, that was ${fmtDate(a.deadline)}, and the landlord was about ${a.daysLate} day${a.daysLate === 1 ? '' : 's'} late.`]);
      else if (a.waiting) L.push(['info', `${rule.name}’s deadline is ${when}: about ${fmtDate(a.deadline)}. The landlord still has time.`]);
      else if (a.needHeard) L.push(['info', `${rule.name}’s deadline is ${when}: about ${fmtDate(a.deadline)}. Add the date your partial refund arrived to see if it was late.`]);
      else L.push(['info', `${rule.name}’s deadline is ${when}: about ${fmtDate(a.deadline)}. The landlord answered in time, so the question is whether each deduction was allowed.`]);
      if (a.late && rule.forfeit === 'yes') L.push(['warn', 'Missing the deadline costs the landlord the right to keep any of it in ' + rule.name + ': ' + rule.forfeitText]);
      else if (a.late && rule.forfeit === 'partly') L.push(['warn', rule.forfeitText]);
      if (rule.from && /address|notice|keys|surrender|possession/i.test(rule.from)) L.push(['info', 'The clock in ' + rule.name + ' may start later than your move-out date (' + rule.from + '), so check the date it really started.']);
    } else {
      L.push(['info', rule.deadlineText]);
    }
    if (rule.itemized) L.push(['info', 'The landlord must give you a written, itemized list of deductions. ' + (rule.itemizedText || '')]);
    if (a.penaltyMax) L.push([a.late ? 'warn' : 'info', `If a court finds the deposit was kept wrongfully${rule.badFaith ? ' and in bad faith' : ''}, ${rule.name} law allows up to about ${usd(a.penaltyMax)} in total: ${rule.penaltyText}`]);
    else L.push(['info', rule.penaltyText]);
    if (rule.scLimit) L.push(['info', `Small claims court in ${rule.name} hears claims up to ${usd(rule.scLimit)}, without a lawyer.`]);
    return L;
  }

  const api = { assess, summary, addDays, parse, iso, usd, fmtDate };
  if (typeof module !== 'undefined') module.exports = api; else root.DBCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
