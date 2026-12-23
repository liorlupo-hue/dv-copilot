// Visual layer shared by the free checks (English and Spanish). No dependencies, no data leaves the page.
//   dvViz.steps(el, d)   how the 17c formula cuts the number, next to the likely claim
//   dvViz.tl(el, d)      total loss offer against comparable cars on one price line
//   dvViz.car(select)    tap the damaged parts of a car to set the damage level
//   dvViz.map(el)        what each state allows, tap a state for the short answer
(function () {
  var es = document.documentElement.lang === 'es';
  var usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function s(tag, at) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); return e; }

  var T = es ? {
    stepsH: 'Cómo la fórmula 17c recorta su dinero', claim: 'Lo que suele perder su carro', cap: 'Tope del 10% del valor', dmg: 'Por daño × ', mile: 'Por millaje × ', mi: 'Tope de Michigan', left: 'Eso es lo que ofrecen',
    stepsN: 'Cada paso baja la cifra. Ninguno mira lo que pagan los compradores.', stepsZ: 'Con 100,000 millas o más, la fórmula da $0, aunque su carro sí haya perdido valor.',
    carH: 'Toque las partes dañadas', carS: 'o elija el nivel en la lista', front: 'FRENTE', frame: 'Chasis doblado o soldado', bags: 'Se abrieron las bolsas de aire', paint: 'Solo rayones o pintura', clear: 'Borrar', set: 'Nivel: ',
    lv: { '1': 'grave', '0.75': 'mayor', '0.5': 'moderado', '0.25': 'menor', '0': 'solo cosmético' }, setN: '. El estimado del taller tiene la última palabra.',
    z: ['Parachoques delantero', 'Capó', 'Techo', 'Maletero', 'Parachoques trasero', 'Guardafango delantero derecho', 'Puertas del lado derecho', 'Panel trasero derecho', 'Guardafango delantero izquierdo', 'Puertas del lado izquierdo', 'Panel trasero izquierdo']
  } : {
    stepsH: 'How the 17c formula shrinks your money', claim: 'What cars like yours typically lose', cap: 'Capped at 10% of value', dmg: 'Cut for damage × ', mile: 'Cut for mileage × ', mi: 'Michigan cap', left: 'That’s what they offer',
    stepsN: 'Each step cuts the number. None of them looks at what buyers actually pay.', stepsZ: 'At 100,000 miles or more the formula pays $0, even though your car did lose value.',
    carH: 'Tap what was damaged', carS: 'or pick the level from the list', front: 'FRONT', frame: 'Frame bent or welded', bags: 'Airbags went off', paint: 'Only scratches or paint', clear: 'Clear', set: 'Level: ',
    lv: { '1': 'severe', '0.75': 'major', '0.5': 'moderate', '0.25': 'minor', '0': 'cosmetic only' }, setN: '. Your repair estimate has the final word.',
    z: ['Front bumper', 'Hood', 'Roof', 'Trunk', 'Rear bumper', 'Right front fender', 'Right doors', 'Right rear panel', 'Left front fender', 'Left doors', 'Left rear panel']
  };

  /* ---------- 17c steps ---------- */
  function steps(el, d) {
    if (!el) return;
    if (d.blocked || !d.value) { el.hidden = true; return; }
    el.hidden = false;
    var cap = d.value * 0.10, a2 = cap * d.dmg, a3 = a2 * d.mult, max = Math.max(d.hi, cap) || 1;
    var rows = [[T.claim, d.lo, d.hi, 'claim'], [T.cap, 0, cap, 'cut'], [T.dmg + d.dmg.toFixed(2), 0, a2, 'cut'], [T.mile + d.mult.toFixed(2), 0, a3, 'cut']];
    if (d.offer < a3 - 1) rows.push([T.mi, 0, d.offer, 'cut']);
    if (el.children.length !== rows.length + 2) {
      el.textContent = ''; el.className = 'vz-steps'; el.append(h('h3', '', T.stepsH));
      rows.forEach(function (r) { var x = h('div', 'vz-r ' + r[3]); var t = h('div', 'vz-l'); t.append(h('span'), h('b')); var b = h('div', 'vz-t'); b.append(h('i', 'was'), h('i', 'bar')); x.append(t, b); el.append(x); });
      el.append(h('p', 'vz-n'));
    }
    rows.forEach(function (r, i) {
      var x = el.children[i + 1], last = i === rows.length - 1, prev = i > 1 ? rows[i - 1][2] : 0;
      x.querySelector('span').textContent = r[0]; x.classList.toggle('last', last);
      x.querySelector('b').textContent = r[3] === 'claim' ? usd(r[1]) + '–' + usd(r[2]) : usd(r[2]);
      x.querySelector('.bar').style.width = Math.max(r[2] / max * 100, 0.8) + '%';
      if (r[3] === 'claim') x.querySelector('.bar').style.setProperty('--lo', (r[1] / r[2] * 100) + '%');
      x.querySelector('.was').style.width = (prev / max * 100) + '%';
    });
    el.lastChild.textContent = d.mult === 0 ? T.stepsZ : T.stepsN;
  }

  /* ---------- total loss price line ---------- */
  function tl(el, d) {
    if (!el) return;
    if (!d.offer || d.comps.length < 2) { el.hidden = true; return; }
    el.hidden = false; el.textContent = ''; el.className = 'vz-line';
    var all = d.comps.concat(d.offer), lo = Math.min.apply(0, all), hi = Math.max.apply(0, all), pad = Math.max((hi - lo) * 0.12, 200); lo -= pad; hi += pad;
    var x = function (v) { return Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)); };
    el.append(h('h3', '', 'Their offer against real asking prices'));
    var tr = h('div', 'tr'); tr.setAttribute('role', 'img'); tr.setAttribute('aria-label', 'Offer ' + usd(d.offer) + '. Comparable cars: ' + d.comps.map(usd).join(', ') + '. Middle price ' + usd(d.fair) + '.');
    if (d.fair > d.offer) { var g = h('i', 'gap'); g.style.left = x(d.offer) + '%'; g.style.width = (x(d.fair) - x(d.offer)) + '%'; tr.append(g); }
    d.comps.forEach(function (c) { var p = h('i', 'dot'); p.style.left = x(c) + '%'; tr.append(p); });
    [['off', d.offer, 'Offer'], ['fair', d.fair, 'Middle']].forEach(function (m) { var p = h('i', 'mk ' + m[0]); p.style.left = x(m[1]) + '%'; var t = h('span', '', m[2] + ' ' + usd(m[1])); var k = x(m[1]); t.style.transform = 'translateX(' + (k < 22 ? '-6px' : k > 78 ? 'calc(-100% + 6px)' : '-50%') + ')'; p.append(t); tr.append(p); });
    el.append(tr, h('p', 'vz-n', 'Each dot is one car you entered.' + (d.fair > d.offer ? ' The shaded stretch is the money between the offer and the middle price.' : '')));
  }

  /* ---------- tap the damage ---------- */
  // Seen from above, front on the left. Order matches T.z.
  var Z = ['M14 34 Q4 75 14 116 L30 112 Q24 75 30 38Z', 'M34 38 L104 34 Q96 75 104 116 L34 112 Q28 75 34 38Z', 'M130 42 L206 42 L206 108 L130 108Z', 'M232 36 L286 40 Q291 75 286 110 L232 114 Q240 75 232 36Z', 'M290 40 L306 36 Q316 75 306 114 L290 110 Q295 75 290 40Z',
    'M32 12 Q66 4 104 8 L104 30 L30 34Z', 'M108 8 L226 8 L226 28 L206 38 L130 38 L108 30Z', 'M230 8 Q272 6 300 16 L304 32 L230 32Z', 'M32 138 Q66 146 104 142 L104 120 L30 116Z', 'M108 142 L226 142 L226 122 L206 112 L130 112 L108 120Z', 'M230 142 Q272 144 300 134 L304 118 L230 118Z'];
  function car(sel) {
    if (typeof sel === 'string') sel = document.querySelector(sel); if (!sel || sel.dataset.car) return; sel.dataset.car = '1';
    var on = {}, ex = { frame: false, bags: false, paint: false }, own = false;
    var w = h('div', 'vz-car'), hd = h('div', 'hd'); hd.append(h('b', '', T.carH), h('span', '', T.carS)); w.append(hd);
    var g = s('svg', { viewBox: '-22 -4 344 158', role: 'group', 'aria-label': T.carH });
    [[50, -2], [246, -2], [50, 142], [246, 142]].forEach(function (w) { g.append(s('rect', { x: w[0], y: w[1], width: 40, height: 10, rx: 4, 'class': 'whl' })); });
    var fr = s('text', { x: 0, y: 0, transform: 'translate(-8 75) rotate(-90)', 'text-anchor': 'middle', 'class': 'fr' }); fr.textContent = T.front; g.append(fr);
    g.append(s('path', { d: 'M104 34 L130 42 L130 108 L104 116 Q96 75 104 34Z', 'class': 'glass' }), s('path', { d: 'M232 36 L206 42 L206 108 L232 114 Q240 75 232 36Z', 'class': 'glass' }));
    var zs = Z.map(function (d, i) {
      var p = s('path', { d: d, 'class': 'z', tabindex: '0', role: 'button', 'aria-pressed': 'false', 'aria-label': T.z[i] }); var t = s('title', {}); t.textContent = T.z[i]; p.append(t);
      var go = function () { on[i] = !on[i]; if (on[i]) ex.paint = false; upd(); };
      p.addEventListener('click', go); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); g.append(p); return p;
    });
    w.append(g);
    var tg = h('div', 'tg'), bs = {};
    ['frame', 'bags', 'paint'].forEach(function (k) { var b = h('button', '', T[k]); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { ex[k] = !ex[k]; if (k === 'paint' && ex.paint) { on = {}; ex.frame = ex.bags = false; } else if (ex[k]) ex.paint = false; upd(); }); bs[k] = b; tg.append(b); });
    w.append(tg); var out = h('p', 'lv'); out.setAttribute('aria-live', 'polite'); w.append(out);
    sel.parentElement.insertBefore(w, sel);
    function paint() { zs.forEach(function (p, i) { p.setAttribute('aria-pressed', String(!!on[i])); }); for (var k in bs) bs[k].setAttribute('aria-pressed', String(ex[k])); }
    function upd() {
      paint(); var n = Object.keys(on).filter(function (k) { return on[k]; }).length;
      var v = ex.frame && ex.bags ? '1' : ex.frame || ex.bags ? '0.75' : n >= 3 ? '0.5' : n ? '0.25' : ex.paint ? '0' : '';
      if (!v) { out.textContent = ''; return; }
      out.textContent = ''; out.append(h('b', '', T.set + T.lv[v]), document.createTextNode(T.setN));
      own = true; sel.value = sel.dataset.carpick === 'words' ? { '1': 'severe', '0.75': 'major', '0.5': 'moderate', '0.25': 'minor', '0': 'none' }[v] : v; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); own = false;
      try { window.dvTrack && dvTrack('viz-damage-tap', true); } catch (e) {}
    }
    // The list or the AI changed the level: the drawing no longer describes it, so clear it.
    sel.addEventListener('input', function () { if (!own) { on = {}; ex = { frame: false, bags: false, paint: false }; out.textContent = ''; paint(); } });
  }

  /* ---------- state map ---------- */
  var G = 'AK00 ME0a VT19 NH1a WA20 ID21 MT22 ND23 MN24 IL25 WI26 MI27 NY28 RI29 MA2a OR30 NV31 WY32 SD33 IA34 IN35 OH36 PA37 NJ38 CT39 CA40 UT41 CO42 NE43 MO44 KY45 WV46 VA47 MD48 DE49 AZ51 NM52 KS53 AR54 TN55 NC56 SC57 DC58 OK63 LA64 MS65 AL66 GA67 HI70 TX73 FL78'.split(' ');
  var N = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  // Same status as the chips on /diminished-value.
  var ST = { NE: 'no', ND: 'no', MA: 'hard', NY: 'hard', TN: 'hard', WV: 'hard', AK: 'open', HI: 'open', ID: 'open', MT: 'open', SD: 'open', WY: 'open', MI: 'cap', AL: 'strict', MD: 'strict', NC: 'strict', VA: 'strict', DC: 'strict' };
  var K = es ? { yes: ['Se permite', 'Puede reclamar el valor perdido a la aseguradora del conductor culpable.'], strict: ['Se permite, sin culpa suya', 'Puede reclamar, pero cualquier culpa suya, aunque sea poca, puede bloquear el reclamo.'], cap: ['Hasta $3,000', 'Michigan limita este reclamo a $3,000.'], open: ['Sin definir', 'Ningún tribunal del estado lo ha decidido claramente. Se puede pedir, con menos certeza.'], hard: ['Difícil de ganar', 'Los tribunales o las pólizas suelen limitar estos reclamos.'], no: ['Normalmente no', 'Normalmente no se paga el valor perdido además de la reparación.'], guide: 'Guía de ', check: 'Revisar mi carro aquí', tap: 'Toque su estado' }
    : { yes: ['Allowed', 'You can claim lost value from the at-fault driver’s insurer.'], strict: ['Allowed if no fault of yours', 'You can claim, but being even slightly at fault can block it.'], cap: ['Up to $3,000', 'Michigan limits this claim to $3,000.'], open: ['Unsettled', 'No court there has squarely decided it. You can ask, with less certainty.'], hard: ['Hard to win', 'Courts or standard policies there tend to limit these claims.'], no: ['Generally not', 'Lost value on top of repairs is generally not paid.'], guide: 'guide', check: 'Check my car here', tap: 'Tap your state' };
  var SY = { yes: '', strict: '•', cap: '$', open: '?', hard: '!', no: '×' };
  function map(el) {
    el.className = 'vz-map'; var g = h('div', 'g'), info = h('div', 'info'), btn = {}; info.setAttribute('aria-live', 'polite');
    G.forEach(function (c) { var a = c.slice(0, 2), k = ST[a] || 'yes', b = h('button', 't ' + k, a); b.type = 'button'; b.translate = false; b.style.gridRow = +c[2] + 1; b.style.gridColumn = parseInt(c[3], 16) + 1; if (SY[k]) b.append(h('i', '', SY[k])); b.setAttribute('aria-label', N[a] + ': ' + K[k][0]); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { show(a); try { window.dvTrack && dvTrack('viz-map-tap', true); } catch (e) {} }); btn[a] = b; g.append(b); });
    var lg = h('ul', 'lg'); ['yes', 'strict', 'cap', 'open', 'hard', 'no'].forEach(function (k) { var li = h('li'); li.append(h('i', 't ' + k, SY[k] || ' '), document.createTextNode(K[k][0])); lg.append(li); });
    el.append(g, h('div', 'side')); el.lastChild.append(info, lg);
    function show(a) {
      var k = ST[a] || 'yes', slug = N[a].toLowerCase().replace(/ /g, '-'); for (var x in btn) btn[x].setAttribute('aria-pressed', String(x === a));
      info.textContent = ''; var nm = h('b', 'nm', N[a]); nm.translate = false; info.append(nm, h('span', 'st ' + k, K[k][0]), h('p', '', K[k][1]));
      var r = h('div', 'ac'), l = h('a', '', es ? K.guide + N[a] + ' (en inglés)' : 'Read the ' + N[a] + ' guide'); l.href = '/diminished-value/' + slug;
      var sel = document.querySelector('#st');
      // On a page with the free check, tapping a state also fills it in on the form.
      if (sel && document.querySelector(es ? '#calculadora' : '#f')) { sel.value = N[a]; sel.dispatchEvent(new Event('input', { bubbles: true })); }
      if (k !== 'no') { var c = h('a', 'cta', K.check); c.href = (es ? '/es' : '/') + '?state=' + encodeURIComponent(N[a]) + (es ? '#calculadora' : '#check'); if (sel && document.querySelector(es ? '#calculadora' : '#f')) c.addEventListener('click', function (e) { e.preventDefault(); sel.value = N[a]; sel.dispatchEvent(new Event('input', { bubbles: true })); (document.querySelector(es ? '#calculadora' : '#f')).scrollIntoView({ block: 'center', behavior: 'smooth' }); }); r.append(c); }
      r.append(l); info.append(r);
    }
    info.append(h('b', 'nm', K.tap), h('p', '', es ? 'Le decimos en una línea qué permite su estado.' : 'See in one line what your state allows, then check your car.'));
  }

  window.dvViz = { steps: steps, tl: tl, car: car, map: map };
  document.querySelectorAll('[data-statemap]').forEach(map);
  document.querySelectorAll('select[data-carpick]').forEach(car);
})();
