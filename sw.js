// Increment this version whenever a precached app-shell asset changes.
const CACHE_NAME = 'theme-randomizer-cache-v3';
const CACHE_PREFIX = 'theme-randomizer-cache-';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './analytics.js',
  './shirt1.png',
  './shirt2.png',
  './shirt3.png',
  './shirt4.png',
  './shirt5.png',
  './shirt6.gif',
  './shirt7.gif'
];

const APP_SHELL_PATHS = new Set(
  APP_SHELL.map(function(path) {
    return new URL(path, self.registration.scope).pathname;
  })
);

// Only the site's real app entry points are navigation fallbacks. In
// particular, PR previews share this domain but must never replace the
// production index.html in the app-shell cache.
const APP_SHELL_NAVIGATION_PATHS = new Set([
  new URL('./', self.registration.scope).pathname,
  new URL('./index.html', self.registration.scope).pathname
]);

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(APP_SHELL);
    })
  );

  // Deliberately do not call skipWaiting() here. A new worker waits until
  // existing app sessions have closed, avoiding an unexpected mid-session swap.
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames
          .filter(function(cacheName) {
            return cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME;
          })
          .map(function(cacheName) {
            return caches.delete(cacheName);
          })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(event) {
  const request = event.request;

  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  const scopeUrl = new URL(self.registration.scope);

  // Only manage this app's own assets. Theme data is served by Google Apps
  // Script on another origin and is intentionally left to the network.
  if (requestUrl.origin !== self.location.origin ||
      !requestUrl.pathname.startsWith(scopeUrl.pathname)) {
    return;
  }

  if (request.mode === 'navigate') {
    if (!APP_SHELL_NAVIGATION_PATHS.has(requestUrl.pathname)) return;

    event.respondWith(
      (async function() {
        try {
          const cache = await caches.open(CACHE_NAME);
          const response = await fetch(request);
          if (response && response.ok) {
            await cache.put(new URL('./index.html', self.registration.scope), response.clone());
          }
          return response;
        } catch (error) {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match(new URL('./index.html', self.registration.scope))) ||
            (await cache.match(new URL('./', self.registration.scope))) ||
            Response.error();
        }
      })()
    );
    return;
  }

  // Cache-first is limited to the known app-shell files. A new deployment
  // precaches fresh copies under the new versioned cache name.
  if (!APP_SHELL_PATHS.has(requestUrl.pathname)) return;

  event.respondWith(
    (async function() {
      const cache = await caches.open(CACHE_NAME);
      const cachedResponse = await cache.match(request);
      if (cachedResponse) return cachedResponse;

      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    })()
  );
});
