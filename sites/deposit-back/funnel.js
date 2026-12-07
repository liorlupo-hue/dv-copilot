// Sales funnel tracking. Each step is recorded in Vercel Web Analytics as a
// virtual page view under /_f/<step>, which the private /stats page counts.
// No personal data: only the step name.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.dvTrack = (function () {
  var seen = {};
  return function (step, once) {
    if (once) {
      var k = 'dvf:' + step;
      try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); }
      catch (e) { if (seen[step]) return; seen[step] = 1; }
    }
    try { window.va('pageview', { route: '/_f/' + step, path: '/_f/' + step }); } catch (e) {}
  };
})();

// Order forms: mark every missing field at once, with the reason right under the field.
// Before this, the only message sat under the Pay buttons while the form scrolled up to the
// first bad field, so on a phone people saw a red box with no explanation (funnel: dv-3x-missing-yr).
// checks: [[selector, ok, message], ...]. Returns true when everything is filled in.
window.dvCheckFields = function (checks, summaryEl) {
  var bad = [];
  // The message goes inside the field's own box, so grid layouts keep their columns.
  // Dropdown boxes pin their arrow to the bottom, so lift it above the message.
  var place = function (box) { var t = box.querySelector(':scope > .tog'), e = box.querySelector(':scope > .ferr'); if (t) t.style.bottom = e ? (4 + e.offsetHeight + 5) + 'px' : ''; };
  var drop = function (f, box) { f.classList.remove('bad'); f.removeAttribute('aria-invalid'); var e = box.querySelector(':scope > .ferr'); if (e) e.remove(); place(box); };
  checks.forEach(function (c) {
    var f = document.querySelector(c[0]); if (!f) return;
    var box = f.closest('.combo') || f.parentElement, err = box.querySelector(':scope > .ferr');
    if (c[1]) { drop(f, box); return; }
    bad.push(f);
    f.classList.add('bad'); f.setAttribute('aria-invalid', 'true');
    if (!err) { err = document.createElement('div'); err.className = 'ferr'; err.setAttribute('role', 'alert'); box.appendChild(err); }
    err.textContent = c[2]; place(box);
    if (!f.dataset.ferr) {
      f.dataset.ferr = '1';
      ['input', 'change', 'blur'].forEach(function (ev) { f.addEventListener(ev, function () { if (f.value.trim()) drop(f, box); }); });
    }
  });
  if (summaryEl) summaryEl.textContent = bad.length ? (bad.length === 1 ? 'One detail is missing above.' : bad.length + ' details are missing above.') : '';
  if (bad.length) { bad[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return !bad.length;
};
// "19", "'19" or " 2019 " typed into a year box becomes "2019".
window.dvYear = function (v) {
  v = String(v || '').replace(/[^0-9]/g, '');
  if (v.length === 2) { var n = Number(v), y = new Date().getFullYear() % 100 + 1; v = String(n <= y ? 2000 + n : 1900 + n); }
  return v;
};
(function () {
  var s = document.createElement('style');
  s.textContent = '.ferr{color:#c0392b;font-size:13px;font-weight:600;margin-top:5px}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ferr{color:#ff8a7a}}:root[data-theme="dark"] .ferr{color:#ff8a7a}';
  (document.head || document.documentElement).appendChild(s);
})();
