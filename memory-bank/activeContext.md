# Active context

**Current focus**: Ronda 10 (en la rama): limpieza de código muerto hecha; primera propuesta de diseño rechazada («no me gusta»); segunda enviada (pendiente que Eduardo elija): taller con regalitos envueltos en SVG (8 papeles navideños, etiqueta con el número, abiertos con papel de seda y el adorno brillando, hoy con halo y chispitas, 24 dorado con estrella) sobre terciopelo verde con luces; contador dentro de una corona navideña; onda de la canción como lucecitas y play como esfera; corazones colgando de una guirnalda y recuerdos como etiquetas kraft; dorso de tarjetita de terciopelo rojo con filete dorado y pino; buzón en una escena nevada con pino y sobres con lacre; fotos colgadas de un cordel con perritos de madera y luces; museo con pared ciruela, guirnalda y focos; la carta rodeada de pino, naranja seca, canela y esferas. Maquetas en el scratchpad de la sesión (`prop2/`: `gen.py` y `gen2.py` generan el arte SVG). Rondas 8, 8b (fluidez) y 9 (estantería de madera de los libritos) en main. Rondas 6 y 7 (taller 3D) ya en main.

**In progress**:

- [x] Sección «Buzón de papá» en la página (`#buzonSection`, buzón pixel `assets/pixel/buzon.png`) + aviso arriba `#cartaAviso` cuando llega una carta.
- [x] Limpieza de `propuesta/` (scripts viejos borrados).
- [x] Canciones comprimidas a 128 kbps con volumen parejo; la música ya no se precarga en el service worker.

**Decisions (recent)**:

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
