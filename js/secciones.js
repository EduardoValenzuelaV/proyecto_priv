/* ============================================================
   MUSEO
   ============================================================ */
function renderMuseo() {
  const host = $('museumGrid'); const section = $('museumSection');
  if (!host || !section) return;
  host.replaceChildren();
  const items = (contenido.museo || []).filter(it => it && it.titulo && (it.descripcion || it.mensaje));
  section.hidden = items.length === 0;
  if (!items.length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
    empty.innerHTML += '<p>El museo está vacío. Pronto se llenará de vitrinas sobre ti.</p>';
    host.append(empty);
    return;
  }
  const vistas = obrasVistas();
  const delDia = obraDelDia(items.length);
  const total = String(items.length).padStart(2, '0');
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  items.forEach((item, i) => {
    const num = String(i + 1).padStart(2, '0');
    const icono = OBRAS_ICONOS.indexOf(item.icono);
    const obra = el('div', 'obra'); obra.dataset.tono = i % 4; obra.dataset.obra = item.titulo;
    if (i === delDia) obra.dataset.delDia = '';
    if (!vistas.has(item.titulo)) obra.dataset.nueva = '';
    const carta = el('button', 'obra-carta'); carta.type = 'button';
    carta.setAttribute('aria-pressed', 'false');
    carta.setAttribute('aria-label', `Obra ${num}: ${item.titulo}. Toca para darla vuelta.`);

    const frente = el('span', 'obra-cara obra-frente');
    const marco = el('span', 'obra-marco');
    const lienzo = el('span', 'obra-lienzo');
    const pixel = el('span', 'obra-pixel'); pixel.style.setProperty('--n', icono >= 0 ? icono : i % OBRAS_ICONOS.length);
    lienzo.append(pixel); marco.append(lienzo, el('span', 'obra-sello', '¡nueva!'));
    if (i === delDia) marco.append(el('span', 'obra-cinta', 'Obra del día ✦'));
    const placa = el('span', 'obra-placa');
    placa.append(el('span', 'obra-num', `N.º ${num} / ${total}`), el('strong', '', item.titulo));
    frente.append(marco, placa);

    const reverso = el('span', 'obra-cara obra-reverso');
    reverso.setAttribute('aria-hidden', 'true');
    const mini = el('span', 'obra-mini'); mini.style.setProperty('--n', pixel.style.getPropertyValue('--n'));
    const idIcono = OBRAS_ICONOS[pixel.style.getPropertyValue('--n')];
    const sticker = document.createElement('img');
    sticker.className = 'obra-sticker'; sticker.alt = ''; sticker.loading = 'lazy'; sticker.decoding = 'async';
    sticker.src = `assets/stickers/${item.sticker || STICKERS_OBRA[idIcono] || 'stikers2'}.png`;
    reverso.append(sticker);
    (ADORNOS_OBRA[idIcono] || [0, 1, 3]).forEach((n, k) => {
      const a = el('span', `obra-adorno obra-adorno--${k + 1}`); a.style.setProperty('--a', n); reverso.append(a);
    });
    reverso.append(el('span', 'obra-timbre', 'En tu colección'), mini,
      el('span', 'obra-num', `N.º ${num} · Edición única`), el('strong', 'obra-titulo', item.titulo),
      el('span', 'obra-desc', item.descripcion || item.mensaje));
    if (item.descripcion && item.mensaje) reverso.append(el('span', 'obra-firma', item.mensaje));
    reverso.append(el('span', 'obra-tecnica', `Técnica: ${item.tecnica || 'amor sobre lienzo'}`));

    carta.append(frente, reverso);
    carta.addEventListener('click', () => voltearObra(obra, carta, item.titulo));
    obra.append(carta);
    host.append(obra);
  });
  pintarColeccion(items.length);
}

/* ---------- Museo de ti: cuadros que se dan vuelta, colección y Alejandro guía ----------
   Cada obra tiene un ícono pixel (assets/pixel/obras.png, lo genera propuesta/obras.py) elegido por «icono».
   Las obras que ya dio vuelta quedan en localStorage (dallanaObrasVistas); cada día una es «la obra del día». */
const OBRAS_ICONOS = ['geologa', 'sonrisa', 'gustos', 'paseos', 'voz', 'cuidar', 'caracter', 'divertida', 'estilo', 'ojitos', 'cocinera'];
// Sticker pegado en el reverso de cada obra (assets/stickers/<nombre>.png); una obra puede elegir otro con «sticker»
const STICKERS_OBRA = { geologa: 'stikers3', sonrisa: 'stikers16', gustos: 'stikers8', paseos: 'stikers4', voz: 'stikers12', cuidar: 'stikers5',
  caracter: 'stikers17', divertida: 'stikers18', estilo: 'stikers22', ojitos: 'stikers20', cocinera: 'stikers2' };
// Adornitos pixel del reverso (assets/pixel/adornos.png, propuesta/adornos.py):
// 0 corazón, 1 estrella, 2 flor, 3 chispa, 4 nota, 5 nube, 6 gema, 7 hongo, 8 cangrejito, 9 sobre
const ADORNOS_OBRA = { geologa: [6, 1, 3], sonrisa: [3, 0, 5], gustos: [7, 0, 3], paseos: [2, 5, 0], voz: [4, 3, 0], cuidar: [9, 0, 2],
  caracter: [1, 3, 0], divertida: [8, 4, 1], estilo: [2, 3, 0], ojitos: [3, 0, 1], cocinera: [7, 0, 3] };
const OBRAS_VISTAS = 'dallanaObrasVistas';
const DISFRAZ_GUIA = { id: 'guia-de-museo', nombre: 'guía de museo', frase: '¡Bienvenida al Museo de ti, mamá! Soy tu guía. 🎟️ Toca un cuadro para darlo vuelta.' };
const FRASES_GUIA = [
  'Esta es de mis favoritas, mamá. Papá dice que es idéntica al original. 🖼️',
  'Shhh… en el museo se habla bajito. Pero esta obra me hace aplaudir. 👏',
  'Fíjate en los detalles, mamá: papá la pintó mirándote. 🎨',
  'Esta no tiene precio, mamá. Es edición única… como tú. ✨',
  'Dicen que el artista se inspiró en una geóloga preciosa. 🦀',
  'Mamá, esta obra la cuido yo personalmente. Nadie la toca. 🛡️'
];
let guiaBolsa = [];
const GUIA_MAX = 120000;

// Si a los 2 minutos sigue de guía (por ejemplo, porque estaba hablando o caminando), se cambia igual
function quitarGuia() {
  if (disfrazActual !== DISFRAZ_GUIA) return;
  const pijama = DISFRACES.find(d => d.id === 'pijama');
  if (estadoPorHora() === 'dormir') ponerDisfraz(pijama, false);
  else ponerDisfraz(disfrazDelDia() || siguienteDisfraz(), true);
  programarDisfraz(120000 + Math.random() * 120000);
}

function obrasVistas() {
  try { return new Set(JSON.parse(localStorage.getItem(OBRAS_VISTAS) || '[]')); } catch { return new Set(); }
}

function obraDelDia(n) {
  if (!n) return -1;
  const dias = Math.floor(new Date(`${hoyLocal()}T12:00:00`).getTime() / 864e5);
  return ((dias * 7) % n + n) % n;
}

function pintarColeccion(total) {
  const host = $('museoColeccion'); if (!host) return;
  const titulos = [...document.querySelectorAll('#museumGrid .obra')].map(o => o.dataset.obra);
  const vistas = obrasVistas();
  const n = titulos.filter(t => vistas.has(t)).length;
  $('museoCuenta').textContent = `${n} de ${total}`;
  const puntos = $('museoPuntos'); puntos.replaceChildren();
  titulos.forEach(t => { const p = document.createElement('i'); if (vistas.has(t)) p.className = 'on'; puntos.append(p); });
  host.classList.toggle('completa', total > 0 && n === total);
}

function voltearObra(obra, carta, titulo) {
  anotar(`dio vuelta el cuadro «${titulo}» del museo`);
  const volteada = obra.classList.toggle('volteada');
  carta.setAttribute('aria-pressed', String(volteada));
  carta.querySelector('.obra-frente').setAttribute('aria-hidden', String(volteada));
  carta.querySelector('.obra-reverso').setAttribute('aria-hidden', String(!volteada));
  if (!volteada) return;
  const vistas = obrasVistas();
  if (vistas.has(titulo)) return;
  // primera vez que la da vuelta: entra a la colección
  vistas.add(titulo);
  try { localStorage.setItem(OBRAS_VISTAS, JSON.stringify([...vistas])); } catch { /* sin almacenamiento */ }
  delete obra.dataset.nueva;
  obra.classList.add('timbrando');
  chispasCorazon(obra.querySelector('.obra-reverso'));
  const total = document.querySelectorAll('#museumGrid .obra').length;
  pintarColeccion(total);
  const completa = $('museoColeccion')?.classList.contains('completa');
  if (estadoPorHora() === 'dormir') return;
  if (completa) {
    alejandroReacciona('aplaudir', 2400);
    alejandroDice('¡Mamá, viste todas las obras del Museo de ti! Te ganaste el pase dorado. 🎟️✨', 'Alejandro guía de museo 🦀');
  } else if (disfrazActual === DISFRAZ_GUIA) {
    if (!guiaBolsa.length) guiaBolsa = [...FRASES_GUIA].sort(() => Math.random() - .5);
    alejandroReacciona('aplaudir', 1400);
    alejandroDice(guiaBolsa.pop(), `Obra: ${titulo}`);
  }
}

// Al llegar al museo, Alejandro se pone su gorrita de guía (una vez por visita)
(() => {
  const sec = $('museumSection');
  if (!sec || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entradas => {
    if (!entradas.some(e => e.isIntersecting)) return;
    if (!disfracesIniciados || estadoPorHora() === 'dormir' || document.querySelector('dialog[open]')) return;
    io.disconnect();
    ponerDisfraz(DISFRAZ_GUIA, true);
    // de guía dura 2 minutos como máximo: después vuelve sí o sí a sus otros disfraces
    programarDisfraz(GUIA_MAX);
    setTimeout(quitarGuia, GUIA_MAX + 1000);
  }, { threshold: .35 });
  io.observe(sec);
})();

function renderFrasco() {
  const host = $('frascoNotes'); if (!host) return;
  host.replaceChildren();
  if (!(contenido.frasco || []).length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M12 17v4"/><path d="M8 21h8"/></svg>';
    empty.innerHTML += '<p>El frasco está vacío. Pronto aparecerán notas sorpresa aquí.</p>';
    host.append(empty);
    return;
  }
  (contenido.frasco || []).forEach((nota, i) => {
    const el = document.createElement('div');
    el.className = 'jar-note';
    el.textContent = nota;
    el.style.setProperty('--i', String(i));
    host.append(el);
  });
}

function renderSuenos() {
  const host = $('suenosList'); if (!host) return;
  host.replaceChildren();
  const done = leerSet('dallanaDreamsDone');
  if (!(contenido.suenos || []).length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l-1-8z"/><path d="M13 18H6"/><path d="M17 12H7"/></svg>';
    empty.innerHTML += '<p>No hay aventuras registradas todavía. Pronto llenarás esta lista.</p>';
    host.append(empty);
    return;
  }
  (contenido.suenos || []).forEach((s, i) => {
    const el = document.createElement('div');
    el.className = 'sueno-item' + (done.has(s.id || String(i)) ? ' done' : '');
    const t = document.createElement('h3'); t.textContent = s.titulo || `Sueño ${i + 1}`;
    const m = document.createElement('p'); m.textContent = s.descripcion || '';
    el.append(t, m);
    el.onclick = () => {
      const id = s.id || String(i);
      if (done.has(id)) { done.delete(id); el.classList.remove('done'); anotar(`desmarcó el sueño «${s.titulo || `Sueño ${i + 1}`}»`); }
      else { done.add(id); el.classList.add('done'); notificar(`marcó como cumplido el sueño «${s.titulo || `Sueño ${i + 1}`}» ✅`, 'white_check_mark'); }
      guardarSet('dallanaDreamsDone', done);
    };
    host.append(el);
  });
}

function renderAutoestima() {
  const host = $('autoestimaList'); if (!host) return;
  host.replaceChildren();
  if (!(contenido.autoestima || []).length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="12" cy="8" r="7"/></svg>';
    empty.innerHTML += '<p>Aquí aparecerán recordatorios bonitos sobre ti.</p>';
    host.append(empty);
    return;
  }
  (contenido.autoestima || []).forEach((item, i) => {
    const el = document.createElement('div');
    el.className = 'affirmation-card';
    const texto = typeof item === 'string' ? item : item.texto || '';
    el.textContent = texto;
    host.append(el);
  });
}

/* ============================================================
   RENDER GLOBAL
   ============================================================ */
function renderContenido() { renderCartas(); renderMuseo(); renderFrasco(); renderSuenos(); renderAutoestima(); }

/* ============================================================
   CARTA FINAL
   ============================================================ */
// Divide la carta en saludo, subtítulo, cuerpo y firma para darle formato.
function mostrarCarta(texto) {
  const destino = $('letterText'); if (!destino) return;
  const partes = String(texto || '').split(/\n\s*\n/).map(t => t.trim()).filter(Boolean);
  let finFirma = partes.length;
  while (finFirma > 2 && partes.length - finFirma < 2 && partes[finFirma - 1].length <= 30) finFirma--;
  let primerCuerpo = true;
  destino.replaceChildren(...partes.map((t, i) => {
    let el;
    if (i === 0 && t.length <= 60) { el = document.createElement('h3'); el.className = 'letter-greeting'; }
    else if (i === 1 && t.length <= 60 && partes.length > 3) { el = document.createElement('p'); el.className = 'letter-subtitle'; }
    else if (i >= finFirma) { el = document.createElement('p'); el.className = 'letter-sign'; }
    else { el = document.createElement('p'); if (primerCuerpo) { el.className = 'letter-first'; primerCuerpo = false; } }
    el.textContent = t;
    return el;
  }));
}

function cargarCarta() { mostrarCarta(CARTA_LOCAL); }

/* ============================================================
   ENVELOPE / RANDOM / DAILY / FAVORITE
   ============================================================ */
let portadaAutomatica = false;
const openEnvelopeBtn = $('openEnvelope');
if (openEnvelopeBtn) openEnvelopeBtn.onclick = () => {
  const cover = $('welcome');
  const env = $('env');
  if (cover && cover.classList.contains('opening')) return;
  const rectSobre = (env || openEnvelopeBtn).getBoundingClientRect();
  if (cover) cover.classList.add('opening');
  // tras una recarga por actualización la portada se abre sola, sin animación ni aviso
  const automatica = portadaAutomatica; portadaAutomatica = false;
  if (!automatica) notificar('abrió el sobre de la portada', 'envelope_with_arrow');
  if (automatica && cover) { cover.style.transition = 'none'; cover.style.display = 'none'; }
  const lento = !automatica && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (lento) {
    vibrar();
    chispasCorazon(document.querySelector('.sobre-sello'));
    setTimeout(() => chispasCorazon(document.querySelector('.sobre-carta')), 1300);
  }
  setTimeout(() => {
    // «opening» se queda hasta que termina de desvanecerse (si no, el sobre se vuelve a armar mientras se va)
    if (cover) { cover.classList.add('closed'); setTimeout(() => cover.classList.remove('opening'), 900); }
    pedir('Un mensaje para ti');
    setTimeout(escribirNombre, 500);
    entradaAlejandro(rectSobre).then(saludoAlejandro);
  }, lento ? 1950 : 0);
};

/* ---------- Portada: saludo según la hora, post-it con el día, globito de Alejandro y escritorio que responde ---------- */
(() => {
  const cover = $('welcome'); if (!cover) return;
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h = new Date().getHours();
  const saludo = h >= 6 && h < 12 ? 'Buenos días' : h >= 12 && h < 20 ? 'Buenas tardes' : 'Buenas noches';
  const faltanNavidad = diasParaNavidad();
  const tt = temporadaActual();
  const saludoNavidad = tt?.saludo ? tt.saludo : !temporadaNavidad() ? '' : esDiciembre() && faltanNavidad >= 0 ? 'Feliz Navidad' : 'Felices fiestas';
  const elSaludo = $('portadaSaludo'); if (elSaludo) elSaludo.textContent = `${saludoNavidad || saludo}, mi Dallana ♥`;
  // el mantel cambia con la hora: mantequilla en la mañana, cereza en la tarde y azul tinta de noche
  cover.classList.toggle('noche', h >= 20 || h < 6);
  cover.classList.toggle('manana', h >= 6 && h < 12);

  // Post-it: día de nosotros (y cumplemes los 17)
  const [anio, mes, dia] = FECHA_INICIO.split('-').map(Number);
  const ahora = new Date();
  const dias = Math.round((Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()) - Date.UTC(anio, mes - 1, dia)) / 864e5) + 1;
  const meses = (ahora.getFullYear() - anio) * 12 + ahora.getMonth() - (mes - 1);
  if (ahora.getDate() === dia && meses > 0) {
    $('portadaDia').textContent = '¡Cumplemes!';
    $('portadaDiaTexto').textContent = `${meses} ${meses === 1 ? 'mes' : 'meses'} juntos 🎉`;
  } else if (esDiciembre() && faltanNavidad >= 0) {
    // diciembre: el post-it cuenta los días para Navidad
    $('portadaDia').textContent = faltanNavidad === 0 ? '¡Navidad!' : faltanNavidad === 1 ? '¡Mañana!' : `Faltan ${faltanNavidad}`;
    $('portadaDiaTexto').textContent = faltanNavidad === 0 ? 'Feliz Navidad 🎁' : faltanNavidad === 1 ? 'es Navidad 🎄' : 'días para Navidad';
  } else if (dias > 0) {
    $('portadaDia').textContent = `Día ${dias}`;
  }
  const fecha = ahora.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  $('portadaFecha').textContent = esDiciembre() && faltanNavidad > 1 && ahora.getDate() !== dia ? '🎄 ¡ya casi!' : fecha.charAt(0).toUpperCase() + fecha.slice(1);

  // Alejandro escribe su globito letra por letra
  const globo = $('portadaGlobo');
  const texto = esDiciembre() ? '¡Jo, jo, jo! Mamá, te llegó una carta de Navidad 🎁'
    : h >= 20 || h < 6 ? '¡Mamá! Llegó una carta de noche… ¿la abres? 🌙' : '¡Mamá! Te llegó una carta… ¿la abres? 💌';
  if (globo) {
    if (!movimiento) { globo.textContent = texto; globo.classList.add('visible'); }
    else setTimeout(() => {
      if (cover.classList.contains('closed')) return;
      globo.classList.add('visible');
      const letras = [...texto]; let i = 0;
      const t = setInterval(() => { globo.textContent = letras.slice(0, ++i).join(''); if (i >= letras.length) clearInterval(t); }, 38);
    }, 1500);
  }

  // Guirnalda de lucecitas colgando en festones de lado a lado
  const luces = $('portadaLuces');
  const COLORES_LUZ = ['#ffd36b', '#ff8fa3', '#ff5a5f', '#8fb8ff', '#9be28c'];
  function colgarLuces() {
    if (!luces || cover.classList.contains('closed')) return;
    const W = innerWidth, chico = W < 600;
    if (!W) return;
    const tramo = W / (chico ? 2 : W < 1100 ? 3 : 4), hondo = chico ? 34 : 54, sep = chico ? 32 : 44;
    const y = x => 6 + hondo * Math.sin(Math.PI * ((x % tramo) / tramo));
    let d = '';
    for (let x = 0; x <= W; x += 6) d += `${x ? 'L' : 'M'}${x} ${y(x).toFixed(1)}`;
    luces.innerHTML = `<svg viewBox="0 0 ${W} 110" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#5a3a22" stroke-width="1.6"/></svg>`;
    for (let x = sep / 2, k = 0; x < W; x += sep, k++) {
      const b = document.createElement('i');
      b.style.left = `${x}px`; b.style.top = `${y(x) + 3}px`;
      b.style.setProperty('--c', COLORES_LUZ[k % COLORES_LUZ.length]);
      b.style.setProperty('--d', `${-(Math.random() * 2.6).toFixed(2)}s`);
      luces.append(b);
    }
  }
  colgarLuces();
  let lucesTimer = 0;
  addEventListener('resize', () => { clearTimeout(lucesTimer); lucesTimer = setTimeout(colgarLuces, 200); });

  // Las cosas del escritorio saltan al tocarlas
  cover.querySelectorAll('.portada-cosa').forEach(c => c.addEventListener('click', () => {
    c.classList.remove('mueve'); void c.offsetWidth; c.classList.add('mueve');
    anotar('jugó con las cositas de la portada');
  }));

  // En PC el sobre se inclina siguiendo el mouse
  const env = $('env');
  if (env && movimiento && matchMedia('(pointer: fine)').matches) {
    cover.addEventListener('pointermove', e => {
      if (cover.classList.contains('opening')) return;
      const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      env.style.setProperty('--ry', `${(dx * 14).toFixed(2)}deg`);
      env.style.setProperty('--rx', `${(-dy * 10).toFixed(2)}deg`);
    });
  }
})();

const randomBtn = $('random');
if (randomBtn) randomBtn.onclick = () => {
  vibrar();
  sonrisaPedida = true;
  actividad.recuerdos++;
  sumarSonrisa();
  pedir();
};

const dailyBtn = $('daily');
if (dailyBtn) dailyBtn.onclick = () => {
  vibrar();
  notificar('vio el mensaje del día', 'sunny');
  const ahora = new Date();
  const n = Math.floor(Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()) / 864e5);
  const item = RESPALDO[((n % RESPALDO.length) + RESPALDO.length) % RESPALDO.length];
  mostrar(item, 'Tu mensaje de hoy');
  const foot = $('foot');
  if (foot) foot.textContent = `${seen.size} ${seen.size === 1 ? 'recuerdo descubierto' : 'recuerdos descubiertos'} · ${favorites.size} favoritos ♥`;
};

const favBtn = $('favorite');
if (favBtn) favBtn.onclick = () => {
  if (!currentId) return;
  if (favorites.has(currentId)) {
    anotar('quitó un favorito');
    favorites.delete(currentId);
    delete favoriteTexts[currentId];
  } else {
    favorites.add(currentId);
    favoriteTexts[currentId] = currentMensaje;
    notificar(`guardó un favorito: «${String(currentMensaje || '').slice(0, 120)}»`, 'star');
  }
  guardarSet('dallanaFavorites', favorites);
  guardarJSON('dallanaFavoriteTexts', favoriteTexts);
  favBtn.textContent = favorites.has(currentId) ? '♥' : '♡';
  favBtn.classList.toggle('favorite', favorites.has(currentId));
  actualizarBotonFavoritos();
  const foot = $('foot');
  if (foot) foot.textContent = favorites.has(currentId) ? 'Guardado entre tus favoritos ♥' : 'Quitado de tus favoritos';
};

/* ============================================================
   FAVORITOS
   ============================================================ */
function actualizarBotonFavoritos() {
  const count = $('favCount');
  if (count) count.textContent = String(favorites.size);
}

function encontrarMensajePorId(id) {
  const clave = String(id);
  if (favoriteTexts[clave]) return { id: clave, mensaje: favoriteTexts[clave], foto: '' };
  const item = RESPALDO.find(m => m.id === clave);
  return item || { id: clave, mensaje: 'Un recuerdo guardado con amor ♥' };
}

function renderFavoritos() {
  const host = $('favoritesList');
  if (!host) return;
  host.replaceChildren();
  if (favorites.size === 0) {
    const p = document.createElement('p');
    p.className = 'favorite-empty';
    p.textContent = 'Aún no has guardado recuerdos favoritos. Toca el corazón ♡ en cualquier recuerdo para guardarlo aquí.';
    host.append(p);
    return;
  }
  favorites.forEach(id => {
    const item = encontrarMensajePorId(id);
    const card = document.createElement('article');
    card.className = 'favorite-item';
    const text = document.createElement('p');
    text.textContent = item.mensaje || '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-btn';
    btn.textContent = '✕';
    btn.title = 'Quitar de favoritos';
    btn.setAttribute('aria-label', 'Quitar de favoritos');
    btn.onclick = (e) => {
      e.stopPropagation();
      anotar('quitó un favorito');
      favorites.delete(String(id));
      delete favoriteTexts[String(id)];
      guardarSet('dallanaFavorites', favorites);
      guardarJSON('dallanaFavoriteTexts', favoriteTexts);
      actualizarBotonFavoritos();
      const fav = $('favorite');
      if (fav && currentId === String(id)) {
        fav.textContent = '♡';
        fav.classList.remove('favorite');
      }
      renderFavoritos();
    };
    card.onclick = () => {
      mostrar(item, 'Un recuerdo favorito');
      const dlg = $('favoritesDialog');
      if (dlg) dlg.close();
      const paper = $('paper');
      if (paper) paper.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    card.style.cursor = 'pointer';
    card.append(text, btn);
    host.append(card);
  });
}

const viewFavoritesBtn = $('viewFavorites');
if (viewFavoritesBtn) viewFavoritesBtn.onclick = () => {
  anotar('miró sus favoritos');
  renderFavoritos();
  const dlg = $('favoritesDialog');
  if (dlg) dlg.showModal();
};

const openLetterBtn = $('openLetter');
if (openLetterBtn) openLetterBtn.onclick = () => {
  const sec = openLetterBtn.closest('.letter-feature');
  if (sec?.classList.contains('abriendo')) return;
  cargarCarta();
  notificar('abrió tu carta principal 💌', 'love_letter');
  const abrir = () => {
    lanzarCelebracion();
    const dlg = $('letterDialog'); if (dlg && !dlg.open) dlg.showModal();
    // al cerrarla, la carta vuelve a quedar atada y sellada
    setTimeout(() => sec?.classList.remove('abriendo'), 900);
  };
  if (!sec || matchMedia('(prefers-reduced-motion: reduce)').matches) { abrir(); return; }
  // se suelta el cordel, salta el sello y después se abre la carta
  sec.classList.add('abriendo');
  vibrar();
  setTimeout(abrir, 650);
};


const resetBtn = $('resetProgress');
if (resetBtn) resetBtn.onclick = () => {
  if (!confirm('¿Quieres reiniciar tu progreso en este rincón?')) return;
  notificar('reinició su progreso en la página', 'warning', 'Actividad en tu pagina', 4);
  enviarLote();
  ['dallanaSeen', 'dallanaFavorites', 'dallanaFavoriteTexts', 'dallanaDreamsDone', 'dallanaLetterUnlocked', 'dallanaSonrisas', 'dallanaCorazonesHoy'].forEach(k => { try { localStorage.removeItem(k); } catch {} });
  seen = new Set(); favorites = new Set(); favoriteTexts = {};
  actualizarBotonFavoritos();
  location.reload();
};

document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => {
  const el = $(b.dataset.close); if (el) el.close();
});


/* ============================================================
   MÚSICA
   ============================================================ */
let musicIndex = 0;
const musicAudio = $('musicAudio');
const ICONO_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13L19 12z"/></svg>';
const ICONO_PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
const musicWave = $('musicWave');
const WAVE_BARRAS = 40;

if (musicWave) {
  for (let i = 0; i < WAVE_BARRAS; i++) {
    const alto = 30 + Math.round(55 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) + (i * 37 % 15));
    const barra = document.createElement('i');
    barra.className = 'wave-bar';
    barra.style.setProperty('--height', `${alto}%`);
    musicWave.appendChild(barra);
  }
}

function formatoTiempo(seg) {
  if (!Number.isFinite(seg) || seg < 0) return '0:00';
  const total = Math.floor(seg);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function pintarProgreso() {
  if (!musicWave || !musicAudio) return;
  const dur = musicAudio.duration;
  const frac = Number.isFinite(dur) && dur > 0 ? Math.min(1, musicAudio.currentTime / dur) : 0;
  const encendidas = Math.round(frac * WAVE_BARRAS);
  musicWave.querySelectorAll('.wave-bar').forEach((barra, i) => barra.classList.toggle('on', i < encendidas));
  musicWave.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
  const cur = $('musicCur'); if (cur) cur.textContent = formatoTiempo(musicAudio.currentTime);
  const total = $('musicDur'); if (total) total.textContent = formatoTiempo(dur);
}

function buscarEnPista(frac) {
  if (!musicAudio || !Number.isFinite(musicAudio.duration)) return;
  musicAudio.currentTime = Math.max(0, Math.min(1, frac)) * musicAudio.duration;
  pintarProgreso();
}

function actualizarPista(indice, reproducir = false) {
  musicIndex = (indice + PLAYLIST.length) % PLAYLIST.length;
  const pista = PLAYLIST[musicIndex];
  const h = document.querySelector('.track-heading h2'); if (h) h.textContent = pista.nombre;
  const p = document.querySelector('.track-heading p'); if (p) p.textContent = `Canción ${musicIndex + 1} de ${PLAYLIST.length}`;
  if (!musicAudio) return;
  musicAudio.src = `assets/musica/${encodeURIComponent(pista.archivo)}`;
  pintarProgreso();
  if (reproducir) musicAudio.play().then(() => {
    const hint = $('musicHint'); if (hint) hint.textContent = `Reproduciendo: ${pista.nombre}`;
  }).catch(() => {
    const hint = $('musicHint'); if (hint) hint.textContent = 'No se pudo reproducir esta canción.';
  });
}

// Deja la primera pista lista antes de que se pulse reproducir. Así el gesto del
// usuario no compite con un cambio de fuente que algunos navegadores cancelan.
actualizarPista(musicIndex);

const musicPrev = $('musicPrev');
if (musicPrev) musicPrev.onclick = () => actualizarPista(musicIndex - 1, Boolean(musicAudio && !musicAudio.paused));

const musicNext = $('musicNext');
if (musicNext) musicNext.onclick = () => actualizarPista(musicIndex + 1, Boolean(musicAudio && !musicAudio.paused));

const musicVolume = $('musicVolume');
if (musicVolume) musicVolume.oninput = () => {
  const valor = Number(musicVolume.value);
  const out = $('musicVolumeValue'); if (out) out.value = `${Math.round(valor * 100)}%`;
  if (musicAudio) musicAudio.volume = valor;
};

const musicPlay = $('musicPlay');
if (musicPlay) musicPlay.onclick = async () => {
  if (musicAudio && !musicAudio.paused) anotar('pausó la música');
  if (!musicAudio) return;
  if (!musicAudio.paused) {
    musicAudio.pause();
    musicPlay.closest('.music-player')?.classList.remove('is-playing');
    musicPlay.innerHTML = ICONO_PLAY;
    musicPlay.setAttribute('aria-label', 'Reproducir música');
    musicPlay.setAttribute('aria-pressed', 'false');
    const hint = $('musicHint'); if (hint) hint.textContent = 'Melodía en pausa';
    return;
  }
  if (!musicAudio.src) actualizarPista(musicIndex);
  musicAudio.volume = Number(musicVolume ? musicVolume.value : 0.35);
  try { await musicAudio.play(); } catch {
    const hint = $('musicHint'); if (hint) hint.textContent = 'No se pudo iniciar la reproducción.';
    return;
  }
  musicPlay.closest('.music-player')?.classList.add('is-playing');
  musicPlay.innerHTML = ICONO_PAUSA;
  musicPlay.setAttribute('aria-label', 'Pausar música');
  musicPlay.setAttribute('aria-pressed', 'true');
  const hint = $('musicHint'); if (hint) hint.textContent = `Reproduciendo: ${PLAYLIST[musicIndex].nombre}`;
};

if (musicAudio) {
  musicAudio.onended = () => actualizarPista(musicIndex + 1, true);
  musicAudio.onerror = () => {
    const hint = $('musicHint'); if (hint) hint.textContent = 'No se pudo cargar esta canción.';
  };
  musicAudio.ontimeupdate = pintarProgreso;
  musicAudio.onloadedmetadata = pintarProgreso;
}

if (musicWave) {
  musicWave.onclick = (e) => {
    const r = musicWave.getBoundingClientRect();
    buscarEnPista((e.clientX - r.left) / r.width);
  };
  musicWave.onkeydown = (e) => {
    if (!musicAudio || !Number.isFinite(musicAudio.duration)) return;
    if (e.key === 'ArrowRight') { musicAudio.currentTime = Math.min(musicAudio.duration, musicAudio.currentTime + 5); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { musicAudio.currentTime = Math.max(0, musicAudio.currentTime - 5); e.preventDefault(); }
    pintarProgreso();
  };
}

/* ============================================================
   CORAZÓN SECRETO
   ============================================================ */
const secretHeart = $('secretHeart');
if (secretHeart) secretHeart.onclick = () => {
  toquesSecretos++;
  if (toquesSecretos >= 5) {
    const sm = $('secretMessage'); if (sm) sm.hidden = false;
    const aa = $('albumArt'); if (aa) aa.classList.add('secret-found');
    const hint = $('musicHint'); if (hint) hint.textContent = 'Encontraste un detalle escondido.';
    notificar('encontró el corazón escondido del reproductor 🤫', 'heart_eyes');
    toquesSecretos = 0;
  }
};
