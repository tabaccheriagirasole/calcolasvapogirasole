// Service worker di "Calcola Svapo Girasole"
// Strategia: prima la rete (così gli aggiornamenti arrivano subito), se non c'è connessione usa la copia salvata.
// Quando modifichi i file, cambia il numero di versione qui sotto per far ripulire la vecchia cache.
const CACHE = 'calcolasvapogirasole-v1';

const FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/favicon.png',
  './assets/sfondo.svg',
  './assets/logo.svg',
  './assets/nato.svg',
  './assets/poppins-latin-400-normal.woff2',
  './assets/poppins-latin-700-normal.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
