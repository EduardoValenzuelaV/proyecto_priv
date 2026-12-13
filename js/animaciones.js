/* ============================================================
   ANIMACIONES
   ============================================================ */
const animarMucho = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const pixelSVG = (filas, colores, tam = 1) => {
  const alto = filas.length, ancho = filas[0].length;
  let r = '';
  filas.forEach((f, y) => [...f].forEach((ch, x) => { if (ch !== '.') r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${colores[ch]}"/>`; }));
  return `<svg viewBox="0 0 ${ancho} ${alto}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
};
// el mismo dibujo como imagen (un solo elemento en vez de un <rect> por píxel)
const pixelURL = (filas, colores) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pixelSVG(filas, colores).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
const CORAZON_PIXEL = ['.oo.oo.', 'orrorro', 'orrrrro', '.orrro.', '..oro..', '...o...'];
const corazonPixel = (relleno, borde = '#8d1f2e') => pixelSVG(CORAZON_PIXEL, { o: borde, r: relleno });

/* 1. Alejandro sale del sobre de la portada y corre a su esquina */
function entradaAlejandro(rect) {
  subirAlejandro();
  const a = $('alejandro'), spr = $('alejandroSprite');
  const caja = cajaEnCasa();
  if (!a || !spr || !caja || !rect || !animarMucho()) return Promise.resolve();
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height * .45;
  const x = cx - (caja.left + caja.right) / 2, y = cy - (caja.top + caja.bottom) / 2;
  a.style.transition = 'none';
  a.style.translate = `${x}px ${y}px`;
  alejandroPos = { x, y };
  spr.classList.add('sale-sobre');
  alejandroReacciona('aplaudir', 1300);
  return new Promise(res => setTimeout(() => {
    spr.classList.remove('sale-sobre');
    caminarA({ x: 0, y: 0 }, false, 260).then(() => {
      let vista = '';
      try { vista = localStorage.getItem('dallanaNovedades') || ''; } catch {}
      if (vista === NOVEDADES.version && !tutorialPendiente()) alejandroDice('¡Hola, mamá! Te estaba esperando. 🦀💗', 'Alejandro 🦀');
      res();
    });
  }, 1300));
}

/* 2. La onda del reproductor sigue el sonido real y salen notitas pixel del vinilo.
   En iPhone/iPad no se conecta el análisis de audio (cortaría la música con la pantalla bloqueada). */
const esIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Solo en PC (mouse, sin pantalla táctil): en teléfonos el sistema puede pausar el audio analizado al bloquear la pantalla
const usarAudioReal = !esIOS && matchMedia('(pointer: fine)').matches && !matchMedia('(any-pointer: coarse)').matches;
let analizador = null, datosAudio = null, visualizando = false, notaTimer = 0;
const NOTA_PIXEL = ['..oo', '..oo', '..o.', '..o.', 'ooo.', 'ooo.'];

function iniciarVisualizador() {
  const player = document.querySelector('.music-player');
  if (!player || !musicAudio || !animarMucho()) return;
  if (usarAudioReal && !analizador) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      // conectar el audio al analizador es irreversible: solo si el sistema de audio está corriendo (si no, la música quedaría muda)
      if (ctx.state !== 'running') { ctx.close(); throw new Error('audio suspendido'); }
      const fuente = ctx.createMediaElementSource(musicAudio);
      analizador = ctx.createAnalyser();
      analizador.fftSize = 256;
      analizador.smoothingTimeConstant = .78;
      fuente.connect(analizador); analizador.connect(ctx.destination);
      datosAudio = new Uint8Array(analizador.frequencyBinCount);
      analizador._ctx = ctx;
    } catch { analizador = null; }
  }
  if (analizador && analizador._ctx.state === 'suspended') analizador._ctx.resume().catch(() => {});
  if (analizador) player.classList.add('en-vivo');
  if (!visualizando) { visualizando = true; requestAnimationFrame(cuadroVisualizador); }
  clearInterval(notaTimer);
  notaTimer = setInterval(soltarNota, 900);
}

function cuadroVisualizador() {
  if (!musicAudio || musicAudio.paused) { visualizando = false; detenerVisualizador(); return; }
  if (analizador && musicWave && document.visibilityState === 'visible') {
    analizador.getByteFrequencyData(datosAudio);
    const barras = musicWave.children, n = barras.length, utiles = Math.floor(datosAudio.length * .72);
    for (let i = 0; i < n; i++) {
      const desde = Math.floor(Math.pow(i / n, 1.6) * utiles), hasta = Math.max(desde + 1, Math.floor(Math.pow((i + 1) / n, 1.6) * utiles));
      let suma = 0; for (let k = desde; k < hasta; k++) suma += datosAudio[k];
      barras[i].style.setProperty('--nivel', ((suma / (hasta - desde)) / 255).toFixed(3));
    }
  }
  requestAnimationFrame(cuadroVisualizador);
}

function detenerVisualizador() {
  clearInterval(notaTimer);
  document.querySelector('.music-player')?.classList.remove('en-vivo');
}

function soltarNota() {
  if (!musicAudio || musicAudio.paused || document.visibilityState !== 'visible') return;
  const escena = document.querySelector('.album-stage'); if (!escena) return;
  if (escena.querySelectorAll('.nota-musica').length > 6) return;
  const n = document.createElement('span');
  n.className = 'nota-musica';
  const col = ['#d1343f', '#3d72c4', '#4f9a4a', '#ff7a6b'][Math.floor(Math.random() * 4)];
  n.innerHTML = pixelSVG(NOTA_PIXEL, { o: col });
  n.style.setProperty('--x', `${20 + Math.random() * 30}%`);
  n.style.setProperty('--y', `${30 + Math.random() * 30}%`);
  n.style.setProperty('--dx', `${-20 + Math.random() * 40}px`);
  n.style.setProperty('--rot', `${-20 + Math.random() * 40}deg`);
  escena.append(n);
  setTimeout(() => n.remove(), 2500);
}
if (musicAudio) {
  musicAudio.addEventListener('play', iniciarVisualizador);
  musicAudio.addEventListener('pause', detenerVisualizador);
}

/* 3. Chispitas cuando se llena un corazón y corazón gigante al completar los 10 */
function chispasCorazon(c) {
  if (!animarMucho()) return;
  const colores = ['#e0303f', '#f2c14e', '#ff7a6b', '#3d72c4'];
  for (let k = 0; k < 7; k++) {
    const ch = document.createElement('i');
    ch.className = 'ph-chispa';
    const ang = (k / 7) * Math.PI * 2, dist = 16 + Math.random() * 10;
    ch.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
    ch.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
    ch.style.setProperty('--c', colores[k % colores.length]);
    c.append(ch);
    setTimeout(() => ch.remove(), 650);
  }
}

const CORAZON_GRANDE = ['.ooo.ooo.', 'orrrorrro', 'orwrrrrro', 'orrrrrrro', '.orrrrro.', '..orrro..', '...oro...', '....o....'];
function corazonGigante() {
  if (!animarMucho()) return;
  const caja = $('progressHearts');
  const cx = innerWidth / 2, cy = innerHeight / 2;
  if (caja) [...caja.children].forEach((c, i) => {
    const r = c.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const v = document.createElement('span');
    v.className = 'corazon-viajero';
    v.innerHTML = SVG_CORAZON;
    v.style.left = `${r.left}px`; v.style.top = `${r.top}px`;
    document.body.append(v);
    v.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 },
               { transform: `translate(${cx - r.left - 14}px, ${cy - r.top - 13}px) scale(.6)`, opacity: .9 }],
              { duration: 650, delay: i * 45, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' }).onfinish = () => v.remove();
    setTimeout(() => v.remove(), 1500);
  });
  setTimeout(() => {
    const g = document.createElement('div');
    g.className = 'corazon-gigante';
    g.innerHTML = pixelSVG(CORAZON_GRANDE, { o: '#8d1f2e', r: '#e0303f', w: '#ffb3b8' });
    document.body.append(g);
    setTimeout(() => g.remove(), 2700);
  }, 950);
}

/* 4. El recuerdo pixel se revela como una foto instantánea */
function revelarRecuerdo() {
  const m = $('pixelMarco'); if (!m || !animarMucho()) return;
  m.classList.remove('revelando'); void m.offsetWidth; m.classList.add('revelando');
  setTimeout(() => m.classList.remove('revelando'), 2800);
}


/* 6. La carta de papá se escribe sola, letra por letra, con una plumita (toca la carta para verla entera) */
let escrituraId = 0;
const PLUMA_SVG = pixelSVG(['......oo', '.....owo', '....owo.', '...owo..', '..owo...', '.oo.....', 'oo......', 'o.......'], { o: '#5a3a2a', w: '#fffaf2' });
function escribirCartaSola(el, texto, animar) {
  const id = ++escrituraId;
  const papel = el.closest('.carta-papa-papel');
  if (!animar || !animarMucho()) { el.textContent = texto; papel?.classList.remove('escribiendo'); return; }
  el.textContent = '';
  el.setAttribute('aria-label', texto);
  const escrito = document.createTextNode('');
  const pluma = document.createElement('span');
  pluma.className = 'pluma'; pluma.innerHTML = PLUMA_SVG;
  el.append(escrito, pluma);
  papel?.classList.add('escribiendo');
  const terminar = () => {
    if (id !== escrituraId) return;
    escrituraId++;
    el.textContent = texto; el.removeAttribute('aria-label');
    papel?.classList.remove('escribiendo');
    if (papel) papel.onclick = null;
  };
  if (papel) papel.onclick = terminar;
  const pausa = Math.max(14, Math.min(45, 5500 / Math.max(1, texto.length)));
  let i = 0;
  const paso = () => {
    if (id !== escrituraId) return;
    if (i >= texto.length) { terminar(); return; }
    const ch = texto[i++];
    escrito.data += ch;
    setTimeout(paso, /[.,!?¡¿…\n]/.test(ch) ? pausa * 6 : pausa);
  };
  setTimeout(paso, 350);
}
$('cartaPapaDialog')?.addEventListener('close', () => { escrituraId++; });

/* 7. El mensaje para papá se dobla en avioncito; Alejandro lo atrapa y corre a entregarlo */
const AVION_SVG = '<svg viewBox="0 0 44 34" aria-hidden="true"><path d="M2 16 42 2 30 32 21 21z" fill="#fffaf2" stroke="#b8222f" stroke-width="2" stroke-linejoin="round"/><path d="M42 2 21 21l-4 10 4-10" fill="#f3d9d2" stroke="#b8222f" stroke-width="2" stroke-linejoin="round"/><path d="M14 13c-2-3 1-6 4-4 2-3 6 0 4 3l-4 4z" fill="#e0303f"/></svg>';
function entregarMensajeAPapa(desde) {
  const antes = disfrazActual;
  const fin = () => {
    if (disfrazActual === DISFRAZ_CARTERO) ponerDisfraz(antes, false);
    alejandroReacciona('enamorado', 2400);
    setTimeout(() => alejandroDice('¡Entregado, mamá! Papá ya lo tiene. 💌', 'Alejandro cartero 🦀', null, true), 400);
  };
  const caja = cajaEnCasa(), a = $('alejandro');
  if (!animarMucho() || !caja || !a || !desde) { fin(); return; }
  cancelarPaseo();
  volverACasa(() => {
    const av = document.createElement('div');
    av.className = 'avioncito'; av.innerHTML = AVION_SVG;
    document.body.append(av);
    const x0 = desde.left + desde.width / 2 - 22, y0 = desde.top + desde.height / 2 - 17;
    const x1 = (caja.left + caja.right) / 2 - 22, y1 = caja.top + 10;
    const mx = (x0 + x1) / 2 + 60, my = Math.min(y0, y1) - 120;
    let llego = false;
    const alLlegar = () => {
      if (llego) return;
      llego = true;
      av.remove();
      const sobre = $('alejandroSobre'); if (sobre) sobre.hidden = false;
      ponerDisfraz(DISFRAZ_CARTERO, false);
      alejandroReacciona('saludar', 700);
      setTimeout(() => {
        // corre fuera de la pantalla con la carta… y vuelve
        const fuera = innerWidth + 60 - caja.left;
        caminarA({ x: fuera, y: 0 }, false, 340).then(() => setTimeout(() => {
          pintarSobre();
          caminarA({ x: 0, y: 0 }, false, 340).then(fin);
        }, 1400));
      }, 700);
    };
    av.animate([
      { transform: `translate(${x0}px, ${y0}px) rotate(-10deg) scale(1.3)` },
      { transform: `translate(${mx}px, ${my}px) rotate(-35deg) scale(1)`, offset: .45 },
      { transform: `translate(${x1}px, ${y1}px) rotate(15deg) scale(.6)` }
    ], { duration: 1300, easing: 'ease-in-out', fill: 'forwards' }).onfinish = alLlegar;
    setTimeout(alLlegar, 1700);   // respaldo si la animación se congela
  }, true);
}

/* 8. Las polaroids se mecen con el scroll */
(() => {
  if (!animarMucho()) return;
  let ultimo = scrollY, pendiente = false;
  addEventListener('scroll', () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      const delta = scrollY - ultimo; ultimo = scrollY;
      if (Math.abs(delta) < 2) return;
      document.querySelectorAll('.photo-card').forEach((c, i) => {
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const f = [1, -.8, 1.2, -1][i % 4];
        c.style.setProperty('--mecer', Math.max(-5, Math.min(5, delta * .12 * f)).toFixed(2));
        clearTimeout(c._mecer);
        c._mecer = setTimeout(() => c.style.setProperty('--mecer', '0'), 120);
      });
    });
  }, { passive: true });
})();

/* 9. Cielo detrás de la página: un cielo pastel de día (celeste arriba, durazno y rosa abajo) y uno de noche
   (azul tinta a rosa del atardecer), con nubes pixel en tres capas que pasan lento, estrellas de noche
   y dragoncitos de colores que cruzan volando de vez en cuando (detrás de las secciones, nunca encima).
   Noche visual: de 20 a 6 h, igual que la portada y la postal. Dragones: propuesta/dragones.py. */
const NUBE_PIXEL = ['....oooo........', '..oowwwwoo.oooo..', '.owwwwwwwwowwwwo.', 'owwwwwwwwwwwwwwwo', 'owwwwwwwwwwwwwwwo', '.ooooooooooooooo.'];
const NUBES = [
  NUBE_PIXEL,
  ['......ooo......', '....oowwwoo....', '..oowwwwwwwoo..', '.owwwwwwwwwwwo.', 'owwwwwwwwwwwwwo', '.ooooooooooooo.'],
  ['...ooo.....ooo....', '.oowwwoo.oowwwoo..', 'owwwwwwwowwwwwwwo.', 'owwwwwwwwwwwwwwwwo', '.oooooooooooooooo.']
];
let fugazTimer = 0, cieloEraNoche = null;
const nocheVisual = () => { const h = new Date().getHours(); return h >= 20 || h < 6; };

function pintarCielo() {
  const cielo = $('cielo'); if (!cielo) return;
  const noche = nocheVisual();
  cieloEraNoche = noche;
  document.body.classList.toggle('noche-visual', noche);
  cielo.classList.toggle('noche', noche);
  cielo.querySelectorAll('.nube,.estrella,.fugaz').forEach(e => e.remove());   // los dragones que van volando siguen
  clearInterval(fugazTimer);
  const chico = innerWidth < 600;
  if (noche) {
    const cols = ['#ffe7a3', '#ffe7a3', '#ffc2cc', '#bcd3ff'];
    for (let k = 0, n = chico ? 24 : 44; k < n; k++) {
      const e = document.createElement('i');
      e.className = 'estrella';
      e.style.left = `${Math.random() * 100}%`; e.style.top = `${Math.random() * 78}%`;
      e.style.setProperty('--t', `${Math.random() < .2 ? 4 : 3}px`);
      e.style.setProperty('--c', cols[k % cols.length]);
      e.style.setProperty('--d', `${2 + Math.random() * 3}s`);
      e.style.setProperty('--r', `${-Math.random() * 4}s`);
      cielo.append(e);
    }
    if (animarMucho()) fugazTimer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const f = document.createElement('i');
      f.className = 'fugaz';
      f.style.left = `${40 + Math.random() * 60}%`; f.style.top = `${Math.random() * 40}%`;
      cielo.append(f);
      setTimeout(() => f.remove(), 1400);
    }, 14000);
  }
  // nubes en tres capas: lejos (chicas, lentas y suaves), al medio y cerca (grandes y más rápidas)
  const capas = [['lejos', chico ? 2 : 3, 60, 90, 170], ['medio', chico ? 2 : 3, 100, 140, 120], ['cerca', chico ? 1 : 2, 150, 210, 85]];
  const colores = noche ? { o: '#6a64a8', w: '#9a92d0' } : { o: '#c9d9f0', w: '#ffffff' };
  capas.forEach(([capa, n, wMin, wMax, dur]) => {
    for (let k = 0; k < n; k++) {
      const forma = NUBES[Math.floor(Math.random() * NUBES.length)];
      const largo = Math.max(...forma.map(f => f.length));
      const nb = document.createElement('i');
      nb.className = `nube nube--${capa}`;
      nb.innerHTML = `<img src="${pixelURL(forma.map(f => f.padEnd(largo, '.')), colores)}" alt="" draggable="false">`;
      nb.style.setProperty('--y', `${3 + Math.random() * 82}%`);
      const w = wMin + Math.random() * (wMax - wMin);
      nb.style.setProperty('--w', `${chico ? w * .7 : w}px`);
      nb.style.setProperty('--h', `${(forma.length / largo).toFixed(3)}`);
      const d = dur * (.85 + Math.random() * .3);
      nb.style.setProperty('--d', `${d}s`);
      nb.style.setProperty('--r', `${-Math.random() * d}s`);
      cielo.append(nb);
    }
  });
}
// a las 20 y a las 6 cambia el cielo
setInterval(() => { if (nocheVisual() !== cieloEraNoche) pintarCielo(); }, 60000);

/* Dragoncitos que cruzan el cielo: 10 formas y colores, a distintas distancias (los lejanos más chicos y lentos) */
const DRAGONES_TOTAL = 10;   // columnas de assets/pixel/dragones.png
let dragonesVolando = 0;
/* En el teléfono las secciones tapan casi todo el cielo: busca un hueco libre entre dos secciones
   que esté en pantalla (al menos 40 px de alto) para que el dragón pase justo por ahí. */
function huecoDeCielo() {
  const bloques = [...document.querySelectorAll('main>section,main>header,.page-footer')]
    .map(e => e.getBoundingClientRect()).filter(r => r.height && r.bottom > 0 && r.top < innerHeight)
    .sort((x, y) => x.top - y.top);
  const huecos = [];
  let desde = 0;
  bloques.forEach(r => { if (r.top - desde >= 40) huecos.push([desde, r.top]); desde = Math.max(desde, r.bottom); });
  if (innerHeight - desde >= 40) huecos.push([desde, innerHeight]);
  const buenos = huecos.map(([a, b]) => [Math.max(a, 8), Math.min(b, innerHeight - 8)]).filter(([a, b]) => b - a >= 40);
  return buenos.length ? buenos[Math.floor(Math.random() * buenos.length)] : null;
}
function soltarDragon() {
  const cielo = $('cielo');
  const chico = innerWidth < 600;
  let reintento = false;
  if (cielo && animarMucho() && document.visibilityState === 'visible' && dragonesVolando < 2) {
    const r = Math.random();
    let [capa, escala, dur] = r < .35 ? ['lejos', 1.1, 36] : r < .75 ? ['medio', 1.6, 27] : ['cerca', 2.2, 20];
    let top = `${6 + Math.random() * 74}%`;
    if (chico) {
      const hueco = huecoDeCielo();
      if (!hueco) reintento = true;
      else {
        // tan grande como quepa en el hueco, nítido y rápido para que alcance a verse entero
        const alto = hueco[1] - hueco[0];
        // las alas pueden asomar detrás de las tarjetas, como si pasara entre dos páginas
        escala = Math.max(1, Math.min(1.7, alto * 1.15 / 48));
        capa = 'cerca'; dur = 6 + Math.random() * 2;
        top = `${Math.round(hueco[0] + (alto - 48 * escala) / 2)}px`;
      }
    }
    if (!reintento) {
    const el = document.createElement('i');
    el.className = `dragon dragon--${capa}${Math.random() < .5 ? ' al-reves' : ''}${chico ? ' en-hueco' : ''}`;
    el.style.setProperty('--n', Math.floor(Math.random() * DRAGONES_TOTAL));
    el.style.setProperty('--e', escala);
    el.style.setProperty('--dur', `${chico ? dur : dur * (.9 + Math.random() * .2)}s`);
    el.style.top = top;
    const cuerpo = document.createElement('span');
    cuerpo.className = 'dragon-cuerpo';
    el.append(cuerpo);
    cielo.append(el);
    dragonesVolando++;
    let fuera = false;
    const quitar = () => { if (fuera) return; fuera = true; el.remove(); dragonesVolando--; };
    el.addEventListener('animationend', e => { if (e.target === el) quitar(); });
    setTimeout(quitar, dur * 1300 + 1000);   // respaldo si la animación se congela
    }
  }
  // en el teléfono salen más seguido (y si no había hueco, vuelve a mirar en un ratito)
  setTimeout(soltarDragon, reintento ? 2500 : chico ? 7000 + Math.random() * 9000 : 12000 + Math.random() * 22000);
}
setTimeout(soltarDragon, 3500);

/* 10. Las secciones entran como páginas de álbum que se pegan con cinta */
(() => {
  if (!animarMucho() || !('IntersectionObserver' in window)) return;
  // incluye las que todavía están ocultas (el museo aparece después de cargar el contenido) para que también lleven su cinta
  const paginas = document.querySelectorAll('main>section,main>header');
  const pegar = el => {
    if (!el.classList.contains('por-pegar')) return;
    obs.unobserve(el);
    el.classList.remove('por-pegar');
    el.classList.add('pegada');
    setTimeout(() => el.classList.remove('pegada'), 1300);
  };
  const obs = new IntersectionObserver(entradas => entradas.forEach(en => { if (en.isIntersecting) pegar(en.target); }),
    { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  // respaldo por si el observador no avisa (navegadores antiguos): al hacer scroll se muestran las que ya están en pantalla
  let revisando = false;
  const revisar = () => {
    revisando = false;
    document.querySelectorAll('main>.por-pegar').forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .95) pegar(el); });
  };
  ['scroll', 'resize'].forEach(ev => addEventListener(ev, () => { if (!revisando) { revisando = true; setTimeout(revisar, 150); } }, { passive: true }));
  setTimeout(revisar, 2500);
  paginas.forEach((el, i) => {
    if (i > 0) {
      const cinta = document.createElement('span');
      cinta.className = 'cinta-album'; cinta.setAttribute('aria-hidden', 'true');
      cinta.style.background = ['rgba(240,150,140,.55)', 'rgba(170,200,240,.6)', 'rgba(242,193,78,.5)', 'rgba(160,210,150,.55)'][i % 4];
      el.append(cinta);
    }
    el.classList.add('por-pegar');
    obs.observe(el);
  });
})();

/* 11. Corazoncitos pixel donde tocas la pantalla */
(() => {
  if (!animarMucho()) return;
  let ultimo = 0;
  const cols = ['#e0303f', '#ff7a6b', '#f2a0b4', '#d1343f'];
  // sale solo con un toque o clic (no al deslizar para hacer scroll en el teléfono)
  let inicio = null;
  document.addEventListener('pointerdown', e => { inicio = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
  document.addEventListener('pointerup', e => {
    if (!inicio || Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 10 || performance.now() - inicio.t > 600) return;
    inicio = null;
    if (e.target.closest('input, textarea, select, .waveform, .music-volume')) return;
    const ahora = performance.now();
    if (ahora - ultimo < 110) return;
    ultimo = ahora;
    const h = document.createElement('span');
    h.className = 'toque-corazon';
    h.innerHTML = corazonPixel(cols[Math.floor(Math.random() * cols.length)]);
    h.style.left = `${e.clientX}px`; h.style.top = `${e.clientY}px`;
    document.body.append(h);
    setTimeout(() => h.remove(), 950);
  }, { passive: true });
})();

pintarCielo();
