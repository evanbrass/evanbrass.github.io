// Newest page when online, saved copy when offline.
const CACHE = 'songbook-v1';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.add('./')).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const saved = await c.match('./');
    try {
      const r = await fetch(e.request, saved ? { signal: AbortSignal.timeout(4000) } : {});
      if (r.ok) await c.put('./', r.clone());
      return r.ok || !saved ? r : saved;
    } catch (err) { if (saved) return saved; throw err; }
  })());
});
