// Installable app support: service worker, an "Install the app" link, and quick access to your report.
(function () {
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  var es = /^\/es(\/|$)/.test(location.pathname), track = function (s, o) { try { window.dvTrack && window.dvTrack(s, o); } catch (e) {} };
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) track('app-open', true);
  // Remember the latest paid report (not samples), so the app can reopen it.
  try {
    var q = new URLSearchParams(location.search);
    if (location.pathname === '/report' && q.get('order') && !q.get('demo')) localStorage.setItem('dvc:lastReport', location.pathname + location.search);
  } catch (e) {}
  function bar(text, href) {
    var b = document.createElement('a'); b.href = href; b.textContent = text;
    b.style.cssText = 'display:block;text-align:center;padding:10px 14px;background:var(--mint,#b8f5d0);color:var(--mintink,#0b0c0c);font-weight:700;text-decoration:none;font-size:15px';
    document.body.insertBefore(b, document.body.firstChild);
  }
  document.addEventListener('DOMContentLoaded', function () {
    var last = null; try { last = localStorage.getItem('dvc:lastReport'); } catch (e) {}
    if (standalone && last && location.pathname !== '/report') bar(es ? 'Abrir mi informe →' : 'Open my report →', last);
    if (standalone) return;
    // Footer link. Android/desktop Chrome: real install prompt. iPhone: short instructions.
    var foot = document.querySelector('footer'); if (!foot) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
    var p = document.createElement('p'); p.style.cssText = 'margin:10px 0 0;font-size:14px'; p.hidden = true;
    var a = document.createElement('button'); a.type = 'button';
    a.style.cssText = 'background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer';
    a.textContent = es ? '📲 Instalar la app de DV Copilot' : '📲 Install the DV Copilot app';
    var hint = document.createElement('span'); hint.style.cssText = 'display:block;margin-top:4px;color:var(--mut)';
    p.append(a, hint); (foot.querySelector('.wrap') || foot).appendChild(p);
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; p.hidden = false; });
    if (ios) p.hidden = false;
    a.addEventListener('click', function () {
      track('app-install-click');
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { track('app-installed', true); p.hidden = true; } deferred = null; }); }
      else if (ios) hint.textContent = es ? 'En Safari: toque Compartir y luego “Agregar a inicio”.' : 'In Safari: tap Share, then “Add to Home Screen”.';
    });
    window.addEventListener('appinstalled', function () { track('app-installed', true); p.hidden = true; });
  });
})();
