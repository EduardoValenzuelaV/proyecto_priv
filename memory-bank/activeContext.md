# Active context

**Current focus**: Ronda 23 (en main, trabajo programado de las 4:30): temporadas automáticas. Datos en `TEMPORADAS` (config.js: id, desde/hasta 'MM-DD', saludo, disfraces, frases); lógica en base.js (`temporadasActivas`, `temporadaActual` = la primera activa de la lista, `enTemporada`, `temporadaNavidad`). Orden/prioridad: Año Nuevo (31-dic–2-ene, encima de la Navidad), San Valentín (8–15 feb), Halloween (25 oct–1 nov), Navidad (1 dic–14 ene). `js/temporadas.js` pone body.halloween/.sanvalentin/.anonuevo y sus decoraciones (banderines pixel por sección, telarañas, luna y murciélagos, pétalos, fuegos artificiales, banderín «¡FELIZ AAAA!», copas; portadas teñidas) con sprites `assets/pixel/temporadas.png` (`propuesta/temporadas.py`, 1,3 KB). Alejandro: en temporada solo sus disfraces (`disfracesDeTemporada`) y saluda con una frase de la temporada una vez al día. Corazones que suben cambian de color por temporada. Probar cualquier día con `?fecha=AAAA-MM-DD`. `html{overflow-x:clip}`. NOVEDADES `2026-12-15b`.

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
