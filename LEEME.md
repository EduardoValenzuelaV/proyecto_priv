# Un rincón para Dallana

Página estática publicada con GitHub Pages:

`https://eduardovalenzuelav.github.io/proyecto_priv/Dallana.html`

## Archivos

- `Dallana.html`, `Dallana.css` y `sw.js` (modo sin conexión).
- `js/`: la lógica, separada por partes y cargada en orden desde `Dallana.html`
  (orden y detalles en `memory-bank/techContext.md`). Todas comparten el mismo ámbito global, así que el orden importa.
- `assets/`: fotos, música, sprites de Alejandro, stickers y GIF de recuerdos.
- `rincon-servidor/`: servidor opcional en Cloudflare (respaldo con PIN, cartas que no se pierden,
  estadísticas guardadas). Ver `rincon-servidor/GUIA.md`. Mientras `URL_RINCON` esté vacío la
  página funciona sola, directo con ntfy.
- `estadisticas.html`: panel privado con lo que usa Dallana (se abre con el enlace del
  resumen diario que llega por ntfy, o con el PIN si el servidor está publicado).

## Probar en local

```powershell
python -m http.server 8765
```

Y abre `http://localhost:8765/Dallana.html` (en localhost no se mandan avisos).

## Al publicar un cambio

Sube el número `?v=` de cada archivo CSS/JS que cambió en `Dallana.html` **y** en `sw.js`,
y cambia `CACHE_NAME` en `sw.js`. La página avisa sola a Dallana que hay cosas nuevas.
