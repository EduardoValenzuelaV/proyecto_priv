# Guía para editar todo el proyecto Dallana

Este proyecto ya está completo en Visual Studio. No hace falta copiarlo a otro archivo:
abre las carpetas de este repositorio y edita los archivos indicados abajo.

## Archivos principales

### Estructura y textos visibles

- `Dallana.html`: estructura de toda la página.
  - Portada: el bloque `<div class="envelope" id="welcome">`.
  - Secciones: los bloques `<section>` dentro de `<main>`.
  - Diálogos y ventanas: los elementos `<dialog>`.
  - Orden de carga: los `<script>` al final del archivo.

- `js/config.js`: datos editables principales.
  - Fecha de inicio y configuración general.
  - Cartas, mensajes, frases y contenido.
  - Calendario del taller.
  - Fechas especiales y temporadas.
  - Cambiar textos aquí evita tener que buscar dentro de la estructura HTML.

### Diseño visual

- `Dallana.css`: todos los estilos del proyecto.
  - `:root`: colores, fuentes y variables globales.
  - Secciones numeradas: estilos de cada capítulo.
  - Portada, cartas, sobres y álbum.
  - Alejandro, stickers, calendario y animaciones.
  - Reglas al final: rendimiento y ajustes para celulares.

- `assets/`: imágenes, fotos, música, stickers y pixel art.
  - No renombres archivos sin actualizar las rutas en HTML, CSS o JavaScript.
  - Los archivos de pixel art se generan con Python en `propuesta/`.

### JavaScript por función

Los archivos de `js/` se cargan en el orden indicado en `Dallana.html`.
No cambies ese orden sin entender las dependencias.

- `js/base.js`: funciones comunes, fecha simulada, días juntos y almacenamiento.
- `js/libritos.js`: cartas `Ábreme cuando...` y sus hojas.
- `js/secciones.js`: portada, museo, carta principal y secciones.
- `js/uso.js`: estadísticas de uso y progreso diario.
- `js/avisos.js`: avisos enviados por ntfy.
- `js/alejandro.js`: comportamiento, disfraces, rutinas y cartas de Alejandro.
- `js/animaciones.js`: cielo, dragones, música, corazones y efectos.
- `js/tarjetitas.js`: tarjetas y elementos especiales.
- `js/juego.js`: juego de atrapar corazones.
- `js/respaldo.js`: guardar y recuperar progreso.
- `js/navidad.js`: decoración y comportamiento navideño.
- `js/temporadas.js`: Halloween, San Valentín y Año Nuevo.
- `js/rendimiento.js`: pausa efectos fuera de pantalla.
- `js/taller-juegos.js`: datos y lógica de los juegos del taller.
- `js/travesuras.js`: travesuras de Alejandro.
- `js/taller.js`: calendario de diciembre y apertura de puertitas.
- `js/cine.js`: cartelera y recuerdos de películas.
- `js/album.js`: álbum de momentos.
- `js/sala.js`: sala de juegos.
- `js/menu.js`: menú de accesos.
- `js/inicio.js`: arranque final y verificaciones.

### Taller 3D

Los archivos de `js/taller3d/` se cargan solo cuando se abre una escena.

- `base.js`: renderer, materiales, texturas y utilidades.
- `escenario.js`: taller de Alejandro.
- `regalo.js`: regalo de una puertita.
- `arbol.js`: árbol de Navidad.
- `cupon.js`: imprenta de cupones.
- `stickers.js`: stickers 3D.
- `postal.js`: postal 3D.
- `fuegos.js`: fuegos de Nochebuena.
- `vendor/three-taller.js`: biblioteca Three.js empaquetada.

## Archivos de conexión y publicación

- `sw.js`: caché del sitio. Si cambias CSS o JavaScript, aumenta `CACHE_NAME`.
- `manifest.json`: nombre, iconos y configuración de instalación.
- `estadisticas.html`: panel privado de estadísticas.
- `rincon-servidor/src/index.js`: servidor opcional. No es necesario si `URL_RINCON`
  está vacío en `js/config.js`.
- `memory-bank/`: contexto técnico del proyecto.

## Qué editar según lo que quieras cambiar

| Cambio | Archivo |
|---|---|
| Texto de portada, títulos o estructura | `Dallana.html` |
| Cartas, frases, mensajes, fechas y datos | `js/config.js` |
| Colores y tamaños globales | `Dallana.css`, sección `:root` |
| Diseño de una sección | `Dallana.css` |
| Comportamiento de Alejandro | `js/alejandro.js` |
| Animaciones y cielo | `js/animaciones.js` |
| Temporadas y decoraciones | `js/temporadas.js` |
| Fechas de temporadas | `js/config.js`, arreglo `TEMPORADAS` |
| Calendario de diciembre | `js/taller.js` y `js/config.js` |
| Fotos, música o stickers | carpeta `assets/` |
| Caché después de publicar cambios | `sw.js` |

## Cómo probar cambios

1. Abre `Dallana.html` en el navegador usando el servidor local del proyecto.
2. Usa `Dallana.html?de=prueba` para evitar avisos reales.
3. Para probar otra fecha, agrega `&fecha=2027-01-01`.
4. Después de cambiar CSS o JavaScript, aumenta las versiones `?v=` en `Dallana.html`
   y `CACHE_NAME` en `sw.js`.

## Convención de comentarios

- Los comentarios grandes separan una función completa.
- Los comentarios cortos explican una decisión o una regla difícil.
- Si cambias una fecha, un texto o una variable, agrega una nota junto al valor.
- No borres `Dallana.html`, `Dallana.css` ni los archivos de `js/`:
  el sitio depende de todos ellos.
