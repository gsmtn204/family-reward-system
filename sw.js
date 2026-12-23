/* Offline support. Raise the version whenever a cached file changes. */
const PREFIX = 'family-rewards-';
const CACHE = PREFIX + '0.3.0';
const FILES = ['./', 'index.html', 'style.css', 'locales.js', 'core.js', 'app.js', 'icon.svg', 'manifest.webmanifest',
  'fonts/mali-latin-700-normal.woff2', 'fonts/mali-vietnamese-700-normal.woff2', 'fonts/nunito-latin-wght-normal.woff2', 'fonts/nunito-vietnamese-wght-normal.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request)).then((hit) => hit || fetch(e.request)));
});
