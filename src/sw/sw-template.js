/* Service worker of the team quiz — the build turns it into dist/sw.js
 * (Architecture.md, A10).
 *
 * - Stores the complete app on the first visit; afterwards it starts offline.
 * - `assets/` has checksums in its file names and always comes from the cache.
 *   Everything else asks the network first, so a new version arrives at once;
 *   without network, or after TIMEOUT, the cache steps in.
 * - Touches only caches with its own prefix: several projects may share the
 *   origin on GitHub Pages.
 */
const PREFIX = 'teamquiz-';
const CACHE = `${PREFIX}__VERSION__`;
const FILES = __FILES__;
const TIMEOUT = 3000;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Bypass the HTTP cache, otherwise old and new files get mixed.
    await cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

async function respond(request, path) {
  const cache = await caches.open(CACHE);
  // The standalone file is a page of its own, not the app shell.
  const shell = request.mode === 'navigate' && !path.startsWith('teamquiz-offline');
  const copy = await cache.match(shell ? './' : request, { ignoreSearch: true, ignoreVary: true });
  if (!copy) return fetch(request);
  if (path.startsWith('assets/')) return copy;

  const network = fetch(request).then((response) => (response.ok ? response : copy), () => copy);
  const deadline = new Promise((done) => { setTimeout(done, TIMEOUT, copy); });
  return Promise.race([network, deadline]);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { scope } = self.registration;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  event.respondWith(respond(request, request.url.slice(scope.length)));
});
