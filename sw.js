// Offline-Cache: App funktioniert auch ohne Netz.
const CACHE = 'kimmun-v3';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'vendor/qrcode.js', 'lang/de.json', 'lang/en.json', 'lang/es.json', 'lang/fr.json', 'lang/it.json', 'lang/pt.json', 'lang/nl.json', 'lang/pl.json', 'lang/tr.json', 'lang/uk.json', 'lang/ru.json', 'lang/ar.json', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x))))));
self.addEventListener('fetch', (e) => {
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
