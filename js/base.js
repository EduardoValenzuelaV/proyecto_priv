/* ============================================================
   HELPERS
   ============================================================ */
const $ = id => document.getElementById(id);
const leerJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; } };
const leerSet = key => { try { return new Set(JSON.parse(localStorage.getItem(key) || '[]').map(String)); } catch { return new Set(); } };
const guardarSet = (key, set) => { try { localStorage.setItem(key, JSON.stringify([...set])); } catch {} };
// guardarJSON avisa que hay algo nuevo que respaldar (lo sube js/respaldo.js si hay servidor)
var respaldoPendiente = false;
function marcarRespaldo() { respaldoPendiente = true; }
const guardarJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); marcarRespaldo(); } catch {} };
// Los saludos de mañana/noche no son recuerdos: no cuentan para desbloquear la carta.
const esSaludo = id => String(id).startsWith('saludo-');
const vibrar = () => { if (navigator.vibrate) navigator.vibrate([30, 20, 42]); };

/* Temporada navideña:
   - La página se viste de Navidad todo diciembre (esDiciembre): nieve, guirnaldas, calendario de adviento.
   - Alejandro usa solo sus disfraces navideños del 1 de diciembre al 14 de enero (temporadaNavidad);
     desde el 15 de enero vuelve a sus disfraces de siempre, sin los navideños.
   Para probar en otra fecha: Dallana.html?navidad=1 (fuerza la Navidad) o ?navidad=0 (la apaga). */
const FORZAR_NAVIDAD = new URLSearchParams(location.search).get('navidad');
const esDiciembre = (f = new Date()) => FORZAR_NAVIDAD ? FORZAR_NAVIDAD === '1' : f.getMonth() === 11;
const temporadaNavidad = (f = new Date()) => FORZAR_NAVIDAD ? FORZAR_NAVIDAD === '1'
  : f.getMonth() === 11 || (f.getMonth() === 0 && f.getDate() < 15);
/* Días que faltan para Navidad (0 el 25, negativo después) */
const diasParaNavidad = (f = new Date()) => Math.round((new Date(f.getFullYear(), 11, 25) - new Date(f.getFullYear(), f.getMonth(), f.getDate())) / 864e5);

/* ============================================================
   ESTADO
   ============================================================ */
let contenido = CONTENIDO_LOCAL;
let currentId = null;
let currentMensaje = '';
let seen = new Set([...leerSet('dallanaSeen')].filter(id => !esSaludo(id)));
let favorites = leerSet('dallanaFavorites');
// Texto de cada favorito, para poder mostrarlo aunque cambie la lista de mensajes.
let favoriteTexts = leerJSON('dallanaFavoriteTexts', {});
let toquesSecretos = 0;

/* ============================================================
   POLYFILL dialog
   ============================================================ */
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
}

/* ============================================================
   CORAZONES FLOTANTES
   ============================================================ */
const heartDrift = $('heartDrift');
if (heartDrift && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const heartColors = ['#e0303f', '#3d72c4', '#4f9a4a', '#ff5a5f', '#6fa0e8', '#7cc46a'];
  const bienvenidaAbierta = () => { const w = $('welcome'); return !!w && !w.classList.contains('closed'); };
  function lanzarCorazon() {
    const enBienvenida = bienvenidaAbierta();
    const heart = document.createElement('span');
    heart.className = 'drift-heart';
    heart.textContent = '♥';
    // En la bienvenida suben por toda la pantalla; en la página, por los costados para no tapar el contenido
    const lado = enBienvenida ? Math.random() * 96
      : (Math.random() < .5 ? 1 + Math.random() * 15 : 84 + Math.random() * 14);
    heart.style.setProperty('--side', `${lado}vw`);
    heart.style.setProperty('--heart-color', heartColors[Math.floor(Math.random() * heartColors.length)]);
    heart.style.setProperty('--heart-size', `${16 + Math.random() * (enBienvenida ? 26 : 18)}px`);
    heart.style.setProperty('--heart-duration', `${7 + Math.random() * 5}s`);
    heart.style.setProperty('--heart-opacity', `${(enBienvenida ? .55 : .42) + Math.random() * .3}`);
    heart.style.setProperty('--heart-drift', `${-30 + Math.random() * 60}px`);
    if (heartDrift.childElementCount >= (enBienvenida ? 24 : 14)) heartDrift.firstElementChild.remove();
    heartDrift.append(heart);
    heart.addEventListener('animationend', () => heart.remove(), { once: true });
    setTimeout(() => heart.remove(), 13000);
  }
  for (let i = 0; i < 6; i++) setTimeout(lanzarCorazon, i * 350);
  let pulso = 0;
  setInterval(() => { pulso++; if (bienvenidaAbierta() || pulso % 2 === 0) lanzarCorazon(); }, 750);
}

/* ============================================================
   FECHA / CONTADOR
   ============================================================ */
/* Contador vivo (días, horas y minutos desde el inicio) y el próximo cumplemes */
function actualizarContador() {
  const [anio, mes, dia] = FECHA_INICIO.split('-').map(Number);
  const ahora = new Date();
  const inicio = new Date(anio, mes - 1, dia);
  const el = $('counter'); if (!el) return;
  const ms = ahora - inicio;
  if (ms < 0) { el.textContent = `Faltan ${Math.ceil(-ms / 864e5)} días para comenzar 💕`; return; }
  const dias = Math.floor(ms / 864e5) + 1, horas = ahora.getHours(), min = ahora.getMinutes();
  if (esDiciembre()) { // en Navidad los días juntos van dentro de una corona
    el.classList.add('corona-contador');
    el.innerHTML = `<span class="corona-dias"><b>${dias}</b> <small>${dias === 1 ? 'día juntos' : 'días juntos'}</small></span> <span class="corona-hora">y ${horas} h ${String(min).padStart(2, '0')} min ♥</span>`;
  } else el.textContent = `${dias} ${dias === 1 ? 'día' : 'días'} · ${horas} h · ${String(min).padStart(2, '0')} min juntos`;
  // próximo cumplemes (cada día FECHA_INICIO.dia)
  const hito = $('coverHito'); if (!hito) return;
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  let prox = new Date(hoy.getFullYear(), hoy.getMonth(), dia);
  if (prox < hoy) prox = new Date(hoy.getFullYear(), hoy.getMonth() + 1, dia);
  const meses = (prox.getFullYear() - anio) * 12 + prox.getMonth() - (mes - 1);
  const faltan = Math.round((prox - hoy) / 864e5);
  const nombreMeses = `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  hito.textContent = meses <= 0 ? '' : faltan === 0 ? `¡Hoy cumplimos ${nombreMeses}! 🎉` : `faltan ${faltan} ${faltan === 1 ? 'día' : 'días'} para los ${nombreMeses} 💗`;
  // diciembre: cuenta regresiva a Navidad
  const nav = $('coverNavidad'); if (!nav) return;
  const n = diasParaNavidad(ahora);
  nav.hidden = !esDiciembre(ahora) || n < 0;
  nav.innerHTML = n > 1 ? `🎄 Faltan <b>${n}</b> días para Navidad` : n === 1 ? '🎄 ¡Mañana es <b>Navidad</b>!' : '🎁 ¡Feliz <b>Navidad</b>, mi amor!';
}

/* La postal de Conce cambia con la hora: mañana, tarde o noche */
function pintarPostal() {
  const img = $('postalImg'); if (!img) return;
  const h = new Date().getHours();
  const momento = h >= 6 && h < 12 ? 'manana' : h >= 12 && h < 20 ? 'tarde' : 'noche';
  const src = `assets/pixel/postal-${momento}.png?v=1`;
  if (!img.getAttribute('src').endsWith(src)) img.src = src;
  // detrás asoma la postal de la hora que viene
  const atras = $('postalAtras');
  const siguiente = { manana: 'tarde', tarde: 'noche', noche: 'manana' }[momento];
  if (atras) atras.style.setProperty('--img', `url("assets/pixel/postal-${siguiente}.png?v=1")`);
}

/* Su nombre se escribe solo cuando se ve el encabezado por primera vez */
const coverEl = document.querySelector('.cover');
if (coverEl && !matchMedia('(prefers-reduced-motion: reduce)').matches) coverEl.classList.add('por-escribir');
function escribirNombre() {
  if (!coverEl || !coverEl.classList.contains('por-escribir') || coverEl.classList.contains('escribe')) return;
  coverEl.classList.add('escribe');
}

/* ============================================================
   PROGRESO Y CELEBRACIÓN
   ============================================================ */
function lanzarCelebracion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const container = $('celebrationContainer');
  if (!container) return;
  const simbolos = ['♥', '❀', '✿', '✧', '♡'];
  const colores = ['#e0303f', '#ff5a5f', '#3d72c4', '#6fa0e8', '#4f9a4a', '#f2c14e'];
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('span');
    el.className = 'celebration-petal';
    el.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
    el.style.left = `${Math.random() * 100}vw`;
    el.style.color = colores[Math.floor(Math.random() * colores.length)];
    el.style.fontSize = `${14 + Math.random() * 22}px`;
    el.style.setProperty('--fall-duration', `${2.8 + Math.random() * 2.4}s`);
    el.style.setProperty('--drift-x', `${-60 + Math.random() * 120}px`);
    el.style.setProperty('--rot', `${-180 + Math.random() * 360}deg`);
    setTimeout(() => {
      container.append(el);
      setTimeout(() => el.remove(), 5500);
    }, i * 75);
  }
}

const SVG_CORAZON = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.5C5.5 15.6 2 12.2 2 7.9 2 4.8 4.4 2.5 7.3 2.5c1.9 0 3.6 1 4.7 2.6 1.1-1.6 2.8-2.6 4.7-2.6 2.9 0 5.3 2.3 5.3 5.4 0 4.3-3.5 7.7-10 12.6z"/></svg>';
/* ============================================================
   CORAZONES DEL DÍA Y RECUERDOS PIXEL
   - Corazones: 10 por día. Se llenan con "Regálame una sonrisa" o abriendo una carta "Ábreme cuando".
     Cada día empiezan de nuevo.
   - Recuerdos pixel: cada 5 veces que toca "Regálame una sonrisa" (en total) se desbloquea uno.
     Si `imagen` está vacía, sale como "lo estoy dibujando".
   ============================================================ */
const CORAZONES_POR_DIA = 10;
const SONRISAS_POR_RECUERDO = 5;
const HITOS_PIXEL = [
  { titulo: 'Nuestro primer cumplemes', imagen: 'assets/pixel/lluvia.gif', frase: 'Recuerdo de cómo corrimos bajo la lluvia en nuestro primer cumplemes.' },
  { titulo: 'Nuestro almuerzo de nuestro cumplemes', imagen: 'assets/pixel/cena.gif', frase: 'El Eduardo se llenó con las papas y no pudo comer más carne :(' },
  { titulo: 'Nuestra tarde en la laguna', imagen: 'assets/pixel/laguna.gif', frase: '' },
  { titulo: 'Dormiditos abrazados', imagen: 'assets/pixel/dormir.gif', frase: 'Tuvimos que dormir porque el Eduardo estaba muy cansadito por sus vecinos JSJSJS' },
  { titulo: 'Estudiando juntos', imagen: 'assets/pixel/estudio.gif', frase: 'Dallana tratando de explicarme la materia y no estoy entendiendo nada' },
  { titulo: 'Los patitos de la pasarela', imagen: 'assets/pixel/pasarela.gif', frase: '' },
  { titulo: 'La pregunta en la pasarela', imagen: 'assets/pixel/pasarela2.gif', frase: '' },
  { titulo: 'De la mano por la UdeC', imagen: 'assets/pixel/udec.gif?v=1', frase: 'Caminando juntitos por la U, con el Campanil mirándonos.' }
].map((h, i) => ({ ...h, sonrisas: (i + 1) * SONRISAS_POR_RECUERDO }));
const txtSonrisas = n => n === 1 ? '1 sonrisa' : `${n} sonrisas`;
const hoyLocal = () => new Date().toLocaleDateString('en-CA');

let sonrisas = 0;
try { sonrisas = Math.max(0, parseInt(localStorage.getItem('dallanaSonrisas') || '0', 10) || 0); } catch {}

function leerCorazonesHoy() {
  const d = leerJSON('dallanaCorazonesHoy', {});
  return d.fecha === hoyLocal() ? Math.min(CORAZONES_POR_DIA, d.n || 0) : 0;
}

/* Días que entra: solo para avisarte por ntfy */
let diasVisitados = leerSet('dallanaDias');
function registrarDia() {
  const hoy = hoyLocal();
  if (diasVisitados.has(hoy)) return;
  diasVisitados.add(hoy);
  guardarSet('dallanaDias', diasVisitados);
  const n = diasVisitados.size;
  notificar(`entró a la página: lleva ${n} ${n === 1 ? 'día' : 'días'} distintos visitándola 💗`, 'calendar');
}

/* Una interacción del día (sonrisa o carta "Ábreme cuando") llena un corazón */
function sumarCorazon() {
  const antes = leerCorazonesHoy();
  if (antes >= CORAZONES_POR_DIA) return;
  const n = antes + 1;
  guardarJSON('dallanaCorazonesHoy', { fecha: hoyLocal(), n });
  actualizarProgreso();
  if (n === CORAZONES_POR_DIA) {
    lanzarCelebracion();
    setTimeout(corazonGigante, 450);
    alejandroReacciona('enamorado', 3200);
    alejandroDice(`¡Llenaste los ${CORAZONES_POR_DIA} corazones de hoy, mamá! Papá va a estar feliz. 💗`, 'Alejandro 🦀', null, true);
    notificar(`llenó sus ${CORAZONES_POR_DIA} corazones de hoy 💗`, 'sparkling_heart');
  }
}

function sumarSonrisa() {
  sonrisas++;
  try { localStorage.setItem('dallanaSonrisas', String(sonrisas)); } catch {}
  sumarCorazon();
  actualizarProgreso();
  const hito = HITOS_PIXEL.find(h => h.sonrisas === sonrisas);
  if (hito) {
    notificar(`desbloqueó un recuerdo pixel con ${txtSonrisas(sonrisas)}: «${hito.titulo}»`, 'tada');
    setTimeout(() => abrirHitoPixel(hito, true), 1300);
    alejandroReacciona('aplaudir', 2400);
  }
}

function pintarCorazones(llenos, total) {
  const caja = $('progressHearts'); if (!caja) return;
  if (caja.children.length !== total) {
    caja.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const c = document.createElement('span');
      c.className = 'ph-corazon'; c.style.setProperty('--i', i);
      c.innerHTML = SVG_CORAZON;
      caja.append(c);
    }
  }
  [...caja.children].forEach((c, i) => {
    const lleno = i < llenos;
    if (lleno && !c.classList.contains('lleno') && caja.dataset.listo) {
      c.classList.add('late'); setTimeout(() => c.classList.remove('late'), 700);
      chispasCorazon(c);
    }
    c.classList.toggle('lleno', lleno);
  });
  caja.dataset.listo = '1';
  caja.classList.toggle('completo', llenos >= total);
}

function actualizarProgreso() {
  const hoy = leerCorazonesHoy();
  pintarCorazones(hoy, CORAZONES_POR_DIA);
  const caja = $('progressHearts'); if (caja) caja.setAttribute('aria-label', `${hoy} de ${CORAZONES_POR_DIA} corazones de hoy`);
  const label = $('progressLabel');
  if (label) {
    if (hoy === 0) label.textContent = 'Cada sonrisa o carta que abras hoy llena un corazón';
    else if (hoy < CORAZONES_POR_DIA) label.textContent = `Llevas ${hoy} de ${CORAZONES_POR_DIA} corazones hoy`;
    else label.textContent = '¡Llenaste tus corazones de hoy! Mañana se vuelven a llenar ♥';
  }
  const hl = $('hitoLabel');
  if (hl) {
    const proximo = HITOS_PIXEL.find(h => h.sonrisas > sonrisas);
    if (proximo) {
      const f = proximo.sonrisas - sonrisas;
      hl.textContent = `Te ${f === 1 ? 'falta' : 'faltan'} ${txtSonrisas(f)} para el próximo recuerdo pixel`;
    } else hl.textContent = '¡Desbloqueaste todos los recuerdos pixel! ♥';
  }
  pintarHitos();
}

function pintarHitos() {
  const host = $('pixelHitos'); if (!host) return;
  host.innerHTML = '';
  HITOS_PIXEL.forEach((h, i) => {
    const abierto = sonrisas >= h.sonrisas;
    const faltan = h.sonrisas - sonrisas;
    const txtFaltan = `${faltan === 1 ? 'falta' : 'faltan'} ${txtSonrisas(faltan)}`;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pixel-hito' + (abierto ? ' abierto' : '');
    b.innerHTML = `<span class="pixel-hito-icono" aria-hidden="true">${abierto ? (h.imagen ? '▶' : '✏') : '🔒'}</span><span>Recuerdo ${i + 1}</span>`;
    b.setAttribute('aria-label', abierto ? `Ver el recuerdo ${i + 1}: ${h.titulo}` : `Recuerdo ${i + 1} bloqueado: ${txtFaltan}`);
    b.onclick = () => {
      if (!abierto) {
        const hl = $('hitoLabel');
        if (hl) hl.textContent = `El recuerdo ${i + 1} se abre con ${txtSonrisas(h.sonrisas)}: ${txtFaltan} 🔒`;
        return;
      }
      abrirHitoPixel(h);
    };
    host.append(b);
  });
}

function abrirHitoPixel(h, celebrar = false) {
  const dlg = $('pixelDialog'); if (!dlg) return;
  if (dlg.open) dlg.close();
  const t = $('pixelTitulo'); if (t) t.textContent = h.titulo;
  const img = $('pixelImg');
  if (img) { img.hidden = !h.imagen; if (h.imagen) img.src = h.imagen; }
  revelarRecuerdo();
  const frase = $('pixelFrase');
  if (frase) {
    frase.textContent = h.imagen ? (h.frase || '') : 'Este recuerdo lo estoy dibujando para ti. Vuelve pronto ✏️';
    frase.hidden = !frase.textContent;
  }
  if (celebrar) lanzarCelebracion();
  dlg.showModal();
  notificar(`vio el recuerdo pixel «${h.titulo}»`, 'art');
}

/* ============================================================
   MEMORIAS
   ============================================================ */
function urlFoto(foto) {
  if (!foto) return '';
  return foto;
}

// Corazoncitos que salen del sello cada vez que llega un mensaje nuevo
function soltarCorazoncitos(paper) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colores = ['#e0303f', '#3d72c4', '#4f9a4a', '#ff5a5f'];
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('span');
    c.className = 'paper-chispa'; c.textContent = '♥'; c.setAttribute('aria-hidden', 'true');
    c.style.color = colores[i % colores.length];
    c.style.setProperty('--dx', `${Math.round(Math.random() * 70 - 45)}px`);
    c.style.setProperty('--dy', `${Math.round(-40 - Math.random() * 50)}px`);
    c.style.animationDelay = `${i * 70}ms`;
    paper.append(c);
    setTimeout(() => c.remove(), 1500);
  }
}

let sonrisaPedida = false;
function mostrar(d, label = 'Un mensaje para ti') {
  if (!d) return;
  if (sonrisaPedida) sonrisaPedida = false, anotar(`pidió una sonrisa: «${String(d.mensaje || '').slice(0, 90)}»`);
  else if (label === 'Un recuerdo favorito') anotar('volvió a leer un favorito');
  currentId = String(d.id);
  currentMensaje = d.mensaje || '';
  const tag = $('tag'); if (tag) tag.textContent = label;
  const msg = $('message'); if (msg) escribirConResaltes(msg, d.mensaje || '');
  const image = $('memory');
  const url = urlFoto(d.foto);
  if (image) {
    image.classList.remove('show');
    const note = $('memoryNote'); if (note) note.classList.remove('show');
    image.removeAttribute('src');
    if (url) {
      image.onload = () => { image.classList.add('show'); if (note) note.classList.add('show'); };
      image.onerror = () => { image.classList.remove('show'); if (note) note.classList.remove('show'); };
      image.src = url;
    }
  }
  if (!esSaludo(currentId)) { seen.add(currentId); guardarSet('dallanaSeen', seen); }
  const fav = $('favorite');
  if (fav) {
    fav.textContent = favorites.has(currentId) ? '♥' : '♡';
    fav.classList.toggle('favorite', favorites.has(currentId));
  }
  const paper = $('paper');
  if (paper) {
    paper.classList.remove('new'); void paper.offsetWidth;
    paper.classList.add('new');
    setTimeout(() => paper.classList.remove('new'), 900);
    soltarCorazoncitos(paper);
  }
}

function pedir(label = 'Un mensaje para ti') {
  // primero los que nunca ha visto; después da vueltas completas sin repetir hasta verlos todos
  const opciones = RESPALDO.filter(item => item.id !== currentId);
  const ronda = leerSet('dallanaRondaSonrisas');
  let bolsa = opciones.filter(item => !seen.has(item.id));
  if (!bolsa.length) bolsa = opciones.filter(item => !ronda.has(item.id));
  if (!bolsa.length) { ronda.clear(); bolsa = opciones; }
  const item = bolsa[Math.floor(Math.random() * bolsa.length)] || RESPALDO[0];
  ronda.add(item.id); guardarSet('dallanaRondaSonrisas', ronda);
  mostrar(item, label);
  if (foot) foot.textContent = `${Math.min(seen.size, RESPALDO.length)} de ${RESPALDO.length} tarjetitas descubiertas · ${favorites.size} ♥`;
}

/* ============================================================
   CARTAS "ÁBREME CUANDO..."
   ============================================================ */
// Como una carta escrita a mano: las primeras palabras de cada frase van resaltadas con marcador
function escribirConResaltes(el, texto) {
  const tonos = ['r', 'a', 'v', 'm'];
  const frases = String(texto).match(/[^.!?]+[.!?]*\s*/g) || [String(texto)];
  el.replaceChildren();
  frases.forEach((f, i) => {
    const m = f.match(/^(\s*)(\S+\s+\S+)([\s\S]*)$/);
    if (!m) { el.append(f); return; }
    const mk = document.createElement('mark');
    mk.className = `resalte resalte--${tonos[i % tonos.length]}`;
    mk.textContent = m[2];
    el.append(m[1], mk, m[3]);
  });
}
