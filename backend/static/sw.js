const CACHE_NAME = 'proffeb-os-v1';
const STATIC_ASSETS = [
  '/',
  '/app',
  '/static/css/proffeb-design-system.css',
  '/static/js/proffeb-ui.js',
  '/static/js/proffeb-auth.js',
  '/static/brand/proffeb-logo.svg',
  '/static/brand/proffeb-mark.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('/api/')) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
