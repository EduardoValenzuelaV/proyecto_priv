/* ============================================================
   SERVIDOR DEL RINCÓN (Cloudflare): clave de Dallana y respaldo de su progreso
   Solo se usa si URL_RINCON tiene la dirección del servidor (rincon-servidor/GUIA.md).
   ============================================================ */
var tokenRincon = (() => { try { return localStorage.getItem('dallanaToken') || ''; } catch { return ''; } })();

async function rincon(ruta, opciones = {}) {
  if (!tokenRincon) throw new Error('sin clave');
  const r = await fetch(`${URL_RINCON}${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenRincon}`, ...(opciones.headers || {}) }
  });
  if (r.status === 401) {
    tokenRincon = '';
    try { localStorage.removeItem('dallanaToken'); } catch {}
    pedirClave();
    throw new Error('sin clave');
  }
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function pedirClave() {
  const dlg = $('claveDialog');
  if (!URL_RINCON || !dlg || dlg.open) return;
  if (document.querySelector('dialog[open]') || $('welcome')?.matches(':not(.closed)')) { setTimeout(pedirClave, 3000); return; }
  $('claveEstado').textContent = '';
  dlg.showModal();
  setTimeout(() => $('claveInput')?.focus(), 60);
}

$('claveForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const pin = ($('claveInput')?.value || '').trim(); if (!pin) return;
  const estado = $('claveEstado'), btn = $('claveEntrar');
  btn.disabled = true; estado.textContent = 'Alejandro está revisando la clave… 🦀';
  try {
    const r = await fetch(`${URL_RINCON}/api/entrar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.token) { estado.textContent = d.error || 'Esa no es nuestra clave. Prueba otra vez 💗'; return; }
    tokenRincon = d.token;
    try { localStorage.setItem('dallanaToken', d.token); } catch {}
    $('claveInput').value = '';
    $('claveDialog').close();
    alejandroReacciona('aplaudir', 1600);
    alejandroDice('¡Listo, mamá! Ahora tu buzón y tus cosas están guardados y protegidos. 🔐💗', 'Alejandro 🦀', null, true);
    await restaurarProgreso();
    revisarCartas();
  } catch {
    estado.textContent = 'No pude conectarme. Revisa tu internet y prueba otra vez.';
  } finally {
    btn.disabled = false;
  }
});

/* Respaldo: todo lo que la página guarda (dallana…) se sube al servidor cada minuto si cambió */
const SIN_RESPALDO = ['dallanaToken', 'dallanaYo'];
function progresoLocal() {
  const datos = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('dallana') && !SIN_RESPALDO.includes(k)) datos[k] = localStorage.getItem(k);
    }
  } catch {}
  return datos;
}
function subirRespaldo(keepalive = false) {
  if (!URL_RINCON || !tokenRincon || !respaldoPendiente) return;
  respaldoPendiente = false;
  rincon('/api/progreso', { method: 'PUT', keepalive, body: JSON.stringify({ guardado: Date.now(), datos: progresoLocal() }) })
    .catch(() => { respaldoPendiente = true; });
}
// En un teléfono nuevo (o con los datos borrados) recupera lo que falte
async function restaurarProgreso() {
  try {
    const { datos = {} } = await rincon('/api/progreso');
    let recuperados = 0;
    for (const [k, v] of Object.entries(datos)) {
      if (SIN_RESPALDO.includes(k)) continue;
      try { if (localStorage.getItem(k) === null) { localStorage.setItem(k, v); recuperados++; } } catch {}
    }
    if (recuperados) location.reload();
    else marcarRespaldo();
  } catch {}
}
if (URL_RINCON) {
  setInterval(() => subirRespaldo(), 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') subirRespaldo(true); });
}


/* ============================================================
   RESPALDO DEL PROGRESO POR NTFY (sin servidor)
   Una vez al día, si algo cambió, la página manda a NTFY_RESPALDO un aviso con un enlace de recuperación.
   Si Dallana cambia de teléfono o borra los datos, Eduardo le manda el último enlace:
   Dallana.html#respaldo=CÓDIGO → pregunta y combina lo guardado con lo que haya (sin perder nada de ninguno).
   El código es el progreso en JSON, comprimido (deflate) y en base64url; ntfy acepta hasta 4 KB por mensaje.
   ============================================================ */
const RESPALDO_CLAVES = ['dallanaSonrisas', 'dallanaDias', 'dallanaLibrosLeidos', 'dallanaLibrosPagina', 'dallanaRecordJuego', 'dallanaSalaVictorias', 'dallanaCajitas', 'dallanaUso',
  'dallanaStickers', 'dallanaStickersCompletos', 'dallanaObrasVistas', 'dallanaDreamsDone', 'dallanaLetterUnlocked',
  'dallanaFavorites', 'dallanaSeen', 'dallanaRondaSonrisas', 'dallanaNovedades', 'dallanaTutorialBuzon', 'dallanaCartasBorradas',
  'dallanaComandosHechos', 'dallanaQuien', 'dallanaRutinas', 'dallanaJuegoSonido', 'dallanaFavoriteTexts', 'dallanaBuzon', 'dallanaAdviento',
  'dallanaTaller', 'dallanaTallerJuegos', 'dallanaTallerEncendido', 'dallanaTallerAlbum'];
const RESPALDO_MAX = 3300;

const aBase64url = bytes => { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const deBase64url = txt => Uint8Array.from(atob(txt.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function comprimir(texto) {
  const datos = new TextEncoder().encode(texto);
  if (!('CompressionStream' in window)) return 'j' + aBase64url(datos);
  const flujo = new Blob([datos]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return 'z' + aBase64url(new Uint8Array(await new Response(flujo).arrayBuffer()));
}
async function descomprimir(codigo) {
  const bytes = deBase64url(codigo.slice(1));
  if (codigo[0] === 'j') return new TextDecoder().decode(bytes);
  const flujo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return await new Response(flujo).text();
}

async function codigoRespaldo() {
  const datos = {};
  RESPALDO_CLAVES.forEach(k => { try { const v = localStorage.getItem(k); if (v !== null) datos[k] = v; } catch {} });
  let claves = Object.keys(datos), codigo = await comprimir(JSON.stringify({ t: Date.now(), d: datos }));
  // si no cabe en un mensaje de ntfy, se dejan fuera las claves menos importantes (las del final de la lista)
  while (codigo.length > RESPALDO_MAX && claves.length > 1) {
    delete datos[claves.pop()];
    codigo = await comprimir(JSON.stringify({ t: Date.now(), d: datos }));
  }
  // huella de lo guardado (sin la fecha): si no cambió nada, no se vuelve a mandar
  let h = 0; const txt = JSON.stringify(datos);
  for (let i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) | 0;
  return { codigo, huella: String(h) };
}

let enviandoRespaldo = false;
async function enviarRespaldo() {
  if (enviandoRespaldo || document.visibilityState !== 'visible') return;
  enviandoRespaldo = true;
  try {
    // va siempre por ntfy (también con servidor): es el único camino a las estadísticas, y solo papá tiene el enlace
    if (!NTFY_RESPALDO || !avisosActivos) return;
    const ultimo = leerJSON('dallanaRespaldoEnviado', {});
    const { codigo, huella } = await codigoRespaldo();
    if (ultimo.h === huella || Date.now() - (ultimo.t || 0) < 20 * 3600e3) return;
    // un solo enlace: abre el panel de estadísticas; desde ahí se copia el enlace de recuperación para ella
    const enlace = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}estadisticas.html#respaldo=${codigo}`;
    const leidos = leerSet('dallanaLibrosLeidos').size;
    const cuerpo = JSON.stringify({ topic: NTFY_RESPALDO, title: 'Resumen y respaldo de Dallana', tags: ['bar_chart'], priority: 2, ...(enlace.length < 1500 ? { click: enlace } : {}),
      message: `${new Date().toLocaleDateString('es-CL')} · ${leidos} libritos leídos.\n${resumenUso()}\nSus estadísticas (y el respaldo si cambia de teléfono):\n${enlace}` });
    const r = await fetch('https://ntfy.sh/', { method: 'POST', body: cuerpo });
    if (r.ok) guardarJSON('dallanaRespaldoEnviado', { t: Date.now(), h: huella });
  } catch {} finally { enviandoRespaldo = false; }
}

/* Recuperar desde un enlace #respaldo=… : combina sin perder nada (listas se unen, números se quedan con el mayor) */
function combinarValor(local, guardado) {
  if (local === null || local === undefined) return guardado;
  let a, b;
  try { a = JSON.parse(local); b = JSON.parse(guardado); } catch { return local; }
  if (Array.isArray(a) && Array.isArray(b)) return JSON.stringify([...new Set([...b, ...a])]);
  if (typeof a === 'number' && typeof b === 'number') return JSON.stringify(Math.max(a, b));
  if (a && b && typeof a === 'object' && typeof b === 'object') return JSON.stringify({ ...b, ...a });
  return local;
}
async function recuperarDesdeEnlace() {
  const m = location.hash.match(/^#respaldo=([A-Za-z0-9_-]+)$/);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const { t, d } = JSON.parse(await descomprimir(m[1]));
    const fecha = new Date(t).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' });
    if (!confirm(`¿Recuperar tu progreso guardado el ${fecha}? (sonrisas, libritos leídos, récord, stickers…)\nNo se borra nada de lo que ya tienes.`)) return;
    Object.entries(d).forEach(([k, v]) => { if (RESPALDO_CLAVES.includes(k)) { try { localStorage.setItem(k, combinarValor(localStorage.getItem(k), v)); } catch {} } });
    alert('¡Listo! Tu progreso está de vuelta 💗');
    location.reload();
  } catch {
    alert('Ese enlace de respaldo no se pudo leer. Pídele a papá el último que le llegó.');
  }
}


/* ============================================================
   AVISO DE ACTUALIZACIÓN
   Revisa si se publicó una versión nueva (compara la versión de los js/ de la página publicada con la cargada;
   todos los js/ llevan el mismo ?v=, y el HTML guarda además «Dallana.js?v=» en un comentario para las páginas viejas):
   al entrar, cada 5 minutos con la página a la vista y cada vez que ella vuelve a la pestaña.
   - Si estaba en otra app: al volver, la página se recarga sola (antes de que alcance a usarla).
   - Si la está usando: aparece «Hay cosas nuevas en tu rincón ✨ · Toca para verlas» y se recarga sola a los pocos segundos,
     salvo que esté ocupada (librito, carta o juego abiertos, o escribiendo): ahí el aviso espera a que toque.
   Al recargar vuelve al mismo lugar de la página.
   ============================================================ */
(() => {
  const versionDe = txt => (String(txt).match(/js\/inicio\.js\?v=([\d.]+)/) || [])[1] || '';
  const actual = versionDe(document.querySelector('script[src*="js/inicio.js"]')?.getAttribute('src'));
  if (!actual) return;
  let nueva = '', recargarAlVolver = false, aviso = null, cuenta = 0, revisando = false;

  // después de una recarga por actualización: sin portada (ya la había abierto) y en el mismo lugar de la página
  try {
    if (sessionStorage.getItem('dallanaSaltarPortada')) {
      sessionStorage.removeItem('dallanaSaltarPortada');
      if ($('welcome') && openEnvelopeBtn) { portadaAutomatica = true; openEnvelopeBtn.click(); }
    }
  } catch {}
  try {
    const y = Number(sessionStorage.getItem('dallanaScrollAntes'));
    if (y) { sessionStorage.removeItem('dallanaScrollAntes'); addEventListener('load', () => setTimeout(() => scrollTo({ top: y, behavior: 'instant' }), 700), { once: true }); }
  } catch {}

  const ocupada = () => Boolean(document.querySelector('dialog[open]') || $('welcome') && !$('welcome').classList.contains('closed')
    || ['TEXTAREA', 'INPUT'].includes(document.activeElement?.tagName));
  function recargar() {
    try { sessionStorage.setItem('dallanaScrollAntes', String(Math.round(scrollY))); sessionStorage.setItem('dallanaSaltarPortada', '1'); } catch {}
    location.reload();
  }
  function mostrarAviso() {
    if (aviso) return;
    aviso = document.createElement('button');
    aviso.type = 'button';
    aviso.className = 'aviso-novedad';
    aviso.innerHTML = '<span class="aviso-novedad-brillo" aria-hidden="true">✨</span><span><strong>Hay cosas nuevas en tu rincón</strong><small>Toca para verlas</small></span>';
    aviso.onclick = recargar;
    document.body.append(aviso);
    // si no está ocupada, se actualiza sola a los pocos segundos
    clearInterval(cuenta);
    let s = 8;
    cuenta = setInterval(() => {
      if (document.visibilityState !== 'visible' || ocupada()) { s = 8; return; }
      if (--s <= 0) { clearInterval(cuenta); recargar(); }
    }, 1000);
  }
  async function revisar() {
    if (revisando || nueva) return;
    revisando = true;
    try {
      const r = await fetch(`Dallana.html?comprobar=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) {
        const v = versionDe(await r.text());
        if (v && v !== actual) {
          nueva = v;
          if (document.visibilityState === 'hidden') recargarAlVolver = true;
          else mostrarAviso();
        }
      }
    } catch {}
    revisando = false;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (recargarAlVolver && !ocupada()) { recargar(); return; }
    if (recargarAlVolver) { recargarAlVolver = false; mostrarAviso(); return; }
    revisar();
  });
  // con la página en segundo plano, si ya se sabe que hay versión nueva, al volver se recarga
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && nueva && !aviso) recargarAlVolver = true; });
  setTimeout(revisar, 20000);
  setInterval(() => { if (document.visibilityState === 'visible') revisar(); }, 5 * 60000);
})();
