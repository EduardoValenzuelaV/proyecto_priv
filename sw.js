const CACHE_NAME = 'dallana-v4.61';
// Solo lo básico para abrir sin internet. Lo demás (fotos, GIF de recuerdos, stickers) se guarda
// en la caché cuando ella lo ve, así cada actualización no vuelve a bajar varios MB por adelantado.
// Ojo: no incluir './' — en GitHub Pages la carpeta no tiene index.html y responde 404, y eso
// hacía fallar toda la instalación (sin modo sin conexión en la página publicada).
const ASSETS_TO_CACHE = [
  './Dallana.html',
  './Dallana.css?v=14.3',
  './propuesta-anonuevo.css?v=3',
  './js/config.js?v=4.37',
  './js/base.js?v=4.37',
  './js/libritos.js?v=4.37',
  './js/secciones.js?v=4.37',
  './js/uso.js?v=4.37',
  './js/avisos.js?v=4.37',
  './js/alejandro.js?v=4.37',
  './js/animaciones.js?v=4.37',
  './js/tarjetitas.js?v=4.37',
  './js/juego.js?v=4.37',
  './js/respaldo.js?v=4.37',
  './js/navidad.js?v=4.37',
  './js/temporadas.js?v=4.37',
  './js/rendimiento.js?v=4.37',
  './js/taller-juegos.js?v=4.37',
  './js/travesuras.js?v=4.37',
  './js/taller.js?v=4.37',
  './js/cine.js?v=4.37',
  './js/album.js?v=4.37',
  './js/sala.js?v=4.37',
  './js/menu.js?v=4.37',
  './js/inicio.js?v=4.37',
  './manifest.json',
  './assets/icons/icon-192.png',
  './assets/pixel/alejandro.png?v=5',
  './assets/pixel/buzon.png?v=1',
  './assets/pixel/adornos.png?v=1',
  './assets/pixel/postal-manana.png?v=1',
  './assets/pixel/postal-tarde.png?v=1',
  './assets/pixel/postal-noche.png?v=1',
  './assets/pixel/dragones.png?v=3',
  './assets/pixel/disfraces/cartero.png?v=2',
  './assets/pixel/disfraces/reno.png?v=2',
  './assets/pixel/disfraces/duende-ayudante.png?v=2',
  './assets/pixel/disfraces/viejito-pascuero.png?v=2',
  './assets/pixel/taller/taller.gif?v=2',
  './assets/pixel/taller/adornos.png?v=2',
  './assets/pixel/taller/stickers.png?v=2',
  './assets/pixel/taller/arbol.png?v=2',
  './assets/pixel/taller/arbol-encendido.png?v=2',
  './assets/pixel/taller/prop-pinta.png?v=2',
  './assets/pixel/taller/prop-envuelve.png?v=2',
  './assets/pixel/taller/prop-hornea.png?v=2',
  './assets/pixel/taller/prop-duerme.png?v=2',
  './assets/fotos/portada-polaroid.jpg?v=2',
  './assets/fotos/portada-tira.jpg?v=1'
];

self.addEventListener('install', event => {
  event.waitUntil(
    // de a uno: si algún archivo falla, los demás igual quedan guardados y la instalación no se cae
    caches.open(CACHE_NAME).then(cache => Promise.allSettled(ASSETS_TO_CACHE.map(url => cache.add(url))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

// Red primero: así cada publicación se ve al instante; la caché solo cubre el modo sin conexión.
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const mismoOrigen = url.origin === self.location.origin;
  // lo que va a otros sitios (ntfy, el servidor del rincón) no pasa por aquí: va directo a la red
  if (!mismoOrigen) return;
  // La música va directo a la red (y al caché normal del navegador): así funcionan las peticiones
  // por partes (Range) que usa el iPhone para reproducir y adelantar, y no se descargan 33 MB de una vez.
  if (request.headers.has('range') || url.pathname.includes('/assets/musica/')) return;
  // la revisión de «¿hay versión nueva?» va siempre a la red y no se guarda (si no, llenaría la caché)
  if (url.searchParams.has('comprobar')) return;
  event.respondWith(
    fetch(request).then(response => {
      if (mismoOrigen && response.ok && !url.pathname.includes('/api/')) {
        const copia = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copia));
      }
      return response;
    }).catch(() =>
      caches.match(request).then(cached => cached || (request.mode === 'navigate' ? caches.match('./Dallana.html') : Response.error()))
    )
  );
});
