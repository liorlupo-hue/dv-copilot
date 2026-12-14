// Installable app support: service worker, an install card shown at a useful moment, a footer link,
// and quick access to your report from the installed app.
// Browsers never allow a site to install itself: the visitor always taps once. This makes that tap easy.
(function () {
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  var es = /^\/es(\/|$)/.test(location.pathname), track = function (s, o) { try { window.dvTrack && window.dvTrack(s, o); } catch (e) {} };
  var ua = navigator.userAgent || '';
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|Line\/|TikTok|Snapchat|Twitter|GSA\//i.test(ua);     // in-app browsers can't install
  var iosSafari = ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) && !inApp;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var q = new URLSearchParams(location.search);
  var paidReport = location.pathname === '/report' && q.get('order') && !q.get('demo');
  if (standalone) track('app-open', true);
  if (paidReport) store.set('dvc:lastReport', location.pathname + location.search);
  // Count visits (one per browser session) to show the card to returning visitors.
  try { if (!sessionStorage.getItem('dvc:s')) { sessionStorage.setItem('dvc:s', '1'); store.set('dvc:visits', String((+store.get('dvc:visits') || 0) + 1)); } } catch (e) {}

  var T = es ? {
    title: 'Instale Divi Copilot AI', sub: 'Su reclamo y su informe a un toque. Gratis, sin tienda de apps.', install: 'Instalar', how: 'Cómo instalar', later: 'Ahora no',
    report: 'Guarde su informe en su teléfono', reportSub: 'Ábralo con un toque cuando la aseguradora responda.',
    steps: ['Toque <b>Compartir</b> <span class="pwa-ic">' + shareIcon() + '</span> abajo en Safari. En iOS nuevo, primero toque <b>⋯</b>.', 'Baje y toque <b>Agregar a inicio</b>.', 'Toque <b>Agregar</b>. El ícono verde DV aparece en su pantalla de inicio.'],
    open: 'Abrir mi informe →', foot: '📲 Instalar la app de Divi Copilot AI'
  } : {
    title: 'Install Divi Copilot AI', sub: 'Your claim and report one tap away. Free, no app store.', install: 'Install', how: 'Show me how', later: 'Not now',
    report: 'Keep your report on your phone', reportSub: 'Open it in one tap when the insurer replies.',
    steps: ['Tap <b>Share</b> <span class="pwa-ic">' + shareIcon() + '</span> at the bottom of Safari. On newer iOS, tap <b>⋯</b> first.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>. The green DV icon appears on your home screen.'],
    open: 'Open my report →', foot: '📲 Install the Divi Copilot AI app'
  };
  function shareIcon() { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Share"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'; }

  var deferred = null, shown = false, card = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showFoot(); maybeCard(); });
  window.addEventListener('appinstalled', function () { track('app-installed', true); store.set('dvc:installed', '1'); hideCard(); var f = document.getElementById('pwa-foot'); if (f) f.hidden = true; });

  function canOffer() { return !standalone && !store.get('dvc:installed') && (deferred || iosSafari); }
  function snoozed() { var t = +store.get('dvc:pwaNo') || 0; return Date.now() - t < 14 * 864e5; }
  // When to offer: right after someone buys (their report), or on a return visit, or after 40 seconds of reading.
  function moment() { return paidReport || (+store.get('dvc:visits') || 0) >= 2 || (performance.now() > 40000); }
  function maybeCard() { if (shown || !canOffer() || snoozed() || !moment()) return; showCard(); }

  function css() {
    if (document.getElementById('pwa-css')) return;
    var s = document.createElement('style'); s.id = 'pwa-css';
    s.textContent = '.pwa-card{position:fixed;left:16px;bottom:16px;z-index:9997;width:360px;max-width:calc(100vw - 104px);background:var(--bg,#fff);color:var(--ink,#111);border:1.5px solid var(--ink,#111);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:14px 16px;font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;animation:pwaIn .25s ease-out}'
      + '@keyframes pwaIn{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}'
      + '.pwa-card .h{display:flex;gap:12px;align-items:center}.pwa-card img{width:44px;height:44px;border-radius:10px;flex:none}'
      + '.pwa-card b.t{display:block;font-size:16px}.pwa-card .s{color:var(--mut,#555);font-size:14px}'
      + '.pwa-card .a{display:flex;gap:10px;margin-top:12px}.pwa-card button{font:inherit;font-weight:700;border-radius:999px;padding:9px 16px;cursor:pointer}'
      + '.pwa-card .go{background:var(--ink,#111);color:var(--bg,#fff);border:0}.pwa-card .no{background:none;border:1.5px solid var(--line,#ccc);color:inherit}'
      + '.pwa-card ol{margin:12px 0 0;padding-left:22px}.pwa-card li{margin:6px 0}.pwa-ic{display:inline-flex;vertical-align:-3px;border:1px solid var(--line,#ccc);border-radius:6px;padding:1px 3px}'
      + '@media(max-width:520px){.pwa-card{left:10px;right:10px;width:auto;max-width:none;bottom:84px}}@media print{.pwa-card{display:none}}';
    document.head.appendChild(s);
  }
  function showCard() {
    shown = true; css();
    card = document.createElement('div'); card.className = 'pwa-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', T.title);
    var title = paidReport ? T.report : T.title, sub = paidReport ? T.reportSub : T.sub;
    card.innerHTML = '<div class="h"><img src="/icons/icon-192.png" alt=""><div><b class="t"></b><span class="s"></span></div></div><div class="a"><button type="button" class="go"></button><button type="button" class="no"></button></div>';
    card.querySelector('.t').textContent = title; card.querySelector('.s').textContent = sub;
    var go = card.querySelector('.go'), no = card.querySelector('.no');
    go.textContent = deferred ? T.install : T.how; no.textContent = T.later;
    go.addEventListener('click', function () { track('app-install-click'); install(go); });
    no.addEventListener('click', function () { store.set('dvc:pwaNo', String(Date.now())); track('app-card-dismissed', true); hideCard(); });
    document.body.appendChild(card); track('app-card-shown', true);
  }
  function hideCard() { if (card) { card.remove(); card = null; } }
  function steps(where) {
    if (where.querySelector('ol')) return;
    var ol = document.createElement('ol'); ol.innerHTML = T.steps.map(function (s) { return '<li>' + s + '</li>'; }).join(''); where.appendChild(ol);
  }
  function install(btn) {
    if (deferred) {
      var d = deferred; deferred = null; d.prompt();
      d.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { track('app-installed', true); store.set('dvc:installed', '1'); hideCard(); } else { store.set('dvc:pwaNo', String(Date.now())); hideCard(); } });
    } else if (iosSafari) { steps(card || btn.parentNode); if (btn.classList.contains('go')) btn.hidden = true; }
  }

  // Footer link, for anyone who wants it without waiting for the card.
  function showFoot() {
    if (standalone || !canOffer()) return;
    var f = document.getElementById('pwa-foot'); if (f) { f.hidden = false; return; }
    var foot = document.querySelector('footer'); if (!foot) return;
    var p = document.createElement('p'); p.id = 'pwa-foot'; p.style.cssText = 'margin:10px 0 0;font-size:14px';
    var a = document.createElement('button'); a.type = 'button'; a.textContent = T.foot;
    a.style.cssText = 'background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer';
    a.addEventListener('click', function () { track('app-install-click'); if (deferred) install(a); else { css(); p.classList.add('pwa-card'); p.style.cssText = 'position:static;animation:none;box-shadow:none;margin-top:10px;max-width:420px'; steps(p); } });
    p.appendChild(a); (foot.querySelector('.wrap') || foot).appendChild(p);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var last = store.get('dvc:lastReport');
    if (standalone && last && location.pathname !== '/report') {
      var b = document.createElement('a'); b.href = last; b.textContent = T.open;
      b.style.cssText = 'display:block;text-align:center;padding:10px 14px;background:var(--mint,#b8f5d0);color:var(--mintink,#0b0c0c);font-weight:700;text-decoration:none;font-size:15px';
      document.body.insertBefore(b, document.body.firstChild);
    }
    if (standalone) return;
    showFoot();
    // On a paid report, offer after a few seconds; elsewhere check again after 40 seconds of reading.
    setTimeout(maybeCard, paidReport ? 4000 : 1500);
    setTimeout(maybeCard, 41000);
  });
})();
