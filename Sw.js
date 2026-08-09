// Service Worker de FRIEND'S A&B - POS
// Objetivo: (1) que Chrome pueda "instalar" la app como si fuera nativa,
// y (2) que una vez instalada, siga abriendo aunque no haya internet.
//
// Guarda una copia de los archivos base (HTML, manifest, íconos) la
// primera vez que se abre con conexión, y de ahí en adelante los sirve
// desde esa copia guardada si el internet falla.

const NOMBRE_CACHE = 'pos-friendsab-v1';

const ARCHIVOS_BASE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Al instalar el service worker, se guarda una copia de los archivos base.
self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(NOMBRE_CACHE).then((cache) => cache.addAll(ARCHIVOS_BASE))
  );
  self.skipWaiting();
});

// Se borran copias viejas de versiones anteriores del service worker.
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(
        claves
          .filter((clave) => clave !== NOMBRE_CACHE)
          .map((clave) => caches.delete(clave))
      )
    )
  );
  self.clients.claim();
});

// Estrategia: intenta primero la red (para que el menú/fotos más nuevos
// se vean si hay internet); si falla (sin conexión), usa la copia guardada.
self.addEventListener('fetch', (evento) => {
  evento.respondWith(
    fetch(evento.request)
      .then((respuesta) => {
        // Guarda una copia fresca de lo que sí se pudo descargar
        const copia = respuesta.clone();
        caches.open(NOMBRE_CACHE).then((cache) => cache.put(evento.request, copia));
        return respuesta;
      })
      .catch(() => caches.match(evento.request))
  );
});