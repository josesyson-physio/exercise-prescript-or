/* Offline support for Exercise Prescriptor. Caches only the app's own files; never caches client data. */
const CACHE = 'prescriptor-v31-capture1';
const FILES = ['./', 'index.html', 'styles.css', 'motion.css', 'motion.js', 'anatomy.png', 'capture.js', 'app.js', 'engine.js', 'library.js', 'handbook.js', 'specialtests.js', 'report.js', 'lang.js', 'intro.js', 'qr.js', 'icon.svg', 'logo.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest', 'brand/motionplus-physio.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Network first so updates reach everyone; the cached copy is used only when offline.
  e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; }).catch(() => caches.match(e.request)));
});
