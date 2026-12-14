/* ============================================================
   AVISO DE VISITA
   Enlace para Dallana: Dallana.html?de=dallana
   Para no avisarte a ti mismo, abre una vez Dallana.html?yo=1 en tu navegador.
   ============================================================ */
let avisosActivos = false;
let quienVisita = '';
const actividad = { recuerdos: 0, ultimaCancion: '' };

/* Avisos a papá por ntfy, hechos para que lleguen siempre:
   - se publican como JSON en https://ntfy.sh/ sin cabeceras propias: es una petición «simple» (sin preflight CORS),
     que los celulares no bloquean ni siquiera al cerrar la página;
   - al salir o cambiar de app se usan sendBeacon (el navegador lo entrega aunque la página ya no exista);
   - si un aviso no sale (sin internet, ntfy ocupado), queda en una cola (dallanaAvisosPendientes) y se reintenta
     cada 30 s, al volver internet y en la próxima visita, con la hora en que pasó;
   - para que el celular de papá no suene a cada rato, solo sale al tiro lo importante (la visita, cartas y mensajes,
     récords, puertitas, el respaldo); el resto de la actividad se junta y llega en el aviso de salida
     («estuvo X min en la página · hizo: …»), o cada 10 min si la visita es larga. */
const AVISO_IMPORTANTE = /carta|mensaje|papá|récord|puertita|cumplemes|velitas|aniversario|cajita/i;
const COLA_AVISOS = 'dallanaAvisosPendientes';
const horaCorta = t => new Date(t).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
function colaAvisos() {   // lo que lleva más de 3 días sin poder salir se descarta
  const c = leerJSON(COLA_AVISOS, []);
  return Array.isArray(c) ? c.filter(a => a && a.texto && Date.now() - (a.t || 0) < 3 * 864e5) : [];
}
function guardarCola(c) { guardarJSON(COLA_AVISOS, c.slice(-60)); }

function publicarAviso(a, alSalir = false) {
  if (navigator.onLine === false) return Promise.resolve(false);   // sin internet: a la cola (sendBeacon diría que sí y se perdería)
  const tarde = Date.now() - a.t > 120000 ? ` (a las ${horaCorta(a.t)})` : '';
  const cuerpo = JSON.stringify({ topic: NTFY_TEMA, title: a.titulo, message: a.texto + tarde, tags: String(a.tags || 'heart').split(','), priority: a.prioridad || 3 });
  if (alSalir && navigator.sendBeacon) {
    try { if (navigator.sendBeacon('https://ntfy.sh/', new Blob([cuerpo], { type: 'text/plain' }))) return Promise.resolve(true); } catch {}
  }
  return fetch('https://ntfy.sh/', { method: 'POST', body: cuerpo, keepalive: cuerpo.length < 60000 })
    .then(r => r.ok).catch(() => false);
}

let enviandoCola = false;
async function enviarPendientes() {
  if (enviandoCola || !NTFY_TEMA || URL_RINCON) return;
  if (!colaAvisos().length) return;
  enviandoCola = true;
  try {
    for (let a; (a = colaAvisos()[0]);) {
      if (!(await publicarAviso(a))) break;
      // se vuelve a leer la cola: mientras se enviaba pudo entrar otro aviso
      const cola = colaAvisos(), i = cola.findIndex(x => x.t === a.t && x.texto === a.texto);
      if (i >= 0) cola.splice(i, 1);
      guardarCola(cola);
      await new Promise(r => setTimeout(r, 1200));
    }
  } finally { enviandoCola = false; }
}

function notificar(texto, tags = 'heart', titulo = 'Actividad en tu pagina', prioridad = 3) {
  registrarUso(texto);
  // la actividad común se junta para el aviso de salida
  if (titulo === 'Actividad en tu pagina' && !AVISO_IMPORTANTE.test(texto)) { juntar(texto); return; }
  enviarAviso(texto, tags, titulo, prioridad);
}
function enviarAviso(texto, tags = 'heart', titulo = 'Actividad en tu pagina', prioridad = 3) {
  try {
    if (!avisosActivos) return;
    if (URL_RINCON) {
      if (tokenRincon) rincon('/api/aviso', { method: 'POST', keepalive: true, body: JSON.stringify({ titulo, texto: `${quienVisita} ${texto}`, tags }) }).catch(() => {});
      return;
    }
    const aviso = { texto: `${quienVisita} ${texto}`, tags, titulo, prioridad, t: Date.now() };
    const alSalir = document.visibilityState === 'hidden';
    publicarAviso(aviso, alSalir).then(ok => {
      if (!ok) { const c = colaAvisos(); c.push(aviso); guardarCola(c); }
    });
  } catch {}
}

/* Lo chiquito se anota y sale junto (repetidos se cuentan: «tocó el sticker X (3 veces)») */
const loteAvisos = new Map();
let loteTimer = 0;
function anotar(texto) {
  registrarUso(texto);
  juntar(texto);
}
function juntar(texto) {
  try {
    if (!avisosActivos) return;
    loteAvisos.set(texto, (loteAvisos.get(texto) || 0) + 1);
    if (!loteTimer) loteTimer = setTimeout(enviarLote, 600000);
  } catch {}
}
// saca lo juntado como lista (máximo 30 líneas, para que el aviso no sea gigante)
function sacarLote() {
  clearTimeout(loteTimer); loteTimer = 0;
  const lineas = [...loteAvisos].map(([t, n]) => (n > 1 ? `${t} (${n} veces)` : t).slice(0, 140));
  loteAvisos.clear();
  return lineas.length > 30 ? [...lineas.slice(0, 29), `…y ${lineas.length - 29} cosas más`] : lineas;
}
const listaLote = l => `• ${l.join('\n• ')}`;
function enviarLote() {
  const l = sacarLote();
  if (l.length) enviarAviso(l.length === 1 ? l[0] : `anduvo por la página:\n${listaLote(l)}`, 'sparkles');
}

function equipo() {
  const ua = navigator.userAgent || '';
  const so = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'PC Windows' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'equipo desconocido';
  const nav = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'navegador';
  return `${so} · ${nav}`;
}

function avisarEntrada() {
  const hora = new Date().toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
  notificar(`abrió la página · ${hora} · ${equipo()}`, quienVisita.startsWith('Alguien') ? 'eyes' : 'heart', 'Visita en tu pagina', 4);
}

function avisarVisita() {
  try {
    if (!NTFY_TEMA) return;
    if (['localhost', '127.0.0.1', ''].includes(location.hostname)) return;
    const params = new URLSearchParams(location.search);
    if (params.get('yo') === '1') { localStorage.setItem('dallanaYo', '1'); return; }
    if (params.get('yo') === '0') localStorage.removeItem('dallanaYo');
    if (localStorage.getItem('dallanaYo') === '1') return;
    const de = (params.get('de') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20);
    if (de) { try { localStorage.setItem('dallanaQuien', de); } catch {} }
    const quien = de || (() => { try { return localStorage.getItem('dallanaQuien') || ''; } catch { return ''; } })();
    quienVisita = quien ? quien.charAt(0).toUpperCase() + quien.slice(1) : 'Alguien (visita anónima)';
    avisosActivos = true;
    enviarPendientes();
    setInterval(enviarPendientes, 30000);
    addEventListener('online', enviarPendientes);
    if (visitaNueva) avisarEntrada();   // la decide js/uso.js
  } catch {}
}
// se activa apenas existe, para que un error más abajo en el script no apague los avisos
avisarVisita();

/* Secciones por las que pasa (una vez por visita, van en el aviso agrupado) */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const vistas = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sec = e.target, nombre = sec.getAttribute('aria-label') || document.getElementById(sec.getAttribute('aria-labelledby') || '')?.textContent?.trim();
    io.unobserve(sec);
    if (nombre && !vistas.has(nombre)) { vistas.add(nombre); anotar(`pasó por «${nombre.slice(0, 60)}»`); }
  }), { threshold: .4 });
  document.querySelectorAll('main section, section[aria-label], section[aria-labelledby]').forEach(sec => { if (!sec.closest('dialog')) io.observe(sec); });
})();

/* Canciones: avisa una vez por canción distinta (no al pausar y reanudar) */
if (musicAudio) musicAudio.addEventListener('play', () => {
  const nombre = PLAYLIST[musicIndex]?.nombre || 'una canción';
  if (nombre === actividad.ultimaCancion) return;
  actividad.ultimaCancion = nombre;
  notificar(`puso «${nombre}»`, 'notes');
});

/* Tiempo en la página: cuenta solo el tiempo con la página a la vista (no el que pasa en otra app)
   y avisa al salir o cambiar de app con lo que duró ese rato y el total de la visita. */
let visibleDesde = document.visibilityState === 'visible' ? Date.now() : 0;
let tiempoTotal = 0;
const formatoDuracion = ms => {
  const seg = Math.round(ms / 1000);
  if (seg < 60) return `${seg} s`;
  const min = Math.floor(seg / 60), resto = seg % 60;
  if (min < 60) return resto ? `${min} min ${resto} s` : `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
};
function cerrarTramo() {
  if (!visibleDesde) { enviarLote(); return; }
  const tramo = Date.now() - visibleDesde;
  visibleDesde = 0;
  tiempoTotal += tramo;
  if (tramo < 10000) { enviarLote(); return; }
  const lote = sacarLote(), hizo = lote.length ? `\nLo que hizo:\n${listaLote(lote)}` : '';
  const rec = actividad.recuerdos ? ` · vio ${actividad.recuerdos} ${actividad.recuerdos === 1 ? 'recuerdo' : 'recuerdos'}` : '';
  const total = tiempoTotal > tramo ? ` (total de la visita: ${formatoDuracion(tiempoTotal)})` : '';
  enviarAviso(`estuvo ${formatoDuracion(tramo)} en la página${total}${rec}${hizo}`, 'hourglass', 'Salio de tu pagina');
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') cerrarTramo();
  else if (!visibleDesde) {
    visibleDesde = Date.now();
    if (visitaNueva) { tiempoTotal = 0; actividad.recuerdos = 0; avisarEntrada(); }   // volvió después de un buen rato: es otra visita
    else if (tiempoTotal >= 10000) notificar('volvió a la página', 'eyes');
    enviarPendientes();
  }
});
addEventListener('pagehide', cerrarTramo);
