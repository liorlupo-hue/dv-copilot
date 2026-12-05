// Reads a pasted body-shop estimate (CCC ONE, Mitchell, Audatex or plain text) and flags
// the repair lines insurers and buyers treat as structural. Rule-based and transparent:
// every flag shows the line it came from, so the owner can check it.
// Works in the browser (window.DVEstimate) and in Node tests (module.exports).
(function (root) {
  const RULES = [
    { id: 'frame', label: 'Frame or unibody straightening', level: 'severe',
      re: /\b(frame|unibody|uni-body)\b.*\b(pull|straighten|setup|set-up|measure|machine|bench|realign)|\b(pull|straighten|measure|setup|set-up)\b.*\b(frame|unibody|uni-body)\b|\bframe (machine|rack|setup|pull)\b|\b3-?d(imensional)? measur/i },
    { id: 'section', label: 'Structural sectioning or welding', level: 'major',
      re: /\b(section(ing)?|weld(ed|ing)?|spot[- ]?weld|cut and replace|cut & replace|mig|squeeze[- ]type resistance)\b/i },
    { id: 'rail', label: 'Rail, pillar, apron or rocker repair', level: 'major',
      re: /\b(frame rail|rail|pillar|[abc]-pillar|apron|rocker|floor pan|rear body panel|radiator support|strut tower|shock tower|rear floor|trunk floor|cowl)\b/i },
    { id: 'quarter', label: 'Quarter panel or roof replaced', level: 'major',
      re: /\b(quarter panel|qtr panel|qtr pnl|quarter pnl|roof panel|roof skin)\b.*\b(repl|replace|outer|assembly)\b|\b(repl|replace)\b.*\b(quarter panel|qtr panel|roof panel)\b/i },
    { id: 'airbag', label: 'Airbags or restraint system replaced', level: 'major',
      re: /\b(air ?bag|srs|restraint|clockspring|clock spring|seat ?belt pretension|pretensioner|occupant classification)\b/i },
    { id: 'suspension', label: 'Suspension or steering parts replaced', level: 'moderate',
      re: /\b(control arm|knuckle|tie rod|subframe|sub-frame|cradle|crossmember|strut|wheel alignment|four wheel alignment|4 wheel alignment)\b/i },
    { id: 'adas', label: 'Safety sensors recalibrated', level: 'moderate',
      re: /\b(adas|calibrat|recalibrat|radar|lidar|camera aim|blind spot|lane (keep|depart)|forward collision)\b/i },
    { id: 'panel', label: 'Body panels replaced or repaired', level: 'minor',
      re: /\b(fender|door shell|door skin|hood|bumper|liftgate|tailgate|decklid|deck lid|panel)\b/i },
  ];
  const RANK = { none: 0, minor: 1, moderate: 2, major: 3, severe: 4 };
  const LEVEL_TEXT = {
    severe: 'Severe structural damage',
    major: 'Major structural and panel damage',
    moderate: 'Moderate structural and panel damage',
    minor: 'Minor structural and panel damage',
    none: 'No structural damage',
  };

  function money(s) {
    const m = String(s).match(/\$?\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{2}))?\s*$/);
    return m ? Number(m[1].replace(/,/g, '') + '.' + (m[2] || '00')) : null;
  }

  function analyze(text) {
    const lines = String(text || '').split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l.length > 2);
    const hits = [];
    const seen = new Set();
    let total = null;
    for (const line of lines) {
      if (/\b(grand total|net cost of repairs|total cost of repairs|net total|estimate total)\b/i.test(line)) {
        const m = money(line);
        if (m && m > 50) total = m;
      }
      for (const r of RULES) {
        if (r.re.test(line)) {
          const key = r.id + '|' + line.toLowerCase();
          if (!seen.has(key)) { seen.add(key); hits.push({ rule: r.id, label: r.label, level: r.level, line: line.slice(0, 160) }); }
          break; // one category per line, the most serious match wins (rules are ordered)
        }
      }
    }
    let level = 'none';
    for (const h of hits) if (RANK[h.level] > RANK[level]) level = h.level;
    const groups = [];
    for (const r of RULES) {
      const lines = hits.filter(h => h.rule === r.id).map(h => h.line);
      if (lines.length) groups.push({ id: r.id, label: r.label, level: r.level, lines });
    }
    return { lineCount: lines.length, hits, groups, level, levelText: LEVEL_TEXT[level], total };
  }

  const api = { analyze, LEVEL_TEXT, RANK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DVEstimate = api;
})(this);
