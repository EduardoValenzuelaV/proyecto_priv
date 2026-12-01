# Tech context

**Stack**

- Sitio estático: `Dallana.html`, `Dallana.css`, `Dallana.js`, `sw.js` (service worker red primero), `manifest.json`.
- Publicado en GitHub Pages: https://eduardovalenzuelav.github.io/proyecto_priv/Dallana.html
- Backend opcional en Python (`Dallana_main.py`); el sitio funciona sin él.
- Pixel art: scripts Python + Pillow en `propuesta/`.

**Servicios externos**

- ntfy.sh: `NTFY_TEMA` (avisos y mensajes de Dallana para Eduardo; Eduardo también responde ahí desde la app) y `NTFY_CARTAS` (cartas de Eduardo). La página lee ambos con `/json?poll=1`; en `NTFY_TEMA` las cartas son los mensajes sin un título de `TITULOS_DE_LA_PAGINA`. Si se agrega un título nuevo a `notificar`, sumarlo a esa lista. Títulos con emoji solo vía publicación JSON (los headers HTTP no aceptan emoji). Los avisos (`notificar`) se publican como JSON en `https://ntfy.sh/` sin cabeceras (petición simple, sin preflight); al salir con `sendBeacon`; los que fallan quedan en `dallanaAvisosPendientes` y se reintentan. Lo chico va por `anotar()` y sale agrupado cada 20 s. `avisarVisita()` corre justo después de definirse (no al final), para que un error más abajo no apague los avisos.

- Respaldo sin servidor: `NTFY_RESPALDO` (Eduardo se suscribe en la app ntfy). La página manda un enlace `Dallana.html#respaldo=…` una vez al día si el progreso cambió; abrirlo en el teléfono de Dallana recupera y combina (listas se unen, números quedan con el mayor). Claves en `RESPALDO_CLAVES`.
- Servidor opcional `rincon-servidor/` (Cloudflare Worker + KV): `/api/entrar` (PIN → token), `/api/cartas`, `/api/aviso`, `/api/progreso`; secretos PIN, CLAVE, NTFY_CARTAS, NTFY_AVISOS. Activo solo si `URL_RINCON` no está vacío.

**Build & test**

- Sin build. Pruebas: Edge headless (`msedge --headless --dump-dom/--screenshot`) con un script de prueba inyectado; `fetch` simulado para no enviar avisos reales. Edge headless no baja de ~496 px de ancho y las capturas ignoran el scroll.

**Constraints**

- En este equipo no hay Node. ffmpeg está instalado con winget (`Gyan.FFmpeg`, en `%LOCALAPPDATA%\Microsoft\WinGet\Packages`). Servidor local de prueba: `.claude/launch.json` (`python -m http.server 8765`, sin soporte de Range).
- Cada cambio de CSS/JS sube versiones en `Dallana.html` y `sw.js`.
- `sw.js`: no precachear `./` (GitHub Pages responde 404 en la carpeta, no hay index.html); la instalación usa `Promise.allSettled` para que un archivo que falle no la tumbe.
