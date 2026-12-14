# Active context

**Current focus**: Ronda 25 (en rama, esperando aprobación): cumpleaños de Dallana (TEMPORADAS 'cumple' 12-ago: globos, confeti, letrero «¡FELIZ CUMPLE!», sección `#fiestaSection` con la torta pixel `assets/pixel/torta.png` para soplar las velitas + `CARTA_CUMPLE`), aniversario (TEMPORADAS 'aniversario' 17-oct con `desdeAno: 2027`: resumen del año —días, cumplemes, recuerdos, fotos, cartas—, muro de polaroids y `CARTA_ANIVERSARIO`) y la cajita del cumplemes (`js/cajita.js`, `CAJITAS_CUMPLEMES` en config.js: desde enero cada 17 una sorpresa con vale; guarda `dallanaCajitas`, en respaldo). Sprites nuevos 10–15 en temporadas.png (globos, regalo, tortita, estrella). Atajos «🎂 Hoy» y «🎁 Cajita». NOVEDADES `2026-12-15c`. CSS v14.4, JS v4.36, caché v4.60.

**In progress**:

- [x] Sección «Buzón de papá» en la página (`#buzonSection`, buzón pixel `assets/pixel/buzon.png`) + aviso arriba `#cartaAviso` cuando llega una carta.
- [x] Limpieza de `propuesta/` (scripts viejos borrados).
- [x] Canciones comprimidas a 128 kbps con volumen parejo; la música ya no se precarga en el service worker.

**Decisions (recent)**:

- Rediseños navideños van con `body.navidad` (o `esDiciembre()` en base.js para el contador con corona); fuera de diciembre todo queda como antes (`.buzon-escena` y `.cf` con `display:none`).
- Variables de madera `--veta-h`/`--veta-v` viven en `:root`.

- Taller: del 1 al 12 se abren todas; desde el 13, cada una desde su día (`n <= hoy()`); fuera de diciembre la sección no aparece. Contenido editable en config.js (`TALLER`); `VALE_ALBUM` es un texto propuesto que Eduardo puede cambiar.
- Pruebas siempre con `Dallana.html?de=prueba` y ntfy bloqueado en Playwright.
- Navidad de verano: nada de nieve en el taller (piezas en `propuesta/navidad_verano.py`); adornos 9 «Cerezas» y 14 «Pan de pascua»; stickers 13 y 17 son el gruñón verde y mi pobre angelito. El muñeco de nieve y el suéter salieron de la rotación navideña (`DISFRACES_NAVIDAD`) y quedan para el resto del año.
- Talca es Eduardo y Arauco es Dallana (corrección de Eduardo); ya corregido en todo el sitio.
- Minijuegos: 3 fases cada uno; si pierde, el próximo intento parte desde la fase alcanzada (en memoria, `JUEGOS_TALLER.faseGuardada`); `opciones.fase` sirve para probar una fase.

- Cartas de papá llegan por ntfy (tema `NTFY_CARTAS` en `js/alejandro.js`); los mensajes de Dallana van al tema de avisos `NTFY_TEMA`. ntfy.sh guarda solo 12 h.
- Alejandro vive en la capa superior (`popover="manual"`) para seguir visible sobre los diálogos de cartas; nunca camina sobre el texto (`zonasCarta()`).
- Disfraces: 39 hojas en `assets/pixel/disfraces/`, cambio aleatorio cada 3–6 min; de noche pijama.
- De noche (23–7 h) duerme, pero cualquier actividad (toque, tecla, scroll) lo despierta y actúa como de día; tras 90 s sin actividad vuelve a dormir (`actividadUsuario`, `INACTIVIDAD_DORMIR`).

**Open questions**:

- Los temas ntfy son públicos (están en el JS): evaluar temas reservados con ntfy Pro.

_Update when the task or branch focus changes._
