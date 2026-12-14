// Sell-ready kit: listing text, buyer answers and the buyer-facing repair proof PDF.
// Only states what the seller entered or ticked; anything unknown is left out or put in [brackets].
(function (root) {
  const usd = n => Number.isFinite(n) && n > 0 ? '$' + Math.round(n).toLocaleString('en-US') : '';
  const t = s => String(s == null ? '' : s).trim();
  const car = d => [d.year, d.make, d.model, d.trim].filter(Boolean).join(' ');
  const miles = d => d.miles ? Number(d.miles).toLocaleString('en-US') + ' miles' : '';

  function repairSentence(d) {
    const shop = t(d.shop);
    let s = 'It was fully repaired ' + (shop ? 'at ' + shop : 'at a professional body shop');
    if (d.cert) s += t(d.certBrand) ? ', a ' + t(d.certBrand) + '-certified shop' : ', a manufacturer-certified shop';
    if (d.oem) s += ', with factory (OEM) parts';
    s += '.';
    const checks = [];
    if (d.frame) checks.push('the frame and structure were measured to factory specs');
    if (d.calib) checks.push('the safety sensors and alignment were checked');
    if (checks.length) s += ' After the repair, ' + checks.join(' and ') + '.';
    if (t(d.warranty)) s += ' The shop gives a written warranty on the repair (' + t(d.warranty) + ').';
    return s;
  }
  function accidentSentence(d) {
    const what = t(d.what) || 'an accident', area = t(d.area), when = t(d.when);
    return (when ? 'In ' + when + ', the car' : 'The car') + ' was in ' + what + (area ? ', with damage to the ' + area : '') + '.';
  }
  function docs(d) {
    const l = [];
    if (d.invoice) l.push('the full repair invoice');
    if (d.frame) l.push('the frame measurement printout');
    if (d.calib) l.push('the alignment and sensor calibration records');
    if (t(d.warranty)) l.push('the shop’s repair warranty');
    if (d.photos) l.push('before and after photos');
    if (d.inspect) l.push('a recent independent inspection report');
    return l;
  }
  const join = l => l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];

  function listing(d) {
    const head = [car(d), miles(d), usd(d.price)].filter(Boolean).join(' – ');
    const out = [head, ''];
    if (t(d.notes)) out.push(t(d.notes), '');
    out.push('About the accident, up front: ' + accidentSentence(d) + ' ' + repairSentence(d) + ' It shows on the vehicle history report, so I’d rather you hear it from me first.', '');
    const dl = docs(d);
    if (dl.length) out.push('I can show you ' + join(dl) + '.', '');
    out.push(d.inspect ? 'You’re also welcome to have your own mechanic look at it.' : 'You’re welcome to take it to your mechanic for a pre-purchase inspection.');
    if (d.cleanValue) out.push('', 'It’s priced below similar cars with a clean history because of the accident record.');
    out.push('', '[Title status, e.g. clean title in my name]. [How to contact you and when the car can be seen].');
    return out.join('\n');
  }
  function shortPost(d) {
    const bits = [];
    if (d.oem) bits.push('OEM parts');
    if (d.cert) bits.push('certified shop');
    if (d.frame) bits.push('frame measured');
    if (d.invoice) bits.push('invoice available');
    return [car(d) + (miles(d) ? ', ' + miles(d) : '') + (usd(d.price) ? '. ' + usd(d.price) : '') + '.',
      'Accident on the history report' + (t(d.area) ? ' (' + t(d.area) + ')' : '') + ', professionally repaired' + (bits.length ? ': ' + bits.join(', ') : '') + '.',
      t(d.notes), 'Records available. Inspections welcome. [Contact].'].filter(Boolean).join(' ');
  }
  function qa(d) {
    const sev = d.damageKey;
    const frameA = d.frame ? 'The repair included structural work, and the frame was measured to factory specs afterwards. I have the printout.'
      : (sev === 'none' || sev === 'minor') ? 'The repair records list the work that was done. [Say whether any structural repair was needed.] You can see the invoice.'
      : 'The repair included structural work. [Add what the invoice says.] You’re welcome to have it inspected.';
    const pairs = [
      ['Has it been in an accident?', 'Yes. ' + accidentSentence(d) + ' ' + repairSentence(d)],
      ['Was there frame or structural damage?', frameA],
      ['Were factory parts used?', d.oem ? 'Yes, factory (OEM) parts. It’s on the invoice.' : '[Check the invoice: say which parts were OEM and which weren’t.]'],
      ['Can I see the repair records?', docs(d).length ? 'Yes: ' + join(docs(d)) + '.' : 'Yes. [List what you have, or ask the shop for a copy of the invoice.]'],
      ['Can my mechanic inspect it?', 'Yes, of course. Tell me when and where.' + (d.inspect ? ' I also have a recent independent inspection you can read.' : '')],
      ['Is the repair under warranty?', t(d.warranty) ? 'Yes, the shop’s written warranty: ' + t(d.warranty) + '. [Say whether it transfers to a new owner.]' : '[Ask the shop whether they gave a warranty and whether it transfers.]'],
      ['Why is it priced lower than others?', 'Because of the accident on the history report. Cars with an accident record sell for less, so it’s priced to reflect that, not because anything is wrong now.'],
      ['Any problems since the repair?', '[Answer honestly: warning lights, noises, alignment, anything that came back.]'],
      ['Is the title clean?', '[Say what your title says: clean, or branded (rebuilt, salvage) if it is.]'],
    ];
    return pairs.map(([q, a]) => 'Q: ' + q + '\nA: ' + a).join('\n\n');
  }

  // Buyer-facing PDF: facts the seller entered, estimate findings, photos and local listings. No pricing strategy.
  function buildPdf(o) {
    const { jsPDF } = root.jspdf; const clean = root.DVPdf ? root.DVPdf.clean : (x => String(x || ''));
    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 54, CW = W - M * 2;
    const INK = [16, 32, 28], MUT = [90, 104, 100], MINT = [214, 245, 232], ACC = [10, 122, 90];
    const d = o.sell, r = o.report, v = r.vehicle; let y = M;
    const need = h => { if (y + h > H - M - 20) { doc.addPage(); y = M; } };
    const para = (txt, size, opts) => { opts = opts || {}; size = size || 10.5;
      doc.setFont('helvetica', opts.bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor.apply(doc, opts.color || INK);
      for (const l of doc.splitTextToSize(clean(txt), CW)) { need(size * 1.4); doc.text(l, M, y + size * 0.9); y += size * 1.4; } };
    const h2 = txt => { need(48); y += 14; doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.setTextColor.apply(doc, INK); doc.text(clean(txt), M, y + 12); y += 20;
      doc.setDrawColor.apply(doc, ACC); doc.setLineWidth(1.2); doc.line(M, y, M + 36, y); y += 10; };
    const table = (head, body, cs) => { doc.autoTable({ startY: y, margin: { left: M, right: M, bottom: M + 20 }, head: [head.map(clean)], body: body.map(rw => rw.map(clean)),
      theme: 'grid', styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 5, textColor: INK, lineColor: [220, 228, 225] }, headStyles: { fillColor: MINT, textColor: INK, fontStyle: 'bold' }, columnStyles: cs || {} });
      y = doc.lastAutoTable.finalY + 8; };
    const yn = b => b ? 'Yes' : 'Not stated';

    doc.setFillColor.apply(doc, MINT); doc.rect(0, 0, W, 118, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor.apply(doc, ACC); doc.text('REPAIR AND CONDITION REPORT', M, 44);
    doc.setFontSize(22); doc.setTextColor.apply(doc, INK); doc.text(clean(car(d)), M, 74);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor.apply(doc, MUT);
    doc.text(clean([miles(d), d.vin ? 'VIN ' + d.vin : '', 'Prepared ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })].filter(Boolean).join('  |  ')), M, 96);
    y = 140;

    para('Prepared by the seller to give buyers the facts about this car’s accident and repair. Please check the original documents and feel free to have the car inspected.', 10.5, { color: MUT });
    h2('The accident and the repair');
    para(accidentSentence(d) + ' ' + repairSentence(d), 11);
    y += 4;
    table(['Item', 'Details'], [
      ['Accident date', t(d.when) || 'Not stated'], ['What happened', t(d.what) || 'Not stated'], ['Area repaired', t(d.area) || 'Not stated'],
      ['Repair shop', t(d.shop) || 'Not stated'], ['Shop certification', d.cert ? (t(d.certBrand) ? t(d.certBrand) + ' certified' : 'Manufacturer certified') : 'Not stated'],
      ['Factory (OEM) parts', yn(d.oem)], ['Frame / structural measurements', yn(d.frame)], ['Sensor calibration and alignment', yn(d.calib)],
      ['Repair warranty', t(d.warranty) || 'Not stated'], ['Independent inspection', yn(d.inspect)], ['Documents the seller can show', join(docs(d)) || 'Ask the seller'],
    ], { 0: { cellWidth: 190, fontStyle: 'bold' } });

    if (o.estimate && o.estimate.groups && o.estimate.groups.length) {
      h2('Work listed on the repair estimate');
      table(['Repair type', 'Lines from the estimate'], o.estimate.groups.map(g => [g.label, g.lines.slice(0, 4).join('\n')]), { 0: { cellWidth: 170, fontStyle: 'bold' } });
    }

    const photos = o.photos || [];
    if (photos.length) {
      h2('Photos');
      const gap = 14, colW = (CW - gap) / 2, boxH = 190;
      photos.forEach((ph, i) => {
        const col = i % 2; if (col === 0) need(boxH + 34);
        const k = Math.min(colW / ph.w, boxH / ph.h), w = ph.w * k, h = ph.h * k, x = M + col * (colW + gap);
        try { doc.addImage(ph.src, 'JPEG', x + (colW - w) / 2, y + (boxH - h) / 2, w, h); } catch (e) {}
        doc.setDrawColor(220, 228, 225); doc.setLineWidth(0.6); doc.rect(x, y, colW, boxH);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor.apply(doc, MUT);
        doc.text(doc.splitTextToSize(clean((i + 1) + '. ' + (ph.caption || 'Photo') + (ph.date ? ' (' + ph.date + ')' : '')), colW).slice(0, 2), x, y + boxH + 12);
        if (col === 1 || i === photos.length - 1) y += boxH + 34;
      });
    }

    const comps = (r.market && r.market.comps) || [];
    if (comps.length) {
      h2('Similar cars for sale nearby');
      para('Asking prices of similar ' + [v.year, v.make, v.model].join(' ') + ' listings near ZIP ' + v.zip + (r.market.cleanTitle === false ? '' : ', with clean histories') + '. Asking prices, not sale prices.', 9.5, { color: MUT });
      table(['Listing', 'Location', 'Mileage', 'Asking price'], comps.slice(0, 8).map(c => [c.heading, c.location || '', c.miles ? Number(c.miles).toLocaleString('en-US') : '', usd(c.price)]),
        { 2: { halign: 'right' }, 3: { halign: 'right' } });
    }

    h2('Seller’s statement');
    para('To the best of my knowledge, the information in this report is accurate. The accident described above appears on the vehicle’s history report. I have not hidden any other accident or damage that I know of.', 10.5);
    y += 26; need(40); doc.setDrawColor(150, 160, 158); doc.line(M, y, M + 220, y); doc.line(M + 260, y, M + 400, y);
    doc.setFontSize(9); doc.setTextColor.apply(doc, MUT); doc.text('Seller signature', M, y + 12); doc.text('Date', M + 260, y + 12);

    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor.apply(doc, MUT);
      doc.text(doc.splitTextToSize('Information provided by the seller and prepared with Divi Copilot AI, a self-help tool. Divi Copilot AI did not inspect the vehicle and does not guarantee its condition. Verify with the original documents and an independent inspection.', CW - 70), M, H - 34);
      doc.text('Page ' + i + ' of ' + pages, W - M, H - 34, { align: 'right' });
    }
    return doc;
  }

  const api = { listing, shortPost, qa, buildPdf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DVSell = api;
})(typeof window !== 'undefined' ? window : globalThis);
