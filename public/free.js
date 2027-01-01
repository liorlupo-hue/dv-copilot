// Slim strip under the page header: "first 10 full reports free". Shows the real number left and disappears when they're gone.
(function () {
  var es = document.documentElement.lang === 'es';
  fetch('/api/checkout?free=1').then(function (r) { return r.json(); }).then(function (j) {
    var n = j && Number(j.left); if (!n) return;
    var top = document.querySelector('header.top'); if (!top) return;
    var a = document.createElement('a'); a.className = 'freebar'; a.href = es ? '/es/informe-gratis' : '/free-report';
    var b = document.createElement('b');
    b.textContent = es ? 'Informe completo gratis para las primeras ' + j.max + ' personas' : 'The first ' + j.max + ' full reports are free';
    var s = document.createElement('span');
    s.textContent = es ? (n === 1 ? 'Queda 1. ' : 'Quedan ' + n + '. ') + 'Pedir el mío' : n + ' left. Get mine';
    a.append(b, ' ', s);
    var st = document.createElement('style'); st.textContent = '.freebar{display:block;text-align:center;padding:11px 16px;background:var(--mint);color:var(--mintink);text-decoration:none;font-size:15px;line-height:1.4}.freebar span{text-decoration:underline;text-underline-offset:3px;white-space:nowrap}';
    document.head.append(st); top.after(a);
    a.addEventListener('click', function () { window.dvTrack && dvTrack('free-strip-click'); });
  }).catch(function () {});
})();
