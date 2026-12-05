// Sommyart Academy service worker: makes the site installable and shows an offline page.
// Pages always come fresh from the network; only static files are cached.
const V = 'sa-v1'; const OFFLINE = '/offline.html';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll([OFFLINE, '/app-icon-192.png', '/logo.webp'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/admin')) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match(OFFLINE))); return; }
  if (u.pathname.startsWith('/_next/static/') || /\.(png|jpg|jpeg|webp|svg|woff2?)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); } return res; })));
  }
});
