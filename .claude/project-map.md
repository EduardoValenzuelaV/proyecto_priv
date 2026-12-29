# Project Structure Map

Sitio estático (sin build) publicado en GitHub Pages. Detalles en `memory-bank/`.

## Página
- `Dallana.html` — la página (secciones en `main`, diálogos, orden de scripts).
- `Dallana.css` — todos los estilos (tokens en `:root`; secciones por capítulo; reglas de rendimiento al final).
- `GUIA_EDICION_DALLANA.md` — mapa completo para editar todo el proyecto.
- `ano-nuevo.html`, `ano-nuevo.css`, `ano-nuevo.js` — versión independiente y editable del diseño de Año Nuevo, con comentarios en español.
- `sw.js` — service worker (red primero, `CACHE_NAME`); `manifest.json`.
- `estadisticas.html` — panel privado de Eduardo (enlace del resumen diario).

## js/ (scripts clásicos, mismo ámbito global, en este orden)
config (datos y contenido) → base → libritos (Ábreme cuando) → secciones → uso → avisos (ntfy) → alejandro (cangrejo) → animaciones (cielo, nubes, dragones) → tarjetitas → juego → respaldo → navidad → rendimiento (congela lo que no se ve) → taller-juegos → taller (calendario de diciembre) → menu → inicio.

## js/taller3d/ (módulos ES, se importan al abrir cada escena)
base (renderer único, utilidades, `fusionarEstaticos`) · escenario (el taller de Alejandro) · regalo · arbol · cupon · stickers · postal · fuegos · `js/vendor/three-taller.js` (three.js r171).

## Otros
- `assets/` — fotos, música, pixel art (`pixel/`, disfraces, taller), stickers.
- `propuesta/*.py` — generadores Python + Pillow del pixel art (no editar los PNG a mano).
- `rincon-servidor/` — servidor opcional en Cloudflare (inactivo mientras `URL_RINCON` esté vacío).
- `memory-bank/` — contexto persistente del proyecto.
