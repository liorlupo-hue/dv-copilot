// "Look inside": shows pages of the paid report with the visitor's own numbers, next to the free result.
// Letters come from the same templates as the report (letters.js, sell.js). Sample listings are labeled as samples.
//   dvPreview(el, { kind: 'dv'|'tl'|'sk', ...numbers })   call again whenever the numbers change
(function () {
  var es = document.documentElement.lang === 'es', usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var T = es ? {
    proof: 'Pruebas', letter: 'Su carta', reply: 'Sus respuestas', court: 'Plan B', counter: 'Su carta', clause: 'Plan B', listing: 'Su anuncio', qa: 'Compradores',
    proofT: 'Los carros que prueban su cifra', proofD: 'Buscamos carros como el suyo en venta cerca de usted. Cada uno lleva su enlace, para que el ajustador pueda verificarlo.',
    proofTag: 'Ejemplo: 2022 Toyota Camry, Dallas', more: '+ 32 más. Su informe muestra los de su carro y su zona.',
    letterT: 'La carta, con su cifra ya escrita', letterD: 'Usted la revisa, la firma y la envía. Está en inglés porque va a una aseguradora de EE. UU.', yours: 'Con sus números', rec: 'Con sus registros',
    replyT: 'Qué contestar cuando digan que no', replyD: 'Toque una excusa para ver el comienzo de su respuesta (en inglés).', adj: 'Ajustador', you: 'Usted',
    courtT: 'Si no pagan: reclamos menores', courtD: 'Su límite, su plazo, las pruebas que debe llevar y un guion para leerle al juez.',
    clauseT: 'Si no ceden: la cláusula de tasación', clauseD: 'Una carta que pide un tasador independiente, si su póliza lo permite.',
    listT: 'Un anuncio honesto, listo para publicar', listD: 'En inglés. Marque arriba los registros que tiene y verá cómo cambia.',
    qaT: 'Respuestas para los compradores', qaD: 'Lo que preguntarán sobre el accidente, con respuestas basadas en sus registros (en inglés).',
    rest: 'El texto completo está en su informe', restSk: 'El texto completo está en su kit', mi: 'mi'
  } : {
    proof: 'Proof', letter: 'Your letter', reply: 'Your replies', court: 'Plan B', counter: 'Your letter', clause: 'Plan B', listing: 'Your listing', qa: 'Buyers ask',
    proofT: 'The cars that back up your number', proofD: 'We find cars like yours for sale near you. Each one is linked, so the adjuster can check it.',
    proofTag: 'Sample: 2022 Toyota Camry, Dallas', more: '+ 32 more. Your report shows the ones for your car and area.',
    letterT: 'The letter, with your number in it', letterD: 'You review it, sign it and send it.', yours: 'With your numbers', rec: 'From your records',
    replyT: 'What to say when they say no', replyD: 'Tap an excuse to see how your reply starts.', adj: 'Adjuster', you: 'You',
    courtT: 'If they won’t pay: small claims', courtD: 'Your limit, your deadline, the exhibits to bring and a script to read to the judge.',
    clauseT: 'If they won’t move: the appraisal clause', clauseD: 'A letter that asks for an independent appraiser, where your policy allows it.',
    listT: 'An honest listing, ready to post', listD: 'Tick the records you have above and watch it change.',
    qaT: 'Answers for your buyers', qaD: 'What they will ask about the accident, answered from your records.',
    rest: 'The full text is in your report', restSk: 'The full text is in your kit', mi: 'mi'
  };
  var CARS = [['Dallas, TX', 26110, 24990], ['Plano, TX', 31840, 25450], ['Irving, TX', 35200, 23988], ['Frisco, TX', 19950, 26200], ['Arlington, TX', 29400, 24700]];
  var EXC = {
    dv: [['17c', 'Our offer is based on the 17c formula.'], ['notSold', 'You haven’t sold the car, so there’s no loss.'], ['repaired', 'The car was fully repaired.'], ['final', 'This is our final offer.']],
    tl: [['valuation', 'Our valuation report supports this offer.'], ['asking', 'Those are asking prices, not sales.'], ['prior', 'We deducted for prior condition.'], ['final', 'This is our final offer.']]
  };
  var TABS = { dv: ['letter', 'reply', 'proof', 'court'], tl: ['counter', 'reply', 'proof', 'clause'], sk: ['listing', 'qa'] };

  // Marks dollar amounts, so the visitor spots their own number at once.
  function paper(lines, tag, rest) {
    var w = h('div', 'pv-paper'); if (tag) w.append(h('span', 'pv-tag', tag));
    var b = h('div', 'pv-txt'); lines.filter(function (x) { return x && x.trim(); }).forEach(function (l) {
      var p = h('p'); l.split(/(\$\d[\d,]*)/).forEach(function (s, i) { if (i % 2) p.append(h('mark', '', s)); else p.append(s); }); b.append(p); });
    w.append(b, h('span', 'pv-rest', rest)); return w;
  }
  function body(text, from, n) { var a = text.split('\n'), i = a.findIndex(function (l) { return l.indexOf(from) === 0; }); return a.slice(Math.max(0, i)).filter(function (l) { return l.trim(); }).slice(0, n); }

  var P = {
    proof: function () { var w = h('div', 'pv-paper'); w.append(h('span', 'pv-tag', T.proofTag)); var t = h('table'); CARS.forEach(function (c) { var r = h('tr'); r.append(h('td', '', c[0]), h('td', '', c[1].toLocaleString('en-US') + ' ' + T.mi), h('td', '', usd(c[2]) + ' ↗')); t.append(r); }); w.append(t, h('p', 'pv-more', T.more)); return w; },
    letter: function (d, L) { var t = L.demand({ demand: d.mid, report: { value: d.value, valueSource: 'owner', vehicle: {} } }).split('\n'); return paper([t.find(function (l) { return /^Repairs have been/.test(l); })].concat(body(t.join('\n'), 'Demand.', 2)), T.yours, T.rest); },
    court: function (d, L) { return paper(L.courtScript({ demand: d.mid, report: { value: d.value, valueSource: 'owner', vehicle: {} } }).split('\n').filter(function (l) { return /^(Your Honor|2\.|I ask)/.test(l); }).map(function (l) { return l.replace(/\s{2,}/g, ' ').replace('damaged my .', 'damaged my car.'); }), T.yours, T.rest); },
    counter: function (d, L) { var g = d.fair - d.offer; return paper(['Thank you for your total loss offer of ' + usd(d.offer) + '. I do not accept it, because it is below the vehicle’s actual cash value.', 'Comparable vehicles have a median asking price of ' + usd(d.fair) + '.' + (g > 0 ? ' Your offer is ' + usd(g) + ' below that figure, before sales tax and fees.' : ''), 'Please send me the complete valuation report used for your offer, including every comparable vehicle…'], T.yours, T.rest); },
    clause: function (d, L) { return paper(body(L.tlAppraisal({ report: { offer: d.offer, value: d.fair, vehicle: {} } }), 'We have not', 2), T.yours, T.rest); },
    reply: function (d, L, st) {
      var w = h('div'), c = h('div', 'pv-ex'), out = h('div', 'pv-chat');
      function show(k) { [].forEach.call(c.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); st.ex = k; out.textContent = '';
        var q = EXC[d.kind].find(function (x) { return x[0] === k; })[1], a = h('div', 'pv-b them'), y = h('div', 'pv-b me'); a.append(h('small', '', T.adj), q);
        y.append(h('small', '', T.you)); L.replyLines(k).slice(0, k === '17c' ? 3 : 1).forEach(function (l) { y.append(h('p', '', l)); }); out.append(a, y, h('span', 'pv-rest', T.rest)); }
      EXC[d.kind].forEach(function (x) { var b = h('button', '', '“' + x[1] + '”'); b.type = 'button'; b.dataset.k = x[0]; b.addEventListener('click', function () { show(x[0]); window.dvTrack && dvTrack('pv-excuse', true); }); c.append(b); });
      w.append(c, out); show(st.ex || EXC[d.kind][0][0]); return w; },
    listing: function (d, L, st, S) { return paper(S.listing(d.sell).split('\n').slice(2), T.rec, T.restSk); },
    qa: function (d, L, st, S) { return paper(S.qa(d.sell).split('\n\n').filter(function (x) { return !/\[/.test(x); }).slice(0, 4).join('\n').split('\n'), T.rec, T.restSk); }
  };
  var HEAD = { proof: ['proofT', 'proofD'], letter: ['letterT', 'letterD'], counter: ['letterT', 'letterD'], reply: ['replyT', 'replyD'], court: ['courtT', 'courtD'], clause: ['clauseT', 'clauseD'], listing: ['listT', 'listD'], qa: ['qaT', 'qaD'] };

  window.dvPreview = function (el, d) {
    if (!el) return; var L = window.DVLetters, S = window.DVSell, tabs = TABS[d.kind], st = el._st || (el._st = { tab: tabs[0] });
    if ((d.kind === 'dv' && !(d.mid > 0)) || (d.kind === 'tl' && !(d.fair > 0 && d.offer > 0))) { el.hidden = true; return; } el.hidden = false;
    function pane() { var p = el._pane; p.textContent = ''; p.append(h('h4', '', T[HEAD[st.tab][0]]), h('p', 'pv-d', T[HEAD[st.tab][1]]), P[st.tab](d, L, st, S)); p.setAttribute('aria-labelledby', el.id + '-' + st.tab); }
    function mark() { [].forEach.call(el._bar.children, function (b) { var on = b.dataset.t === st.tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }); }
    if (!el._bar) {
      el.classList.add('pv-in'); var bar = el._bar = h('div', 'pv-tabs'); bar.setAttribute('role', 'tablist');
      tabs.forEach(function (t) { var b = h('button', '', T[t]); b.type = 'button'; b.dataset.t = t; b.id = el.id + '-' + t; b.setAttribute('role', 'tab'); b.addEventListener('click', function () { st.tab = t; mark(); el._show(); window.dvTrack && dvTrack('pv-' + d.kind + '-' + t, true); }); bar.append(b); });
      bar.addEventListener('keydown', function (e) { var i = tabs.indexOf(st.tab), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -9; if (n === -9) return; e.preventDefault(); var b = bar.children[(n + tabs.length) % tabs.length]; b.click(); b.focus(); });
      el._pane = h('div', 'pv-pane'); el._pane.setAttribute('role', 'tabpanel'); el.append(bar, el._pane);
    }
    el._show = pane; mark(); pane();
  };
})();
