/* ============================================================
   ALEJANDRO: AYUDANTE QUE CUENTA LAS NOVEDADES
   Para anunciar algo nuevo: cambia NOVEDADES.version y escribe los mensajes.
   Se abre solo una vez por versión; después se puede tocar a Alejandro para volver a verlas.
   ============================================================ */
const NOVEDADES = {
  version: '2026-12-15c',
  mensajes: [
    '📖 ¡Mamá, tu álbum ahora se abre como un libro de verdad! En el computador se ven dos páginas, la hoja gira al pasarla y si tocas una foto la ves en grande 🔍',
    '📷 Papá le puso fotos nuevas de ustedes dos, y ahora se ven completitas, sin cortarse. Y el 16 aparece una hoja sorpresa… 💞',
    '⭐ El 24 pongo yo mismo la estrella en la punta de tu árbol: es de cristal dorado y brilla muchísimo. ¡Y el 31 hay una travesura de Año Nuevo con 12 uvas! 🍇',
    '🕹️ En la sala de juegos hay 8 maquinitas y cuento cada vez que ganas. ¿Ya probaste la Carrera a Nochebuena? 🏖️',
    '🪟 En la ventana de mi taller hago una travesura tras otra: termino una y a los 5 segundos empiezo la siguiente (si la tocas, parto al tiro) 😇',
    '🎁 ¡Y un secreto! Cuando termine diciembre aparece la cajita del cumplemes: cada 17 se abre una nueva con una sorpresa de papá y un vale para canjear con él 💝',
    '📅 ¡Y ahora la página se viste sola según la fecha! Halloween 🎃, Navidad 🎄, Año Nuevo 🥂 y San Valentín 💘… y yo tengo un disfraz para cada una. ¡Te voy a sorprender todo el año, mamá!',
    '🦀 Y ya no me quedo dormido: te acompaño a cualquier hora. Eso sí, si entras muy tarde me voy a preocupar… ¡a descansar, mamá! 😴💗'
  ]
};
let alejandroPaso = 0;

let alejandroModo = 'novedades';   // novedades | menu | secreto

function modoGlobo(modo) {
  alejandroModo = modo;
  const menu = $('alejandroMenu'), pie = document.querySelector('.alejandro-pie');
  if (menu) menu.hidden = modo !== 'menu';
  if (pie) pie.hidden = modo === 'menu';
}

function pintarAlejandro() {
  const texto = $('alejandroTexto'), paso = $('alejandroPaso'), sig = $('alejandroSiguiente');
  const total = NOVEDADES.mensajes.length;
  modoGlobo('novedades');
  if (sig) sig.hidden = false;
  if (texto) texto.textContent = NOVEDADES.mensajes[alejandroPaso];
  if (paso) paso.textContent = `${alejandroPaso + 1} de ${total}`;
  if (sig) sig.textContent = alejandroPaso === total - 1 ? '¡Listo!' : 'Siguiente ›';
}

function abrirAlejandro(desde = 0) {
  const globo = $('alejandroGlobo'); if (!globo) return;
  if (document.querySelector('dialog[open]')) { setTimeout(() => abrirAlejandro(desde), 3000); return; }
  if (!enCasa()) { volverACasa(() => abrirAlejandro(desde), true); return; }
  alejandroPaso = desde;
  pintarAlejandro();
  globo.hidden = false;
  $('alejandroSprite')?.setAttribute('aria-expanded', 'true');
  estadoAlejandro();
}

function cerrarAlejandro(leido) {
  const globo = $('alejandroGlobo'); if (!globo) return;
  const estabaAbierto = !globo.hidden;
  globo.hidden = true;
  $('alejandroSprite')?.setAttribute('aria-expanded', 'false');
  estadoAlejandro();
  if (estabaAbierto) setTimeout(decirPendientes, 700);
  if (alejandroModo === 'tutorial') {
    $('buzonEsquina')?.classList.remove('resaltado');
    try { localStorage.setItem('dallanaTutorialBuzon', '1'); } catch {}
    alejandroModo = 'novedades';
    if (cartaPendiente()) setTimeout(avisarCartaNueva, 800);
    return;
  }
  if (alejandroModo !== 'novedades') return;
  try { localStorage.setItem('dallanaNovedades', NOVEDADES.version); } catch {}
  if (leido) notificar('leyó las novedades de Alejandro 🦀', 'crab');
  if (tutorialPendiente()) setTimeout(abrirTutorialBuzon, 700);
}

function saludoAlejandro() {
  subirAlejandro();
  empezarDisfraces();
  empezarCartero();
  setTimeout(saludoDeRegreso, 2600);
  setTimeout(revisarRutinas, 9000);
  let vista = '';
  try { vista = localStorage.getItem('dallanaNovedades') || ''; } catch {}
  if (vista !== NOVEDADES.version) setTimeout(() => abrirAlejandro(0), 1500);
  else if (tutorialPendiente()) setTimeout(abrirTutorialBuzon, 2500);
}

$('alejandroSprite')?.addEventListener('click', () => {
  if (alejandroIgnorarClick) { alejandroIgnorarClick = false; return; }
  anotar(`tocó a Alejandro${disfrazActual ? ` (disfrazado de ${disfrazActual.nombre})` : ''}`);
  const globo = $('alejandroGlobo');
  if (globo && !globo.hidden) { cerrarAlejandro(false); return; }
  cancelarPaseo();
  // si estaba durmiendo, primero despierta bostezando
  if ($('alejandro')?.dataset.estado === 'dormir') alejandroReacciona('bostezar', 1800);
  const carta = cartaPendiente();
  if (carta) { volverACasa(() => abrirCartaPapa(carta), true); return; }
  abrirMenuAlejandro();
});
$('alejandroCerrar')?.addEventListener('click', () => cerrarAlejandro(false));
/* En el teléfono, Alejandro se agacha mientras haces scroll para no tapar nada */
let alejandroTimer = 0;
addEventListener('scroll', () => {
  const a = $('alejandro'), globo = $('alejandroGlobo');
  if (!a || innerWidth >= 600 || (globo && !globo.hidden) || !enCasa()) return;
  const bz = $('buzonEsquina');
  a.classList.add('escondido'); bz?.classList.add('escondido');
  clearTimeout(alejandroTimer);
  alejandroTimer = setTimeout(() => { a.classList.remove('escondido'); bz?.classList.remove('escondido'); }, 1400);
}, { passive: true });
$('alejandroSiguiente')?.addEventListener('click', () => {
  if (alejandroModo === 'tutorial') {
    if (tutorialPaso >= TUTORIAL_BUZON.length - 1) { cerrarAlejandro(true); return; }
    tutorialPaso++;
    pintarTutorial();
    return;
  }
  if (alejandroPaso >= NOVEDADES.mensajes.length - 1) { cerrarAlejandro(true); return; }
  alejandroPaso++;
  pintarAlejandro();
});

/* ---------- Alejandro con vida: reacciona, se preocupa si mamá entra muy tarde, pasea y guarda un secreto ----------
   Estados (filas de assets/pixel/alejandro.png, las genera propuesta/alejandro2.py):
     0 salto · 1 aplaudir · 2 bailar · 3 dormir · 4 bostezar · 5 caminar
     6 saludar · 7 llorar (de emoción) · 8 enamorado · 9 enojado (de mentirita) · 10 mareado
   Prioridad: una reacción del momento > música sonando > conversando > paseo > la hora del día.
   Ya no duerme (ver preocuparseSiEsTarde); la portada usa su propia noche visual (20–6). */
const MENSAJE_SECRETO = 'Papá te extraña muchísimo 💗';
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let alejandroReaccion = null, alejandroReaccionTimer = 0, alejandroCaminando = false;
let alejandroIgnorarClick = false, alejandroPresionTimer = 0;

/* Alejandro ya no duerme: acompaña a mamá a cualquier hora. Pero si ella entra muy tarde (de 0:00 a 5:59)
   se preocupa: se lo dice una vez por noche y, si a los 20 minutos sigue en la página, le insiste con cariño. */
let ultimaActividad = 0;
const esMuyTarde = () => new Date().getHours() < 6;
function estadoPorHora() { return 'salto'; }
function actividadUsuario() { ultimaActividad = Date.now(); }
let preocupadoTimer = 0;
function preocuparseSiEsTarde(intentos = 0) {
  if (!esMuyTarde() || document.visibilityState !== 'visible') return;
  const noche = new Date(Date.now() - 6 * 36e5).toDateString();   // la «noche» de hoy (de 18:00 a 6:00 cuenta como una sola)
  if (leerJSON('dallanaTardeAviso', '') === noche) return;
  const hora = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
  // si todavía está la portada u otro globo abierto (novedades, una carta…), Alejandro no puede hablar: lo intenta de nuevo
  if (!alejandroDice(`Mamá… ¡son las ${hora}! 🥺 Me preocupo por ti: prométeme que te vas a dormir prontito. Yo me quedo aquí cuidándote 🦀💗`, 'Alejandro 🦀')) {
    if (intentos < 20) setTimeout(() => preocuparseSiEsTarde(intentos + 1), 6000);
    return;
  }
  guardarJSON('dallanaTardeAviso', noche);
  alejandroReacciona('llorar', 2600);
  anotar(`entró muy tarde (${hora}) y Alejandro le pidió que se fuera a dormir`);
  clearTimeout(preocupadoTimer);
  preocupadoTimer = setTimeout(() => {
    if (!esMuyTarde() || document.visibilityState !== 'visible') return;
    alejandroReacciona('enamorado', 2200);
    alejandroDice('Mamá, ya pasó un buen rato… ¿y si cerramos los ojitos? Mañana te espero con más sorpresas 😴💗', 'Alejandro 🦀');
  }, 20 * 60000);
}
setTimeout(preocuparseSiEsTarde, 5000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(preocuparseSiEsTarde, 3000); });

['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, actividadUsuario, { passive: true }));

function estadoAlejandro() {
  const a = $('alejandro'); if (!a) return;
  const globo = $('alejandroGlobo');
  let e;
  if (alejandroReaccion) e = alejandroReaccion;
  else if (musicAudio && !musicAudio.paused) e = 'bailar';
  else if (globo && !globo.hidden) e = 'salto';
  else if (alejandroCaminando) e = 'caminar';
  else e = estadoPorHora();
  a.dataset.estado = e;
}

function alejandroReacciona(tipo, ms) {
  alejandroReaccion = tipo;
  alejandroCaminando = false;
  clearTimeout(alejandroReaccionTimer);
  alejandroReaccionTimer = setTimeout(() => { alejandroReaccion = null; estadoAlejandro(); }, ms);
  estadoAlejandro();
}

/* ---------- Paseo libre: camina de lado por toda la pantalla y vuelve a su esquina ----------
   Nunca pasa por encima del texto de una carta abierta. Se mueve con la propiedad CSS «translate»
   (así no choca con el «transform» que lo agacha al hacer scroll en el teléfono). */
const VEL_PASEO = 70;                // píxeles por segundo
let alejandroPos = { x: 0, y: 0 }, paseoId = 0, paseoTimer = 0, alejandroMoviendo = false;
// En casa = llegó a su esquina (no solo que va hacia ella: mientras camina tiene «translate» y los globos fijos del teléfono se angostan)
const enCasa = () => !alejandroMoviendo && Math.abs(alejandroPos.x) < 1 && Math.abs(alejandroPos.y) < 1;

function zonasCarta() {
  const sel = '#letterDialog[open] .letter-paper, #letterDialog[open] .letter-head, #libroDialog[open] .libro-abierto, '
    + '#libroDialog[open] .libro-controles, #cartaPapaDialog[open] .carta-papa-papel, #cartaPapaDialog[open] .buzon-lista, #paraPapaDialog[open] form, '
    + '#advientoDialog[open]';
  return [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
}

/* Caja del cangrejo (sin el margen transparente de la hoja) cuando está en su esquina */
function cajaEnCasa() {
  const spr = $('alejandroSprite'); if (!spr) return null;
  const r = spr.getBoundingClientRect();
  const left = r.left + r.width * .16 - alejandroActual().x, top = r.top + r.height * .16 - alejandroActual().y;
  return { left, top, right: left + r.width * .68, bottom: top + r.height * .84 };
}

function alejandroActual() {
  const a = $('alejandro'); if (!a) return { x: 0, y: 0 };
  const t = getComputedStyle(a).translate;
  if (!t || t === 'none') return { x: 0, y: 0 };
  const [x, y] = t.split(' ').map(v => parseFloat(v) || 0);
  return { x, y: y || 0 };
}

function chocaConCartas(caja, zonas, x, y) {
  const m = 10;
  return zonas.some(z => caja.left + x < z.right + m && caja.right + x > z.left - m && caja.top + y < z.bottom + m && caja.bottom + y > z.top - m);
}

function caminoLibre(caja, zonas, desde, hasta) {
  const dist = Math.hypot(hasta.x - desde.x, hasta.y - desde.y);
  const pasos = Math.max(1, Math.ceil(dist / 12));
  for (let k = 1; k <= pasos; k++) {
    const t = k / pasos;
    if (chocaConCartas(caja, zonas, desde.x + (hasta.x - desde.x) * t, desde.y + (hasta.y - desde.y) * t)) return false;
  }
  return true;
}

function limitesPaseo(caja) {
  const m = 8;
  return { minX: m - caja.left, maxX: innerWidth - m - caja.right, minY: m - caja.top, maxY: innerHeight - m - caja.bottom };
}

function elegirDestino(exigirCamino = true) {
  const caja = cajaEnCasa(); if (!caja) return null;
  const zonas = zonasCarta(), lim = limitesPaseo(caja), desde = alejandroActual();
  if (lim.maxX < lim.minX || lim.maxY < lim.minY) return null;
  for (let k = 0; k < 30; k++) {
    const p = { x: lim.minX + Math.random() * (lim.maxX - lim.minX), y: lim.minY + Math.random() * (lim.maxY - lim.minY) };
    if (Math.hypot(p.x - desde.x, p.y - desde.y) < 80) continue;
    if (chocaConCartas(caja, zonas, p.x, p.y)) continue;
    if (exigirCamino && !caminoLibre(caja, zonas, desde, p)) continue;
    return p;
  }
  return null;
}

/* Lo mueve hasta (x, y). Devuelve una promesa que se cumple al llegar (o false si lo interrumpen). */
function caminarA(p, rapido = false, vel = VEL_PASEO) {
  const a = $('alejandro'); if (!a) return Promise.resolve(false);
  const id = paseoId;
  const desde = alejandroActual();
  const dist = Math.hypot(p.x - desde.x, p.y - desde.y);
  const seg = rapido ? Math.min(.6, dist / 600) : dist / vel;
  alejandroCaminando = !rapido && dist > 2;
  // al caminar se le pasa la reacción del momento (si no, caminaría con la pose de aplaudir o enamorado)
  if (alejandroCaminando && alejandroReaccion) { clearTimeout(alejandroReaccionTimer); alejandroReaccion = null; }
  estadoAlejandro();
  a.style.transition = `translate ${seg}s linear, transform .35s ease, opacity .35s ease`;
  a.style.translate = `${p.x}px ${p.y}px`;
  alejandroPos = { x: p.x, y: p.y };
  alejandroMoviendo = dist > 1;
  if (alejandroMoviendo) { const dice = $('alejandroDice'); if (dice) dice.hidden = true; }
  return new Promise(res => setTimeout(() => {
    if (id !== paseoId) return res(false);
    alejandroMoviendo = false;
    // en su esquina queda sin «translate»: si no, los globos fijos del teléfono toman su ancho
    if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1) { a.style.transition = 'transform .35s ease, opacity .35s ease'; a.style.translate = ''; }
    alejandroCaminando = false;
    estadoAlejandro();
    res(true);
  }, seg * 1000 + 30));
}

/* Lo deja quieto donde está (si lo interrumpen a medio camino) */
function detenerAqui() {
  const a = $('alejandro'); if (!a) return;
  const p = alejandroActual();
  a.style.transition = 'transform .35s ease, opacity .35s ease';
  // en su esquina, sin «translate» (aunque sea 0px: igual angostaría los globos fijos del teléfono)
  const quieto = Math.abs(p.x) < 1 && Math.abs(p.y) < 1;
  a.style.translate = quieto ? '' : `${p.x}px ${p.y}px`;
  alejandroPos = quieto ? { x: 0, y: 0 } : p;
  alejandroMoviendo = false;
  alejandroCaminando = false;
  estadoAlejandro();
}

function cancelarPaseo() {
  paseoId++;
  if (alejandroCaminando || alejandroMoviendo) detenerAqui();
}

function volverACasa(despues, rapido = false) {
  cancelarPaseo();
  const id = paseoId;
  if (enCasa()) { despues && despues(); return; }
  caminarA({ x: 0, y: 0 }, rapido).then(ok => { if (ok && id === paseoId && despues) despues(); });
}

const espera = ms => new Promise(r => setTimeout(r, ms));

async function pasear() {
  cancelarPaseo();
  const id = paseoId;
  const paradas = 1 + Math.floor(Math.random() * 3);
  for (let k = 0; k < paradas; k++) {
    const destino = elegirDestino();
    if (!destino) break;
    if (!(await caminarA(destino)) || id !== paseoId) return;
    await espera(2000 + Math.random() * 3500);
    if (id !== paseoId) return;
  }
  // de vuelta a su esquina, si el camino no cruza una carta
  const caja = cajaEnCasa();
  if (caja && !caminoLibre(caja, zonasCarta(), alejandroActual(), { x: 0, y: 0 })) return;
  await caminarA({ x: 0, y: 0 });
}

function programarPaseo() {
  clearTimeout(paseoTimer);
  paseoTimer = setTimeout(() => {
    const a = $('alejandro'), globo = $('alejandroGlobo'), dice = $('alejandroDice');
    const libre = a && globo && globo.hidden && (!dice || dice.hidden) && !alejandroReaccion && !(musicAudio && !musicAudio.paused)
      && estadoPorHora() === 'salto' && !a.classList.contains('escondido') && !a.classList.contains('oculto-carta')
      && document.visibilityState === 'visible';
    if (libre && !sinMovimiento()) pasear();
    programarPaseo();
  }, 20000 + Math.random() * 25000);
}

/* Cuando se abre una carta: Alejandro sube a la capa de arriba (para seguir viéndose) y se aparta del texto.
   Si no hay ningún lugar libre (cartas a pantalla completa en el teléfono), se esconde hasta que se cierre. */
function subirAlejandro() {
  const a = $('alejandro');
  if (!a || typeof a.showPopover !== 'function') return;
  try { if (a.matches(':popover-open')) a.hidePopover(); a.showPopover(); } catch {}
}

function apartarseDeCartas() {
  const a = $('alejandro'); if (!a) return;
  const caja = cajaEnCasa(); if (!caja) return;
  const zonas = zonasCarta();
  if (!zonas.length) { a.classList.remove('oculto-carta'); return; }
  cancelarPaseo();
  const aqui = alejandroActual();
  if (!chocaConCartas(caja, zonas, aqui.x, aqui.y)) { a.classList.remove('oculto-carta'); return; }
  // el lugar libre más cercano
  const lim = limitesPaseo(caja);
  let mejor = null, mejorD = Infinity;
  for (let k = 0; k < 160; k++) {
    const p = { x: lim.minX + Math.random() * (lim.maxX - lim.minX), y: lim.minY + Math.random() * (lim.maxY - lim.minY) };
    if (chocaConCartas(caja, zonas, p.x, p.y)) continue;
    const dd = Math.hypot(p.x - aqui.x, p.y - aqui.y);
    if (dd < mejorD) { mejor = p; mejorD = dd; }
  }
  if (mejor) { a.classList.remove('oculto-carta'); caminarA(mejor, true); }
  else a.classList.add('oculto-carta');
}

(() => {
  const dialogos = document.querySelectorAll('dialog');
  const obs = new MutationObserver(() => {
    const abierto = [...dialogos].some(d => d.open);
    if (abierto) {
      const dice = $('alejandroDice'); if (dice) dice.hidden = true;
      subirAlejandro(); setTimeout(apartarseDeCartas, 650);
    }
    else {
      const a = $('alejandro');
      if (a) a.classList.remove('oculto-carta');
      setTimeout(() => { if (!alejandroCaminando && !enCasa()) volverACasa(); }, 1200);
      setTimeout(decirPendientes, 1900);
    }
  });
  dialogos.forEach(d => obs.observe(d, { attributes: true, attributeFilter: ['open'] }));
  addEventListener('resize', () => { if ([...dialogos].some(d => d.open)) apartarseDeCartas(); });
})();

/* Baila mientras suena la música */
if (musicAudio) ['play', 'pause', 'ended'].forEach(ev => musicAudio.addEventListener(ev, estadoAlejandro));

/* Revisa la hora cada minuto: el cielo cambia de día a noche y se revisan sus rutinas (ya no se duerme) */
const esDeNoche = () => { const h = new Date().getHours(); return h >= 23 || h < 7; };
let alejandroEraNoche = esDeNoche();
setInterval(() => {
  const noche = esDeNoche();
  if (alejandroEraNoche !== noche) pintarCielo();
  alejandroEraNoche = noche;
  estadoAlejandro();
  revisarRutinas();
  marcarUltimaVez();
}, 60000);

/* ---------- Disfraces: cada cierto tiempo se cambia de disfraz al azar y dice una frase ----------
   Cada disfraz es una hoja de sprites en assets/pixel/disfraces/<id>.png (las genera propuesta/disfraces2.py --hojas).
   De noche, mientras duerme, usa el pijama. */
const DISFRACES = [
  ['aprendiz-de-mago', 'aprendiz de mago', '¡Mami, mira! ¡Wingardium Leviosa! ✨ Es leviÓsa, no leviosÁ.'],
  ['sombrero-que-habla', 'sombrero que habla', 'Mmm… difícil, muy difícil… ¡Ya sé! Te pongo en la casa del corazón de mamá. 🎩'],
  ['buscador-en-escoba', 'buscador en escoba', '¡Mami, atrapé la snitch dorada! ¡150 puntos para nosotros! 🧹'],
  ['brujita-de-pociones', 'brujita de pociones', 'Estoy preparando una poción de amor… pero creo que tú ya me la diste, mamá. 🧪'],
  ['hobbit-con-el-anillo', 'hobbit', 'Mi tesoro… 💍 ¡Mentira, mamá! Mi tesoro eres tú.'],
  ['el-mago-gris', 'mago gris', '¡No puedes pasaaar! …a menos que me des un abrazo, mamá. 🧙'],
  ['elfo-arquero', 'elfo arquero', 'Mamá, mis ojos de elfo ven algo hermoso a lo lejos… ¡eres tú! 🏹'],
  ['caballero-espacial', 'caballero espacial', 'Que la fuerza te acompañe, mamá. ✨'],
  ['el-lado-oscuro', 'lado oscuro', 'Mamá… yo soy tu cangrejo. 🖤'],
  ['maestro-verde', 'maestro verde', 'Adorable tú eres, mamá. Mucho amor en ti yo siento. 💚'],
  ['princesa-galactica', 'princesa galáctica', 'Ayúdame, mamá… eres mi única esperanza. 💫'],
  ['hombre-arana', 'hombre araña', 'Un gran poder conlleva una gran responsabilidad… y la mía es cuidarte, mamá. 🕸️'],
  ['capitan-del-escudo', 'capitán del escudo', 'Mamá, podría hacer esto todo el día. 🛡️'],
  ['dios-del-trueno', 'dios del trueno', '¡Mamá, soy digno! Levanté el martillo. ⚡'],
  ['armadura-de-hierro', 'armadura de hierro', 'Mamá, te quiero 3000. ❤️'],
  ['gigante-verde', 'gigante verde', '¿Mi secreto, mamá? Siempre estoy feliz… cuando estás tú. 💚'],
  ['hechicero-supremo', 'hechicero supremo', 'Vi 14.000.605 futuros, mamá… y en todos te quiero. 🔮'],
  ['murcielago', 'murciélago', 'Mamá, no le digas a nadie… ¡soy Batman! 🦇'],
  ['kriptoniano', 'kriptoniano', '¿Es un pájaro? ¿Es un avión? ¡No, mamá, soy yo! 💙'],
  ['amazona', 'amazona', '¡Mira, mamá, soy como tú! Fuerte, valiente y preciosa. ✨'],
  ['velocista', 'velocista', '¡Mamá, corrí tan rápido que llegué antes de que me extrañaras! ⚡'],
  ['rey-del-mar', 'rey del mar', 'Mamá, hablé con los peces y todos dicen que eres la más linda del mar. 🔱'],
  ['anillo-verde', 'anillo verde', 'En el día más brillante o la noche más oscura… siempre te voy a querer, mamá. 💚'],
  ['san-valentin', 'cupido', 'Mamá, ¿quieres ser mi San Valentín? 💘'],
  ['pijama', 'pijama', 'Mami, ¿me cuentas un cuento antes de dormir? 🧸'],
  ['navidad', 'Navidad', '¡Jo, jo, jo! Mamá, en mi carta a Santa solo pedí estar contigo. 🎄'],
  ['reno', 'reno', '¡Mamá, soy el reno de nariz roja! Mi lucecita te guía hasta los brazos de papá. 🦌'],
  ['viejito-pascuero', 'viejito pascuero', '¡Jo, jo, jo! Revisé mi lista, mamá: saliste en la de las niñas más lindas. 🎅'],
  ['duende-ayudante', 'duende', 'Mamá, estoy envolviendo tus regalitos en el taller. ¡No mires! 🎁'],
  ['muneco-de-nieve', 'muñeco de nieve', 'Mamá, me estoy derritiendo… pero de amor por ti. ☃️'],
  ['sueter-navideno', 'suéter navideño', 'Mamá, ¿un chocolate calientito y una peli navideña? Yo invito. ☕🎄'],
  ['grunon-verde', 'gruñón verde', '¿Robarme la Navidad? Nooo, mamá… lo único que me robé fue un abrazo tuyo. 💚'],
  ['mi-pobre-angelito', 'mi pobre angelito', '¡AAAH! Mamá, ¿me dejaron solito en casa? Ah no, si estás tú. 😱💛'],
  ['cumpleanos', 'cumpleaños', '¡Mamá, hagamos una fiesta! Cualquier día contigo hay que celebrarlo. 🎂'],
  ['fantasmita', 'fantasmita', '¡Buuu! ¿Te asusté, mamá? 👻 Es broma, soy yo, Alejandro.'],
  ['calabaza', 'calabaza', '¡Mamá, soy la calabaza más tierna del huerto! ¿Me das un dulce? 🎃'],
  ['vampirito', 'vampirito', 'Soy un vampirito… pero solo muerdo galletas. ¡Y te quiero muchísimo! 🧛'],
  ['ramo-de-tulipanes', 'ramo de tulipanes', 'Te traje tulipanes lila, como los que te gustan. Papá me ayudó a elegirlos 💐'],
  ['lentes-de-corazon', 'lentes de corazón', 'Con estos lentes solo veo corazones… y a ti, mamá 😍'],
  ['fiesta-de-ano-nuevo', 'fiesta de Año Nuevo', '¡Pi-pi-pííí! 🎉 Un año más para quererte, mamá.'],
  ['brindis', 'brindis', 'Brindo por ti, mamá: por todas las risas que vienen este año 🥂'],
  ['ano-nuevo', 'Año Nuevo', '¡Feliz año, mamá! Mi propósito es quererte todavía más. 🎆'],
  ['conejito-de-pascua', 'conejito', 'Mamá, te encontré un huevito de Pascua. 🐰'],
  ['chef', 'chef', 'Mamá, te cociné algo con mucho amor… ¿lo probamos? 🍳'],
  ['pirata', 'pirata', '¡Arrr! Encontré un tesoro, mamá… ¡y eres tú! 🏴‍☠️'],
  ['astronauta', 'astronauta', 'Mamá, fui hasta la Luna y volví solo para decirte que te quiero. 🚀'],
  ['graduado', 'graduado', '¡Me gradué, mamá! Con honores en quererte. 🎓'],
  ['vaquero', 'vaquero', '¡Yiii-ja! Mamá, en este pueblo no hay nadie más linda que tú. 🤠'],
  ['rey', 'rey', 'Mamá, tú eres la reina de este castillo. 👑'],
  ['hada', 'hada', 'Mamá, te concedo un deseo… ¿qué quieres? 🧚'],
  ['abejita', 'abejita', 'Bzzz… mamá, eres más dulce que la miel. 🐝'],
  ['marinero', 'marinero', '¡Ahoy, mamá! Navegué todos los mares y no encontré a nadie como tú. ⚓']
].map(([id, nombre, frase]) => ({ id, nombre, frase }));
// Disfraces de temporada (TEMPORADAS en config.js): en cada temporada (Halloween, Navidad, Año Nuevo, San Valentín)
// Alejandro usa solo los suyos; fuera de ellas, todos los demás. El muñeco de nieve solo sale en invierno (junio a agosto):
// en Chile la Navidad es en verano. El pijama nunca se sortea.
const DISFRACES_INVIERNO = ['muneco-de-nieve'];
const DISFRACES_DE_TEMPORADA = new Set((typeof TEMPORADAS === 'undefined' ? [] : TEMPORADAS).flatMap(t => t.disfraces || []));
function disfracesDeTemporada() {
  const t = temporadaActual();
  if (t?.disfraces?.length) return DISFRACES.filter(d => t.disfraces.includes(d.id));
  const invierno = [5, 6, 7].includes(new Date().getMonth());
  return DISFRACES.filter(d => d.id !== 'pijama' && !DISFRACES_DE_TEMPORADA.has(d.id) && (invierno || !DISFRACES_INVIERNO.includes(d.id)));
}
let disfrazActual = null, disfrazBolsa = [], disfracesIniciados = false, alejandroDiceTimer = 0, disfrazTimer = 0;

function urlDisfraz(d) {
  return d ? `assets/pixel/disfraces/${d.id}.png?v=2` : 'assets/pixel/alejandro.png?v=5';
}

/* Lo que dice Alejandro en su globito chico. Devuelve true si lo dijo.
   Si hay una carta o su globo grande abiertos, no habla; lo «importante» (cartas de papá, recados,
   fechas especiales…) queda guardado y lo dice apenas se cierren (decirPendientes). */
let alejandroDiceAccion = null;
const dichosPendientes = [];
function alejandroDice(texto, titulo, accion = null, importante = false) {
  const el = $('alejandroDice'); if (!el) return false;
  const globo = $('alejandroGlobo');
  const ocupado = (globo && !globo.hidden) || document.querySelector('dialog[open]') || $('welcome')?.matches(':not(.closed)');
  if (ocupado) {
    if (importante && !dichosPendientes.some(d => d.texto === texto)) dichosPendientes.push({ texto, titulo, accion });
    if (dichosPendientes.length > 5) dichosPendientes.shift();
    return false;
  }
  if (!enCasa()) { volverACasa(() => alejandroDice(texto, titulo, accion, importante), true); return true; }
  const aside = $('alejandro'); if (aside && aside.style.translate) aside.style.translate = '';
  alejandroDiceAccion = accion;
  el.replaceChildren();
  const t = document.createElement('strong'); t.textContent = titulo;
  el.append(t, document.createTextNode(texto));
  el.hidden = false;
  clearTimeout(alejandroDiceTimer);
  alejandroDiceTimer = setTimeout(() => { el.hidden = true; decirPendientes(); }, Math.max(8000, texto.length * 70));
  return true;
}

function decirPendientes() {
  if (!dichosPendientes.length) return;
  const el = $('alejandroDice');
  if (el && !el.hidden) return;   // ya está diciendo algo: sigue cuando termine
  const d = dichosPendientes[0];
  if (alejandroDice(d.texto, d.titulo, d.accion)) dichosPendientes.shift();
}

/* «¡!» sobre su cabeza cuando algo lo sorprende */
function alejandroAlerta() {
  const spr = $('alejandroSprite'); if (!spr || sinMovimiento()) return;
  const a = document.createElement('span');
  a.className = 'alejandro-alerta'; a.textContent = '!'; a.setAttribute('aria-hidden', 'true');
  spr.append(a);
  setTimeout(() => a.remove(), 950);
}
$('alejandroDice')?.addEventListener('click', () => {
  $('alejandroDice').hidden = true;
  const accion = alejandroDiceAccion; alejandroDiceAccion = null;
  if (accion) accion();
});

function ponerDisfraz(d, hablar = true) {
  const spr = $('alejandroSprite'); if (!spr) return;
  if (d === disfrazActual) return;
  const img = new Image();
  img.onload = () => {
    disfrazActual = d;
    spr.style.setProperty('--hoja', `url("${urlDisfraz(d)}")`);
    if (!sinMovimiento()) { spr.classList.remove('poof'); void spr.offsetWidth; spr.classList.add('poof'); setTimeout(() => spr.classList.remove('poof'), 750); }
    if (d && hablar) {
      alejandroDice(d.frase, `Alejandro ${d.nombre} 🦀`);
      if (estadoPorHora() !== 'dormir') alejandroReacciona('aplaudir', 1600);
    }
  };
  img.src = urlDisfraz(d);
}

function siguienteDisfraz() {
  const permitidos = disfracesDeTemporada();
  disfrazBolsa = disfrazBolsa.filter(d => permitidos.includes(d));   // si cambió la temporada, saca los que ya no van
  if (!disfrazBolsa.length) {
    disfrazBolsa = permitidos.filter(d => d !== disfrazActual);
    for (let i = disfrazBolsa.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [disfrazBolsa[i], disfrazBolsa[j]] = [disfrazBolsa[j], disfrazBolsa[i]];
    }
  }
  return disfrazBolsa.pop();
}

function cambiarDisfraz() {
  const globo = $('alejandroGlobo');
  const pijama = DISFRACES.find(d => d.id === 'pijama');
  const especial = disfrazDelDia();
  if (estadoPorHora() === 'dormir') ponerDisfraz(pijama, false);
  else if (especial) { ponerDisfraz(especial, false); programarDisfraz(600000); return; }
  else if (document.visibilityState !== 'visible' || (globo && !globo.hidden) || alejandroCaminando || cartaPendiente()) { programarDisfraz(10000); return; }
  else ponerDisfraz(siguienteDisfraz(), true);
  programarDisfraz(120000 + Math.random() * 120000);   // el próximo, entre 2 y 4 minutos
}

function programarDisfraz(ms) {
  clearTimeout(disfrazTimer);
  disfrazTimer = setTimeout(cambiarDisfraz, ms);
}

function empezarDisfraces() {
  if (disfracesIniciados) return;
  disfracesIniciados = true;
  if (estadoPorHora() === 'dormir') ponerDisfraz(DISFRACES.find(d => d.id === 'pijama'), false);
  else if (disfrazDelDia()) ponerDisfraz(disfrazDelDia(), false);
  else if (temporadaActual()) ponerDisfraz(siguienteDisfraz(), false);   // en temporada aparece vestido desde el principio
  programarDisfraz(15000 + Math.random() * 25000);      // el primero, al ratito de entrar
}

/* ---------- Alejandro cartero: cartas de papá (por ntfy) y mensajes de Dallana para papá ----------
   Para mandarle una carta: escribe desde la app ntfy en el tema de avisos (donde te llegan las notificaciones)
   o en el tema NTFY_CARTAS. El título es opcional (no uses uno de TITULOS_DE_LA_PAGINA).
   Comandos: /borrar, /borrar 3, /borrar todo, /editar <texto>, /buzon (ver más abajo).
   ntfy.sh guarda los mensajes 12 horas: si Dallana no entra en ese tiempo, no le llega (te aviso cuando la recibe).
   Lo que ella le escribe a papá llega al tema de avisos (NTFY_TEMA), igual que la actividad. */
const NTFY_CARTAS = 'dallana-cartas-aaf3c4ba15';
let buzon = leerJSON('dallanaBuzon', []);
let carteroIniciado = false;
const guardarBuzon = () => {
  if (buzon.length > 80) buzon = buzon.slice(-80);
  guardarJSON('dallanaBuzon', buzon);
};
const cartaPendiente = () => buzon.find(c => c.de === 'papa' && !c.leida) || null;

function pintarSobre() {
  const sobre = $('alejandroSobre');
  if (sobre) sobre.hidden = !cartaPendiente();
  const n = buzon.filter(c => c.de === 'papa' && !c.leida).length;
  const badge = $('menuBuzonN'); if (badge) badge.textContent = n ? String(n) : '';
  pintarSeccionBuzon(n);
  const bz = $('buzonEsquina');
  if (bz) {
    bz.classList.toggle('con-carta', n > 0);
    bz.setAttribute('aria-label', n ? `Buzón de papá: ${n === 1 ? 'una carta nueva' : n + ' cartas nuevas'}` : 'Buzón de papá');
  }
  const bn = $('buzonEsquinaN'); if (bn) { bn.hidden = !n; bn.textContent = String(n); }
}

/* La sección «Buzón de papá» de la página: buzón con bandera, estado, última carta y botones */
function pintarSeccionBuzon(nuevas) {
  const sec = $('buzonSection'); if (!sec) return;
  const dePapa = buzon.filter(c => c.de === 'papa');
  const ultima = dePapa[dePapa.length - 1];
  sec.classList.toggle('tiene-cartas', nuevas > 0);
  const estado = $('buzonEstado');
  if (estado) estado.textContent = nuevas
    ? (nuevas === 1 ? '¡Tienes una carta nueva de papá! 💌' : `¡Tienes ${nuevas} cartas nuevas de papá! 💌`)
    : dePapa.length
      ? 'No hay cartas nuevas por ahora. Puedes releer las que te ha mandado o escribirle tú. 🦀'
      : 'Aquí llegan las cartas que papá te escribe. Alejandro te avisa apenas llega una. 🦀';
  const abrir = $('buzonAbrir'); if (abrir) abrir.hidden = !nuevas;
  const todas = $('buzonTodas'); if (todas) todas.textContent = buzon.length ? `📬 Ver todas las cartas (${buzon.length})` : '📬 Ver todas las cartas';
  const caja = $('buzonUltima');
  if (caja) {
    caja.hidden = !ultima || nuevas > 0;
    if (ultima) {
      $('buzonUltimaFecha').textContent = `Última carta · ${fechaCarta(ultima.t)}`;
      $('buzonUltimaTexto').textContent = ultima.texto;
      caja.onclick = () => abrirCartaPapa(ultima);
    }
  }
}

/* Tutorial: la primera vez Alejandro explica cómo funciona el buzón */
const TUTORIAL_BUZON = [
  'Mamá, este es nuestro buzón 📬. Aquí llegan las cartas que papá te escribe.',
  'Cuando la banderita está arriba, ¡hay una carta nueva! Toca el buzón para leerla. Yo también te aviso. 🦀',
  'Y si quieres decirle algo a papá, toca el buzón y elige «Escríbele a papá». Yo se lo llevo al tiro. 💌'
];
let tutorialPaso = 0;
const tutorialPendiente = () => { try { return localStorage.getItem('dallanaTutorialBuzon') !== '1'; } catch { return false; } };

function pintarTutorial() {
  const texto = $('alejandroTexto'), paso = $('alejandroPaso'), sig = $('alejandroSiguiente');
  if (texto) texto.textContent = TUTORIAL_BUZON[tutorialPaso];
  if (paso) paso.textContent = `${tutorialPaso + 1} de ${TUTORIAL_BUZON.length}`;
  if (sig) { sig.hidden = false; sig.textContent = tutorialPaso === TUTORIAL_BUZON.length - 1 ? '¡Entendido!' : 'Siguiente ›'; }
}

let tutorialAvisado = false;
function abrirTutorialBuzon() {
  const globo = $('alejandroGlobo'); if (!globo || !globo.hidden) return;
  // con la página en segundo plano no insiste: espera a que ella vuelva
  if (document.visibilityState === 'hidden') {
    document.addEventListener('visibilitychange', () => setTimeout(abrirTutorialBuzon, 1500), { once: true });
    return;
  }
  // con una carta o el juego abiertos, espera a que se cierren
  if (document.querySelector('dialog[open]')) { setTimeout(abrirTutorialBuzon, 3000); return; }
  if (!enCasa()) { volverACasa(abrirTutorialBuzon, true); return; }
  if (!tutorialAvisado) { tutorialAvisado = true; anotar('vio la explicación del buzón'); }
  tutorialPaso = 0;
  modoGlobo('tutorial');
  pintarTutorial();
  globo.hidden = false;
  $('alejandroSprite')?.setAttribute('aria-expanded', 'true');
  $('buzonEsquina')?.classList.add('resaltado');
  estadoAlejandro();
}

$('buzonEsquina')?.addEventListener('click', () => {
  const c = cartaPendiente();
  if (c) abrirCartaPapa(c); else abrirBuzon();
});
$('menuAyudaBuzon')?.addEventListener('click', () => { cerrarAlejandro(false); setTimeout(abrirTutorialBuzon, 50); });
$('buzonAbrir')?.addEventListener('click', () => { const c = cartaPendiente(); if (c) abrirCartaPapa(c); });
$('buzonTodas')?.addEventListener('click', abrirBuzon);
$('buzonEscribir')?.addEventListener('click', abrirParaPapa);

function fechaCarta(t) {
  try { return new Date(t).toLocaleString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
  catch { return ''; }
}

/* Papá puede escribir en cualquiera de los dos temas de ntfy:
   - NTFY_CARTAS: el tema propio de las cartas (todo lo que llega ahí es de papá).
   - NTFY_TEMA: el tema de avisos, donde papá recibe las notificaciones y suele responder desde la app.
     Ahí también publica la página, siempre con alguno de estos títulos; todo lo demás lo escribió papá.
   Comandos que papá puede escribir desde la app (nunca se le muestran a Dallana):
     /borrar          borra la última carta          /borrar 3     borra las últimas 3
     /borrar todo     borra las cartas de las últimas 12 horas
     /editar <texto>  reemplaza la última carta por <texto>
     /buzon           la página de Dallana responde qué cartas tiene y cuáles leyó
     /alejandro <frase>  Alejandro le dice <frase> de tu parte (con ojitos de corazón)
     /disfraz <nombre>   Alejandro se pone ese disfraz por 10 minutos (ej. /disfraz chef)
   Todo mensaje que empiece con «/» se trata como comando. */
const TITULOS_DE_LA_PAGINA = ['Actividad en tu pagina', 'Visita en tu pagina', 'Salio de tu pagina', 'Carta leida', 'Mensaje de Dallana 💌', 'Buzon de Dallana'];
// Las pruebas que papá mandó antes de este momento (20-11-2026 13:34) se ignoran
const CORTE_PRUEBAS = 1795192450;
const ultimoIdTema = {};
let cartasBorradas = new Set(leerJSON('dallanaCartasBorradas', []));
let comandosHechos = new Set(leerJSON('dallanaComandosHechos', []));
const guardarSetCorto = (clave, set) => guardarJSON(clave, [...set].slice(-300));

async function leerTema(tema, esDePapa) {
  const desde = ultimoIdTema[tema] || 'all';
  const r = await fetch(`https://ntfy.sh/${tema}/json?poll=1&since=${desde}`, { cache: 'no-store' });
  if (!r.ok) return [];
  const lista = [];
  for (const linea of (await r.text()).split('\n')) {
    if (!linea.trim()) continue;
    let m; try { m = JSON.parse(linea); } catch { continue; }
    if (m.event !== 'message') continue;
    ultimoIdTema[tema] = m.id;
    const texto = (m.message || '').trim();
    if (!texto || texto === 'triggered' || (m.time || 0) < CORTE_PRUEBAS || !esDePapa(m)) continue;
    lista.push({ id: m.id, t: (m.time || Date.now() / 1000) * 1000, titulo: m.title || '', texto });
  }
  return lista;
}

const sinTildes = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const DISFRAZ_CARTERO = { id: 'cartero', nombre: 'cartero', frase: '¡Cartero listo para el reparto, mamá! 📬' };
const cartasDePapaAntesDe = t => buzon.filter(c => c.de === 'papa' && c.t <= t).sort((a, b) => a.t - b.t);

function ejecutarComando(m) {
  if (comandosHechos.has(m.id)) return null;
  comandosHechos.add(m.id);
  const [orden, ...resto] = m.texto.slice(1).trim().split(/\s+/);
  const arg = resto.join(' ').trim();
  const cmd = (orden || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (cmd === 'borrar') {
    let quitar;
    if (arg.toLowerCase() === 'todo') quitar = cartasDePapaAntesDe(m.t).filter(c => c.t >= m.t - 12 * 3600 * 1000);
    else quitar = cartasDePapaAntesDe(m.t).slice(-Math.max(1, Math.min(50, parseInt(arg, 10) || 1)));
    if (!quitar.length) return { aviso: 'no tenía cartas tuyas para borrar en el buzón 🧹' };
    quitar.forEach(c => cartasBorradas.add(c.id));
    buzon = buzon.filter(c => !cartasBorradas.has(c.id));
    const dlg = $('cartaPapaDialog');
    if (dlg?.open && quitar.some(c => $('cartaPapaTexto')?.textContent?.startsWith(c.texto.slice(0, 20)))) dlg.close();
    return { aviso: `ya no ve ${quitar.length === 1 ? '1 carta tuya' : quitar.length + ' cartas tuyas'}: Alejandro ${quitar.length === 1 ? 'la borró' : 'las borró'} del buzón 🧹` };
  }
  if (cmd === 'editar') {
    const ultima = cartasDePapaAntesDe(m.t).pop();
    if (!ultima || !arg) return { aviso: 'no tenía una carta tuya para corregir ✏️' };
    ultima.texto = arg;
    ultima.editada = true;
    ultima.leida = false;
    return { aviso: `tiene tu carta corregida en el buzón ✏️: «${arg.slice(0, 60)}${arg.length > 60 ? '…' : ''}»`, nueva: true };
  }
  if (cmd === 'alejandro') {
    if (!arg) return { aviso: 'no supe qué decirle: escribe /alejandro y tu frase 🦀' };
    alejandroReacciona('enamorado', 3000);
    alejandroDice(arg, 'Alejandro (recado de papá) 🦀', null, true);
    return { aviso: `ya tiene tu recado: Alejandro le dice «${arg.slice(0, 60)}${arg.length > 60 ? '…' : ''}» 🦀` };
  }
  if (cmd === 'disfraz') {
    const quiere = sinTildes(arg);
    const d = quiere && DISFRACES.concat([DISFRAZ_GUIA, DISFRAZ_CARTERO]).find(x => sinTildes(x.nombre) === quiere || x.id === quiere.replace(/\s+/g, '-'))
      || (quiere && DISFRACES.find(x => sinTildes(x.nombre).includes(quiere)));
    if (!d) return { aviso: `no encontré ese disfraz. Algunos: ${DISFRACES.slice(0, 12).map(x => x.nombre).join(', ')}… 🦀` };
    ponerDisfraz(d, true);
    programarDisfraz(600000);
    return { aviso: `Alejandro se puso el disfraz de ${d.nombre} 🦀` };
  }
  if (cmd === 'buzon') {
    const dePapa = buzon.filter(c => c.de === 'papa');
    const sinLeer = dePapa.filter(c => !c.leida).length;
    const detalle = dePapa.slice(-8).reverse().map(c => `${c.leida ? '✅' : '💌'} «${c.texto.slice(0, 40)}${c.texto.length > 40 ? '…' : ''}»`).join('\n');
    return { aviso: `tiene ${dePapa.length === 1 ? '1 carta tuya' : dePapa.length + ' cartas tuyas'} en el buzón (${sinLeer} sin leer)${detalle ? ':\n' + detalle : ''}`, titulo: 'Buzon de Dallana', tags: 'mailbox_with_mail' };
  }
  return null;
}

async function revisarCartas() {
  if (document.visibilityState !== 'visible') return;
  try {
    let mensajes;
    if (URL_RINCON) {
      if (!tokenRincon) return;
      const { cartas = [] } = await rincon('/api/cartas');
      mensajes = cartas.filter(m => m.t / 1000 >= CORTE_PRUEBAS);
    } else {
      const [a, b] = await Promise.all([
        leerTema(NTFY_CARTAS, () => true).catch(() => []),
        leerTema(NTFY_TEMA, m => !TITULOS_DE_LA_PAGINA.includes(m.title || '')).catch(() => [])
      ]);
      mensajes = [...a, ...b];
    }
    mensajes.sort((x, y) => x.t - y.t);
    const agregadas = [];
    let cambios = false, hayNueva = false;
    for (const m of mensajes) {
      if (m.texto.startsWith('/')) {
        const res = ejecutarComando(m);
        if (res) {
          cambios = true;
          if (res.nueva) hayNueva = true;
          notificar(res.aviso, res.tags || 'crab', res.titulo || 'Actividad en tu pagina');
        }
        continue;
      }
      if (cartasBorradas.has(m.id) || buzon.some(c => c.id === m.id)) continue;
      buzon.push({ id: m.id, de: 'papa', t: m.t, titulo: m.titulo, texto: m.texto, leida: false });
      agregadas.push(m.id);
    }
    // solo cuentan las que siguen en el buzón (un /borrar en la misma revisión pudo quitar alguna)
    const nuevas = agregadas.filter(id => buzon.some(c => c.id === id)).length;
    if (cambios) { guardarSetCorto('dallanaCartasBorradas', cartasBorradas); guardarSetCorto('dallanaComandosHechos', comandosHechos); }
    if (!agregadas.length && !cambios) return;
    buzon.sort((x, y) => x.t - y.t);
    guardarBuzon();
    pintarSobre();
    if (nuevas) notificar(`recibió ${nuevas === 1 ? 'tu carta' : nuevas + ' cartas tuyas'} en el buzón de Alejandro 📬`, 'mailbox_with_mail');
    if ((nuevas || hayNueva) && cartaPendiente()) avisarCartaNueva();
  } catch {}
}

/* Cuando llega una carta: la bandera del buzón sube, Alejandro camina al buzón, saca el sobre y te lo trae */
function avisarCartaNueva() {
  const globo = $('alejandroGlobo');
  if (globo && !globo.hidden) return;
  const decir = () => {
    alejandroReacciona('saludar', 2400);
    alejandroDice('¡Mamá! Llegó una carta de papá y te la traje. 💌 Tócame o toca el buzón para abrirla.', 'Alejandro cartero 🦀',
      () => { const c = cartaPendiente(); if (c) abrirCartaPapa(c); }, true);
  };
  const caja = cajaEnCasa(), bz = $('buzonEsquina');
  if (sinMovimiento() || !caja || !bz || document.visibilityState !== 'visible' || estadoPorHora() === 'dormir') { decir(); return; }
  cancelarPaseo();
  const id = paseoId;
  const sobre = $('alejandroSobre'); if (sobre) sobre.hidden = true;
  const r = bz.getBoundingClientRect();
  alejandroAlerta();
  volverACasa(() => setTimeout(() => {
    // sale corriendo al buzón (más rápido que en un paseo), saca la carta y vuelve
    caminarA({ x: r.left + r.width * .4 - caja.right, y: 0 }, false, 210).then(ok => {
      if (!ok) { pintarSobre(); return; }
      alejandroReacciona('enamorado', 1100);
      setTimeout(() => { pintarSobre(); caminarA({ x: 0, y: 0 }, false, 210).then(() => decir()); }, 1100);
    });
  }, 650), true);
}

function mostrarVistaCarta(c) {
  $('cartaPapaVista').hidden = false;
  $('buzonVista').hidden = true;
  const deMi = c.de === 'yo';
  $('cartaPapaDe').textContent = deMi ? '💌 Lo que le dijiste a papá' : '💌 Alejandro te trajo una carta';
  $('cartaPapaTitulo').textContent = deMi ? 'Para papá' : (c.titulo || 'Carta de papá');
  $('cartaPapaFecha').textContent = fechaCarta(c.t) + (c.editada ? ' · corregida ✏️' : '');
  escribirCartaSola($('cartaPapaTexto'), c.texto, !deMi);
  $('cartaResponder').hidden = deMi;
}

function abrirCartaPapa(c) {
  const dlg = $('cartaPapaDialog'); if (!dlg || !c) return;
  cerrarAlejandro(false);
  mostrarVistaCarta(c);
  if (!dlg.open) dlg.showModal();
  if (c.de === 'papa' && !c.leida) {
    c.leida = true;
    guardarBuzon();
    pintarSobre();
    notificar(`abrió tu carta 💌: «${c.texto.slice(0, 80)}${c.texto.length > 80 ? '…' : ''}»`, 'love_letter', 'Carta leida');
  }
}

function abrirBuzon() {
  anotar('abrió el buzón de Alejandro');
  const dlg = $('cartaPapaDialog'); if (!dlg) return;
  cerrarAlejandro(false);
  $('cartaPapaVista').hidden = true;
  $('buzonVista').hidden = false;
  const lista = $('buzonLista');
  lista.replaceChildren();
  [...buzon].reverse().forEach(c => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    if (c.de === 'yo') b.classList.add('mia');
    if (c.de === 'papa' && !c.leida) b.classList.add('nueva');
    const de = document.createElement('small');
    de.textContent = `${c.de === 'yo' ? 'Tú para papá' : 'De papá'} · ${fechaCarta(c.t)}`;
    const txt = document.createElement('span');
    txt.textContent = c.texto.length > 90 ? c.texto.slice(0, 90) + '…' : c.texto;
    b.append(de, txt);
    b.onclick = () => abrirCartaPapa(c);
    li.append(b);
    lista.append(li);
  });
  $('buzonVacio').hidden = buzon.length > 0;
  if (!dlg.open) dlg.showModal();
}

function abrirParaPapa() {
  anotar('abrió «Dile algo a papá» para escribirte');
  const dlg = $('paraPapaDialog'); if (!dlg) return;
  cerrarAlejandro(false);
  $('cartaPapaDialog')?.open && $('cartaPapaDialog').close();
  $('paraPapaEstado').textContent = '';
  if (!dlg.open) dlg.showModal();
  setTimeout(() => $('paraPapaTexto')?.focus(), 60);
}

$('paraPapaTexto')?.addEventListener('input', e => {
  const c = $('paraPapaCuenta'); if (c) c.textContent = `${e.target.value.length} / 600`;
});

$('paraPapaForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const ta = $('paraPapaTexto'), btn = $('paraPapaEnviar'), estado = $('paraPapaEstado');
  const texto = (ta?.value || '').trim();
  if (!texto) return;
  btn.disabled = true;
  estado.textContent = 'Alejandro va corriendo donde papá… 🦀💨';
  try {
    if (URL_RINCON) {
      await rincon('/api/aviso', { method: 'POST', body: JSON.stringify({ titulo: 'Mensaje de Dallana 💌', texto, tags: 'love_letter,crab' }) });
    } else {
      const r = await fetch('https://ntfy.sh/', {
        method: 'POST',
        body: JSON.stringify({ topic: NTFY_TEMA, title: 'Mensaje de Dallana 💌', message: texto, tags: ['love_letter', 'crab'], priority: 4 })
      });
      if (!r.ok) throw new Error(String(r.status));
    }
    buzon.push({ id: `yo-${Date.now()}`, de: 'yo', t: Date.now(), texto, leida: true });
    guardarBuzon();
    ta.value = '';
    $('paraPapaCuenta').textContent = '0 / 600';
    const desde = $('paraPapaForm').getBoundingClientRect();
    $('paraPapaDialog').close();
    entregarMensajeAPapa(desde);
  } catch {
    estado.textContent = 'Ups, no pude llegar donde papá. Revisa tu internet y prueba otra vez.';
  } finally {
    btn.disabled = false;
  }
});

function abrirMenuAlejandro() {
  const globo = $('alejandroGlobo'); if (!globo) return;
  if (!enCasa()) { volverACasa(abrirMenuAlejandro, true); return; }
  modoGlobo('menu');
  pintarSobre();
  const texto = $('alejandroTexto'); if (texto) texto.textContent = '¡Hola, mamá! ¿Qué hacemos? 🦀';
  globo.hidden = false;
  $('alejandroSprite')?.setAttribute('aria-expanded', 'true');
  estadoAlejandro();
}
$('menuBuzon')?.addEventListener('click', abrirBuzon);
$('menuParaPapa')?.addEventListener('click', abrirParaPapa);
$('menuNovedades')?.addEventListener('click', () => abrirAlejandro(0));
$('cartaResponder')?.addEventListener('click', abrirParaPapa);
$('cartaVerBuzon')?.addEventListener('click', abrirBuzon);
$('buzonParaPapa')?.addEventListener('click', abrirParaPapa);

function empezarCartero() {
  if (carteroIniciado) return;
  carteroIniciado = true;
  if (URL_RINCON && !tokenRincon) setTimeout(pedirClave, 1800);
  pintarSobre();
  if (cartaPendiente()) setTimeout(avisarCartaNueva, 4000);
  setTimeout(revisarCartas, 2500);
  setInterval(revisarCartas, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') revisarCartas(); });
}

/* ---------- Rutinas según la hora y el día ----------
   Cada rutina se hace una vez al día (dallanaRutinas). En una fecha especial Alejandro usa ese disfraz todo el día
   (salvo de noche, que duerme con pijama) y la saluda al entrar. */
// Cumpleaños de Dallana: 12 de agosto
const CUMPLE_DALLANA = { mes: 8, dia: 12 };
const FECHAS_ALEJANDRO = [
  { mes: 2, dia: 14, disfraz: 'san-valentin', reaccion: 'enamorado', frase: () => '¡Feliz San Valentín, mamá! Papá y yo te queremos un montón. 💘' },
  { mes: 10, dia: 31, disfraz: 'fantasmita', reaccion: 'saludar', frase: () => '¡Buuu! Feliz Halloween, mamá. ¿Me das un dulce? 🎃' },
  { mes: 12, dia: 24, disfraz: 'navidad', reaccion: 'saludar', frase: () => '¡Mamá, mañana es Navidad! Le pedí al viejito pascuero que te cuide siempre. 🎄' },
  { mes: 12, dia: 25, disfraz: 'navidad', reaccion: 'enamorado', frase: () => '¡Feliz Navidad, mamá! Tú eres el mejor regalo de papá. 🎄🎁' },
  { mes: 12, dia: 31, disfraz: 'ano-nuevo', reaccion: 'saludar', frase: () => '¡Último día del año, mamá! Gracias por este año tan bonito. 🎆' },
  { mes: 1, dia: 1, disfraz: 'ano-nuevo', reaccion: 'enamorado', frase: () => '¡Feliz año nuevo, mamá! Mi propósito es quererte todavía más. 🎆' },
  { dia: Number(FECHA_INICIO.split('-')[2]), disfraz: 'cumpleanos', reaccion: 'llorar', celebrar: true,
    frase: n => `¡Feliz cumplemes, mamá! Hoy papá y tú cumplen ${n} ${n === 1 ? 'mes' : 'meses'} juntos. Me emociono… 🥹🎂` }
];
if (CUMPLE_DALLANA) FECHAS_ALEJANDRO.unshift({ ...CUMPLE_DALLANA, disfraz: 'cumpleanos', reaccion: 'llorar', celebrar: true,
  frase: () => '¡¡Feliz cumpleaños, mamá!! 🎂 Papá y yo te preparamos un día lleno de cariño. 🎉' });

function mesesJuntos(hoy = new Date()) {
  const [anio, mes, dia] = FECHA_INICIO.split('-').map(Number);
  return (hoy.getFullYear() - anio) * 12 + hoy.getMonth() - (mes - 1) - (hoy.getDate() < dia ? 1 : 0);
}

function fechaEspecialHoy() {
  const hoy = new Date(), m = hoy.getMonth() + 1, d = hoy.getDate();
  return FECHAS_ALEJANDRO.find(f => f.dia === d && (f.mes ? f.mes === m : mesesJuntos(hoy) > 0)) || null;
}
const disfrazDelDia = () => { const f = fechaEspecialHoy(); return f ? DISFRACES.find(x => x.id === f.disfraz) || null : null; };

const RUTINAS = [
  { id: 'manana', desde: 7, hasta: 12, antes: 'bostezar', reaccion: 'saludar', frases: [
    '¡Buenos días, mamá! ☀️ ¿Dormiste bien?',
    '¡Buenos días! Papá me pidió que te diera el primer abrazo del día. 🤗',
    'Despertaste… ¡y el día ya se puso más bonito, mamá! ☀️'] },
  { id: 'almuerzo', desde: 13, hasta: 15, reaccion: 'enamorado', frases: [
    'Mamá, ¿ya almorzaste? Papá dice que comas rico. 🍝',
    'Hora de almorzar, mamá. ¡No te saltes la comida! 🍱',
    '¿Ya comiste, mamá? Papá dice que primero la comida y después lo demás. 🍲'] },
  { id: 'tarde', desde: 17, hasta: 20, reaccion: 'saludar', accion: () => abrirParaPapa(), frases: [
    '¿Cómo te fue hoy, mamá? Tócame y se lo cuento a papá. 💌',
    'Mamá, papá quiere saber cómo estuvo tu día. Tócame y le escribimos. 💌'] },
  { id: 'noche', desde: 21, hasta: 23, reaccion: 'bostezar', frases: [
    'Ya está oscurito, mamá… no te acuestes tan tarde. 🌙',
    'Mamá, antes de dormir: papá te quiere muchísimo. 🌙💗'] },
  { id: 'muy-tarde', desde: 23, hasta: 5, reaccion: 'bostezar', frases: [
    'Mamá, ya es tarde… ¿a dormir? 🌙 Papá quiere que descanses.',
    '¡Mamá! Ya pasó la medianoche… a la camita, que mañana hay que estar con energía. 😴💗',
    'Psst, mamá… ya es muy tarde. Yo me voy a dormir si tú también. 🌙🦀'] }
];
let rutinasHoy = leerJSON('dallanaRutinas', {});

function hacerRutina(id, decir) {
  if (rutinasHoy.fecha !== hoyLocal()) rutinasHoy = { fecha: hoyLocal(), hechas: [] };
  if (rutinasHoy.hechas.includes(id)) return;
  if (!decir()) return;
  rutinasHoy.hechas.push(id);
  guardarJSON('dallanaRutinas', rutinasHoy);
}

function revisarRutinas() {
  if (!disfracesIniciados || document.visibilityState !== 'visible' || estadoPorHora() === 'dormir' || alejandroCaminando) return;
  const especial = fechaEspecialHoy();
  if (especial) hacerRutina(`especial-${especial.disfraz}`, () => {
    const dijo = alejandroDice(especial.frase(mesesJuntos()), 'Alejandro 🦀', null, true);
    if (dijo) { alejandroReacciona(especial.reaccion, 3200); if (especial.celebrar) lanzarCelebracion(); }
    return true;   // si no pudo decirlo ahora, queda en la fila de pendientes
  });
  if (recordarAyer()) return;   // si se acordó de algo de ayer, la rutina de la hora queda para el próximo rato
  const h = new Date().getHours();
  const r = RUTINAS.find(x => x.desde < x.hasta ? h >= x.desde && h < x.hasta : h >= x.desde || h < x.hasta);   // «muy tarde» cruza la medianoche
  if (!r) return;
  hacerRutina(r.id, () => {
    const frase = r.frases[Math.floor(Math.random() * r.frases.length)];
    if (!alejandroDice(frase, 'Alejandro 🦀', r.accion || null)) return false;
    if (r.antes) { alejandroReacciona(r.antes, 1600); setTimeout(() => alejandroReacciona(r.reaccion, 2400), 1650); }
    else alejandroReacciona(r.reaccion, 2600);
    return true;
  });
}

/* Si pasan 2 días o más sin que entre, al volver Alejandro llora de emoción; si solo dejó la pestaña un rato, la saluda */
let ultimaVez = Number(leerJSON('dallanaUltimaVez', 0)) || 0, ocultaDesde = 0;
const marcarUltimaVez = () => { if (document.visibilityState === 'visible') guardarJSON('dallanaUltimaVez', Date.now()); };
function saludoDeRegreso() {
  const dias = ultimaVez ? (Date.now() - ultimaVez) / 864e5 : 0;
  marcarUltimaVez();
  if (dias >= 2 && estadoPorHora() !== 'dormir') {
    if (alejandroDice(`¡Mamá! Te extrañé muchísimo… ${Math.floor(dias)} días sin verte. 🥺 Qué bueno que volviste.`, 'Alejandro 🦀', null, true))
      alejandroReacciona('llorar', 3400);
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { marcarUltimaVez(); ocultaDesde = Date.now(); return; }
  if (ocultaDesde && Date.now() - ocultaDesde > 20 * 60000 && disfracesIniciados && estadoPorHora() !== 'dormir') {
    setTimeout(() => { if (alejandroDice('¡Volviste, mamá! Te estaba esperando. 🦀', 'Alejandro 🦀')) alejandroReacciona('saludar', 2200); }, 1200);
  }
  ocultaDesde = 0;
  setTimeout(revisarRutinas, 4000);
});

/* Reacciones a lo que hace Dallana */
// Muchos toques seguidos: se enoja de mentirita
let toquesAlejandro = [];
$('alejandroSprite')?.addEventListener('pointerdown', () => {
  const ahora = Date.now();
  toquesAlejandro = toquesAlejandro.filter(t => ahora - t < 2500).concat(ahora);
  if (toquesAlejandro.length < 6) return;
  toquesAlejandro = [];
  alejandroIgnorarClick = true;
  setTimeout(() => { alejandroIgnorarClick = false; }, 600);
  cerrarAlejandro(false);
  alejandroReacciona('enojado', 2400);
  setTimeout(() => alejandroDice('¡Mamá, me haces cosquillas! 😤 …ya, ya, te perdono. 💗', 'Alejandro 🦀'), 300);
});
// Scroll muy rápido: se marea (como mucho una vez cada 5 minutos)
(() => {
  let ultimoY = scrollY, ultimoT = performance.now(), mareoListo = 0, mareoTimer = 0;
  addEventListener('scroll', () => {
    const t = performance.now(), v = Math.abs(scrollY - ultimoY) / Math.max(1, t - ultimoT);
    ultimoY = scrollY; ultimoT = t;
    if (v < 7 || Date.now() < mareoListo || !disfracesIniciados || sinMovimiento() || estadoPorHora() === 'dormir') return;
    mareoListo = Date.now() + 300000;
    clearTimeout(mareoTimer);
    mareoTimer = setTimeout(() => {
      if (!enCasa() || alejandroCaminando) return;
      alejandroReacciona('mareado', 2600);
      alejandroDice('Uyy… tan rápido me mareé, mamá. 😵‍💫', 'Alejandro 🦀');
    }, 1500);
  }, { passive: true });
})();
// La carta principal: si la lee con calma, Alejandro se emociona
(() => {
  const dlg = $('letterDialog'); if (!dlg) return;
  let abiertaDesde = 0;
  new MutationObserver(() => { if (dlg.open) abiertaDesde = Date.now(); }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  dlg.addEventListener('close', () => {
    if (!abiertaDesde || Date.now() - abiertaDesde < 30000) return;
    abiertaDesde = 0;
    setTimeout(() => { alejandroReacciona('llorar', 3000); alejandroDice('Ay, mamá… esa carta me hizo llorar de emoción. 🥹', 'Alejandro 🦀'); }, 1500);
  });
})();

/* Mantenerlo presionado muestra el mensaje secreto */
function mostrarSecretoAlejandro() {
  const globo = $('alejandroGlobo'); if (!globo) return;
  if (!enCasa()) { volverACasa(mostrarSecretoAlejandro, true); return; }
  const texto = $('alejandroTexto'), paso = $('alejandroPaso'), sig = $('alejandroSiguiente');
  if (texto) texto.textContent = MENSAJE_SECRETO;
  if (paso) paso.textContent = '🤫 secreto';
  if (sig) sig.hidden = true;
  cancelarPaseo();
  modoGlobo('secreto');
  globo.hidden = false;
  $('alejandroSprite')?.setAttribute('aria-expanded', 'true');
  alejandroReacciona('aplaudir', 2400);
  lanzarCelebracion();
  try { navigator.vibrate?.(40); } catch {}
  notificar('descubrió el mensaje secreto de Alejandro 🤫', 'crab');
}
(() => {
  const spr = $('alejandroSprite'), a = $('alejandro');
  if (!spr || !a) return;
  const soltar = () => { clearTimeout(alejandroPresionTimer); a.classList.remove('presionando'); };
  spr.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    a.classList.add('presionando');
    clearTimeout(alejandroPresionTimer);
    alejandroPresionTimer = setTimeout(() => {
      a.classList.remove('presionando');
      alejandroIgnorarClick = true;
      setTimeout(() => { alejandroIgnorarClick = false; }, 1200);
      mostrarSecretoAlejandro();
    }, 700);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => spr.addEventListener(ev, soltar));
  spr.addEventListener('contextmenu', e => e.preventDefault());
})();
