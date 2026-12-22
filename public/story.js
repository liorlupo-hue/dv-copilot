// "Tell us what happened": the visitor describes the accident by typing, talking or adding a photo, and
// the AI (/api/chat mode:intake, with a rule-based fallback) fills in the page. Whatever is missing is
// asked for one question at a time. Works on the value check (English and Spanish), the total loss
// calculator and the selling page. The story and the facts stay on this device (localStorage) so the
// report can pre-fill the letters after payment. Nothing is stored on our server.
(function () {
  const box = document.querySelector('[data-story]'); if (!box) return;
  const PAGE = box.dataset.story; // dv | tl | sell
  const es = document.documentElement.lang === 'es', TAG = es ? 'es' : PAGE;
  const $ = s => document.querySelector(s);
  const KEY = 'dvc:story';
  const track = (k, once) => { try { window.dvTrack && window.dvTrack(k, once); } catch (e) {} };
  const usd = n => '$' + Number(n).toLocaleString('en-US');
  const n = v => v ? Number(v).toLocaleString('en-US') : '';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const PAGES = { dv: '/?story=1#check', tl: '/total-loss-calculator?story=1', sell: '/sell-car-with-accident-history?story=1' };

  const EN = {
    h: 'Tell us what happened', ai: 'AI', sub: 'Type it, say it, or add a photo of your repair estimate or the insurer’s letter. We’ll fill in the check and ask for anything missing.',
    lab: 'What happened', go: 'Fill it in for me', photo: 'Add a photo', talk: 'Speak', stop: 'Stop', ex: 'Try an example',
    priv: 'Our AI service reads what you send to fill in the form. We don’t save it. Leave out card and Social Security numbers.',
    talking: 'Listening. Say your car, where you live, what happened and the repair cost.', talkErr: 'We couldn’t hear you. Check the microphone permission, or type instead.', shotErr: 'That file isn’t a photo we can open. Try a JPG, PNG or a screenshot.', shotMax: 'Three photos at most.',
    short: 'Tell us a little more: your car, where you live and what happened. Or add a photo of the estimate.',
    work: ['Reading what you wrote…', 'Finding your car and the damage…', 'Checking your state…', 'Almost done…'], workPic: ['Reading your photo…', 'Looking for the total and the damaged parts…', 'Checking the details…', 'Almost done…'],
    fail: 'We couldn’t read that just now. Please fill in the form below.', net: 'We couldn’t reach the assistant. Please fill in the form below.', got: 'Here’s what we understood.',
    car: 'Car', miles: 'Mileage', state: 'State', zip: 'ZIP', fault: 'Fault', dmg: 'Damage', value: 'Value', rep: 'Repairs', offer: 'Offer', loan: 'Loan', ins: 'Insurer', claim: 'Claim', adj: 'Adjuster', date: 'Date', rent: 'Days without a car', frame: ', frame', bags: ', airbags',
    D: { severe: 'Severe structural', major: 'Major structural', moderate: 'Moderate', minor: 'Minor', none: 'Cosmetic only' }, F: { no: 'The other driver', part: 'Shared or unsure', me: 'You' },
    q: 'Question', of: 'of', skip: 'Skip', ok: 'OK', bad: 'Please check that.',
    Q: { fault: 'Who caused the accident?', damage: 'How bad was the damage?', state: 'Which state do you live in?', car: 'What car is it?', miles: 'About how many miles are on it?', value: 'What was it worth before the accident?', offer: 'How much did the insurer offer?', zip: 'What’s your ZIP code?' },
    P: { car: '2021 Toyota Camry SE', miles: '28,000', value: '27,500', offer: '18,500', zip: '75201' },
    H: { car: 'Year, make and model.', value: 'A rough number is fine. Kelley Blue Book’s private party price for a clean car is a good guide.', damage: 'Your repair estimate shows this. Pick the closest.', offer: 'Before your deductible.', zip: 'Used to find cars like yours for sale near you.' },
    FO: [['no', 'The other driver'], ['part', 'Both of us, or not sure'], ['me', 'I did']], DO: [['severe', 'Frame bent and airbags went off'], ['major', 'Frame bent, or airbags went off'], ['moderate', 'Several panels replaced'], ['minor', 'One panel or a bumper'], ['none', 'Only scratches or paint']],
    done: 'All set. Everything is filled in.', part: 'Filled in what we have. You can finish the rest in the form.', mO: 'They’ll likely offer', mC: 'You can likely claim', see: 'See why', report: 'Get my full report: $49', explain: 'Explain my result in plain words',
    route: { tl: ['This sounds like a total loss. ', 'Open the total loss check with your details →'], sell: ['It sounds like you want to sell the car. ', 'Open the selling guide with your details →'], dv: ['It sounds like your car was repaired, so the lost value claim fits best. ', 'Open the value check with your details →'] },
    tl1: 'Check my offer', tl2: 'Get my total loss report', se1: 'See my selling prices', se2: 'Get my sell-ready kit', kept: 'Your claim details (insurer, claim number, adjuster, dates, costs) are kept on this device and will fill in your letters if you buy the report.', carried: 'Details carried over from what you wrote earlier.', basic: 'Check each field below: we filled in what we could find.', pics: 'Read from your photo. Please check the numbers.',
    W: { 'fault-me': 'You said you caused the accident. Diminished value is claimed from the at-fault driver’s insurer, so there’s usually no one to claim from. If that’s not right, change “Who was at fault?”.', 'no-dv-state': 'In your state, lost value on top of repairs is generally not allowed. The check below explains why. We won’t charge you for a claim you can’t make.', 'hard-state': 'Your state makes these claims hard to win. The check below explains why, so you can decide before you pay.', contributory: 'Your state can bar the claim if you were even partly at fault. If the other driver was clearly at fault, change “Who was at fault?”.', 'michigan-cap': 'Michigan limits this claim to $3,000.' },
    E: { dv: 'On March 3 a driver ran a red light and hit my 2021 Toyota Camry SE (28,000 miles) in Dallas, TX 75201. Frame damage, repair bill $14,200. His insurer is State Farm. They offered $900 for the lost value. The car was worth about $27,500.',
      tl: 'My 2019 Honda Accord EX-L with 61,000 miles was totaled in a crash in Phoenix, AZ 85004. Progressive offered $18,500 but similar cars near me are listed around $22,000. I still owe $15,000 on the loan.',
      sell: 'I want to sell my 2020 Ford F-150 Lariat, 45,000 miles, Miami FL 33101. It was rear-ended last year; bumper and tailgate replaced at a certified shop for $4,300. KBB says $38,000 with a clean history.' }, eg: 'Example: '
  };
  const ES = Object.assign({}, EN, {
    h: 'Cuéntenos qué pasó', ai: 'IA', sub: 'Escríbalo, dígalo o agregue una foto del estimado del taller o de la carta de la aseguradora. Llenamos la revisión y le preguntamos lo que falte.',
    lab: 'Qué pasó', go: 'Llenar por mí', photo: 'Agregar foto', talk: 'Hablar', stop: 'Parar', ex: 'Ver un ejemplo',
    priv: 'Nuestro servicio de IA lee lo que envía para llenar el formulario. No lo guardamos. No incluya números de tarjeta ni de seguro social.',
    talking: 'Le escuchamos. Diga su carro, dónde vive, qué pasó y cuánto costó la reparación.', talkErr: 'No pudimos escucharle. Revise el permiso del micrófono o escríbalo.', shotErr: 'No pudimos abrir esa foto. Use JPG, PNG o una captura de pantalla.', shotMax: 'Tres fotos como máximo.',
    short: 'Cuéntenos un poco más: su carro, dónde vive y qué pasó. O agregue una foto del estimado.',
    work: ['Leyendo lo que escribió…', 'Buscando su carro y el daño…', 'Revisando su estado…', 'Casi listo…'], workPic: ['Leyendo su foto…', 'Buscando el total y las partes dañadas…', 'Revisando los detalles…', 'Casi listo…'],
    fail: 'No pudimos leerlo ahora. Llene el formulario de abajo.', net: 'No pudimos conectar con el asistente. Llene el formulario de abajo.', got: 'Esto fue lo que entendimos.',
    car: 'Carro', miles: 'Millaje', state: 'Estado', zip: 'ZIP', fault: 'Culpa', dmg: 'Daño', value: 'Valor', rep: 'Reparación', offer: 'Oferta', loan: 'Préstamo', ins: 'Aseguradora', claim: 'Reclamo', adj: 'Ajustador', date: 'Fecha', rent: 'Días sin carro', frame: ', chasis', bags: ', bolsas de aire',
    D: { severe: 'Estructural grave', major: 'Estructural mayor', moderate: 'Moderado', minor: 'Menor', none: 'Solo cosmético' }, F: { no: 'El otro conductor', part: 'Compartida', me: 'Usted' },
    q: 'Pregunta', of: 'de', skip: 'Omitir', ok: 'OK', bad: 'Revise ese dato.',
    Q: { fault: '¿Quién causó el choque?', damage: '¿Qué tan grave fue el daño?', state: '¿En qué estado vive?', car: '¿Qué carro es?', miles: '¿Cuántas millas tiene, más o menos?', value: '¿Cuánto valía antes del choque?', offer: '¿Cuánto ofreció la aseguradora?', zip: '¿Cuál es su código postal?' },
    H: { car: 'Año, marca y modelo.', value: 'Un número aproximado sirve. Kelley Blue Book es una buena guía.', damage: 'Lo dice el estimado del taller. Elija lo más parecido.', zip: 'Para buscar carros como el suyo cerca de usted.' },
    FO: [['no', 'El otro conductor'], ['part', 'Los dos, o no estoy seguro'], ['me', 'Yo']], DO: [['severe', 'Chasis doblado y bolsas de aire abiertas'], ['major', 'Chasis doblado, o bolsas de aire abiertas'], ['moderate', 'Varios paneles reemplazados'], ['minor', 'Un panel o el parachoques'], ['none', 'Solo rayones o pintura']],
    done: 'Listo. Todo está lleno.', part: 'Llenamos lo que tenemos. Puede completar el resto abajo.', mO: 'Probablemente ofrecerán', mC: 'Podría reclamar', see: 'Ver por qué', report: 'Seguir al informe (en inglés): $49', explain: 'Explíqueme mi resultado con palabras sencillas',
    route: { tl: ['Esto parece una pérdida total. ', 'Abrir la revisión de pérdida total con sus datos (en inglés) →'], sell: ['Parece que quiere vender el carro. ', 'Abrir la guía de venta con sus datos (en inglés) →'], dv: ['', ''] },
    carried: 'Datos tomados de lo que escribió antes.', kept: 'Los datos de su reclamo quedan en este dispositivo y llenarán sus cartas si compra el informe.', basic: 'Revise cada dato: llenamos lo que pudimos encontrar.', pics: 'Leído de su foto. Revise los números.',
    W: { 'fault-me': 'Dijo que usted causó el choque. Este reclamo se hace a la aseguradora del culpable, así que normalmente no hay a quién reclamar.', 'no-dv-state': 'En su estado normalmente no se permite reclamar el valor perdido además de la reparación. Abajo le explicamos por qué.', 'hard-state': 'En su estado estos reclamos son difíciles de ganar. Abajo le explicamos por qué.', contributory: 'En su estado, cualquier culpa suya puede bloquear el reclamo.', 'michigan-cap': 'Michigan limita este reclamo a $3,000.' },
    E: { dv: 'El 3 de marzo un conductor se pasó la luz roja y chocó mi Toyota Camry SE 2021 (28,000 millas) en Dallas, TX 75201. Daño al chasis, la reparación costó $14,200. Su aseguradora es State Farm. Me ofrecieron $900 por el valor perdido. El carro valía unos $27,500.' }, eg: 'Ejemplo: '
  });
  const L = es ? ES : EN;

  const css = el('style'); css.textContent = `.story{border:1.5px solid var(--ink);border-radius:18px;padding:18px 18px 16px;margin:0 0 22px;background:var(--bg);box-shadow:4px 4px 0 var(--mint)}
.story h2{font-size:20px;margin:0 0 4px;display:flex;align-items:center;gap:8px}.story h2 .ai{font:700 11px/1 system-ui,sans-serif;letter-spacing:.04em;background:var(--mint);color:var(--mintink);border-radius:999px;padding:4px 8px}
.story p.sub{margin:0 0 10px;color:var(--mut);font-size:15px}
.story textarea{width:100%;min-height:110px;resize:vertical;font:inherit;font-size:16px;line-height:1.45;border:1.5px solid var(--line);border-radius:12px;padding:12px;background:var(--bg);color:var(--ink)}
.story textarea:focus{outline:none;border-color:var(--ink)}
.story .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
.story .priv{font-size:13px;color:var(--mut);flex:1 1 220px}
.story .sres{margin-top:14px;border-top:1px solid var(--line);padding-top:14px}
.story .sres[hidden]{display:none}
.story .sum{font-weight:600;margin:0 0 10px}
.story .chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;padding:0;list-style:none}
.story .chips li{background:var(--soft);border:1px solid var(--line);border-radius:999px;padding:5px 11px;font-size:14px}
.story .chips li b{font-weight:700}
.story .need{background:var(--warnbg);color:var(--warn);border-radius:12px;padding:10px 12px;font-size:15px;margin:0 0 10px}
.story .need button{background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}
.story .warn{background:var(--warnbg);color:var(--warn);border-radius:12px;padding:10px 12px;font-size:15px;margin:0 0 10px}
.story .route{background:var(--mint);color:var(--mintink);border-radius:12px;padding:12px;margin:0 0 10px;font-size:15px}
.story .route a{color:inherit;font-weight:700}
.story .ok{color:var(--ok);font-weight:600;margin:0 0 10px}
.story .busy{display:inline-block;width:16px;height:16px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:stspin .7s linear infinite;vertical-align:-3px;margin-right:8px}
@keyframes stspin{to{transform:rotate(360deg)}}
.flash-fill{animation:stflash 1.6s ease-out}@keyframes stflash{0%{box-shadow:0 0 0 3px var(--mint)}100%{box-shadow:0 0 0 0 transparent}}
.story .tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.story .tools button{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:6px 14px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:600 14px/1.2 inherit;font-family:inherit;cursor:pointer}
.story .tools button:hover{border-color:var(--ink)}.story .tools svg{width:18px;height:18px;flex:none}
.story .tools .rec{background:var(--warn);border-color:var(--warn);color:var(--bg)}
.story .shots{display:flex;gap:8px;margin-top:10px}.story .shots:empty{display:none}
.story .shots div{position:relative}.story .shots img{width:74px;height:74px;object-fit:cover;border-radius:10px;border:1.5px solid var(--line);display:block}
.story .shots button{position:absolute;top:-8px;right:-8px;width:28px;height:28px;border-radius:50%;border:2px solid var(--bg);background:var(--ink);color:var(--bg);font:700 15px/1 sans-serif;cursor:pointer;padding:0}
.story .tip{font-size:14px;color:var(--mut);margin:8px 0 0}.story .tip:empty{display:none}
.story .work{display:flex;align-items:center;font-weight:600;margin:0 0 10px}
.story .chips li{animation:stin .35s ease-out both}@keyframes stin{from{opacity:0;transform:translateY(5px)}}
.story .ask{border:1.5px solid var(--ink);border-radius:14px;padding:14px;margin:4px 0 12px;background:var(--soft)}
.story .ask .n{font-size:13px;color:var(--mut);display:flex;justify-content:space-between;gap:10px}.story .ask .n button{background:none;border:0;padding:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer}
.story .ask .q{font:700 18px/1.25 "Space Grotesk",sans-serif;margin:4px 0 10px}
.story .ask .opts{display:grid;gap:7px}.story .ask .opts button{min-height:46px;text-align:left;padding:9px 14px;border-radius:11px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:600 15px/1.3 inherit;font-family:inherit;cursor:pointer}.story .ask .opts button:hover{border-color:var(--ink);background:var(--mint);color:var(--mintink)}
.story .ask .in{display:flex;gap:8px}.story .ask .in input,.story .ask .in select{flex:1;min-width:0;min-height:48px;font-size:16px;border:1.5px solid var(--line);border-radius:11px;padding:0 12px;background:var(--bg);color:var(--ink)}.story .ask .in .cta{margin:0;min-height:48px;padding:0 18px}
.story .ask .hp{font-size:13.5px;color:var(--mut);margin:8px 0 0}
.story .mini{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 12px}.story .mini div{border-radius:12px;padding:12px 14px;background:var(--soft);font-size:13.5px}.story .mini div+div{background:#0b0c0c;color:#fff}.story .mini b{display:block;font:700 22px/1.15 "Space Grotesk",sans-serif;margin-top:3px}.story .mini div+div b{color:#b8f5d0}`; document.head.appendChild(css);

  box.classList.add('story');
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  box.innerHTML = `<h2>${L.h} <span class="ai">${L.ai}</span></h2>
<p class="sub">${L.sub}</p>
<label for="storyT" style="position:absolute;left:-9999px">${L.lab}</label>
<textarea id="storyT" maxlength="4000"></textarea>
<div class="tools"><button type="button" id="storyP">${I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')}${L.photo}</button><button type="button" id="storyV" hidden>${I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>')}<span>${L.talk}</span></button><button type="button" id="storyX">${L.ex}</button><input type="file" id="storyF" accept="image/*" multiple hidden></div>
<div class="shots" id="storyS"></div><p class="tip" id="storyI" role="status"></p>
<div class="row"><button type="button" class="cta" id="storyGo">${L.go}</button><span class="priv">${L.priv}</span></div>
<div class="sres" id="storyRes" hidden aria-live="polite"></div>`;
  const ta = $('#storyT'), go = $('#storyGo'), res = $('#storyRes'), tip = $('#storyI');
  ta.placeholder = L.eg + (L.E[PAGE] || L.E.dv);
  $('#storyX').addEventListener('click', () => { ta.value = L.E[PAGE] || L.E.dv; track('story-example', true); ta.focus(); });

  /* ---------- photos: shrunk in the browser before they are sent ---------- */
  let shots = [];
  const shrink = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); let d = c.toDataURL('image/jpeg', .82); if (d.length > 1.15e6) d = c.toDataURL('image/jpeg', .55); ok(d); }; im.onerror = () => { URL.revokeObjectURL(u); no(); }; im.src = u; });
  const drawShots = () => { const s = $('#storyS'); s.textContent = ''; shots.forEach((d, i) => { const w = el('div'), im = el('img'), b = el('button', '', '×'); im.src = d; im.alt = L.photo + ' ' + (i + 1); b.type = 'button'; b.setAttribute('aria-label', '× ' + (i + 1)); b.addEventListener('click', () => { shots.splice(i, 1); drawShots(); }); w.append(im, b); s.append(w); }); };
  async function addFiles(files) { tip.textContent = ''; for (const f of files) { if (shots.length >= 3) { tip.textContent = L.shotMax; break; } try { shots.push(await shrink(f)); track('story-photo', true); } catch (e) { tip.textContent = L.shotErr; } } drawShots(); }
  $('#storyP').addEventListener('click', () => $('#storyF').click());
  $('#storyF').addEventListener('change', e => { addFiles([...e.target.files]); e.target.value = ''; });
  ta.addEventListener('paste', e => { const f = [...((e.clipboardData || {}).files || [])].filter(x => /^image\//.test(x.type)); if (f.length) { e.preventDefault(); addFiles(f); } });
  box.addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  box.addEventListener('drop', e => { const f = [...((e.dataTransfer || {}).files || [])]; if (f.length) { e.preventDefault(); addFiles(f); } });

  /* ---------- voice: the browser's own speech recognition ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
  if (SR) {
    const vb = $('#storyV'), vt = vb.querySelector('span'); vb.hidden = false;
    vb.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      const base = ta.value.trim(); let fin = '', bad = false; rec = new SR(); rec.lang = es ? 'es-US' : 'en-US'; rec.continuous = true; rec.interimResults = true;
      rec.onresult = e => { let mid = ''; fin = ''; for (const r of e.results) (r.isFinal ? fin += r[0].transcript + ' ' : mid += r[0].transcript); ta.value = [base, (fin + mid).trim()].filter(Boolean).join(' ').slice(0, 4000); };
      rec.onerror = e => { if (e.error !== 'aborted' && e.error !== 'no-speech') { bad = true; tip.textContent = L.talkErr; } };
      rec.onend = () => { rec = null; vb.classList.remove('rec'); vt.textContent = L.talk; if (!bad) tip.textContent = ''; };
      try { rec.start(); vb.classList.add('rec'); vt.textContent = L.stop; tip.textContent = L.talking; track('story-voice', true); } catch (e) { rec = null; tip.textContent = L.talkErr; }
    });
  }

  /* ---------- filling the page ---------- */
  const fire = (x, ev) => x.dispatchEvent(new Event(ev, { bubbles: true }));
  const flash = x => { x.classList.remove('flash-fill'); void x.offsetWidth; x.classList.add('flash-fill'); };
  const setVal = (sel, v) => { const x = $(sel); if (!x || v === '' || v == null || x.value === String(v)) return; x.value = v; fire(x, 'input'); fire(x, 'change'); flash(x); };
  const setSel = (sel, v) => { const x = $(sel); if (!x || !v) return; const o = [...x.options].find(o => o.value === v || o.textContent === v); if (!o) return; if (x.value !== o.value) { x.value = o.value; fire(x, 'input'); fire(x, 'change'); } flash(x); };
  const DN = { severe: '1', major: '0.75', moderate: '0.5', minor: '0.25', none: '0' };
  async function fill(f) {
    const car = { year: f.year, make: f.make, model: f.model, trim: f.trim, vin: f.vin }, has = f.year || f.make;
    if (PAGE === 'dv') {
      const S = es ? ['#st', '#fa', '#va', '#mi', '#da'] : ['#st', '#fault', '#val', '#mi', '#dmg'];
      setSel(S[0], f.state); setSel(S[1], f.fault); setVal(S[2], n(f.value)); setVal(S[3], n(f.miles)); setSel(S[4], DN[f.damage]);
      if (!es) { setVal('#zip', f.zip); if (window.dvSetCar && has) await window.dvSetCar(car); }
    } else if (PAGE === 'tl') {
      if (f.offer) { setVal('#offer', n(f.offer)); setVal('#tof', n(f.offer)); }
      setVal('#ded', n(f.deductible)); setVal('#loan', n(f.loan)); setVal('#tmi', n(f.miles)); setVal('#tzip', f.zip); setSel('#tst', f.state);
      const F = window.DVCar && window.DVCar.forms['#tyr']; if (F && has) await F.setCar(car, '#ttr');
    } else {
      setVal('#val', n(f.value)); setSel('#dmg', f.damage); setSel('#sdm', f.damage); setVal('#smi', n(f.miles)); setVal('#szip', f.zip); setSel('#sst', f.state);
      const F = window.DVCar && window.DVCar.forms['#syr']; if (F && has) await F.setCar(car, '#str');
    }
  }

  function chips(f) {
    const c = [], add = (k, v) => v && c.push([k, v]);
    add(L.car, [f.year, f.make, f.model, f.trim].filter(Boolean).join(' ')); add(L.miles, n(f.miles));
    if (f.state) add(L.state, f.state + (f.zip ? ' ' + f.zip : '')); else add(L.zip, f.zip);
    if (PAGE === 'dv') add(L.fault, L.F[f.fault]);
    if (f.damage) add(L.dmg, L.D[f.damage] + (f.frame ? L.frame : '') + (f.airbags ? L.bags : ''));
    for (const [k, v] of [[L.value, f.value], [L.rep, f.repairCost], [L.offer, f.offer], [L.loan, f.loan]]) if (v) add(k, usd(v));
    add(L.ins, f.insurer); add(L.claim, f.claimNo); add(L.adj, f.adjuster);
    if (f.accidentDate) add(L.date, new Date(f.accidentDate + 'T12:00:00').toLocaleDateString(es ? 'es-US' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
    if (f.rentalDays) add(L.rent, String(f.rentalDays));
    const ul = el('ul', 'chips'); for (const [k, v] of c) { const li = el('li'); li.append(el('b', '', k + ': '), document.createTextNode(v)); ul.append(li); }
    return c.length ? ul : null;
  }

  /* ---------- one question at a time ---------- */
  const ORDER = { dv: es ? ['fault', 'damage', 'state', 'miles', 'value'] : ['fault', 'damage', 'state', 'car', 'miles', 'value', 'zip'], tl: ['offer', 'car', 'miles', 'state', 'zip'], sell: ['car', 'damage', 'miles', 'value', 'state', 'zip'] }[PAGE];
  const lacks = (f, k) => k === 'car' ? !(f.year && f.make && f.model) : !f[k];
  const save = (text, f) => { try { localStorage.setItem(KEY, JSON.stringify({ text, fields: f, at: Date.now() })); } catch (e) {} };
  const api = async b => { const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ mode: 'intake', page: PAGE }, b)) }); return { ok: r.ok, j: await r.json().catch(() => ({})) }; };

  function converse(out, text, routed) {
    const f = out.fields; res.textContent = ''; res.hidden = false;
    res.append(el('p', 'sum', f.summary || L.got)); let cl = chips(f); if (cl) res.append(cl);
    if (out.photosRead) res.append(el('p', 'tip', L.pics)); else if (routed) res.append(el('p', 'tip', L.carried)); else if (out.mode === 'basic') res.append(el('p', 'tip', L.basic));
    if (f.product !== PAGE) {
      const r = el('div', 'route'), a = el('a', '', L.route[f.product][1]); a.href = PAGES[f.product]; a.addEventListener('click', () => track('story-route-' + TAG + '-to-' + f.product));
      r.append(document.createTextNode(L.route[f.product][0]), a); res.append(r); return;
    }
    const warn = el('div'), slot = el('div'); res.append(warn, slot);
    const warned = {}, addWarn = k => { if (L.W[k] && !warned[k]) { warned[k] = 1; warn.append(el('div', 'warn', L.W[k])); } };
    (out.warnings || []).forEach(addWarn);
    const todo = ORDER.filter(k => lacks(f, k)), total = todo.length; let i = 0, skipped = 0;
    const redraw = () => { const c = chips(f); if (c) { if (cl) cl.replaceWith(c); else res.insertBefore(c, warn); cl = c; } };
    const answered = async part => { Object.assign(f, part); save(text, f); await fill(f); redraw(); if (part.fault === 'me' && PAGE === 'dv') { addWarn('fault-me'); i = total; } if (PAGE === 'dv' && ['Nebraska', 'North Dakota'].includes(part.state)) { addWarn('no-dv-state'); i = total; } track('story-answer', true); i++; next(true); };
    function next(focus) {
      slot.textContent = '';
      if (i >= total) return finish(focus);
      const k = todo[i], a = el('div', 'ask'), top = el('div', 'n'), sk = el('button', '', L.skip); sk.type = 'button'; sk.addEventListener('click', () => { skipped++; i++; next(true); });
      top.append(el('span', '', `${L.q} ${i + 1} ${L.of} ${total}`), sk); const q = el('div', 'q', L.Q[k]); q.id = 'storyQ'; a.append(top, q);
      if (k === 'fault' || k === 'damage') { const o = el('div', 'opts'); o.setAttribute('role', 'group'); o.setAttribute('aria-labelledby', 'storyQ'); for (const [v, t] of k === 'fault' ? L.FO : L.DO) { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => answered({ [k]: v })); o.append(b); } a.append(o); }
      else {
        const w = el('form', 'in'); w.style.cssText = 'display:flex;max-width:none'; let x;
        if (k === 'state') { const src = $(PAGE === 'tl' ? '#tst' : PAGE === 'sell' ? '#sst' : '#st'); x = el('select'); x.append(new Option('…', '')); [...src.options].forEach(o => { const t = o.textContent; if (o.value !== '' || src.id === 'st') x.append(new Option(t, t)); }); x.value = ''; }
        else { x = el('input'); x.placeholder = L.P[k]; x.autocomplete = 'off'; if (k !== 'car') x.inputMode = 'numeric'; if (k === 'zip') x.maxLength = 5; }
        x.setAttribute('aria-labelledby', 'storyQ'); const b = el('button', 'cta', L.ok); b.type = 'submit'; w.append(x, b);
        const err = el('p', 'hp', L.H[k] || ''); err.setAttribute('role', 'status');
        w.addEventListener('submit', async e => {
          e.preventDefault(); const raw = x.value.trim(), num = Number(raw.replace(/[^0-9.]/g, '')) || 0; let part = null;
          if (k === 'state') part = raw ? { state: raw } : null;
          else if (k === 'zip') part = /^\d{5}$/.test(raw) ? { zip: raw } : null;
          else if (k === 'car') { if (raw.length > 3) { b.disabled = true; try { const { ok, j } = await api({ fast: true, text: 'My car is a ' + raw }); if (ok && j.fields && j.fields.make) part = { year: j.fields.year || f.year, make: j.fields.make, model: j.fields.model || f.model, trim: j.fields.trim || f.trim }; } catch (z) {} b.disabled = false; } }
          else { const v = num * (/\dk\b/i.test(raw) ? 1000 : 1); part = v >= (k === 'miles' ? 1 : 300) && v < 2e6 ? { [k]: Math.round(v) } : null; }
          if (!part) { err.textContent = L.bad + ' ' + (L.H[k] || ''); x.focus(); return; }
          answered(part);
        });
        a.append(w, err); if (focus) setTimeout(() => x.focus({ preventScroll: true }), 30);
      }
      if (L.H[k] && (k === 'damage')) a.append(el('p', 'hp', L.H[k]));
      slot.append(a); if (focus) a.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function finish(focus) {
      res.querySelectorAll('.fin').forEach(x => x.remove()); const w = el('div', 'fin');
      w.append(el('p', 'ok', skipped ? L.part : L.done));
      const row = el('div', 'row'), b1 = el('button', 'cta'), b2 = el('button', 'cta ghost'); b1.type = b2.type = 'button';
      const c = window.dvCtx && window.dvCtx();
      if (PAGE === 'dv' && c) {
        if (!c.blocked) { const m = el('div', 'mini'), x = el('div', '', L.mO), y = el('div', '', L.mC); x.append(el('b', '', usd(c.offer))); y.append(el('b', '', usd(c.lo) + '–' + usd(c.hi))); m.append(x, y); w.append(m); }
        b1.textContent = L.see; b1.addEventListener('click', () => { const v = $('.vs'); v && v.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
        row.append(b1);
        if (!c.blocked) { b2.textContent = L.report; b2.addEventListener('click', () => { track('story-open-checkout'); if (es) { location.href = '/?story=1#check'; return; } const o = $('[data-open]'); o && o.click(); }); row.append(b2); }
        w.append(row); if (window.dvAsk) { const q = el('button', 'asklink', L.explain); q.type = 'button'; q.addEventListener('click', () => { track('explain-click', true); window.dvAsk(L.explain); }); w.append(q); }
      } else if (PAGE !== 'dv') {
        b1.textContent = PAGE === 'tl' ? L.tl1 : L.se1; b1.addEventListener('click', () => { const r = $('aside.res') || $('.panel'); (r || box).scrollIntoView({ block: 'start', behavior: 'smooth' }); });
        b2.textContent = PAGE === 'tl' ? L.tl2 : L.se2; b2.addEventListener('click', () => { track('story-open-checkout'); const fm = $(PAGE === 'tl' ? '#tlf' : '#skf'); fm && fm.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
        row.append(b1, b2); w.append(row);
      }
      if (PAGE !== 'sell' && [f.insurer, f.claimNo, f.adjuster, f.accidentDate, f.repairCost].some(Boolean)) w.append(el('p', 'tip', L.kept));
      res.append(w); if (focus) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    next(false);
  }

  async function run(text) {
    if (rec) rec.stop();
    const pics = shots.slice(), lines = pics.length ? L.workPic : L.work; go.disabled = true;
    res.textContent = ''; res.hidden = false; const wk = el('p', 'work'), sp = el('span', 'busy'), wt = el('span', '', lines[0]); sp.setAttribute('aria-hidden', 'true'); wk.append(sp, wt); res.append(wk);
    res.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); let li = 0, done = false; const tm = setInterval(() => { if (li < lines.length - 1) wt.textContent = lines[++li]; }, 2300);
    track('story-1-submit-' + TAG);
    // Show what the built-in rules find straight away, while the AI reads the rest.
    if (text.length > 14) api({ fast: true, text }).then(({ ok, j }) => { if (ok && !done && j.fields) { const c = chips(j.fields); if (c) res.append(c); } }).catch(() => {});
    try {
      const { ok, j } = await api({ text, images: pics.length ? pics : undefined }); done = true;
      if (!ok || !j.fields) { res.textContent = es ? L.fail : j.error || L.fail; return; }
      track('story-2-read-' + j.mode, true); if (j.photosRead) track('story-photo-read', true); save(text, j.fields);
      if (es && j.fields.product === 'sell') j.fields.product = 'dv';
      if (j.fields.product !== PAGE) track('story-2-suggest-' + j.fields.product); else await fill(j.fields);
      converse(j, text, false); res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } catch (e) { done = true; res.textContent = L.net; }
    finally { clearInterval(tm); go.disabled = false; }
  }
  go.addEventListener('click', () => { const t = ta.value.trim(); if (t.length < 15 && !shots.length) { res.hidden = false; res.textContent = L.short; ta.focus(); return; } run(t); });

  // Coming from another page's "with your details" link: reuse what they already wrote.
  try {
    const q = new URLSearchParams(location.search), saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (q.get('story') === '1' && saved && Date.now() - saved.at < 7 * 864e5 && saved.fields) {
      ta.value = saved.text || ''; const f = Object.assign({}, saved.fields, { product: PAGE });
      const start = () => fill(f).then(() => converse({ fields: f, warnings: [], mode: 'basic' }, saved.text || '', true));
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
      track('story-3-arrived-' + PAGE, true);
    }
  } catch (e) {}
})();
