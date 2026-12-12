// Service worker WakatShop : l'app s'ouvre même avec une connexion faible.
// Les appels au script Google (données, versements) ne sont JAMAIS mis en cache.
const CACHE = 'wakatshop-v1';
const FICHIERS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(noms => Promise.all(noms.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Ne pas toucher aux données (Apps Script, etc.)
  if (url.origin !== self.location.origin) return;
  // Réseau d'abord, cache en secours : le client a toujours la dernière version
  e.respondWith(
    fetch(req).then(rep => {
      const copie = rep.clone();
      caches.open(CACHE).then(c => c.put(req, copie));
      return rep;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
