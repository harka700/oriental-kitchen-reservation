
const CACHE_NAME = 'oriental-kitchen-v1';

const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});


self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);

      if (cached) return cached;

      if (event.request.mode === 'navigate') {
        const page = await caches.match('./index.html');
        if (page) return page;
      }

      return new Response('Network unavailable', {
        status: 503,
        statusText: 'Service Unavailable'
      });
    })
  );
});

