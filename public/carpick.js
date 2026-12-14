// Shared year / make / model pickers (same as the home page checkout). Exposes window.DVCar.
(function(){
// Combo boxes: type to filter, or open the list and pick. Arrow keys, Enter and Escape work.
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
function combo(wrap, onPick){
  const input = wrap.querySelector('input'), id = input.id + '-list';
  const tog = document.createElement('button'); tog.type = 'button'; tog.className = 'tog'; tog.tabIndex = -1; tog.setAttribute('aria-label', 'Show options'); tog.innerHTML = CHEV;
  const ul = document.createElement('ul'); ul.id = id; ul.setAttribute('role', 'listbox'); ul.hidden = true;
  input.after(tog, ul);
  input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', id); input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-autocomplete', 'list');
  let items = [], shown = [], active = -1;
  const close = () => { ul.hidden = true; wrap.classList.remove('open'); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; };
  const mark = i => { [...ul.children].forEach((li, k) => li.setAttribute('aria-selected', k === i ? 'true' : 'false')); active = i;
    const li = ul.children[i]; if (li && shown.length) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } };
  const render = (all) => {
    const q = input.value.trim().toLowerCase();
    shown = all || !q ? items : items.filter(x => x.toLowerCase().includes(q)).sort((a, b) => a.toLowerCase().startsWith(q) === b.toLowerCase().startsWith(q) ? 0 : a.toLowerCase().startsWith(q) ? -1 : 1);
    ul.innerHTML = '';
    if (!shown.length) { const li = document.createElement('li'); li.className = 'none'; li.textContent = items.length ? 'No match. You can keep what you typed.' : 'No list available. Type it in.'; ul.append(li); }
    shown.slice(0, 300).forEach((x, k) => { const li = document.createElement('li'); li.id = id + '-' + k; li.setAttribute('role', 'option'); li.textContent = x;
      li.addEventListener('mousedown', e => { e.preventDefault(); pick(x); }); ul.append(li); });
    ul.hidden = false; wrap.classList.add('open'); input.setAttribute('aria-expanded', 'true');
    const exact = shown.findIndex(x => x.toLowerCase() === q); mark(exact);
  };
  const pick = x => { input.value = x; close(); input.setCustomValidity(''); input.dispatchEvent(new Event('change')); onPick && onPick(x); };
  input.addEventListener('focus', () => { if (!input.disabled) render(true); });
  input.addEventListener('click', () => { if (ul.hidden && !input.disabled) render(true); });
  input.addEventListener('input', () => { input.setCustomValidity(''); render(false); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (ul.hidden) return render(true); const n = Math.min(shown.length, 300); if (!n) return; mark(((active + (e.key === 'ArrowDown' ? 1 : -1)) + n) % n); }
    else if (e.key === 'Enter' && !ul.hidden && active >= 0 && shown[active]) { e.preventDefault(); pick(shown[active]); }
    else if (e.key === 'Escape' && !ul.hidden) { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab' && !ul.hidden && active >= 0 && shown[active]) pick(shown[active]);
  });
  input.addEventListener('blur', () => { close(); const hit = items.find(x => x.toLowerCase() === input.value.trim().toLowerCase()); if (hit) input.value = hit; onPick && onPick(input.value.trim()); });
  tog.addEventListener('mousedown', e => { e.preventDefault(); if (input.disabled) return; if (ul.hidden) { input.focus(); render(true); } else close(); });
  return { set(list){ items = list; if (!ul.hidden) render(false); }, get items(){ return items; }, input, close };
}

const YEARS = Array.from({ length: new Date().getFullYear() + 2 - 1990 }, (_, i) => String(new Date().getFullYear() + 1 - i));
const MAKES = ['Acura', 'Alfa Romeo', 'Aston Martin', 'Audi', 'Bentley', 'BMW', 'Buick', 'Cadillac', 'Chevrolet', 'Chrysler', 'Daewoo', 'Dodge', 'Eagle', 'Ferrari', 'Fiat', 'Fisker', 'Ford', 'Genesis', 'Geo', 'GMC', 'Honda', 'Hummer', 'Hyundai', 'Infiniti', 'Isuzu', 'Jaguar', 'Jeep', 'Karma', 'Kia', 'Lamborghini', 'Land Rover', 'Lexus', 'Lincoln', 'Lotus', 'Lucid', 'Maserati', 'Maybach', 'Mazda', 'McLaren', 'Mercedes-Benz', 'Mercury', 'Mini', 'Mitsubishi', 'Nissan', 'Oldsmobile', 'Plymouth', 'Polestar', 'Pontiac', 'Porsche', 'Ram', 'Rivian', 'Rolls-Royce', 'Saab', 'Saturn', 'Scion', 'Smart', 'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'VinFast', 'Volkswagen', 'Volvo'];

function attach({ yr, mk, md, hint }){
  const $ = s => document.querySelector(s), cache = {};
  let req = 0, loadedKey = '', pending = '';
  const wrap = el => el.closest('.combo');
  $(yr).addEventListener('blur', e => { const y = window.dvYear ? window.dvYear(e.target.value) : ''; if (YEARS.includes(y)) e.target.value = y; });
  const yrC = combo(wrap($(yr)), () => load()), mkC = combo(wrap($(mk)), () => load()), mdC = combo(wrap($(md)));
  yrC.set(YEARS); mkC.set(MAKES);
  async function load(){
    const y = $(yr).value.trim(), m = $(mk).value.trim(), mdI = $(md), h = $(hint);
    const ok = YEARS.includes(y) && m.length > 1;
    mdI.disabled = !ok; wrap(mdI).querySelector('.tog').disabled = !ok;
    if (!ok) { loadedKey = ''; mdI.placeholder = 'Select year and make first'; if (h) h.textContent = ''; mdC.set([]); return; }
    const key = y + '|' + m.toLowerCase(); if (key === loadedKey) return;
    const mine = ++req; loadedKey = key; mdI.placeholder = 'Loading models…';
    try {
      if (!cache[key]) { const r = await fetch(`/api/models?year=${encodeURIComponent(y)}&make=${encodeURIComponent(m)}`); const j = await r.json(); if (!r.ok) throw 0; cache[key] = j.models || []; }
      if (mine !== req) return;
      mdC.set(cache[key]);
      mdI.placeholder = cache[key].length ? 'Select model' : 'Type the model';
      if (h) h.textContent = cache[key].length ? `${cache[key].length} ${m} models for ${y}` : 'We couldn’t find models for this year and make. Type it in.';
      if (pending) { const p = pending.toLowerCase(), list = cache[key]; const hit = list.find(x => x.toLowerCase() === p) || list.find(x => x.toLowerCase().replace(/[^a-z0-9]/g, '') === p.replace(/[^a-z0-9]/g, '')) || list.find(x => x.toLowerCase().startsWith(p + ' ')); mdI.value = hit || pending; pending = ''; }
      else if (mdI.value && cache[key].length && !cache[key].some(x => x.toLowerCase() === mdI.value.trim().toLowerCase())) mdI.value = '';
    } catch (e) {
      if (mine !== req) return; loadedKey = '';
      mdC.set([]); mdI.placeholder = 'Type the model'; if (h) h.textContent = 'The model list didn’t load. Type the model instead.';
    }
  }
  load();
  // Used by the story assistant: fill year, make, model (kept even if the list spells it differently) and trim.
  function setCar(c, trimSel) {
    if (c.year && YEARS.includes(String(c.year))) $(yr).value = String(c.year);
    if (c.make) $(mk).value = MAKES.find(x => x.toLowerCase() === String(c.make).toLowerCase()) || c.make;
    if (c.model) { pending = c.model; $(md).value = c.model; }
    if (c.trim && trimSel && $(trimSel) && !$(trimSel).value) $(trimSel).value = c.trim;
    loadedKey = ''; return load();
  }
  const api = { load, setCar };
  (window.DVCar.forms = window.DVCar.forms || {})[yr] = api;
  return api;
}
window.DVCar = { combo, attach, YEARS, MAKES, forms: {} };
})();
