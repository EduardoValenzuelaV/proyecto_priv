# Tech context

**Stack**

- Sitio estático: `Dallana.html`, `Dallana.css`, `sw.js` (service worker red primero), `manifest.json` y la lógica en `js/` (scripts clásicos con `defer`, mismo ámbito global, se cargan en este orden): config (datos, FECHA_INICIO, URL_RINCON, NTFY_*, USO_CATEGORIAS) → base → libritos → secciones → uso → avisos → alejandro → animaciones → tarjetitas → juego → respaldo → navidad → rendimiento → taller-juegos → taller → menu → inicio. Ojo: código que corre al cargar no puede llamar funciones de un archivo posterior (por eso `marcarRespaldo` está en base y `registrarUso` en uso, antes de avisos).
- Versiones: todos los `js/*.js` llevan el mismo `?v=`; `Dallana.html` guarda además un comentario `<!-- Dallana.js?v=X -->` para que las páginas viejas detecten la actualización. Script para subir versiones: el de la sesión (`versiones.py <js> <css> <cache>`), o a mano en Dallana.html + sw.js.
- `estadisticas.html`: panel privado (noindex) para Eduardo; lee `#respaldo=CÓDIGO` (el enlace del resumen diario por ntfy) no muestra nada sin ese enlace (nunca con PIN: el PIN lo sabe Dallana); usa `js/config.js`.
- Publicado en GitHub Pages: https://eduardovalenzuelav.github.io/proyecto_priv/Dallana.html
- Sin backend propio: el backend Python (Render) y el panel de administración se eliminaron el 2026-12-01 (nunca se publicaron).
- Pixel art: scripts Python + Pillow en `propuesta/`.
- Taller 3D (`js/taller3d/*.js`, módulos ES): `taller.js` los importa con `import()` solo al abrir cada escena (subir `V3D` en taller.js y el `?v=` de los `import … from './base.js?v=1'` al cambiarlos). Usan `js/vendor/three-taller.js`: three.js r171 + EffectComposer, RenderPass, UnrealBloomPass, OutputPass, RoomEnvironment y RoundedBoxGeometry en un archivo (≈690 KB, 180 KB gzip). Para regenerarlo: `npm i three@0.171 esbuild`, un archivo de entrada con `export * from 'three'` y los `export { … } from 'three/addons/…'`, y `npx esbuild entrada.js --bundle --format=esm --minify --outfile=js/vendor/three-taller.js`. No van en el precache del service worker (se guardan al usarse). Prueba determinista: `window.__taller3dCap = true` antes de cargar y luego `window.__cuadro3d(t)`.

**Servicios externos**

- ntfy.sh: `NTFY_TEMA` (avisos y mensajes de Dallana para Eduardo; Eduardo también responde ahí desde la app) y `NTFY_CARTAS` (cartas de Eduardo). La página lee ambos con `/json?poll=1`; en `NTFY_TEMA` las cartas son los mensajes sin un título de `TITULOS_DE_LA_PAGINA`. Si se agrega un título nuevo a `notificar`, sumarlo a esa lista. Títulos con emoji solo vía publicación JSON (los headers HTTP no aceptan emoji). Los avisos (`notificar`) se publican como JSON en `https://ntfy.sh/` sin cabeceras (petición simple, sin preflight); al salir con `sendBeacon`; los que fallan quedan en `dallanaAvisosPendientes` y se reintentan. Lo chico va por `anotar()` y sale agrupado cada 20 s. `avisarVisita()` corre justo después de definirse (no al final), para que un error más abajo no apague los avisos.

- Respaldo sin servidor: `NTFY_RESPALDO` (Eduardo se suscribe en la app ntfy). La página manda un enlace `Dallana.html#respaldo=…` una vez al día si el progreso cambió; abrirlo en el teléfono de Dallana recupera y combina (listas se unen, números quedan con el mayor). Claves en `RESPALDO_CLAVES`.
- Servidor opcional `rincon-servidor/` (Cloudflare Worker + KV): `/api/entrar` (PIN → token), `/api/cartas`, `/api/aviso`, `/api/progreso`; secretos PIN, CLAVE, NTFY_CARTAS, NTFY_AVISOS. Activo solo si `URL_RINCON` no está vacío.

**Build & test**

- Sesiones en la nube: Playwright (celular 390×844, `Dallana.html?de=prueba`, ntfy bloqueado con `ctx.route`). Para comprobar que una limpieza de CSS no cambia nada: comparar estilos computados de todos los elementos contra `origin/main` (azar fijo, movimiento reducido).

- Sin build. Pruebas: Edge headless (`msedge --headless --dump-dom/--screenshot`) con un script de prueba inyectado; `fetch` simulado para no enviar avisos reales. Edge headless no baja de ~496 px de ancho y las capturas ignoran el scroll.

**Constraints**

- En el PC de Eduardo no hay Node (las sesiones en la nube de Claude sí tienen Node + Playwright con Chromium: ahí se miden rendimiento y se sacan las capturas). ffmpeg está instalado con winget (`Gyan.FFmpeg`, en `%LOCALAPPDATA%\Microsoft\WinGet\Packages`). Servidor local de prueba: `.claude/launch.json` (`python -m http.server 8765`, sin soporte de Range).
- Cada cambio de CSS/JS sube versiones en `Dallana.html` y `sw.js`.
- `sw.js`: no precachear `./` (GitHub Pages responde 404 en la carpeta, no hay index.html); la instalación usa `Promise.allSettled` para que un archivo que falle no la tumbe.
- **Pruebas en la página:** visitarla siempre con el enlace de prueba `Dallana.html?de=prueba` (los avisos de ntfy dicen «Prueba», no «Dallana»). Las pruebas locales (localhost) no envían avisos.
