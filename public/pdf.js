// Builds the downloadable PDF value report from the report data and the owner's form entries.
// Loaded on demand; needs vendor/jspdf.umd.min.js and vendor/jspdf.plugin.autotable.min.js.
(function (root) {
  // The built-in PDF fonts cover Latin-1 only, so swap typographic characters for plain ones.
  const clean = s => String(s == null ? '' : s)
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
    .replace(/•/g, '-').replace(/…/g, '...').replace(/→/g, '->').replace(/[^\x00-\xff]/g, '');
  const usd = n => Number.isFinite(n) ? '$' + Math.round(n).toLocaleString('en-US') : '-';

  function build(o) {
    const { jsPDF } = root.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 54, CW = W - M * 2;
    const INK = [16, 32, 28], MUT = [90, 104, 100], MINT = [214, 245, 232], ACC = [10, 122, 90];
    let y = M;
    const r = o.report, v = r.vehicle, TL = r.product === 'tl';

    const need = h => { if (y + h > H - M - 20) { doc.addPage(); y = M; } };
    const para = (t, size, opts) => {
      opts = opts || {};
      doc.setFont('helvetica', opts.bold ? 'bold' : 'normal'); doc.setFontSize(size || 10.5);
      doc.setTextColor.apply(doc, opts.color || INK);
      const lines = doc.splitTextToSize(clean(t), opts.width || CW), lh = (size || 10.5) * 1.4;
      for (const l of lines) { need(lh); doc.text(l, opts.x || M, y + size * 0.9 || y + 9); y += lh; }
    };
    const h2 = t => {
      need(48); y += 14;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.setTextColor.apply(doc, INK);
      doc.text(clean(t), M, y + 12); y += 20;
      doc.setDrawColor.apply(doc, ACC); doc.setLineWidth(1.2); doc.line(M, y, M + 36, y); y += 10;
    };
    const table = (head, body, colStyles) => {
      doc.autoTable({ startY: y, margin: { left: M, right: M, bottom: M + 20 }, head: [head.map(clean)], body: body.map(rw => rw.map(clean)),
        theme: 'grid', styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 5, textColor: INK, lineColor: [220, 228, 225] },
        headStyles: { fillColor: MINT, textColor: INK, fontStyle: 'bold' }, columnStyles: colStyles || {} });
      y = doc.lastAutoTable.finalY + 8;
    };

    // Cover band
    doc.setFillColor.apply(doc, MINT); doc.rect(0, 0, W, 118, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor.apply(doc, ACC); doc.text('DV COPILOT', M, 44);
    doc.setFontSize(22); doc.setTextColor.apply(doc, INK); doc.text(TL ? 'Total Loss Value Report' : 'Diminished Value Report', M, 74);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor.apply(doc, MUT);
    doc.text(clean('Order ' + String(r.orderId).slice(-8) + '  |  Prepared ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })), M, 96);
    y = 146;

    para([v.year, v.make, v.model, v.trim].filter(Boolean).join(' '), 16, { bold: true });
    y += 2;
    table(['Detail', ''], [
      ['Mileage', Number(v.miles).toLocaleString('en-US') + ' miles'],
      ['VIN', o.form.vin || v.vin || 'Not entered'],
      ['State / ZIP', r.state + ' / ' + v.zip],
      ...(TL ? [['Insurer’s total loss offer', usd(Number(r.offer) || 0)]] : [['Damage level', r.damage.label], ['At fault', r.fault === 'no' ? 'The other driver' : 'Shared or unclear']]),
      ['Accident date', o.form.accidentDate || 'Not entered'],
      ['Insurer / claim no.', [o.form.insurer, o.form.claimNo].filter(Boolean).join(' / ') || 'Not entered'],
    ], { 0: { cellWidth: 150, fontStyle: 'bold' } });
    para(TL ? 'A total loss is settled at the car’s actual cash value: what it was worth just before the loss, usually plus applicable sales tax and fees.' : r.eligibility.title + '. ' + r.eligibility.detail, 10.5);
    const ph0 = (o.photos || [])[0];
    if (ph0) {
      need(170); const k = Math.min(CW / ph0.w, 150 / ph0.h), w = ph0.w * k, h = ph0.h * k;
      try { doc.addImage(ph0.src, 'JPEG', M, y + 4, w, h); } catch (e) {}
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, MUT);
      doc.text(clean('Photo B1: ' + (ph0.caption || 'damage to the vehicle') + '. All photos are in Exhibit B.'), M, y + h + 16); y += h + 26;
    }

    h2('The numbers');
    const f = r.formula17c;
    const src = r.valueSource === 'market' ? 'Median asking price of ' + r.market.found + ' comparable' + (r.market.cleanTitle === false ? '' : ' clean-title') + ' listings within ' + r.market.radius + ' miles.'
      : 'Value entered by the owner. Back it up with a Kelley Blue Book or NADA printout.';
    const rows = TL ? [
      ['Market value of cars like yours', r.valueSource === 'market' ? usd(r.value) : '-', r.valueSource === 'market' ? src : 'Too few comparable listings were found near you.'],
      ['Insurer’s total loss offer', usd(Number(r.offer) || 0), 'Before your deductible, if any.'],
      ...(r.valueSource === 'market' && r.value > (Number(r.offer) || 0) ? [['Gap to market', usd(r.value - Number(r.offer)), 'Before sales tax, title and registration fees.']] : []),
    ] : [
      ['Pre-accident market value', usd(r.value), src],
      ...(r.claim ? [['What you can likely claim', 'About ' + usd(r.claim.mid), 'Likely range ' + usd(r.claim.low) + ' to ' + usd(r.claim.high) + ' (' + Math.round(r.claim.pctLow * 100) + '-' + Math.round(r.claim.pctHigh * 100) + '% of value, typical resale loss for this damage level)' + (r.formula17c ? '. About ' + usd(r.claim.mid - r.formula17c.offer) + ' more than the 17c offer.' : '')]] : []),
      ['Likely insurer offer (17c formula)', f ? usd(f.offer) : '-', f ? usd(r.value) + ' x 10% = ' + usd(f.base) + ', x ' + f.damageMultiplier.toFixed(2) + ' damage x ' + f.mileageMultiplier.toFixed(2) + ' mileage' + (f.capped ? ', limited to $3,000 in Michigan' : '') : ''],
    ];
    if (!TL && o.items.length && o.total > 0) {
      for (const [k, n] of o.items) rows.push([k, usd(n), '']);
      rows.push(['Your total claim', usd(o.total), 'Treat the 17c figure as the floor, not your ask.']);
    }
    table(['Item', 'Amount', 'How it was worked out'], rows, { 0: { cellWidth: 150, fontStyle: 'bold' }, 1: { cellWidth: 80, halign: 'right' } });

    // Value-loss chart: before, after, the insurer's 17c offer, and the likely claim.
    if (!TL && r.value && r.claim) {
      need(190); y += 6;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor.apply(doc, INK); doc.text('How much value the car lost', M, y + 10); y += 22;
      const after = r.value - r.claim.mid, lw = 190, bw = CW - lw - 70, WARN = [154, 58, 0];
      const rowsV = [['Market value before the accident', r.value, INK, 0], ['Likely value now (accident on record)', after, [150, 158, 155], r.claim.mid]];
      if (f) rowsV.push(['Insurer\'s likely 17c offer', f.offer, [214, 140, 96], 0]);
      rowsV.push(['What you can likely claim', r.claim.mid, ACC, 0]);
      for (const [label, amt, col, loss] of rowsV) {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, INK); doc.text(clean(label), M, y + 11);
        doc.setFillColor(238, 242, 240); doc.rect(M + lw, y, bw, 16, 'F');
        doc.setFillColor.apply(doc, col); doc.rect(M + lw, y, Math.max(2, bw * amt / r.value), 16, 'F');
        if (loss) { doc.setFillColor.apply(doc, WARN); doc.rect(M + lw + bw * amt / r.value, y, bw * loss / r.value, 16, 'F'); }
        doc.setFont('helvetica', 'bold'); doc.text(usd(amt), W - M, y + 11, { align: 'right' });
        y += 24;
      }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, MUT);
      doc.text(clean('Orange: about ' + usd(r.claim.mid) + ' of lost value (' + Math.round(r.claim.pctLow * 100) + '-' + Math.round(r.claim.pctHigh * 100) + '% of value, typical for ' + r.damage.label.toLowerCase() + ').'), M, y + 4);
      y += 14;
    }

    const comps = (r.market && r.market.comps) || [];
    h2(TL ? 'Comparable cars for sale (Exhibit A)' : 'Comparable listings (Exhibit C)');
    if (comps.length) {
      para(r.market.found + ' used ' + [v.year, v.make, v.model].join(' ') + ' listings' + (r.market.cleanTitle === false ? '' : ' with clean titles') + (r.market.anyMileage ? ' (any mileage)' : '') + ' near ' + v.zip + '. Asking prices, not completed sales.', 10, { color: MUT });
      table(['Listing', 'Location', 'Mileage', 'Asking price'], comps.map(c => [c.heading + (c.url ? '\n' + c.url : ''), c.location || '', c.miles ? Number(c.miles).toLocaleString('en-US') : '', usd(c.price)]),
        { 0: { cellWidth: 230 }, 2: { halign: 'right' }, 3: { halign: 'right' } });
    } else para('Too few comparable listings were found near you, so this value report uses the value you entered. Attach a Kelley Blue Book or NADA valuation as Exhibit C.', 10.5);

    if (!TL && o.estimate && o.estimate.groups && o.estimate.groups.length) {
      h2('Repair estimate findings');
      para('Your estimate suggests: ' + o.estimate.levelText + '. Quote these lines if the insurer rates the damage lower.', 10.5);
      table(['Repair type', 'Lines from your estimate'], o.estimate.groups.map(g => [g.label + ' (' + g.lines.length + ')', g.lines.slice(0, 3).join('\n')]), { 0: { cellWidth: 160, fontStyle: 'bold' } });
    }

    const photos = o.photos || [];
    if (photos.length) {
      h2('Photos of the damage (Exhibit B)');
      const gap = 14, colW = (CW - gap) / 2, boxH = 190;
      photos.forEach((ph, i) => {
        const col = i % 2;
        if (col === 0) need(boxH + 34);
        const k = Math.min(colW / ph.w, boxH / ph.h), w = ph.w * k, h = ph.h * k, x = M + col * (colW + gap);
        try { doc.addImage(ph.src, 'JPEG', x + (colW - w) / 2, y + (boxH - h) / 2, w, h); } catch (e) {}
        doc.setDrawColor(220, 228, 225); doc.setLineWidth(0.6); doc.rect(x, y, colW, boxH);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor.apply(doc, MUT);
        doc.text(doc.splitTextToSize(clean('B' + (i + 1) + '. ' + (ph.caption || 'Damage photo') + (ph.date ? ' (' + ph.date + ')' : '')), colW).slice(0, 2), x, y + boxH + 12);
        if (col === 1 || i === photos.length - 1) y += boxH + 34;
      });
    }

    h2(TL ? 'Counter-offer letter' : 'Demand letter');
    para(TL ? 'Fill in anything in [brackets], sign it, and send it to the adjuster with the list of comparable cars (Exhibit A).' : 'Fill in anything in [brackets], sign it, and send it by certified mail or email with Exhibits A to D.', 10, { color: MUT });
    y += 6;
    doc.setFont('times', 'normal');
    for (const block of clean(o.letter).split('\n')) {
      const lines = block ? doc.splitTextToSize(block, CW) : [''];
      for (const l of lines) { need(15); doc.setFont('times', 'normal'); doc.setFontSize(11); doc.setTextColor.apply(doc, INK); doc.text(l, M, y + 10); y += 15; }
    }

    h2('Next steps');
    const steps = TL ? [
      'Ask the adjuster for the full valuation report (often from CCC, Mitchell or Audatex) and compare its comparables and adjustments with this list.',
      'Send the counter-offer letter with the comparable listings. Ask for sales tax, title and registration fees where your state and policy require them.',
      'If they won’t move, invoke the appraisal provision of your policy (letter 2 in your online report), or file a complaint with your state’s department of insurance.',
    ] : [
      'Send the demand letter with the repair estimate (A), photos (B), this list of comparables (C) and receipts (D).',
      'Give the insurer 30 days to reply. If the offer is low, use the counter-offer letter in your online value report.',
      'If there is still no fair offer, send the final notice, then file in small claims court.',
    ];
    if (o.court && !TL) steps.push(o.court);
    steps.forEach((s, i) => para((i + 1) + '. ' + s, 10.5));
    if (o.link) { y += 4; para('Your online value report (letters, estimate checker, tracker): ' + o.link, 9.5, { color: MUT }); }

    // Footer on every page
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor.apply(doc, MUT);
      doc.text(doc.splitTextToSize('Divi Copilot AI provides information and self-help tools and does not file or handle claims. It is not a law firm, insurer, public adjuster or licensed appraiser, and nothing here is legal advice. Asking prices are listed prices, not completed sales.', CW - 60), M, H - 34);
      doc.text('Page ' + i + ' of ' + pages, W - M, H - 34, { align: 'right' });
    }
    return doc;
  }

  const api = { build, clean };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DVPdf = api;
})(typeof window !== 'undefined' ? window : globalThis);
