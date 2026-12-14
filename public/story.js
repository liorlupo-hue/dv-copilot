// "Tell us what happened": the visitor describes the accident in their own words, we read it
// (/api/chat mode:intake, AI with a rule-based fallback) and fill in the page for them.
// Works on the diminished value check (/), the total loss calculator and the selling page.
// The story and what we read from it are kept on this device (localStorage) so the report can
// pre-fill the letters after payment. Nothing is stored on our server.
(function () {
  const box = document.querySelector('[data-story]'); if (!box) return;
  const PAGE = box.dataset.story; // dv | tl | sell
  const $ = s => document.querySelector(s);
  const KEY = 'dvc:story';
  const track = (k, once) => { try { window.dvTrack && window.dvTrack(k, once); } catch (e) {} };
  const usd = n => '$' + Number(n).toLocaleString('en-US');
  const PAGES = { dv: '/#check', tl: '/total-loss-calculator', sell: '/sell-car-with-accident-history' };
  const NAMES = { dv: 'diminished value check', tl: 'total loss check', sell: 'selling guide' };
  const PH = {
    dv: 'Example: On March 3 a driver ran a red light and hit my 2021 Toyota Camry SE (28,000 miles) in Dallas, TX 75201. Frame damage, repair bill $14,200. His insurer is State Farm, claim 53-8X21-447, adjuster Pat Rivera. They offered $900 for the lost value. The car was worth about $27,500.',
    tl: 'Example: My 2019 Honda Accord EX-L with 61,000 miles was totaled in a crash in Phoenix, AZ 85004. Progressive offered $18,500 but similar cars near me are listed around $22,000. I still owe $15,000 on the loan.',
    sell: 'Example: I want to sell my 2020 Ford F-150 Lariat, 45,000 miles, Miami FL 33101. It was rear-ended last year; bumper and tailgate replaced at a certified shop for $4,300. KBB says $38,000 with a clean history.',
  };
  const LABEL = { state: 'State', zip: 'ZIP code', fault: 'Who was at fault', year: 'Model year', make: 'Make', model: 'Model', miles: 'Mileage', value: 'Value before the accident', damage: 'How bad the damage was', offer: 'The insurer’s offer' };
  const DMG_TXT = { severe: 'Severe structural damage', major: 'Major structural damage', moderate: 'Moderate damage', minor: 'Minor damage', none: 'Cosmetic only' };
  const FAULT_TXT = { no: 'The other driver was at fault', part: 'Shared or unsure fault', me: 'You were at fault' };

  const css = document.createElement('style');
  css.textContent = `.story{border:1.5px solid var(--ink);border-radius:18px;padding:18px 18px 16px;margin:0 0 22px;background:var(--bg);box-shadow:4px 4px 0 var(--mint)}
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
.flash-fill{animation:stflash 1.6s ease-out}@keyframes stflash{0%{box-shadow:0 0 0 3px var(--mint)}100%{box-shadow:0 0 0 0 transparent}}`;
  document.head.appendChild(css);

  box.classList.add('story');
  box.innerHTML = `<h2>Tell us what happened <span class="ai">AI ASSISTANT</span></h2>
<p class="sub">Write it the way you’d tell a friend: your car, where you live, what happened, the damage, the repair bill and what the insurer said. We’ll fill in everything below for you.</p>
<label for="storyT" class="sr-only" style="position:absolute;left:-9999px">What happened</label>
<textarea id="storyT" maxlength="4000"></textarea>
<div class="row"><button type="button" class="cta" id="storyGo">Fill it in for me</button><span class="priv">We read your words to fill in the form and don’t save them. Don’t include card or Social Security numbers.</span></div>
<div class="sres" id="storyRes" hidden aria-live="polite"></div>`;
  const ta = $('#storyT'), go = $('#storyGo'), res = $('#storyRes');
  ta.placeholder = PH[PAGE] || PH.dv;

  const fire = (el, ev) => { if (el) el.dispatchEvent(new Event(ev || 'input', { bubbles: true })); };
  const flash = el => { if (!el) return; el.classList.remove('flash-fill'); void el.offsetWidth; el.classList.add('flash-fill'); };
  const setVal = (sel, v, ev) => { const el = $(sel); if (!el || v === '' || v == null) return false; el.value = v; fire(el, ev || 'input'); fire(el, 'change'); flash(el); return true; };
  const setSel = (sel, v) => { const el = $(sel); if (!el || !v) return false; const o = [...el.options].find(o => o.value === v || o.textContent === v); if (!o) return false; el.value = o.value; fire(el, 'input'); fire(el, 'change'); flash(el); return true; };
  const n = v => v ? Number(v).toLocaleString('en-US') : '';

  // Where each field goes on each page. First selector = the free calculator, others = the order form.
  async function fill(f) {
    const car = { year: f.year, make: f.make, model: f.model, trim: f.trim, vin: f.vin };
    if (PAGE === 'dv') {
      setSel('#st', f.state); if (f.fault) setSel('#fault', f.fault);
      setVal('#val', n(f.value)); setVal('#mi', n(f.miles));
      if (f.damage) setSel('#dmg', { severe: '1', major: '0.75', moderate: '0.5', minor: '0.25', none: '0' }[f.damage]);
      setVal('#zip', f.zip);
      if (window.dvSetCar && (f.year || f.make)) await window.dvSetCar(car);
    } else if (PAGE === 'tl') {
      if (f.offer) { setVal('#offer', n(f.offer)); setVal('#tof', n(f.offer)); }
      setVal('#ded', f.deductible ? n(f.deductible) : ''); setVal('#loan', n(f.loan));
      setVal('#tmi', n(f.miles)); setVal('#tzip', f.zip); setSel('#tst', f.state);
      const F = window.DVCar && window.DVCar.forms['#tyr']; if (F && (f.year || f.make)) await F.setCar(car, '#ttr');
    } else if (PAGE === 'sell') {
      setVal('#val', n(f.value)); if (f.damage) { setSel('#dmg', f.damage); setSel('#sdm', f.damage); }
      setVal('#smi', n(f.miles)); setVal('#szip', f.zip); setSel('#sst', f.state);
      const F = window.DVCar && window.DVCar.forms['#syr']; if (F && (f.year || f.make)) await F.setCar(car, '#str');
    }
  }

  // Which page field to send the visitor to for each missing item.
  const FOCUS = {
    dv: { state: '#st', fault: '#fault', value: '#val', miles: '#mi', damage: '#dmg', zip: 'open:#zip', year: 'open:#yr', make: 'open:#mk', model: 'open:#md' },
    tl: { offer: '#tof', miles: '#tmi', zip: '#tzip', state: '#tst', year: '#tyr', make: '#tmk', model: '#tmd' },
    sell: { value: '#val', damage: '#sdm', miles: '#smi', zip: '#szip', state: '#sst', year: '#syr', make: '#smk', model: '#smd' },
  };
  function focusField(k) {
    let sel = (FOCUS[PAGE] || {})[k]; if (!sel) return;
    if (sel.startsWith('open:')) { sel = sel.slice(5); const d = $('#dlg'); if (d && !d.open) { const b = document.querySelector('[data-open]'); if (b) b.click(); } }
    const el = $(sel); if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => { try { el.focus(); } catch (e) {} flash(el); }, 350);
  }

  function chips(f) {
    const c = [];
    const car = [f.year, f.make, f.model, f.trim].filter(Boolean).join(' ');
    if (car) c.push(['Car', car]); if (f.miles) c.push(['Mileage', n(f.miles)]);
    if (f.state) c.push(['State', f.state + (f.zip ? ' ' + f.zip : '')]); else if (f.zip) c.push(['ZIP', f.zip]);
    if (f.fault && PAGE === 'dv') c.push(['Fault', FAULT_TXT[f.fault]]);
    if (f.damage) c.push(['Damage', DMG_TXT[f.damage] + (f.frame ? ', frame' : '') + (f.airbags ? ', airbags' : '')]);
    if (f.value) c.push(['Value', usd(f.value)]); if (f.repairCost) c.push(['Repairs', usd(f.repairCost)]);
    if (f.offer) c.push(['Offer', usd(f.offer)]); if (f.loan) c.push(['Loan', usd(f.loan)]);
    if (f.insurer) c.push(['Insurer', f.insurer]); if (f.claimNo) c.push(['Claim', f.claimNo]);
    if (f.adjuster) c.push(['Adjuster', f.adjuster]); if (f.accidentDate) c.push(['Date', new Date(f.accidentDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })]);
    if (f.rentalDays) c.push(['Days without a car', String(f.rentalDays)]);
    return c;
  }

  const WARN = {
    'fault-me': 'You said you caused the accident. Diminished value is claimed from the at-fault driver’s insurer, so there’s usually no one to claim from. If that’s not right, change “Who was at fault?”.',
    'no-dv-state': 'In your state, lost value on top of repairs is generally not allowed. The check below explains why. We won’t charge you for a claim you can’t make.',
    'hard-state': 'Your state makes these claims hard to win. The check below explains why, so you can decide before you pay.',
    'contributory': 'Your state can bar the claim if you were even partly at fault. If the other driver was clearly at fault, change “Who was at fault?”.',
    'michigan-cap': 'Michigan limits this claim to $3,000.',
  };

  function render(out, routed) {
    const f = out.fields; res.textContent = ''; res.hidden = false;
    const p = document.createElement('p'); p.className = 'sum'; p.textContent = f.summary || 'Here’s what we understood.'; res.append(p);
    if (f.product && f.product !== PAGE) {
      const r = document.createElement('div'); r.className = 'route';
      const msg = { tl: 'This sounds like a total loss. ', sell: 'It sounds like you want to sell the car. ', dv: 'It sounds like your car was repaired, so the lost value claim fits best. ' }[f.product];
      const a = document.createElement('a'); a.href = PAGES[f.product] + (PAGES[f.product].includes('#') ? '' : '') ; a.textContent = 'Open the ' + NAMES[f.product] + ' with your details →';
      a.href = (f.product === 'dv' ? '/?story=1#check' : PAGES[f.product] + '?story=1');
      a.addEventListener('click', () => track('story-route-' + PAGE + '-to-' + f.product));
      r.append(document.createTextNode(msg), a); res.append(r);
    }
    const list = chips(f);
    if (list.length) { const ul = document.createElement('ul'); ul.className = 'chips'; for (const [k, v] of list) { const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = k + ': '; li.append(b, document.createTextNode(v)); ul.append(li); } res.append(ul); }
    for (const w of out.warnings || []) if (WARN[w]) { const d = document.createElement('div'); d.className = 'warn'; d.textContent = WARN[w]; res.append(d); }
    const need = (out.missing || []).filter(k => LABEL[k] && (f.product === PAGE));
    if (need.length) {
      const d = document.createElement('div'); d.className = 'need'; d.append(document.createTextNode('Still needed: '));
      need.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = LABEL[k]; b.addEventListener('click', () => focusField(k)); d.append(b); if (i < need.length - 1) d.append(document.createTextNode(', ')); });
      if (need.includes('value') && PAGE !== 'tl') d.append(document.createTextNode('. For the value, look up your car on Kelley Blue Book (private party, clean history).'));
      res.append(d);
    } else if (f.product === PAGE) { const ok = document.createElement('p'); ok.className = 'ok'; ok.textContent = 'Everything we need is filled in. Check it below.'; res.append(ok); }
    if (f.product === PAGE) {
      const row = document.createElement('div'); row.className = 'row';
      const b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'cta';
      const extra = [f.insurer, f.claimNo, f.adjuster, f.accidentDate, f.repairCost].filter(Boolean).length;
      if (PAGE === 'dv') {
        b1.textContent = 'See my result'; b1.addEventListener('click', () => { const v = $('#verdict') || $('#offer'); v && v.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
        const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'cta ghost'; b2.textContent = 'Get my full report';
        b2.addEventListener('click', () => { track('story-open-checkout'); const o = document.querySelector('[data-open]'); o && o.click(); });
        row.append(b1, b2);
      } else {
        b1.textContent = PAGE === 'tl' ? 'Check my offer' : 'See my selling prices';
        b1.addEventListener('click', () => { const r = $("aside.res") || $(".panel"); (r || box).scrollIntoView({ block: 'start', behavior: 'smooth' }); });
        const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'cta ghost'; b2.textContent = PAGE === 'tl' ? 'Get my total loss report' : 'Get my sell-ready kit';
        b2.addEventListener('click', () => { track('story-open-checkout'); const fm = $(PAGE === 'tl' ? '#tlf' : '#skf'); fm && fm.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
        row.append(b1, b2);
      }
      res.append(row);
      if (extra && PAGE !== 'sell') { const h = document.createElement('p'); h.className = 'priv'; h.style.marginTop = '8px'; h.textContent = 'Your claim details (insurer, claim number, adjuster, dates, costs) are saved on this device and will be filled into your letters after you buy the report.'; res.append(h); }
    }
    if (out.mode === 'basic') { const h = document.createElement('p'); h.className = 'priv'; h.style.marginTop = '6px'; h.textContent = routed ? 'Details carried over from what you wrote earlier.' : 'Check each field below: we fill in what we could find.'; res.append(h); }
  }

  async function run(text) {
    go.disabled = true; const old = go.innerHTML; go.innerHTML = '<span class="busy" aria-hidden="true"></span>Reading what you wrote…';
    track('story-1-submit-' + PAGE);
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'intake', text, page: PAGE }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { res.hidden = false; res.textContent = j.error || 'We couldn’t read that just now. Please fill in the form below.'; return; }
      try { localStorage.setItem(KEY, JSON.stringify({ text, fields: j.fields, at: Date.now() })); } catch (e) {}
      track('story-2-read-' + j.mode, true); if (j.fields && j.fields.product !== PAGE) track('story-2-suggest-' + j.fields.product);
      if (j.fields && j.fields.product === PAGE) await fill(j.fields);
      render(j, false);
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } catch (e) { res.hidden = false; res.textContent = 'We couldn’t reach the assistant. Please fill in the form below.'; }
    finally { go.disabled = false; go.innerHTML = old; }
  }
  go.addEventListener('click', () => { const t = ta.value.trim(); if (t.length < 15) { res.hidden = false; res.textContent = 'Tell us a little more: your car, where you live and what happened.'; ta.focus(); return; } run(t); });

  // Coming from another page's "Open the … with your details" link: reuse what they already wrote.
  try {
    const q = new URLSearchParams(location.search), saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (q.get('story') === '1' && saved && Date.now() - saved.at < 7 * 864e5 && saved.fields) {
      ta.value = saved.text || ''; const f = Object.assign({}, saved.fields, { product: PAGE });
      const need = Object.keys(LABEL).filter(k => !f[k] && ({ dv: ['state','fault','year','make','model','miles','zip','value','damage'], tl: ['year','make','model','miles','zip','state','offer'], sell: ['year','make','model','miles','zip','state','value','damage'] })[PAGE].includes(k));
      const start = () => fill(f).then(() => render({ fields: f, missing: need, warnings: [], mode: 'basic' }, true));
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
      track('story-3-arrived-' + PAGE, true);
    }
  } catch (e) {}
})();
