/* Ustaad AI service worker — makes the site work with no network at all.
   Strategy:
     · navigation  -> network first, cached index.html as the offline fallback
     · /assets/*   -> cache first (file names are hashed, so they never change)
     · everything else same-origin -> cached copy immediately, refreshed in the background
   Cross-origin requests (the AI relays) are never intercepted. */

const VERSION = 'ustaad-v1';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './ustaad-config.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then(async (cache) => {
      // One missing file must not block the whole install.
      await Promise.all(CORE.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)));
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)));
      // Refresh the shell on every new deploy, so the cached index.html (our
      // offline fallback) and the runtime config are never stale.
      const cache = await caches.open(VERSION);
      await Promise.all(
        CORE.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

const put = (request, response) => {
  if (!response || !response.ok || response.type === 'opaque') return;
  const copy = response.clone();
  caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => undefined);
};

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return; // AI calls, fonts from elsewhere: leave alone

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          put(request, response);
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(VERSION);
          return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
        })
    );
    return;
  }

  if (url.pathname.includes('/assets/') || /\.(png|svg|woff2?|otf|jpe?g|webp|css|js|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) => {
        if (hit) return hit;
        return fetch(request)
          .then((response) => {
            put(request, response);
            return response;
          })
          .catch(() => hit || Response.error());
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      const network = fetch(request)
        .then((response) => {
          put(request, response);
          return response;
        })
        .catch(() => hit || Response.error());
      return hit || network;
    })
  );
});
