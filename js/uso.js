/* ============================================================
   USO DE LA PÁGINA (estadísticas para papá)
   Cada aviso que la página manda (anotar / notificar) también se cuenta aquí, en su teléfono:
   visitas, minutos, horas a las que entra, qué usa y cuándo fue la última vez, y qué libritos abrió o terminó.
   Se guarda en dallanaUso, viaja en el respaldo diario (ntfy o servidor) y lo muestra estadisticas.html.
   Además Alejandro usa lo de ayer para acordarse: «Ayer leíste… ¿te sientes mejor?».
   ============================================================ */
const fechaLocal = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function leerUso() {
  const u = leerJSON('dallanaUso', null);
  const base = { v: 1, desde: Date.now(), vis: 0, min: 0, h: Array(24).fill(0), d: {}, c: {}, u: {}, s: {}, l: {}, hoy: null, ayer: null };
  return u && u.v === 1 ? { ...base, ...u } : base;
}
let uso = leerUso();
function guardarUso() {
  // solo los últimos 60 días con minutos (para que el respaldo siga siendo chico)
  const dias = Object.keys(uso.d).sort();
  dias.slice(0, Math.max(0, dias.length - 60)).forEach(k => delete uso.d[k]);
  guardarJSON('dallanaUso', uso);
}
// el día de hoy: lo que hizo (libritos, récord del juego, categorías); al cambiar de día pasa a «ayer»
function usoHoy() {
  const f = fechaLocal();
  if (!uso.hoy || uso.hoy.f !== f) {
    if (uso.hoy && uso.hoy.c?.length) uso.ayer = uso.hoy;
    uso.hoy = { f, l: [], t: [], j: 0, c: [] };
  }
  return uso.hoy;
}

function registrarUso(texto) {
  try {
    texto = String(texto || '');
    const hoy = usoHoy();
    const cat = USO_CATEGORIAS.find(([, , re]) => re.test(texto));
    if (cat) {
      uso.c[cat[0]] = (uso.c[cat[0]] || 0) + 1;
      uso.u[cat[0]] = Date.now();
      if (!hoy.c.includes(cat[0])) hoy.c.push(cat[0]);
    }
    const sec = texto.match(/^pasó por «(.+)»$/);
    if (sec) uso.s[sec[1]] = (uso.s[sec[1]] || 0) + 1;
    const lib = texto.match(/(abrió|terminó de leer) el librito «(.+?)»/);
    if (lib) {
      const [a = 0, t = 0] = uso.l[lib[2]] || [];
      const termino = lib[1] !== 'abrió';
      uso.l[lib[2]] = termino ? [a, t + 1] : [a + 1, t];
      const lista = termino ? hoy.t : hoy.l;
      if (!lista.includes(lib[2])) lista.push(lib[2]);
    }
    const juego = texto.match(/(\d+) puntos?/);
    if (juego && cat?.[0] === 'juego') hoy.j = Math.max(hoy.j, Number(juego[1]));
    guardarUso();
  } catch {}
}

/* Visita nueva = la página está a la vista y pasaron más de 30 minutos desde la última vez que la miró.
   (No sirve sessionStorage: en el celular la pestaña queda abierta por días y contaría como una sola visita.)
   js/avisos.js usa visitaNueva para mandar «abrió la página». */
const PAUSA_VISITA = 30 * 60000;
let visitaNueva = false, ultimaVista = 0;
function marcarVista() { ultimaVista = Date.now(); try { localStorage.setItem('dallanaUltimaVista', String(ultimaVista)); } catch {} }
function revisarVisita() {
  let guardada = 0; try { guardada = Number(localStorage.getItem('dallanaUltimaVista')) || 0; } catch {}
  visitaNueva = document.visibilityState === 'visible' && Date.now() - Math.max(guardada, ultimaVista) > PAUSA_VISITA;
  if (document.visibilityState === 'visible') marcarVista();
  if (visitaNueva) { uso.vis++; uso.h[new Date().getHours()]++; usoHoy(); guardarUso(); }
}
revisarVisita();

/* Tiempo con la página a la vista */
(() => {
  let desde = document.visibilityState === 'visible' ? Date.now() : 0;
  function sumarTiempo() {
    if (!desde) return;
    marcarVista();
    const ahora = Date.now(), min = Math.min(ahora - desde, 30 * 60000) / 60000;   // tope: 30 min por tramo (pestaña olvidada)
    desde = document.visibilityState === 'visible' ? ahora : 0;
    if (min < 0.05) return;
    const f = fechaLocal();
    uso.min = Math.round((uso.min + min) * 10) / 10;
    uso.d[f] = Math.round(((uso.d[f] || 0) + min) * 10) / 10;
    guardarUso();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { desde = Date.now(); revisarVisita(); } else sumarTiempo();
  });
  addEventListener('pagehide', sumarTiempo);
  setInterval(sumarTiempo, 60000);
})();

/* Resumen corto para el aviso diario (lo usa enviarRespaldo) */
function resumenUso() {
  const nombre = id => (USO_CATEGORIAS.find(c => c[0] === id) || [, id])[1];
  const top = Object.entries(uso.c).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${nombre(k)} (${n})`);
  const ayer = uso.d[fechaLocal(Date.now() - 864e5)] || 0, hoy = uso.d[fechaLocal()] || 0;
  return `${uso.vis} ${uso.vis === 1 ? 'visita' : 'visitas'} · ${Math.round(uso.min)} min en total · hoy ${Math.round(hoy)} min, ayer ${Math.round(ayer)} min.\nLo que más usa: ${top.join(', ') || 'todavía nada'}.`;
}

/* ---------- Alejandro se acuerda de lo que hizo ayer (una vez al día, solo si hay algo que recordar) ---------- */
const RECUERDOS_LIBRITO = [
  [/triste/, '¿te sientes mejor hoy, mamá? 💗'],
  [/bonita/, 'Ojalá hoy te hayas mirado al espejo con los ojos de papá. 🪞💗'],
  [/dudes/, 'Hoy acuérdate: papá cree en ti, y yo también. 💪'],
  [/mal día/, '¿Hoy está siendo un mejor día? 🌤️'],
  [/no puedes más/, '¿Descansaste un poquito? Papá quiere que te cuides. 🫶'],
  [/orgullosa/, '¡Sigo celebrando contigo! ¿Le contaste a papá qué lograste? 🎉'],
  [/vales/, 'Por si se te olvidó desde ayer: vales muchísimo. 💎'],
  [/sonreír/, '¿Todavía te dura la sonrisa? 😄'],
  [/extrañes/, 'Papá también te extraña… ¿le escribiste? 💌']
];
function fraseRecuerdo() {
  const a = uso.ayer;
  if (!a || !a.f) return '';
  const dias = Math.round((new Date(fechaLocal()) - new Date(a.f)) / 864e5);
  if (dias < 1 || dias > 4) return '';
  const cuando = dias === 1 ? 'Ayer' : dias === 2 ? 'Anteayer' : 'El otro día';
  const libro = a.t?.[a.t.length - 1] || a.l?.[a.l.length - 1];
  if (libro) {
    const r = RECUERDOS_LIBRITO.find(([re]) => re.test(libro));
    return `${cuando} ${a.t?.includes(libro) ? 'leíste completito' : 'abriste'} «${libro}»… ${r ? r[1] : '¿te gustó? 📖'}`;
  }
  if (a.j) return `${cuando} hiciste ${a.j} ${a.j === 1 ? 'punto' : 'puntos'} en el juego. ¿Hoy los superamos juntos? 🎮`;
  if (a.c.includes('dile')) return `${cuando} le escribiste a papá. Se puso feliz, ¡me lo contó! 💌`;
  if (a.c.includes('musica')) return `${cuando} escuchaste música aquí. ¿Ponemos otra canción hoy? 🎶`;
  return '';
}
function recordarAyer() {
  if (typeof hacerRutina !== 'function') return false;
  let dijo = false;
  hacerRutina('recuerdo-ayer', () => {
    const frase = fraseRecuerdo();
    if (!frase) return true;   // nada que recordar: no vuelve a intentarlo hoy
    if (!alejandroDice(frase, 'Alejandro 🦀', null)) return false;
    alejandroReacciona('enamorado', 2600);
    dijo = true;
    return true;
  });
  return dijo;
}
