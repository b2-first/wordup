/* WordUp service worker: works offline after the first visit.
   Pages: network first (fresh version when online), cache when offline.
   Own files: served from cache at once and refreshed in the background.
   Google Fonts: cache first. Bump VERSION to drop old caches. */
const VERSION = 'wordup-v6';
const CORE = [
  './', './index.html', './style.css', './app.js', './manifest.webmanifest',
  './favicon.svg', './apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png',
  './fonts/pixelify-latin.woff2', './img/cat-nihao.webp', './img/cat-bike.webp', './img/cat-table.webp',
  './data/upgrades.json', './data/phrases.json', './data/writing-kit.json', './data/speaking-kit.json', './data/challenges.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })));
    return;
  }
  if (url.origin === location.origin) {
    // style.css?v=… / app.js?v=… never change for a given v: cache first.
    // Everything else (data): cached copy at once, refreshed in the background.
    // Offline and no exact copy: any cached version of the file (ignoring ?v).
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; })
        .catch(() => hit || c.match(req, { ignoreSearch: true }));
      if (hit && url.searchParams.has('v')) return hit;
      return hit || net;
    }));
  }
});
