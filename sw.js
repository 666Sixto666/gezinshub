// Opent meteen vanaf het toestel, haalt een nieuwe versie op de achtergrond.
const V = 'dd1efb0da5', SCHIL = ['./', 'app.js', 'app.css', 'config.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open('hub2-' + V).then((c) => c.addAll(SCHIL.map((u) => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('hub2-') && x !== 'hub2-' + V && x !== 'hub2-los').map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'neem over') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const basis = new URL('./', self.registration.scope).pathname, pad = u.pathname.slice(basis.length); if (!u.pathname.startsWith(basis)) return;
  if (e.request.mode === 'navigate' && (pad === '' || pad === 'index.html')) return e.respondWith(caches.open('hub2-' + V).then((c) => c.match('./')).then((r) => r || fetch(e.request)));
  if (SCHIL.includes(pad)) return e.respondWith(caches.open('hub2-' + V).then((c) => c.match(pad)).then((r) => r || fetch(e.request)));
  if (/^(okay|deals)\.json$/.test(pad)) return e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open('hub2-los').then((c) => c.put(pad, k)); } return r; }).catch(() => caches.open('hub2-los').then((c) => c.match(pad)).then((r) => r || Response.error())));
});
self.addEventListener('push', (e) => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification(d.titel || 'Gezinshub', { body: d.tekst || 'Er staat iets klaar.', tag: d.tag || 'hub', icon: 'icon-180.png', data: { naar: /^#\//.test(d.naar || '') ? d.naar : '#/' }, lang: 'nl' })); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); const naar = e.notification.data.naar; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (l) => { const c = l.find((x) => x.url.startsWith(self.registration.scope)); if (c) { try { await c.focus(); } catch {} c.postMessage({ naar }); } else await self.clients.openWindow('./' + naar); })); });
