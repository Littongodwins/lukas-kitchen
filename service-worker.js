/* Lukas Kitchen PWA. Keep reservations, live catalogue data and API writes
   online only. The worker does not cache customer details, videos or quotes. */
const CACHE_PREFIX = 'lukas-kitchen-pwa-';
const CACHE = CACHE_PREFIX + '20261228-v1';
const BASE = self.registration.scope;
const OFFLINE = new URL('offline.html', BASE).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([
    OFFLINE, new URL('assets/app-icon-192.png', BASE).href
  ])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith(CACHE_PREFIX) && key !== CACHE
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || req.mode !== 'navigate' ||
      url.origin !== new URL(BASE).origin || !url.href.startsWith(BASE)) return;
  event.respondWith(fetch(req).catch(async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(OFFLINE)) || new Response('You are offline. Please reconnect to use Lukas Kitchen.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }));
});
