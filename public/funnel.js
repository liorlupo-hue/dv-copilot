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
