// Service worker: guarda l'app (no les dades) perquè òbriga a l'instant i sense connexió.
// Les dades es guarden a part, al localStorage (js/api.js). tools/publicar_web.js canvia VERSIO
// i la llista FITXERS en cada publicació; quan canvien, l'iPhone descarrega la versió nova.
const VERSIO = '2026-12-04-7c288592';
const FITXERS = ["./","css/app.css","icones/apple-touch-icon.png","icones/favicon.svg","icones/icona-192.png","icones/icona-512.png","icones/icona-maskable-512.png","index.html","js/api.js","js/app.js","js/context.js","js/esports.js","js/format.js","js/grafics.js","js/model.js","js/textos.js","js/vistes/altres.js","js/vistes/calendari.js","js/vistes/comuns.js","js/vistes/inici.js","js/vistes/registre.js","js/vistes/xat.js","manifest.webmanifest"];
const CACHE = 'entrenaments-' + VERSIO;

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FITXERS.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('entrenaments-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (ev) => {
  const r = ev.request;
  // Només els fitxers de l'app; les crides a Google (POST) passen directes.
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    ev.respondWith(caches.match('index.html').then(c => c || fetch(r)));
    return;
  }
  ev.respondWith(caches.match(r, { ignoreSearch: true }).then(c => c || fetch(r)));
});
