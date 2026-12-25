// Primero la copia guardada: abre al tiro aunque la red sea mala o no haya.
// Al publicar cambios hay que subir el número de CACHE.
const CACHE = 'cocina-v10';
const FILES = ['./', 'index.html', 'styles.css', 'js/engine.js', 'js/recipes.js', 'js/icons.js', 'js/subs.js', 'js/app.js', 'manifest.webmanifest', 'icon.png', 'fotos/medallon.jpg', 'fotos/pomodoro.jpg', 'fotos/pollo.jpg', 'fotos/salmon.jpg'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('cocina-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((hit) => hit || fetch(e.request))
  );
});
