# System patterns

- **Estructura**: una sola página (`Dallana.html`) con secciones en `main` y diálogos `<dialog>`; estilos en `Dallana.css`; lógica en `js/` (scripts clásicos, ámbito global compartido) y el taller 3D en `js/taller3d/` (módulos ES con three.js).
- **Datos**: el contenido vive en `js/config.js` (cartas, libritos, frases, `TALLER`); lo que llega de Eduardo viene por ntfy; el progreso de Dallana queda en `localStorage` (respaldo por ntfy).
- **Rendimiento**: animar solo `transform`/`translate`/`opacity` (nunca `background-position` ni colores en bucles); sprites con la regla común `hoja-12` (`::before` o `.ale-hoja`); arte pesado como `<img>` SVG (data URI) en vez de SVG en línea; `js/rendimiento.js` congela lo que no se ve (`.fuera-de-vista`). Nunca `background-attachment:fixed` (el cielo vive en `body::before` fijo con capa propia) ni `backdrop-filter`; nada de filtros SVG (`feTurbulence`) como fondo: las texturas son PNG en `assets/texturas/` (`--veta-h`, `--veta-v`, `--fibra`). Travesuras del taller: Web Animations sobre `translate`/`rotate`/`scale`/`opacity` en `cqw`. Cada cuadro del hilo principal recalcula todas las animaciones que corren (aunque vayan en el compositor): mantener pocas a la vez (una animación por elemento, pausar lo que no se ve) y evitar `body:has()` (usar clases en `body`).
- **Evitar**: reglas o `@keyframes` repetidos con el mismo nombre (gana el último y el primero queda muerto); dejar clases o archivos de propuestas viejas en el repo.

## Estilos (v3)

- Colores solo vía tokens de `:root` en `Dallana.css`; no añadir hex sueltos.
- Stickers: `<img class="sticker sticker--tl|tr">` como hijo directo de la sección; la sección reserva la franja superior con `:has(>.sticker)`. Máximo dos por sección.
- Al cambiar CSS/JS, subir `?v=` en `Dallana.html` y `CACHE_NAME` en `sw.js`.

## Coherencia entre secciones

- Cada sección de `main`: kicker numerado «NN · Nombre» (01–08), título h2 Fraunces 600 `clamp(28px,5vw,40px)` color tinta, subtítulo en cursiva serif 17 px, dos stickers arriba y cinta de álbum. Fondo: degradado crema → `--tinte`, que sigue una escalera cálida `--tono-1`…`--tono-7` (crema → rosa, más tibia en cada capítulo) hasta el rojo de la carta 08. Azul, verde y mantequilla son solo acentos de objetos, nunca fondos de sección. Fondo de página: cielo pastel (celeste → durazno → rosa) de día y azul tinta → rosa de atardecer de noche (20–6), con nubes pixel en capas y dragoncitos que cruzan por detrás (`#cielo`, z -1; nunca encima del contenido como Alejandro). Únicas excepciones deliberadas: museo (pared con puntitos) y 08 «La carta» (rojo cereza, cierre).
- Portada (`#welcome`): mantel de cuadrillé según la hora, letra Caveat, mismos tokens.

## Pixel art

- Todo el pixel art se genera con Python + PIL en `propuesta/` (sprites como formas o grillas, contorno con `contorno()`, escalado NEAREST). No editar los PNG a mano.
- Alejandro: `propuesta/alejandro2.py` → `assets/pixel/alejandro.png` (11 filas, celdas 72×86; ver mapa de estados abajo). Disfraces: `propuesta/disfraces2.py --hojas assets/pixel/disfraces`.
- En CSS la hoja va en `--hoja` y la fila en `--fila`; se anima con `hoja-12` (`steps(12)`, `translate`) e `image-rendering:pixelated`.

## Alejandro (js/alejandro.js)

- Estado en `data-estado` del `<aside>`; prioridad: reacción > música > hablando > caminando > hora.
- Movimiento con la propiedad CSS `translate` (no `transform`, que se usa para agacharse al hacer scroll). En su esquina no lleva `translate` (ni siquiera 0): crearía un marco para los globos `position:fixed` del teléfono.
- Antes de hablar (globo, frase, carta) vuelve a su esquina con `volverACasa()`. No habla si hay un `<dialog>` abierto.

## Alejandro: mapa de estados (js/alejandro.js)

- **Filas del sprite** (`alejandro.png` y cada disfraz, 72×86, 12 cuadros, 11 filas): 0 salto · 1 aplaudir · 2 bailar · 3 dormir · 4 bostezar · 5 caminar · 6 saludar · 7 llorar · 8 enamorado · 9 enojado · 10 mareado. Si se agregan filas: `propuesta/alejandro2.py` y luego `disfraces2.py --hojas assets/pixel/disfraces`; actualizar `background-size` en CSS (sprite, portada, carga, estampilla) y subir `?v=` de las hojas.
- **Estado visible** (`estadoAlejandro`): reacción (`alejandroReacciona(tipo, ms)`) > música > globo abierto > caminando > hora (`dormir` 23–7 salvo `despiertoDeNoche`). Caminar borra la reacción del momento.
- **Moverse**: `caminarA` marca `alejandroMoviendo`; `enCasa()` solo es true cuando llegó (sin `translate`). Los globos solo se abren en casa (si no, los `position:fixed` del teléfono se angostan).
- **Hablar**: `alejandroDice(texto, titulo, accion, importante)` devuelve si habló. No habla con globo grande, diálogo abierto o portada visible; lo `importante` queda en `dichosPendientes` y se dice al cerrar (`decirPendientes`).
- **Disfraz**: `ponerDisfraz`; rotación cada 2–4 min (`programarDisfraz`); de noche pijama; fecha especial (`FECHAS_ALEJANDRO`, `disfrazDelDia`) manda todo el día; `guia-de-museo` (máximo 2 min, `GUIA_MAX`) y `cartero` fuera de la rotación.
- **Rutinas** (`RUTINAS`, una vez al día en `dallanaRutinas`): mañana 7–12, almuerzo 13–15, tarde 17–20, noche 21–23; se revisan al saludar y cada minuto. `CUMPLE_DALLANA` = 12 de agosto (disfraz de cumpleaños, llora de emoción y confeti).
- **Reacciones**: 6 toques en 2,5 s → enojado; scroll muy rápido → mareado (cada 5 min); carta principal leída >30 s → llora; 10 corazones → enamorado; ≥2 días sin entrar → llora «te extrañé»; pestaña oculta >20 min → saluda; carta nueva → «!» y corre al buzón; mensaje a papá → disfraz de cartero mientras entrega.
- **Comandos de papá** por ntfy: `/borrar`, `/editar`, `/buzon`, `/alejandro <frase>`, `/disfraz <nombre>`.

## Animaciones

- Todas respetan `prefers-reduced-motion` (`animarMucho()`).
- Nada que dependa solo de IntersectionObserver para mostrar contenido: siempre hay respaldo (scroll/tiempo).
- Web Audio solo en PC con mouse; en teléfonos se usa la onda animada (bloquear la pantalla podría cortar la música).
- Escenas 3D del taller: un solo `WebGLRenderer` (`base.js`) que se mueve entre escenas; cada escena se monta en un `.tl-3d` del diálogo y `mostrar()`/cerrar la detienen (`parar3D`, libera geometrías y texturas). Si falla la carga o no hay WebGL2, se quita el `.tl-3d` y queda la versión de siempre. Con «reducir movimiento» no se usa 3D.

