/* WM-Tippspiel · Service Worker
   Netz zuerst: Die App ist immer aktuell. Nur ohne Netz kommt das
   Grundgerüst aus dem Cache, damit statt einer Browser-Fehlerseite die
   App mit „Keine Verbindung“ erscheint. Daten (Supabase) werden nie gecacht. */
const CACHE = 'tippspiel-v5';
const SHELL = ['./', './index.html', './style.css', './app.js', './config.js', './manifest.webmanifest', './icons/icon-192.png',
  './vendor/supabase-js-2.119.0.js', './fonts/fonts.css', './fonts/barlow-latin-400-normal.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  // no-cache: beim Server nachfragen (ETag), damit nach einem Update nicht bis zu
  // 10 Minuten die alte Fassung aus dem Browser-Cache kommt.
  e.respondWith(
    fetch(req.url, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
  );
});
