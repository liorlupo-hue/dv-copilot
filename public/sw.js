// Divi Copilot AI service worker: makes the site installable and keeps the public pages readable offline.
// Never caches API calls, reports, stats or anything personal.
const V = 'dvc-v10', CORE = ['/', '/offline', '/site.css', '/viz.js', '/letters.js', '/preview.js', '/story.js', '/chat.js', '/funnel.js', '/pwa.js', '/icons/icon-192.png', '/favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const SKIP = /^\/(api|_vercel|_f|stats|report|embed)(\/|$|\?)/;
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin || SKIP.test(u.pathname)) return;
  if (r.mode === 'navigate') {
    // Pages: always try the network first, so content is never stale; fall back to cache, then offline page.
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('/offline'))));
    return;
  }
  if (/\.(css|js)$/.test(u.pathname)) {
    // Scripts and styles must match the page they come with: network first, cache only when offline.
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
    return;
  }
  if (/\.(png|svg|jpg|webp|woff2?|webmanifest)$/.test(u.pathname)) {
    // Static files: serve from cache at once, refresh in the background.
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => m); return m || net; })));
  }
});
