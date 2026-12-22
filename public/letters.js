// Letter templates. Facts come from the user and the report; no legal arguments are generated.
// Works in the browser (window.DVLetters) and in Node tests (module.exports).
(function (root) {
  const usd = n => (Number.isFinite(n) ? '$' + Math.round(n).toLocaleString('en-US') : '[amount]');
  const val = (s, fallback) => (s && String(s).trim()) || fallback;
  const today = () => new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  function header(d) {
    const v = d.report.vehicle;
    const car = [v.year, v.make, v.model, v.trim].filter(Boolean).join(' ');
    return [
      val(d.letterDate, today()),
      '',
      val(d.insurer, '[Insurance company]'),
      'Attn: ' + val(d.adjuster, 'Claims Department'),
      '',
      'Re: Claim ' + val(d.claimNo, '[claim number]') + ' — Your insured: ' + val(d.insuredName, '[at-fault driver]') +
        ' — Date of loss: ' + val(d.accidentDate, '[date]'),
      'Vehicle: ' + car + (d.vin ? ', VIN ' + d.vin : ''),
      '',
      'Dear ' + val(d.adjuster, 'Claims Adjuster') + ',',
      '',
    ];
  }

  function footer(d, enclosures) {
    const lines = ['', 'Sincerely,', '', val(d.name, '[Your name]')];
    if (d.address) lines.push(...String(d.address).split('\n'));
    const contact = [d.phone, d.email].filter(Boolean).join(' · ');
    if (contact) lines.push(contact);
    if (enclosures) lines.push('', 'Enclosures: ' + enclosures);
    return lines;
  }

  function valueParagraph(r) {
    const v = r.vehicle;
    if (r.valueSource === 'market') {
      return 'Pre-accident value. Comparable ' + [v.year, v.make, v.model].join(' ') + ' vehicles with clean titles, listed for sale within ' +
        r.market.radius + ' miles of ZIP ' + v.zip + ' with similar mileage, have a median asking price of ' + usd(r.value) + ' (' +
        r.market.found + ' listings; examples enclosed).';
    }
    if (r.valueSource === 'owner') return 'Pre-accident value. Based on standard valuation guides, my vehicle was worth approximately ' + usd(r.value) + ' before the accident.';
    return 'Pre-accident value. [Add your vehicle’s pre-accident value and its source.]';
  }

  // Diminished value plus any other losses the owner chose to add. Loss of use is left out
  // when the insurer already paid for a rental, since that would be claiming it twice.
  function items(d) {
    const list = [['Diminished value', Number(d.demand) || 0]];
    const lou = d.rentalCovered === 'yes' ? 0 : (Number(d.louDays) || 0) * (Number(d.louRate) || 0);
    if (lou > 0) list.push(['Loss of use (' + Number(d.louDays) + ' days at ' + usd(Number(d.louRate)) + ' a day)', lou]);
    if (Number(d.oop) > 0) list.push(['Towing and other out-of-pocket costs', Number(d.oop)]);
    if (Number(d.appraisalFee) > 0) list.push(['Appraisal fee', Number(d.appraisalFee)]);
    return list;
  }
  const totalOf = d => items(d).reduce((a, [, n]) => a + n, 0);

  function itemLines(d) {
    const list = items(d);
    if (list.length === 1) return ['Demand. I request payment of ' + usd(Number(d.demand)) + ' for the diminished value of my vehicle.'];
    return ['Demand. I request payment of ' + usd(totalOf(d)) + ', made up of:', '']
      .concat(list.map(([k, n]) => '• ' + k + ': ' + usd(n)));
  }

  function structuralLines(d) {
    const g = d.structural || [];
    if (!g.length) return [];
    return ['', 'The repair estimate includes work that buyers and dealers treat as structural damage:', '']
      .concat(g.map(x => '• ' + x.label + (x.lines && x.lines[0] ? ' (“' + x.lines[0] + '”)' : '')));
  }

  function demand(d) {
    const repaired = d.repairCost ? 'Repairs costing ' + usd(Number(d.repairCost)) + ' have been completed.' : 'Repairs have been completed.';
    return header(d).concat([
      'I am making a claim for the diminished value of my vehicle, which was damaged in the accident on ' + val(d.accidentDate, '[date]') +
        ' caused by your insured, ' + val(d.insuredName, '[at-fault driver]') + '.',
      '',
      repaired + ' Even after repair, the accident appears on the vehicle’s history, and the car is worth less on the resale market than it was before the accident. This loss in market value is part of the damage your insured caused.',
    ], structuralLines(d), [
      '',
      valueParagraph(d.report),
      '',
    ], itemLines(d), [
      '',
      'If your evaluation results in a lower amount, please send me in writing the method and every figure used, including the pre-accident value, any damage or mileage modifiers, and the source of each.',
      '',
      'Please respond within 30 days of the date of this letter. If the claim cannot be resolved, I reserve the right to pursue it by other means, including small claims court.',
    ], footer(d, 'repair estimate and final invoice; photos of the damage; comparable vehicle listings.')).join('\n');
  }

  function counter(d) {
    const r = d.report;
    const lines = header(d).concat([
      'Thank you for your offer of ' + usd(Number(d.theirOffer)) + ' for the diminished value of my vehicle. I do not accept it.',
      '',
    ]);
    if (d.theirMethod === '17c') {
      lines.push(
        'I understand the offer was calculated with the “17c” formula. That formula comes from a 2001 class-action settlement in Georgia (Mabry v. State Farm). It is not a measure of what my vehicle lost on the market:',
        '',
        '• It caps the loss at 10% of the vehicle’s value before any other factor is applied.',
        '• Its mileage modifier reduces the loss to zero at 100,000 miles, whatever buyers actually pay.',
        '• It does not consider what buyers pay for comparable vehicles with an accident on record.',
        '');
    }
    if (r.value && Number(d.theirBase) > 0 && Number(d.theirBase) < r.value) {
      lines.push('Your calculation started from a vehicle value of ' + usd(Number(d.theirBase)) + ', which is ' +
        usd(r.value - Number(d.theirBase)) + ' below the market value shown below.', '');
    }
    lines.push(valueParagraph(r), '',
      'I renew my demand for ' + usd(totalOf(d)) + '. If you do not agree, please send the complete calculation behind your offer in writing, with the source of each figure, within 30 days.');
    return lines.concat(footer(d, 'comparable vehicle listings.')).join('\n');
  }

  function finalNotice(d) {
    const status = Number(d.theirOffer) > 0
      ? 'Your offer of ' + usd(Number(d.theirOffer)) + ' did not resolve the claim.'
      : 'As of today, I have not received a response.';
    return header(d).concat([
      'On ' + val(d.demandDate, '[date of first letter]') + ', I submitted a claim for the diminished value of my vehicle in the amount of ' + usd(totalOf(d)) + '. ' + status,
      '',
      'This is my final attempt to resolve the claim directly. If I do not receive payment of ' + usd(totalOf(d)) +
        ', or a written settlement offer I can accept, within 14 days of this letter, I intend to file in small claims court against your insured, ' +
        val(d.insuredName, '[at-fault driver]') + ', to recover this loss.',
    ], footer(d, 'copies of my previous letters.')).join('\n');
  }

  // A short, factual outline to read in small claims court. No legal citations: the judge
  // decides the law; the owner's job is to show what happened and what it cost.
  function courtScript(d) {
    const r = d.report, v = r.vehicle;
    const car = [v.year, v.make, v.model, v.trim].filter(Boolean).join(' ');
    const list = items(d);
    const lines = [
      'Your Honor, my name is ' + val(d.name, '[your name]') + '. On ' + val(d.accidentDate, '[date]') + ', ' + val(d.insuredName, '[the defendant]') +
        ' caused an accident that damaged my ' + car + '.' + (d.claimNo ? ' Their insurer, ' + val(d.insurer, '[insurer]') + ', handled it under claim ' + d.claimNo + '.' : ''),
      '',
      '1. The damage. ' + (d.repairCost ? 'The repairs cost ' + usd(Number(d.repairCost)) + '. ' : '') +
        ((d.structural || []).length ? (d.repairCost ? 'They' : 'The repairs') + ' included ' + d.structural.map(x => x.label.toLowerCase()).join(', ') + '. ' : '') +
        'Exhibit A is the repair estimate and final invoice, and Exhibit B is the photos.',
      '',
      '2. The lost value. ' + (r.valueSource === 'market'
        ? 'Before the accident my car was worth about ' + usd(r.value) + ': that is the median asking price of ' + r.market.found + ' comparable cars for sale near me, listed in Exhibit C. '
        : 'Before the accident my car was worth about ' + usd(r.value) + ', based on the valuation in Exhibit C. ') +
        'Now that the accident is on its history report, buyers pay less for it. I am asking for ' + usd(Number(d.demand)) + ' for that loss.',
    ];
    let n = 3;
    for (const [k, amt] of list.slice(1)) {
      const proof = k.startsWith('Loss of use') ? 'Exhibit D shows what a comparable rental car costs.' : 'Exhibit D has the receipts.';
      lines.push('', n + '. ' + k + ': ' + usd(amt) + '. ' + proof); n++;
    }
    lines.push('', n + '. What I tried. I wrote to the insurer on ' + val(d.demandDate, '[date of first letter]') + '. ' +
      (Number(d.theirOffer) > 0 ? 'They offered ' + usd(Number(d.theirOffer)) + ', which does not cover the loss. ' : 'The claim was not resolved. ') +
      'Exhibit E is our correspondence.',
      '', 'I ask the court for a judgment of ' + usd(totalOf(d)) + ', plus my filing costs. Thank you.');
    return lines.join('\n');
  }

  // Total loss: a counter-offer to the insurer's actual cash value (ACV) offer.
  function tlHeader(d) {
    const h = header(d);
    // A total loss can be a first-party claim, so don't assume an at-fault driver.
    h[5] = 'Re: Claim ' + val(d.claimNo, '[claim number]') + ' — Total loss valuation — Date of loss: ' + val(d.accidentDate, '[date]');
    return h;
  }
  function tlCounter(d) {
    const r = d.report, v = r.vehicle, offer = Number(r.offer) || 0;
    const market = r.valueSource === 'market' && r.value
      ? 'I found ' + r.market.found + ' comparable ' + [v.year, v.make, v.model].join(' ') + ' vehicles listed for sale within ' + r.market.radius +
        ' miles of ZIP ' + v.zip + ', with a median asking price of ' + usd(r.value) + '. The list is enclosed (Exhibit A).'
      : 'Comparable vehicles listed for sale near ZIP ' + v.zip + ' are enclosed (Exhibit A).';
    const gap = r.value && offer && r.value > offer ? ' Your offer is ' + usd(r.value - offer) + ' below that figure, before sales tax and fees.' : '';
    return tlHeader(d).concat([
      'Thank you for your total loss offer of ' + usd(offer) + ' for my ' + [v.year, v.make, v.model, v.trim].filter(Boolean).join(' ') + ' (' + Number(v.miles).toLocaleString('en-US') + ' miles). I do not accept it, because it is below the vehicle’s actual cash value.',
      '',
      market + gap,
      '',
      'Please send me:',
      '1. The complete valuation report used for your offer, including every comparable vehicle, its source, mileage, options and each adjustment.',
      '2. An explanation of any condition adjustment, with the inspection notes and photos it is based on.',
      '3. Confirmation that the settlement includes applicable sales tax, title and registration fees as required by my policy and state law.',
      '',
      'I ask that you revise the settlement to at least ' + usd(Math.max(r.value || 0, offer)) + ' plus applicable sales tax and fees, or explain in writing, with documentation, why a lower figure is correct.',
      '',
      'If we cannot agree, I reserve my right to invoke the appraisal provision of my policy, where it applies, and to file a complaint with my state’s department of insurance.',
      '',
      'Please respond in writing within 15 days.',
    ], footer(d, 'Exhibit A, comparable vehicle listings; photos of the vehicle before the loss, if available; maintenance and upgrade receipts.')).join('\n');
  }
  function tlAppraisal(d) {
    const r = d.report;
    return tlHeader(d).concat([
      'We have not been able to agree on the actual cash value of my vehicle. Your offer is ' + usd(Number(r.offer) || 0) + '; the market evidence I sent supports at least ' + usd(Math.max(r.value || 0, Number(r.offer) || 0)) + ' plus applicable sales tax and fees.',
      '',
      'I am invoking the appraisal provision of my policy. My appraiser is ' + val(d.appraiserName, '[name and contact of your appraiser]') + '. Please name your appraiser within the time the policy allows, so the two appraisers can work toward an agreed value and, if needed, select an umpire.',
      '',
      'Please confirm in writing that you received this request, and do not close the claim while the appraisal is pending.',
    ], footer(d, 'Copy of my previous counter-offer letter and its exhibits.')).join('\n');
  }


  // Claim copilot: the insurer replied with a reason. Each entry answers one common reason with facts and a
  // request for their evidence. No legal citations; where a point depends on the state, the letter asks
  // the insurer to show its basis in writing instead of asserting the law.
  const OBJ = [
    { key: '17c', for: 'dv', label: 'They used the 17c formula or “our formula”', re: /17\s*-?\s*c|mabry|our (formula|calculation|method)|standard formula|base loss|10\s*%\s*cap/i,
      text: d => ['You calculated your offer with the “17c” formula. That formula comes from a 2001 class-action settlement in Georgia (Mabry v. State Farm). It is a claims-handling method, not a measure of what my vehicle lost on the market:',
        '• It caps the loss at 10% of the vehicle’s value before any other factor is applied.',
        '• Its mileage factor cuts the loss to zero at 100,000 miles, whatever buyers actually pay.',
        '• It does not look at what buyers pay for comparable vehicles with an accident on record.',
        'My claim is based on the market evidence described below, not on a formula.'] },
    { key: 'notSold', for: 'dv', label: 'They say you have no loss unless you sell the car', re: /\b(sell|sold|sale of the vehicle|trade[- ]?in|traded)\b.*\b(loss|diminish|value)|until (you|the vehicle is) (sell|sold)|no (actual|realized|realised) loss|loss (is|has) not been realized/i,
      text: d => ['You stated that I have no loss unless I sell the vehicle. The loss is in the vehicle’s market value now: any buyer, dealer or lender looking at its history report today would value it lower than the same car without the accident. Keeping the car does not restore that value; it means I carry the loss for as long as I own it.',
        'If you rely on a specific policy provision or law that requires a sale before this loss is paid, please identify it in writing.'] },
    { key: 'appraisal', for: 'dv', label: 'They want a certified or professional appraisal', re: /apprais|certified|licensed|uspap|professional (opinion|valuation)|expert/i,
      text: d => ['You asked for a professional appraisal. My claim is supported by market evidence you can check yourself: the comparable vehicles listed in the enclosed exhibit, each with its price, mileage and location.',
        'Please identify which specific figure you dispute and the evidence behind your position. If you maintain that a certified appraisal is required, please confirm in writing whether you will reimburse its cost as part of this claim.'] },
    { key: 'repaired', for: 'dv', label: 'They say the car was fully or properly repaired', re: /(properly|fully|completely|correctly) (repaired|restored)|pre-?(loss|accident) condition|quality repair|repairs? (were|was) (completed|done)|no (structural|frame)/i,
      text: d => ['I do not dispute the quality of the repair. My claim is for the loss in market value that remains after a proper repair: the accident is now on the vehicle’s history report, and buyers pay less for a car with that record, however well it was fixed.'] },
    { key: 'mileage', for: 'dv', label: 'They say the car is too old or has too many miles', re: /high mileage|mileage|too old|age of the vehicle|older vehicle|over 100,?000|100k|depreciat/i,
      text: d => ['Age and mileage affect a car’s value, and the comparable vehicles I enclosed already have similar mileage and the same model year. They do not cancel the effect of the accident: buyers of cars like mine also pay less for one with an accident on record.'] },
    { key: 'lease', for: 'dv', label: 'They say leased cars don’t qualify', re: /lease|lessor|lessee|leasing company/i,
      text: d => ['You stated that the claim does not apply because the vehicle is leased. Under my lease I am responsible for the vehicle’s condition and value when it is returned or bought out, so the loss falls on me. [If you have it, add: “The lessor has authorized me in writing to pursue this claim; a copy is enclosed.”]',
        'If you rely on a specific policy provision or law to deny this claim for leased vehicles, please identify it in writing.'] },
    { key: 'notOwed', for: 'both', label: 'They say it isn’t covered or isn’t owed', re: /not (covered|owed|payable|recoverable|recogni[sz]ed|entitled)|do(es)? not (pay|cover|recogni[sz]e)|no (coverage|obligation)|outside the scope/i,
      text: d => ['You stated that this part of my claim is not covered or not owed. Please identify in writing the specific policy provision or law you rely on, so I can review it. Until then, I maintain my claim as stated.'] },
    { key: 'asking', for: 'both', label: 'They say listings are asking prices, not sales', re: /asking price|list(ed)? price|listings?|retail price|not (actual )?sales|dealer (ask|list)/i,
      text: d => ['You noted that my comparable vehicles show asking prices. They show what sellers in my area are asking today for vehicles like mine, which is the market I would have to buy in. I am open to considering transaction data: please send the sources, vehicles and figures you used, so we can compare like with like.'] },
    { key: 'prior', for: 'both', label: 'They mention prior damage or condition', re: /prior (damage|accident|loss)|previous (damage|accident)|pre-?existing|existing damage|condition (adjust|deduct)|wear and tear/i,
      text: d => ['You referred to prior damage or the vehicle’s condition. Please send the records, inspection notes and photos you rely on, and the dollar amount of each deduction. [If true, add: “My vehicle had no prior reported accidents, and I enclose maintenance records.”]'] },
    { key: 'valuation', for: 'tl', label: 'They rely on their valuation report (CCC, Mitchell, Audatex, J.D. Power)', re: /\bccc\b|mitchell|audatex|j\.?\s?d\.? power|valuation (report|tool|service|vendor)|market valuation/i,
      text: d => ['Your offer relies on a third-party valuation report. Please send me the complete report, including every comparable vehicle with its source, mileage, options, location and each adjustment applied to it. The comparable vehicles I enclosed are listed for sale near me today and support a higher actual cash value.'] },
    { key: 'taxFees', for: 'tl', label: 'Sales tax, title or fees are missing', re: /sales tax|\btax\b|title fee|registration|doc(ument)? fee|fees/i,
      text: d => ['Please confirm in writing whether the settlement includes sales tax, title and registration fees, and if not, the provision of my policy or state law you rely on to leave them out.'] },
    { key: 'final', for: 'both', label: 'They say the offer is final', re: /final offer|(is|our) final|not negotiable|non-?negotiable|best offer|will not (increase|revise|change)|unable to (increase|revise)|no further/i,
      text: d => ['You described your offer as final. I do not accept it. If you will not revise it, please send me in writing the full calculation behind your figure and the evidence for each part of it, so that I can decide on my next steps, which may include a complaint to my state’s department of insurance or, for a diminished value claim, small claims court.'] },
    { key: 'silence', for: 'both', label: 'They haven’t answered at all', re: /$^/,
      text: d => ['I have not received a substantive response to my letter of ' + val(d.demandDate, '[date of your letter]') + '. Please acknowledge this claim and respond in writing within 15 days. If I do not hear from you, I will file a complaint with my state’s department of insurance.'] },
  ];

  function objections(product) { return OBJ.filter(o => o.for === 'both' || o.for === (product === 'tl' ? 'tl' : 'dv')).map(o => ({ key: o.key, label: o.label })); }
  function detect(text, product) {
    const t = String(text || ''); if (!t.trim()) return [];
    return OBJ.filter(o => (o.for === 'both' || o.for === (product === 'tl' ? 'tl' : 'dv')) && o.re.test(t)).map(o => o.key);
  }

  function objReply(d) {
    const r = d.report, tl = r.product === 'tl', keys = (d.objKeys || []).filter(k => OBJ.some(o => o.key === k));
    const head = tl ? tlHeader(d) : header(d), off = Number(d.theirOffer) || 0;
    const lines = head.concat([
      'Thank you for your reply' + (d.replyDate ? ' of ' + d.replyDate : '') + ' regarding my claim.' + (off > 0 ? ' You offered ' + usd(off) + '. I do not accept that offer.' : ''),
      '',
    ]);
    if (!keys.length) lines.push('[Choose the reasons the insurer gave, and this letter will answer each one.]', '');
    for (const k of keys) { for (const p of OBJ.find(o => o.key === k).text(d)) lines.push(p); lines.push(''); }
    if (!keys.includes('silence')) {
      lines.push(tl ? (r.value ? 'The ' + r.market.found + ' comparable vehicles listed for sale near ZIP ' + r.vehicle.zip + ' have a median asking price of ' + usd(r.value) + '. The list is enclosed.' : 'Comparable vehicles listed for sale near me are enclosed.') : valueParagraph(r), '');
      lines.push(tl
        ? 'I ask that you revise the settlement to at least ' + usd(Math.max(r.value || 0, off)) + ' plus applicable sales tax and fees, or explain in writing, with documentation, why a lower figure is correct. If we cannot agree, I reserve my right to invoke the appraisal provision of my policy, where it applies.'
        : 'I renew my demand for ' + usd(totalOf(d)) + '. If you do not agree, please send me the complete calculation behind your offer, with the source of each figure.');
      lines.push('', 'Please respond in writing within 15 days.');
    }
    return lines.concat(footer(d, tl ? 'comparable vehicle listings; copies of my previous letters.' : 'comparable vehicle listings; copies of my previous letters.')).join('\n');
  }

  // The text that answers one reason, for the preview on the free pages.
  const replyLines = k => OBJ.find(o => o.key === k).text({ report: {} });

  const api = { replyLines, demand, counter, finalNotice, courtScript, items, totalOf, tlCounter, tlAppraisal, objReply, objections, detect };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DVLetters = api;
})(this);
