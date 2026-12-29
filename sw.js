// Offline-Cache. Jede Version wird als Ganzes geladen und als Ganzes ausgeliefert, damit nie alte und neue Dateien gemischt laufen.
// Die Versionsnummer ist eine Prüfsumme der Dateien: nach jeder Änderung „node tests/stamp.mjs“ ausführen.
const C = 'orbit-cadet-a78649f0d6', F = ['./', 'css/style.css', 'js/boot.js', 'js/main.js', 'js/rules.js', 'js/physics.js', 'js/table.js', 'js/kit.js', 'js/core.js', 'js/boards/index.js', 'js/boards/quest.js', 'js/boards/hotel.js', 'js/boards/hotel-art.js', 'js/boards/nature.js', 'js/boards/nature-art.js', 'js/render.js', 'js/art.js', 'js/audio.js', 'js/online.js', 'js/config.js', 'vendor/three.module.min.js', 'vendor/three.core.min.js', 'fonts/chakra-petch-latin-600-normal.woff2', 'fonts/chakra-petch-latin-700-normal.woff2', 'fonts/DSEG7Classic-Bold.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('orbit-cadet') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.open(C).then(c => c.match(q.mode === 'navigate' ? './' : q, { ignoreSearch: true })).catch(() => null).then(r => r || fetch(q)));
});
