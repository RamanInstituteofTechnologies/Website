// RAMAN INSTITUTE — Service Worker (self-cleaning)
// ------------------------------------------------------------
// An earlier version of this service worker could serve a broken
// cached page ("This site can't be reached") and stale old CSS
// after a deploy. To fix that immediately for everyone who already
// has the old one installed, this version does nothing except
// remove itself and clear every cache, then gets out of the way.
// Page loads go straight to the network/Netlify's own CDN caching,
// which is simpler and safe.
self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((clients) => clients.forEach((c) => c.navigate(c.url)))
  );
});
