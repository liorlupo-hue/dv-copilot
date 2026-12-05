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

  function demand(d) {
    const repaired = d.repairCost ? 'Repairs costing ' + usd(Number(d.repairCost)) + ' have been completed.' : 'Repairs have been completed.';
    return header(d).concat([
      'I am making a claim for the diminished value of my vehicle, which was damaged in the accident on ' + val(d.accidentDate, '[date]') +
        ' caused by your insured, ' + val(d.insuredName, '[at-fault driver]') + '.',
      '',
      repaired + ' Even after repair, the accident appears on the vehicle’s history, and the car is worth less on the resale market than it was before the accident. This loss in market value is part of the damage your insured caused.',
      '',
      valueParagraph(d.report),
      '',
      'Demand. I request payment of ' + usd(Number(d.demand)) + ' for the diminished value of my vehicle.',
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
      'I renew my demand for ' + usd(Number(d.demand)) + '. If you do not agree, please send the complete calculation behind your offer in writing, with the source of each figure, within 30 days.');
    return lines.concat(footer(d, 'comparable vehicle listings.')).join('\n');
  }

  function finalNotice(d) {
    const status = Number(d.theirOffer) > 0
      ? 'Your offer of ' + usd(Number(d.theirOffer)) + ' did not resolve the claim.'
      : 'As of today, I have not received a response.';
    return header(d).concat([
      'On ' + val(d.demandDate, '[date of first letter]') + ', I submitted a claim for the diminished value of my vehicle in the amount of ' + usd(Number(d.demand)) + '. ' + status,
      '',
      'This is my final attempt to resolve the claim directly. If I do not receive payment of ' + usd(Number(d.demand)) +
        ', or a written settlement offer I can accept, within 14 days of this letter, I intend to file in small claims court against your insured, ' +
        val(d.insuredName, '[at-fault driver]') + ', to recover this loss.',
    ], footer(d, 'copies of my previous letters.')).join('\n');
  }

  const api = { demand, counter, finalNotice };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DVLetters = api;
})(this);
