# Active context

**Current focus**: Taller de Alejandro en versión **Navidad de verano** (en Chile la Navidad es en verano): postales, dibujos y textos sin nieve, disfraces nuevos «gruñón verde» y «mi pobre angelito», y minijuegos con 3 fases. Segunda ronda: puertitas 7, 12 y 20 son cupones (`tipo:'vale'`), la 8 es el recuerdo pixel de los patitos de la UdeC y la 23 son fotos de Dallana (`tipo:'foto'`, `fotos:[…]`); Eduardo va a mandar una foto nueva; Talca = Eduardo, Arauco = Dallana en el taller. En la rama `claude/admiring-mendel-s98ynb`; falta que Eduardo vea las fotos y autorice unirlo a main. Pendiente de decidir: la nieve que cae en toda la página en diciembre (`js/navidad.js`) sigue igual. A futuro: cofre del día, cartas programadas, más recuerdos pixel, cumplemes automático.

**In progress**:

- [x] Sección «Buzón de papá» en la página (`#buzonSection`, buzón pixel `assets/pixel/buzon.png`) + aviso arriba `#cartaAviso` cuando llega una carta.
- [x] Limpieza de `propuesta/` (scripts viejos borrados).
- [x] Canciones comprimidas a 128 kbps con volumen parejo; la música ya no se precarga en el service worker.

**Decisions (recent)**:

- Taller: del 1 al 12 se abren todas; desde el 13, cada una desde su día (`n <= hoy()`); fuera de diciembre la sección no aparece. Contenido editable en config.js (`TALLER`); `VALE_ALBUM` es un texto propuesto que Eduardo puede cambiar.
- Pruebas siempre con `Dallana.html?de=prueba` y ntfy bloqueado en Playwright.
- Navidad de verano: nada de nieve en el taller (piezas en `propuesta/navidad_verano.py`); adornos 9 «Cerezas» y 14 «Pan de pascua»; stickers 13 y 17 son el gruñón verde y mi pobre angelito. El muñeco de nieve y el suéter salieron de la rotación navideña (`DISFRACES_NAVIDAD`) y quedan para el resto del año.
- Talca es Eduardo y Arauco es Dallana (corrección de Eduardo); el resto del sitio (cartas en config.js, frases de Alejandro, productContext) aún dice lo contrario: preguntar antes de cambiarlo.
- Minijuegos: 3 fases cada uno; si pierde, el próximo intento parte desde la fase alcanzada (en memoria, `JUEGOS_TALLER.faseGuardada`); `opciones.fase` sirve para probar una fase.

- Cartas de papá llegan por ntfy (tema `NTFY_CARTAS` en `js/alejandro.js`); los mensajes de Dallana van al tema de avisos `NTFY_TEMA`. ntfy.sh guarda solo 12 h.
- Alejandro vive en la capa superior (`popover="manual"`) para seguir visible sobre los diálogos de cartas; nunca camina sobre el texto (`zonasCarta()`).
- Disfraces: 39 hojas en `assets/pixel/disfraces/`, cambio aleatorio cada 3–6 min; de noche pijama.
- De noche (23–7 h) duerme, pero cualquier actividad (toque, tecla, scroll) lo despierta y actúa como de día; tras 90 s sin actividad vuelve a dormir (`actividadUsuario`, `INACTIVIDAD_DORMIR`).

**Open questions**:

- Los temas ntfy son públicos (están en el JS): evaluar temas reservados con ntfy Pro.

_Update when the task or branch focus changes._
