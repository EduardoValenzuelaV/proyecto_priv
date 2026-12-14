/* ============================================================
   EL TALLER DE ALEJANDRO (calendario de adviento, todo diciembre)
   Cada puertita tiene 3 pasos: 1) Alejandro en su taller, 2) el regalo del día (sticker, minijuego,
   postal, escena o carta) y 3) un adorno para el árbol de Dallana. El 24 trae la estrella y, si están
   los 24 adornos, el árbol se enciende. El contenido está en config.js (TALLER, STICKERS_TALLER,
   ADORNOS_TALLER y VALE_ALBUM); los minijuegos en js/taller-juegos.js.
   Guarda: dallanaTaller (puertitas abiertas = adornos) y dallanaTallerJuegos (minijuegos ganados).
   ============================================================ */
(() => {
  if (!esDiciembre()) return;
  const sec = $('adviento'), grid = $('advientoGrid'), dlg = $('advientoDialog'), cuerpo = $('tallerCuerpo');
  if (!sec || !grid || !dlg || !cuerpo || typeof TALLER === 'undefined' || TALLER.length < 24) return;
  sec.hidden = false;

  const R = 'assets/pixel/taller/', V = '?v=2';
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abiertas = leerSet('dallanaTaller');
  const ganados = leerSet('dallanaTallerJuegos');
  const hoy = () => { const f = new Date(); return f.getMonth() === 11 ? f.getDate() : 25; };   // ?navidad=1 fuera de diciembre: todo abierto
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const parrafos = t => String(t || '').trim().split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');

  const COLORES = ['#c8343f', '#2f6b4f', '#3d72c4', '#b8862f', '#8c3b6e', '#2f8c5a'];
  const ICONO = { sticker: '⭐', juego: '🎮', postal: '✉️', escena: '🖼️', carta: '💌', vale: '🎟️', foto: '📷' };
  const MANANA = { sticker: '¡un sticker nuevo! ⭐', juego: '¡un minijuego! 🎮', postal: '¡una postal! ✉️', escena: '¡un dibujo de ustedes! 🖼️', carta: '¡una carta de papá! 💌', vale: '¡un cupón para canjear! 🎟️', foto: '¡algo muy especial! 📷' };
  const TITULO_TALLER = { pinta: 'Alejandro está pintando…', envuelve: 'Alejandro está envolviendo algo…', hornea: 'Alejandro está horneando…', duerme: 'Alejandro se quedó dormido…', estrella: '¡Llegó la Nochebuena!' };
  const GLOBO = {
    pinta: '¡Hola, mamá! Hoy estoy pintando algo para ti… ¡no mires! 🎨',
    envuelve: '¡Hola, mamá! Hoy te estoy envolviendo algo… ¡no mires! 🙈',
    hornea: '¡Hola, mamá! Estoy horneando galletas… y algo más para ti 🍪',
    duerme: 'Zzz… (me quedé dormidito terminando tu regalo) 😴',
    estrella: '¡Mamá! ¡Es Nochebuena! Te traje algo muy especial ⭐'
  };
  // fila del disfraz de duende y lugar del dibujo de la actividad, en % de la escena (taller.gif mide 200x112)
  const ESCENA = {
    pinta: { fila: 1, prop: 'pinta', ale: 40, px: 70, pw: 40 },
    envuelve: { fila: 2, prop: 'envuelve', ale: 42, px: 67, pw: 40 },
    hornea: { fila: 0, prop: 'hornea', ale: 40, px: 68, pw: 44 },
    duerme: { fila: 3, prop: 'duerme', ale: 38, px: 66, pw: 48 },
    estrella: { fila: 8, prop: null, ale: 50 }
  };

  const tieneSticker = i => {
    const st = STICKERS_TALLER[i]; if (!st) return false;
    const p = TALLER[st.dia - 1];
    return abiertas.has(String(st.dia)) && (p.tipo !== 'juego' || ganados.has(String(st.dia)));
  };
  const nStickers = () => STICKERS_TALLER.filter((_, i) => tieneSticker(i)).length;
  const nAdornos = () => TALLER.filter((_, i) => abiertas.has(String(i + 1))).length;
  const arbolCompleto = () => nAdornos() >= 24;
  const adorno = (i, cls = '') => `<i class="tl-ad ${cls}" style="--i:${i}" aria-hidden="true"></i>`;
  const sticker = (i, cls = '') => `<i class="tl-st ${cls}" style="--i:${i}" aria-hidden="true"></i>`;
  const fecha = n => {
    if (n === 24) return 'Nochebuena';
    const t = new Date(new Date().getFullYear(), 11, n).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
    return t.replace(',', '');
  };

  function escenaTaller(actividad, globo = '') {
    const e = ESCENA[actividad] || ESCENA.envuelve;
    return `<div class="tl-escena tl-${actividad}" aria-hidden="true"><img class="fondo" src="${R}taller.gif${V}" alt="" decoding="async">
      ${e.prop ? `<img class="tl-prop" src="${R}prop-${e.prop}.png${V}" alt="" style="left:${e.px}%;width:${e.pw / 2}%">` : ''}
      ${actividad === 'estrella' ? `<span class="tl-estrella-sube">${adorno(23)}</span>` : ''}
      ${actividad === 'duerme' ? '<span class="tl-zzz" style="left:46%">z</span><span class="tl-zzz" style="left:50%">z</span>' : ''}
      <span class="tl-ale" style="--fila:${e.fila};left:${e.ale}%"></span>
    </div>${globo ? `<p class="tl-globo" style="--cola:${e.ale}%">${esc(globo)}</p>` : ''}`;
  }

  /* ---------- escenas 3D (js/taller3d/): regalo, árbol, postal, cupón y fuegos ----------
     Se cargan solo al abrirlas. Sin WebGL o con «reducir movimiento» queda la versión de siempre. */
  const V3D = '5';
  const puede3D = movimiento && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  let escena3D = null, turno3D = 0;
  const parar3D = () => { turno3D++; if (escena3D) { try { escena3D.detener(); } catch {} escena3D = null; } };
  const importar3D = nombre => import(new URL(`js/taller3d/${nombre}.js?v=${V3D}`, location.href).href);
  // monta la escena en el .tl-3d del diálogo; si falla, la quita y se ve la versión de siempre
  async function montar3D(nombre, datos, { sinWebGL = false, alFallar } = {}) {
    const host = cuerpo.querySelector('.tl-3d');
    if (!host) return null;
    if (!(sinWebGL ? movimiento : puede3D)) { host.remove(); alFallar?.(); return null; }
    const turno = ++turno3D;
    cuerpo.classList.add('con-3d');
    try {
      const m = await importar3D(nombre);
      if (turno !== turno3D || !host.isConnected) return null;
      const ctl = await m.montar(host, datos);
      if (turno !== turno3D || !host.isConnected) { ctl.detener(); return null; }
      escena3D = ctl; host.classList.add('listo');
      return ctl;
    } catch (e) {
      console.warn('taller 3D:', e);
      if (turno === turno3D) { cuerpo.classList.remove('con-3d'); host.remove(); alFallar?.(); }
      return null;
    }
  }
  // deja el motor 3D descargado de antemano (sin bloquear nada) para que la primera escena abra rápido;
  // cuando el taller se acerca a la pantalla, prepara también el renderizador y las escenas más usadas
  if (puede3D) {
    const libre = f => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200);
    setTimeout(() => libre(() => importar3D('base').catch(() => {})), 4000);
    const io = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; io.disconnect();
      libre(() => importar3D('base').then(m => { m.precalentar?.(); ['regalo', 'arbol', 'cupon'].forEach(n => importar3D(n).catch(() => {}));
        importar3D('escenario').then(e => e.prepararTexturas(libre)).catch(() => {}); }).catch(() => {})); }, { rootMargin: '600px 0px' });
    io.observe(sec);
  }

  /* ---------- la sección ---------- */
  const arriba = $('tallerArriba'), colecciones = $('tallerColecciones'), pie = $('advientoPie');
  let pieTimer = 0;
  const textoPie = () => {
    const d = hoy();
    if (d >= 24) return '¡Feliz Navidad, mamá! 🎄';
    if (d === 23) return 'Mañana: ¡Nochebuena y la estrella! ⭐';
    return `Mañana: ${MANANA[TALLER[d].tipo] || '¡otra sorpresa!'}`;
  };
  const decir = texto => {
    if (!pie) return;
    pie.textContent = texto;
    clearTimeout(pieTimer);
    pieTimer = setTimeout(() => { pie.textContent = textoPie(); }, 4500);
  };
  const pendiente = () => { const d = Math.min(24, hoy()); for (let n = 1; n <= d; n++) if (!abiertas.has(String(n))) return n; return 0; };

  /* ---------- la ventana de la casita: el taller entero, con travesuras de Alejandro ----------
     Cada tanto (o al tocar la ventana) Alejandro hace una travesura: se disfraza de gruñón verde y se roba
     un regalo (pero se arrepiente), o llegan dos ladrones y los espanta con canicas y un tarro de pintura. */
  let ventana = null, ventanaAct = '', tv = null;
  function ventanaTaller(act) {
    if (!ventana) {
      ventana = el('div', 'adv-ventana');
      ventana.setAttribute('aria-hidden', 'true');
      ventana.innerHTML = '<span class="adv-pared"></span><div class="adv-tallercito"></div>';
      if (movimiento) travesuras(ventana);
    }
    if (act !== ventanaAct) {
      ventanaAct = act;
      const caja = ventana.querySelector('.adv-tallercito');
      caja.querySelector('.tl-escena')?.remove();
      caja.insertAdjacentHTML('afterbegin', escenaTaller(act));
    }
    return ventana;
  }

  function travesuras(v) {
    const D = 'assets/pixel/disfraces/', caja = v.querySelector('.adv-tallercito');
    const capa = el('div', 'tv'), globo = el('p', 'tv-globo');
    capa.append(globo); caja.append(capa);
    let vivos = [];
    const w = ms => new Promise(r => setTimeout(r, ms));
    const azar = (a, b) => a + Math.random() * (b - a);
    // posiciones: x en % del ancho de la escena; y = altura sobre el piso (también en % del ancho)
    const P = (x, y = 0) => `calc(${x}cqw - 50%) ${-y}cqw`;
    const nuevo = (cls, x, y = 0, i) => {
      const e = el('span', cls); e._x = x; e._y = y; e.style.translate = P(x, y);
      if (i != null) e.style.setProperty('--i', i);
      capa.append(e); vivos.push(e); return e;
    };
    const mover = (e, x, y = e._y, ms = 0, { ease = 'linear', arco = 0 } = {}) => {
      const de = P(e._x, e._y), a = P(x, y), alto = Math.max(e._y, y) + arco, mx = (e._x + x) / 2;
      e._x = x; e._y = y; e.style.translate = a;
      if (!ms) return;
      e.animate(arco ? [{ translate: de, easing: 'ease-out' }, { translate: P(mx, alto), offset: .5, easing: 'ease-in' }, { translate: a }]
        : [{ translate: de }, { translate: a }], { duration: ms, easing: arco ? 'linear' : ease });
    };
    const anim = (e, k, ms, o = {}) => e.animate(k, { duration: ms, ...o });
    const aparecer = (e, ms = 300) => anim(e, [{ opacity: 0, scale: .3 }, { opacity: 1, scale: 1.15, offset: .7 }, { opacity: 1, scale: 1 }], ms);
    const quitar = (e, ms = 300) => { anim(e, [{ opacity: 1 }, { opacity: 0 }], ms, { fill: 'forwards' }); setTimeout(() => e.remove(), ms); };
    const sacudir = (e, ms = 500, g = 10) => anim(e, [{ rotate: '0deg' }, { rotate: `${-g}deg` }, { rotate: `${g}deg` }, { rotate: `${-g / 2}deg` }, { rotate: '0deg' }], ms);
    const saltitos = (e, n = 4, ms = 300, h = 4) => anim(e, [{ translate: '0 0', easing: 'ease-out' }, { translate: `0 ${-h}cqw`, easing: 'ease-in' }, { translate: '0 0' }], ms, { iterations: n, composite: 'add' });
    // actores
    const alejandro = (disfraz, x, fila, vel = 1.1, y = 0) => {
      const e = nuevo('tv-ale', x, y); e.innerHTML = '<i class="ale-hoja"></i>';
      e.style.setProperty('--hoja', `url(${D}${disfraz}.png?v=2)`); pose(e, fila, vel); return e;
    };
    const pose = (e, fila, vel = 1.1) => { e.style.setProperty('--fila', fila); e.style.setProperty('--vel', `${vel}s`); };
    const ladron = (t, x, estado = 'camina') => { const e = nuevo(`tv-ladron ${t ? 'b' : 'a'}`, x); hace(e, estado); return e; };
    const COL = { quieto: 4, asustado: 5, tirado: 6, mareado: 7, chamuscado: 10, pintado: 11, emplumado: 12, chichon: 13, nevado: 14 };
    const hace = (e, estado) => {
      e.classList.remove('camina', 'cojea', 'huye');
      if (COL[estado] != null) e.style.setProperty('--col', COL[estado]); else e.classList.add(estado);
    };
    const C = { regalo: 0, tarro: 1, canica: 2, estrellas: 3, corazon: 4, plancha: 5, llama: 6, humo: 7, pluma: 8, adorno: 9, bola: 10, boleto: 11, vapor: 12, hollin: 13, saco: 14, copito: 15 };
    const cosa = (nombre, x, y = 0, extra = '') => nuevo(`tv-cosa ${nombre} ${extra}`, x, y, C[nombre]);
    const decir = (txt, x = 50) => { globo.textContent = txt; globo.style.setProperty('--x', Math.max(28, Math.min(72, x))); globo.classList.toggle('on', !!txt); };
    const gritar = (txt, x, y) => { const g = nuevo('tv-grito', x, y); g.textContent = txt; anim(g, [{ scale: .2, opacity: 0, rotate: '-12deg' }, { scale: 1.25, opacity: 1, rotate: '4deg', offset: .25 }, { scale: 1, opacity: 1, rotate: '-3deg', offset: .8 }, { scale: 1.1, opacity: 0 }], 1100, { fill: 'forwards' }); setTimeout(() => g.remove(), 1150); };
    const nube = (nombre, x, y, n = 3, sube = 10, ms = 900) => { for (let k = 0; k < n; k++) { const h = cosa(nombre, x + azar(-4, 4), y + azar(0, 3)); anim(h, [{ opacity: .95, scale: .5 }, { opacity: 0, scale: 1.6 }], ms + k * 120, { fill: 'forwards' }); mover(h, h._x + azar(-5, 5), h._y + sube, ms + k * 120, { ease: 'ease-out' }); setTimeout(() => h.remove(), ms + k * 120); } };
    const marear = (x, y) => { const s = cosa('estrellas', x, y, 'gira'); return s; };

    /* 1 · El gruñón verde se roba los regalos… y le crece el corazón tres tallas */
    async function grunon() {
      const g = alejandro('grunon-verde', -12, 5, .9), saco = cosa('saco', -16, 11);
      mover(g, 26, 0, 2000); mover(saco, 22, 11, 2000); decir('Shhh… nadie me está viendo 🤫', 30);
      await w(2100); decir(''); mover(g, 68, 0, 1700); mover(saco, 64, 11, 1700);
      await w(1750); pose(g, 9); decir('¡Todos los regalos serán míos! 😈', 54);
      for (let k = 0; k < 3; k++) { const r = cosa('regalo', 80 + k * 6, 2 + k * 5); await w(220); mover(r, 64, 13, 520, { arco: 12 }); anim(r, [{ rotate: '0deg' }, { rotate: '320deg' }], 520); await w(530); r.remove(); anim(saco, [{ scale: 1 }, { scale: 1.3 }, { scale: 1.1 }], 260, { fill: 'forwards' }); }
      await w(300); decir(''); pose(g, 5, .45); mover(g, 30, 0, 1300); mover(saco, 26, 11, 1300);
      await w(1350); pose(g, 7, 1.4); const c = cosa('corazon', 37, 16); c.style.scale = '.5';
      decir('¿Qué es esto? ¡Mi corazón creció tres tallas! 💚', 40);
      for (const s of [1, 1.7, 2.6]) { await w(600); anim(c, [{ scale: c.style.scale }, { scale: s * 1.25 }, { scale: s }], 380, { easing: 'ease-out' }); c.style.scale = s; }
      await w(1200); quitar(c); pose(g, 5, .9); mover(g, 64, 0, 1500); mover(saco, 60, 11, 1500); decir('');
      await w(1550); pose(g, 8);
      for (let k = 0; k < 3; k++) { const r = cosa('regalo', 60, 13); mover(r, 80 + k * 6, 2 + k * 5, 520, { arco: 14 }); await w(260); }
      await w(400); quitar(saco); pose(g, 2); decir('¡Perdón, mamá! Te devuelvo todo 🎁💚', 56);
      await w(2600);
    }

    /* 2 · Mi pobre angelito: adornos en el piso, tarro de pintura y plancha */
    async function trampas() {
      const a = alejandro('mi-pobre-angelito', 72, 6), la = ladron(0, -14), lb = ladron(1, -32);
      decir('¿Hay alguien ahí? 👀', 64); mover(la, 18, 0, 2000); mover(lb, 2, 0, 2000);
      await w(1300); pose(a, 0); decir('¡Ladrones en el taller! 😱', 64);
      await w(800); hace(la, 'quieto'); hace(lb, 'quieto');
      await w(500); pose(a, 9); decir('¡Nadie toca los regalos de mamá! 😤', 58);
      for (const x of [32, 38, 44]) { const o = cosa('adorno', 70, 10); mover(o, x, 0, 500, { arco: 10 }); await w(160); }
      await w(700); decir(''); pose(a, 1); hace(la, 'camina'); mover(la, 36, 0, 1000);
      await w(1000); hace(la, 'cojea'); gritar('¡AY, AY, AY!', 36, 30); mover(la, 16, 0, 1500); saltitos(la, 5, 300, 4);
      await w(800); hace(lb, 'camina'); mover(lb, 30, 0, 1200);
      const tarro = cosa('tarro', 30, 28, 'colgando'); tarro.style.rotate = '-75deg';
      await w(1150); hace(lb, 'quieto'); anim(tarro, [{ rotate: '-75deg' }, { rotate: '0deg' }], 420, { easing: 'ease-in' }); tarro.style.rotate = '0deg';
      await w(420); gritar('¡PLAF!', 30, 34); hace(lb, 'pintado'); mover(lb, 12, 0, 520, { arco: 8 }); anim(lb, [{ rotate: '0deg' }, { rotate: '-25deg' }, { rotate: '0deg' }], 520);
      anim(tarro, [{ rotate: '0deg' }, { rotate: '55deg' }, { rotate: '-30deg' }, { rotate: '15deg' }, { rotate: '0deg' }], 1800, { easing: 'ease-in-out' });
      await w(600); const s1 = marear(12, 24); hace(la, 'quieto');
      await w(800); hace(la, 'camina'); mover(la, 30, 0, 900); pose(a, 0);
      const pl = cosa('plancha', 30, 80);
      await w(900); hace(la, 'quieto'); mover(pl, 30, 23, 360, { ease: 'ease-in' });
      await w(360); gritar('¡TONK!', 30, 36); hace(la, 'chichon'); mover(pl, 40, 0, 600, { arco: 8 }); anim(pl, [{ rotate: '0deg' }, { rotate: '200deg' }], 600, { fill: 'forwards' }); sacudir(la, 500, 8);
      const s2 = marear(30, 25);
      await w(1300); [s1, s2].forEach(s => quitar(s)); hace(la, 'huye'); hace(lb, 'huye'); gritar('¡VÁMONOS!', 22, 36);
      mover(la, -22, 0, 1100); mover(lb, -24, 0, 1300); quitar(tarro, 600);
      await w(900); pose(a, 2); decir('¡Quédense con el cambio, animales! 😎', 60);
      await w(2600);
    }

    /* 3 · El Expreso Polar pasa por el taller con un boleto dorado */
    async function expreso() {
      const tren = nuevo('tv-tren', -26, 0), a = alejandro('pijama', -18, 6, 1.1, 8);
      for (let k = 0; k < 6; k++) { const c = cosa('copito', azar(8, 92), 60); mover(c, c._x + azar(-8, 8), 0, azar(2600, 4200), { ease: 'ease-in' }); anim(c, [{ rotate: '0deg' }, { rotate: '360deg' }], 3000, { iterations: 2 }); setTimeout(() => quitar(c), 4200); }
      mover(tren, 48, 0, 2600, { ease: 'cubic-bezier(.2,.6,.3,1)' }); mover(a, 56, 8, 2600, { ease: 'cubic-bezier(.2,.6,.3,1)' });
      const chimenea = () => { const r = tren.getBoundingClientRect(), c = capa.getBoundingClientRect(); return (r.left - c.left + r.width * .74) / c.width * 100; };
      const humo = setInterval(() => nube('vapor', chimenea(), 13, 1, 14, 900), 280);
      gritar('¡CHU CHUUU!', 50, 40);
      await w(2700); decir('¡Todos a bordo del Expreso Polar! 🚂', 50); pose(a, 1);
      await w(1700); gritar('🔔 ¡TILÍN!', 62, 38); const b = cosa('boleto', 56, 20); aparecer(b, 400);
      anim(b, [{ rotate: '-8deg', scale: 1.4 }, { rotate: '8deg', scale: 1.6 }], 600, { iterations: 4, direction: 'alternate', easing: 'ease-in-out' });
      mover(b, 56, 32, 2400, { ease: 'ease-out' }); decir('Un boleto dorado para mamá 🎫✨', 50); pose(a, 8);
      await w(2500); quitar(b); decir(''); pose(a, 6);
      mover(tren, 130, 0, 2300, { ease: 'ease-in' }); mover(a, 138, 8, 2300, { ease: 'ease-in' }); gritar('¡CHU CHUUU!', 70, 40);
      await w(2300); clearInterval(humo);
      await w(400);
    }

    /* 4 · Mi pobre angelito 2: el ventilador con plumas y el gorro en llamas */
    async function plumas() {
      const a = alejandro('mi-pobre-angelito', 74, 9), la = ladron(0, -14), lb = ladron(1, -30);
      mover(la, 30, 0, 2000); mover(lb, 16, 0, 2000); decir('¿Otra vez ustedes? 😏', 66);
      await w(2000); hace(la, 'quieto'); hace(lb, 'quieto'); pose(a, 1); decir('¡Enciendan el ventilador! 🌀', 66);
      await w(700); decir('');
      for (let k = 0; k < 10; k++) { const f = cosa('pluma', 9, 22); mover(f, 30 + azar(-5, 5), azar(6, 22), 600 + k * 40, { arco: azar(2, 8) }); anim(f, [{ rotate: '0deg' }, { rotate: `${azar(200, 500)}deg` }], 700, { fill: 'forwards' }); setTimeout(() => quitar(f, 200), 700 + k * 40); await w(70); }
      await w(500); hace(la, 'emplumado'); gritar('¡ACHÍS!', 30, 36); sacudir(la, 400, 6);
      await w(700); decir('¡Parece una gallina! 🐔', 64); saltitos(la, 4, 280, 3);
      await w(1400); decir(''); pose(a, 0);
      const fuego = cosa('llama', 16, 22, 'arde');
      await w(400); hace(lb, 'huye'); gritar('¡MI GORRO!', 16, 38);
      const corre = async () => { for (const x of [26, 10, 24, 12]) { mover(lb, x, 0, 380); mover(fuego, x, 22, 380); await w(390); } };
      await corre(); quitar(fuego, 150); nube('humo', 12, 24, 4, 14, 1100); hace(lb, 'chamuscado');
      await w(900); decir('¡Ups! Eso quemó 🔥', 66);
      await w(1100); hace(la, 'huye'); hace(lb, 'huye'); mover(la, -24, 0, 1100); mover(lb, -26, 0, 1200); gritar('¡SOCORRO!', 20, 38);
      await w(900); pose(a, 2); decir('¡Taller a salvo, mamá! 💪🎄', 60);
      await w(2500);
    }

    /* 5 · Un duende en Nueva York: guerra de bolas de nieve */
    async function duende() {
      const a = alejandro('duende-ayudante', 74, 2), la = ladron(0, -14), lb = ladron(1, -34);
      decir('¡Sonreír es lo que más me gusta! 😄', 64); mover(la, 28, 0, 2000);
      await w(2000); hace(la, 'quieto'); pose(a, 9); decir('¡Guerra de bolas de nieve! ❄️', 64);
      for (let k = 0; k < 5; k++) {
        await w(300); pose(a, 0);
        const b = cosa('bola', 70, 14); mover(b, la._x + 2, 20 + azar(-4, 6), 380, { arco: 8 });
        setTimeout(() => { b.remove(); nube('bola', la._x + 2, 20, 2, 4, 400); mover(la, la._x - 2, 0, 160); sacudir(la, 200, 5); }, 380);
        if (k === 2) setTimeout(() => { hace(la, 'nevado'); gritar('¡BRRR!', la._x, 36); }, 400);
      }
      await w(700); hace(lb, 'camina'); mover(lb, 12, 0, 1300); decir('');
      await w(1300); hace(lb, 'quieto'); pose(a, 9);
      const big = cosa('bola', 70, 16, 'grande'); mover(big, 12, 22, 600, { arco: 12 });
      await w(600); big.remove(); nube('bola', 12, 22, 4, 6, 500); hace(lb, 'nevado'); gritar('¡PAF!', 12, 36);
      await w(500); hace(lb, 'tirado'); mover(lb, -6, 0, 900, { ease: 'ease-out' });
      await w(700); hace(la, 'tirado'); mover(la, -20, 0, 1200, { ease: 'ease-in' }); gritar('¡SE CONGELARON!', 30, 38); pose(a, 2);
      mover(lb, -30, 0, 1000, { ease: 'ease-in' });
      await w(1200); decir('¡Ganó el duende Alejandro! 🧝‍♂️❄️', 60);
      await w(2400);
    }

    /* 6 · El viejito pascuero se cae por la chimenea */
    async function pascuero() {
      nube('hollin', 50, 70, 4, -6, 900); gritar('¡JO, JO…!', 50, 66);
      const a = alejandro('viejito-pascuero', 50, 5, .8, 80);
      await w(700); mover(a, 50, 0, 560, { ease: 'cubic-bezier(.5,0,1,1)' });
      await w(560); nube('hollin', 50, 2, 6, 10, 1200); gritar('¡PUM!', 50, 30); pose(a, 10, 1.3); const s = marear(50, 22);
      await w(800); decir('¡Ay! Esta chimenea es muy chica 😵', 50);
      await w(1800); quitar(s); pose(a, 0); decir('');
      const saco = cosa('saco', 44, 0); aparecer(saco);
      await w(500);
      for (let k = 0; k < 3; k++) { const r = cosa('regalo', 44, 6); mover(r, 60 + k * 7, 0, 520, { arco: 14 }); anim(r, [{ rotate: '0deg' }, { rotate: '360deg' }], 520); await w(300); }
      await w(400); pose(a, 6); decir('¡Jo, jo, jo! ¿Quién se portó bien? ¡Mamá! 🎅', 50);
      await w(2400); quitar(saco); decir(''); pose(a, 0, .7); mover(a, 50, 82, 900, { ease: 'ease-in' }); nube('hollin', 50, 66, 3, 8, 800);
      await w(1300);
    }

    /* ---------- travesuras de película (arte en propuesta/taller_peliculas.py) ---------- */
    const C2 = { enchufe: 0, chispa: 1, tetera: 2, regadera: 3, gota: 4, sol: 5, sombrero: 6, lengua: 7, vela: 8, reloj: 9, zzz: 10, nota: 11 };
    const cosa2 = (nombre, x, y = 0, extra = '') => nuevo(`tv-cosa t2 ${nombre} ${extra}`, x, y, C2[nombre]);
    const fondo = cls => { const e = el('span', cls); capa.prepend(e); vivos.push(e); return e; };
    const drago = (d, x, y, izq) => { const e = nuevo(`tv-drago${izq ? ' izq' : ''}`, x, y); e.style.setProperty('--d', d); return e; };

    /* 7 · ¡25.000 lucecitas! (como el papá de «Vacaciones de Navidad») */
    async function lucecitas() {
      const a = alejandro('sueter-navideno', -12, 5, .9), luces = nuevo('tv-luces', 50, 30);
      anim(luces, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 2600, { fill: 'forwards' });
      mover(a, 80, 0, 2600); decir('¡Este año el taller va a brillar! ✨', 40);
      await w(2650); pose(a, 2); const enchufe = cosa2('enchufe', 90, 0); aparecer(enchufe);
      decir('25.000 lucecitas… ¡redoble de tambores! 🥁', 60);
      await w(2200); decir(''); pose(a, 9); gritar('¡CLIC!', 88, 26);
      await w(1300); pose(a, 4); decir('…¿por qué no prenden? 🤨', 64);
      await w(1800); decir(''); pose(a, 9); sacudir(enchufe, 400, 20); gritar('¡TOMA, PATADA!', 80, 32);
      await w(700); luces.classList.add('on'); const flash = fondo('tv-flash'); anim(flash, [{ opacity: 0 }, { opacity: .95 }, { opacity: 0 }], 900, { fill: 'forwards' });
      gritar('¡TA-DÁ!', 50, 44); pose(a, 1); decir('¡Soy un genio de la Navidad! 🎄', 60);
      await w(2400); decir(''); const ch = cosa2('chispa', 90, 6, 'chispea'); gritar('¡PFZZZT!', 84, 30);
      await w(600); quitar(ch, 200); luces.classList.remove('on'); const os = fondo('tv-oscuro'); os.style.setProperty('--vx', '70%');
      anim(os, [{ opacity: 0 }, { opacity: 1 }], 300, { fill: 'forwards' }); nube('humo', 88, 6, 4, 14, 1200); pose(a, 10, 1.3);
      await w(1300); const vela = cosa2('vela', 70, 0, 'brilla'); aparecer(vela); decir('…mejor prendo una velita 🕯️', 56);
      await w(2600);
    }

    /* 8 · ¡Te reto triple! (la lengua pegada al poste de «Una historia de Navidad») */
    async function lengua() {
      const poste = nuevo('tv-poste', 56, 0), a = alejandro('navidad', 84, 2), lb = ladron(1, -14);
      mover(lb, 44, 0, 2200); decir('¿A que no lames ese poste congelado? 😏', 66);
      await w(2200); hace(lb, 'quieto'); sacudir(lb, 500, 6); gritar('¡NI LOCO!', 44, 34);
      await w(1300); decir('¡Te reto DOBLE! 😈', 70); sacudir(lb, 400, 4);
      await w(1500); decir(''); pose(a, 9); gritar('¡TE RETO TRIPLE!', 70, 40); saltitos(a, 2, 260, 3);
      await w(1300); mover(lb, 49, 0, 500);
      await w(550); const l = cosa2('lengua', 53.5, 16.2); aparecer(l, 200); gritar('¡ZAS!', 52, 32); hace(lb, 'asustado');
      for (let k = 0; k < 3; k++) { await w(380); anim(lb, [{ translate: '0 0' }, { translate: '-2cqw 0' }, { translate: '0 0' }], 360, { composite: 'add' }); }
      gritar('¡AYÚAME, E EGUÉ!', 40, 36); pose(a, 1); decir('Jajaja 😂', 72);
      await w(1600); pose(a, 5, .8); const tetera = cosa2('tetera', 80, 12); mover(a, 66, 0, 900); mover(tetera, 62, 12, 900); decir('Tranqui, traigo agüita tibia ☕', 66);
      await w(950); pose(a, 2); nube('vapor', 57, 14, 4, 8, 900);
      await w(900); l.remove(); gritar('¡FIUUU!', 46, 34); hace(lb, 'tirado'); mover(lb, 22, 0, 700, { arco: 8 });
      await w(900); hace(lb, 'huye'); mover(lb, -20, 0, 1000); quitar(tetera);
      await w(700); decir('Niños: lo congelado no se lame 🧊😌', 62);
      await w(2600);
    }

    /* 9 · No los mojes después de medianoche (una gotita y los dragoncitos se multiplican) */
    async function gremlins() {
      const os = fondo('tv-oscuro noche'); os.style.setProperty('--vx', '50%'); anim(os, [{ opacity: 0 }, { opacity: 1 }], 500, { fill: 'forwards' });
      const reloj = cosa2('reloj', 50, 40); aparecer(reloj); gritar('🕛 ¡DONG!', 50, 50); setTimeout(() => quitar(reloj), 1400);
      const d0 = drago(2, 38, 0), z = cosa2('zzz', 44, 10); d0.classList.add('quieto');
      const a = alejandro('pijama', 112, 5, .9); mover(a, 64, 0, 1800);
      await w(1900); pose(a, 4); decir('Regla número uno: nada de agua después de medianoche…', 62);
      await w(2400); pose(a, 2); decir('Bueno… una gotita no le hace nada 😇', 62);
      const reg = cosa2('regadera', 56, 16); aparecer(reg);
      await w(1300); decir('');
      for (let k = 0; k < 3; k++) { const g = cosa2('gota', 50, 18); g.style.width = '4%'; mover(g, 40, 6, 420, { ease: 'ease-in' }); setTimeout(() => g.remove(), 420); await w(200); }
      await w(400); quitar(z, 150); d0.classList.remove('quieto'); gritar('¡POP!', 38, 26);
      const bichos = [d0];
      for (let k = 0; k < 6; k++) {
        await w(Math.max(120, 420 - k * 60)); const b = drago([0, 3, 5, 6, 7, 9][k], 38, 4, k % 2); aparecer(b, 250); bichos.push(b);
        mover(b, azar(8, 92), azar(4, 34), 700, { arco: 6 }); if (k % 2) gritar('¡POP!', azar(25, 55), azar(26, 40));
      }
      pose(a, 0); decir('¡¿Qué hice?! 😱', 64); quitar(reg);
      for (let v = 0; v < 3; v++) { bichos.forEach(b => mover(b, azar(6, 94), azar(2, 36), 650, { arco: 5 })); mover(a, v % 2 ? 66 : 54, 0, 600); await w(700); }
      decir(''); bichos.slice(1).forEach((b, k) => mover(b, k % 2 ? 125 : -25, azar(10, 40), 1100, { ease: 'ease-in' }));
      mover(d0, 58, 20, 700, { arco: 4 }); pose(a, 8);
      await w(1100); decir('Mamá… ahora tenemos 7 mascotas 🐉💜', 56);
      await w(2600);
    }

    /* 10 · Frosty en verano (el sombrero mágico… y 32 °C en Nochebuena) */
    async function frosty() {
      const m = nuevo('tv-muneco', 36, 0), a = alejandro('reno', 112, 5, .9), som = cosa2('sombrero', 80, 60);
      mover(a, 70, 0, 1800); mover(som, 70, 26, 1900, { ease: 'ease-out' }); anim(som, [{ rotate: '-30deg' }, { rotate: '30deg' }], 600, { iterations: 3, direction: 'alternate' });
      await w(1950); pose(a, 1); decir('¡Un sombrero mágico! 🎩✨', 66);
      await w(1700); decir(''); pose(a, 9); mover(som, 36, 31, 650, { arco: 12 });
      await w(700); som.remove(); m.style.setProperty('--m', 1); nube('estrellas', 36, 28, 4, 8, 900); saltitos(m, 2, 300, 3);
      gritar('¡FELIZ CUMPLEAÑOS!', 40, 40); pose(a, 0);
      await w(1500); decir('Eh… es Navidad, pero bueno 😅', 66);
      await w(1600); decir(''); pose(a, 2); saltitos(m, 4, 330, 3); const n = cosa2('nota', 52, 30); aparecer(n); mover(n, 56, 44, 1300);
      await w(1400); quitar(n); const sol = cosa2('sol', 22, 34, 'grande'); aparecer(sol, 500); gritar('☀️ ¡32 °C!', 24, 48);
      await w(900); m.style.setProperty('--m', 2); gritar('¡ME DERRITO!', 36, 30);
      for (let k = 0; k < 4; k++) { const g = cosa2('gota', 30 + k * 4, 16); g.style.width = '4%'; mover(g, g._x + azar(-2, 2), 1, 700 + k * 120, { ease: 'ease-in' }); setTimeout(() => g.remove(), 700 + k * 120); } pose(a, 0);
      decir('¡Rápido, el ventilador! 🌀', 62);
      await w(1700); m.style.setProperty('--m', 3); quitar(sol); pose(a, 7); decir('Noooo, Frosty 😭', 62);
      await w(1700); decir(''); pose(a, 5, .8); mover(a, 46, 0, 900);
      await w(950); nube('estrellas', 46, 14, 5, 10, 900); a.style.setProperty('--hoja', `url(${D}muneco-de-nieve.png?v=2)`); pose(a, 2);
      decir('Tranqui, Frosty… ¡ahora el muñeco soy yo! ⛄', 50);
      await w(2600);
    }

    /* 11 · Cartelitos para mamá (como en la puerta de «Realmente amor») */
    async function carteles() {
      const a = alejandro('san-valentin', 112, 5, .9);
      mover(a, 66, 0, 1800);
      await w(1850); pose(a, 6); const c = nuevo('tv-cartel', 40, 9); const t = el('span', ''); c.append(t); aparecer(c);
      const pasar = async (txt, ms = 1900, girado = false) => {
        anim(c, [{ scale: '1 1' }, { scale: '0 1' }, { scale: '1 1' }], 360); await w(180);
        t.textContent = txt; t.style.rotate = girado ? '180deg' : ''; await w(ms);
      };
      t.textContent = 'Shhh… no digas nada 🤫'; await w(1900);
      await pasar('Es Navidad y se dice la verdad…');
      await pasar('Para mí, eres perfecta ♡', 1200, true); gritar('¿?', 64, 30);
      await w(900); sacudir(a, 400, 8); anim(t, [{ rotate: '180deg' }, { rotate: '0deg' }], 450, { fill: 'forwards' }); t.style.rotate = '';
      await w(1500); await pasar('…y papá dice que también 🙄');
      await pasar('Ahora sí: ¡Feliz Navidad, mamá! ♡', 1300);
      for (let k = 0; k < 6; k++) { const f = cosa('copito', -4, azar(4, 30)); mover(f, 110, f._y + azar(-6, 6), 700 + k * 60); setTimeout(() => f.remove(), 760 + k * 60); }
      gritar('¡FIUUUU!', 30, 40); mover(c, 120, 22, 900, { ease: 'ease-in' }); anim(c, [{ rotate: '0deg' }, { rotate: '540deg' }], 900, { fill: 'forwards' });
      await w(500); pose(a, 0); decir('¡MI CARTELITO! 😱', 54);
      await w(900); decir(''); pose(a, 5, .5); mover(a, 112, 0, 900);
      await w(1300); mover(a, 60, 0, 1000);
      await w(1050); pose(a, 8); decir('Bueno… te lo digo yo: ¡te amo, mamá! 💖', 54);
      await w(2600);
    }

    // Se pasan solas, una cada 40 s, en orden aleatorio: se baraja la lista completa y no se repite
    // ninguna hasta que pasen todas (y la primera de la nueva vuelta nunca es la última que se vio).
    const obras = [grunon, trampas, expreso, plumas, duende, pascuero, lucecitas, lengua, gremlins, frosty, carteles], CADA = 40000;
    let bolsa = [], ultima = null, corriendo = false, visible = false, reloj = 0;
    const siguiente = () => {
      if (!bolsa.length) {
        bolsa = obras.slice().sort(() => Math.random() - .5);
        if (bolsa[bolsa.length - 1] === ultima) bolsa.unshift(bolsa.pop());
      }
      return (ultima = bolsa.pop());
    };
    async function jugar() {
      if (corriendo) return;
      if (document.hidden || !visible) return;
      corriendo = true; clearTimeout(reloj); v.classList.add('jugando');
      const inicio = Date.now();
      try { await siguiente()(); } catch {}
      decir(''); vivos.forEach(e => e.remove()); vivos = [];
      await w(400); v.classList.remove('jugando'); corriendo = false;
      // una travesura cada 40 s (contando desde que empezó la anterior)
      if (visible) reloj = setTimeout(jugar, Math.max(1500, CADA - (Date.now() - inicio)));
    }
    v.addEventListener('click', () => { visible = true; jugar(); });
    document.addEventListener('visibilitychange', () => { clearTimeout(reloj); if (!document.hidden && visible && !corriendo) reloj = setTimeout(jugar, 1500); });
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting; clearTimeout(reloj);
      if (visible && !corriendo) reloj = setTimeout(jugar, 1500);
    }, { threshold: .3 }).observe(v);
  }

  // Casita de madera: 5 cajones por lado, 2 filas de 7 abajo y la ventana con el taller al medio (fila, columna, cara r/b/g, ícono).
  const CAJONES = [[1,1,'r','copo'],[5,7,'r','arbol'],[2,1,'b','copo'],[2,7,'b','flor'],[6,1,'g','corazon'],[3,7,'g','rama'],[4,1,'b','estrella'],[4,7,'b','flor'],[5,1,'r','regalo'],[1,7,'r','copo'],[7,4,'b','flor'],[6,2,'g','rama'],[7,7,'r','copo'],[6,4,'b','corazon'],[6,5,'r','copo'],[6,6,'g','flor'],[6,7,'b','rama'],[7,1,'r','arbol'],[7,2,'b','corona'],[7,3,'g','campana'],[3,1,'r','regalo'],[7,5,'g','esfera'],[7,6,'b','estrella'],[6,3,'r','estrella']];

  function pintar() {
    const d = hoy(), dia = Math.min(24, d), hoyAbierta = abiertas.has(String(dia)), falta = pendiente();
    const act = d > 24 || (d === 24 && hoyAbierta) ? 'estrella' : TALLER[dia - 1].actividad;
    const globo = d > 24 || (d === 24 && hoyAbierta) ? (arbolCompleto() ? '¡Feliz Navidad, mamá! Tu árbol quedó precioso 🎄✨' : '¡Feliz Navidad, mamá! Todavía te quedan puertitas por abrir 🎁')
      : hoyAbierta ? (falta ? `¡Ya abriste la de hoy! Pero te quedó pendiente la ${falta} 👀` : '¡Ya abriste la de hoy! Mañana te tengo otra sorpresa 💛')
      : GLOBO[act];
    const a = nAdornos(), s = nStickers();
    if (arriba) {
      arriba.innerHTML = `<p class="tl-globo" style="--cola:50%">${esc(globo)}</p>`
        + `<div class="tl-progreso"><p><span>🎄 Tu árbol: <b>${a}</b> de 24 adornos</span><span>⭐ ${s} de ${STICKERS_TALLER.length}</span></p><div class="tl-barra"><i style="--p:${a / 24 * 100}%"></i></div></div>`;
      const b = el('button', 'btn tl-hoy'); b.type = 'button';
      if (falta) {
        b.textContent = falta === dia ? `🎁 Abrir la puertita de hoy · día ${dia}` : `🎁 Abrir la puertita ${falta} (te quedó pendiente)`;
        b.onclick = () => tocar(falta);
      } else {
        b.textContent = '🎄 Ver mi árbol';
        b.onclick = () => verArbol();
      }
      arriba.append(b);
    }
    grid.replaceChildren(ventanaTaller(act));
    TALLER.slice(0, 24).forEach((p, i) => {
      const n = i + 1, b = el('button', 'adv-dia'), [fila, col, cara, ico] = CAJONES[i];
      b.type = 'button';
      b.style.gridArea = `${fila}/${col}`;
      b.dataset.cara = cara;
      b.dataset.ico = ico;
      if (n === 24) b.classList.add('d24');
      if (abiertas.has(String(n))) {
        b.classList.add('abierto');
        const sinGanar = p.tipo === 'juego' && !ganados.has(String(n));
        b.innerHTML = `<small>${n}</small><span class="adv-icono">${adorno(i)}</span><span class="tipo">${sinGanar ? '🎮' : ICONO[p.tipo] || '🎁'}</span>`;
        b.setAttribute('aria-label', `Día ${n}: ${ADORNOS_TALLER[i]} (ya abierta${sinGanar ? ', falta ganar el minijuego' : ''})`);
      } else {
        if (n > d) b.classList.add('cerrada');
        if (n === d) b.classList.add('hoy');
        b.style.setProperty('--c', COLORES[n % COLORES.length]);
        b.innerHTML = `<span class="ico"></span><b>${n}</b>${n === d ? '<span>¡Ábreme hoy!</span>' : n === 24 ? '<span>Nochebuena ⭐</span>' : ''}`;
        b.setAttribute('aria-label', n > d ? `Día ${n}: todavía no se puede abrir` : `Abrir la puertita del día ${n}`);
      }
      b.addEventListener('click', () => tocar(n));
      grid.append(b);
    });
    if (colecciones) {
      const mini = TALLER.map((_, i) => abiertas.has(String(i + 1))
        ? `<span style="left:${SLOTS_ARBOL[i][0] / 1.2}%;top:${SLOTS_ARBOL[i][1] / 1.56}%">${adorno(i)}</span>` : '').join('');
      const tengo = STICKERS_TALLER.map((_, i) => i).filter(tieneSticker).slice(-3);
      const rot = ['-10deg', '8deg', '-3deg'], pos = [['2%', '12%'], ['40%', '2%'], ['24%', '40%']];
      const minis = tengo.length ? tengo.map((i, k) => `<span style="left:${pos[k][0]};top:${pos[k][1]};rotate:${rot[k]}">${sticker(i)}</span>`).join('')
        : '<span class="vacio">?</span>';
      colecciones.innerHTML = `<button type="button" class="tl-col" data-ver="arbol"><span class="mini-arbol${arbolCompleto() ? ' encendido' : ''}">${mini}</span><strong>Tu árbol</strong><small>${a} de 24 adornos</small></button>
        <button type="button" class="tl-col" data-ver="album"><span class="mini-stickers">${minis}</span><strong>Tu álbum</strong><small>${s} de ${STICKERS_TALLER.length} stickers</small></button>`;
      colecciones.querySelector('[data-ver="arbol"]').onclick = () => verArbol();
      colecciones.querySelector('[data-ver="album"]').onclick = () => verAlbum();
    }
    if (pie) { clearTimeout(pieTimer); pie.textContent = textoPie(); }
  }

  /* ---------- tocar una puertita ---------- */
  function tocar(n) {
    if (typeof ADVIENTO_EN_PAUSA !== 'undefined' && ADVIENTO_EN_PAUSA) { enPausa(n); return; }
    const faltan = n - hoy();
    if (faltan > 0) {
      vibrar();
      decir(faltan === 1 ? '¡Esa se abre mañana, mamá! 🎁' : `¡Todavía no, mamá! Faltan ${faltan} días para esa puertita 🎁`);
      const b = grid.children[n - 1];
      if (b && movimiento) { b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude'); }
      return;
    }
    const nueva = !abiertas.has(String(n));
    const p = TALLER[n - 1];
    if (nueva) {
      abiertas.add(String(n)); guardarSet('dallanaTaller', abiertas);
      marcarRespaldo();
      document.dispatchEvent(new CustomEvent('taller-abierta', { detail: n }));   // el Cine Alejandro estrena los dibujos
      notificar(`abrió la puertita ${n} del taller de Alejandro 🎄 (${p.tipo}: ${p.titulo})`, 'christmas_tree');
      pintar();
      abrirRegalo(n);
    } else {
      anotar(`volvió a abrir la puertita ${n} del taller («${p.titulo}»)`);
      paso2(n, false);
    }
  }

  // calendario en pausa (ADVIENTO_EN_PAUSA en config.js): cualquier puertita muestra el aviso de Eduardo
  function enPausa(n) {
    mostrar(`<span class="chapter-kicker">Día ${n} · Taller de Alejandro</span><h2 id="tallerTitulo">Un momentito ✨</h2>
      <div class="tl-brillo chico"><span class="tl-emoji">🛠️</span></div><p class="tl-texto">${esc(ADVIENTO_MENSAJE_PAUSA)}</p>`);
    anotar(`tocó la puertita ${n} del taller (en pausa)`);
  }

  /* ---------- el diálogo ---------- */
  let detenerJuego = null;
  const pararJuego = () => { if (detenerJuego) { try { detenerJuego(); } catch {} detenerJuego = null; } };
  dlg.addEventListener('close', () => { if (dlg.open) return; pararJuego(); parar3D(); dlg.classList.remove('tl-24'); });

  function mostrar(html, clase = '') {
    pararJuego(); parar3D(); cuerpo.classList.remove('con-3d');
    dlg.classList.toggle('tl-24', clase === 'tl-24');
    cuerpo.innerHTML = html;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    // el contenido cambia de alto entre pasos: Alejandro (que anda por encima) se vuelve a apartar
    if (typeof apartarseDeCartas === 'function') setTimeout(apartarseDeCartas, 150);
  }
  // los 3 pasos arriba; al volver a abrir una puertita se puede saltar entre ellos
  function pasos(n, paso, libre) {
    const t = ['Taller', 'Regalo', 'Adorno'];
    return `<div class="tl-pasos">${t.map((x, i) => {
      const k = i + 1, cls = k === paso ? 'si' : k < paso || libre ? 'ya' : '';
      const txt = `${k < paso ? '✓ ' : ''}${k} · ${x}`;
      return libre && k !== paso ? `<button type="button" class="${cls}" data-paso="${k}">${txt}</button>` : `<span class="${cls}">${txt}</span>`;
    }).join('')}</div>`;
  }
  function enlazarPasos(n) {
    cuerpo.querySelectorAll('[data-paso]').forEach(b => b.onclick = () => [paso1, paso2, paso3][b.dataset.paso - 1](n, false));
  }
  const kicker = (n, txt) => `<span class="chapter-kicker">Día ${n} · ${txt}</span>`;
  const brillo = (html, cls = '') => `<div class="tl-brillo ${cls}">${html}<span class="tl-chispa" style="left:14%;top:16%">✦</span><span class="tl-chispa" style="right:14%;top:26%">✧</span><span class="tl-chispa" style="left:24%;bottom:16%">✧</span></div>`;

  // puertita nueva: primero un regalo 3D que se abre al tocarlo (y adentro está Alejandro)
  function abrirRegalo(n) {
    if (!puede3D) { paso1(n); return; }
    mostrar(kicker(n, 'una sorpresa') + `<h2 id="tallerTitulo">¡Una puertita nueva!</h2>
      <div class="tl-3d cuadrada" aria-hidden="true"></div>
      <p class="tl-3d-pista">Toca el regalo para abrirlo 🎁</p>
      <div class="tl-botones"><button class="btn" type="button" data-ir="abrir">Abrir el regalo 🎁</button></div>`);
    let hecho = false;
    const seguir = () => { if (hecho || !dlg.open) return; hecho = true; paso1(n); };
    const b = cuerpo.querySelector('[data-ir="abrir"]');
    b.onclick = seguir;   // mientras carga, el botón pasa directo
    const abriendo = () => { b.disabled = true; b.textContent = '¡Abriendo! ✨'; };
    montar3D('regalo', { dia: n, alAbrir: seguir, alEmpezar: abriendo }, { alFallar: seguir }).then(ctl => { if (ctl) b.onclick = () => ctl.abrir(); });
  }

  function paso1(n, nueva = true) {
    const p = TALLER[n - 1];
    mostrar(pasos(n, 1, !nueva) + kicker(n, fecha(n)) + escenaTaller(p.actividad)
      + `<h2 id="tallerTitulo">${TITULO_TALLER[p.actividad] || 'Alejandro está en su taller…'}</h2>
      <p class="tl-texto">«${esc(p.frase)}»</p>
      <div class="tl-botones"><button class="btn" type="button" data-ir="2">Ver mi regalito 🎁</button></div>
      ${n === 1 && nueva ? '<p class="tl-nota">Cada día Alejandro hace algo distinto en el taller: pinta, envuelve, hornea galletas… y a veces se queda dormido 😴</p>' : ''}`);
    cuerpo.querySelector('[data-ir="2"]').onclick = () => paso2(n, nueva);
    enlazarPasos(n);
  }

  function paso2(n, nueva = true) {
    const p = TALLER[n - 1], cab = pasos(n, 2, !nueva);
    const seguir = `<button class="btn" type="button" data-ir="3">${n === 24 ? 'Ver la estrella ⭐' : 'Seguir: tu adorno 🎄'}</button>`;
    const firma = p.firma ? `<p class="tl-firma">— ${esc(p.firma)}</p>` : '';
    let html = '';
    if (p.tipo === 'sticker') {
      const st = STICKERS_TALLER[p.sticker];
      html = kicker(n, 'tu regalo') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>` + brillo(sticker(p.sticker, 'grande'))
        + `<span class="tl-ficha">⭐ ${esc(st.nombre)} · ${nStickers()} de ${STICKERS_TALLER.length}</span>
        <p class="tl-texto">«${esc(p.texto)}»</p><div class="tl-botones"><button class="btn" type="button" data-ir="3">Pegarlo en mi álbum ⭐</button></div>`;
    } else if (p.tipo === 'juego') {
      juego(n, nueva); return;
    } else if (p.tipo === 'postal') {
      html = kicker(n, 'postal') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <div class="tl-3d cuadrada" aria-hidden="true"></div><p class="tl-3d-pista">Toca la postal para darla vuelta · pasa el dedo para ver el brillo ✨</p>
        <div class="tl-postal tl-solo2d"><img src="${R}postal-${p.postal}.png${V}" alt="Postal: ${esc(p.lugar)}" decoding="async"><span class="pie">${esc(p.lugar)}</span>
          <div class="sello" aria-hidden="true"><div><em>🦀</em>CORREO<br>ALEJANDRO</div></div>
          <div class="matasello" aria-hidden="true">${esc(p.sello)}<br>${n} DIC<br>${new Date().getFullYear()}</div></div>
        <div class="tl-reverso tl-lector">${parrafos(p.texto)}${p.firma ? `<p class="f">${esc(p.firma)}</p>` : ''}</div>
        <div class="tl-botones">${seguir}</div>`;
    } else if (p.tipo === 'escena') {
      html = kicker(n, 'un dibujo de ustedes') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <div class="tl-marco"><img src="${esc(p.escena)}${p.escena.includes('?') ? '' : V}" alt="${esc(p.titulo)}" decoding="async"></div>
        ${p.texto ? `<p class="tl-texto">${esc(p.texto)}</p>` : ''}${firma}<p class="tl-cine">🎬 ¡Ya está en cartelera en el <b>Cine Alejandro</b>!</p><div class="tl-botones">${seguir}</div>`;
    } else if (p.tipo === 'vale') {
      const num = TALLER.slice(0, n).filter(x => x.tipo === 'vale').length;
      html = kicker(n, 'un cupón') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <div class="tl-3d" aria-hidden="true"></div><p class="tl-3d-pista">Alejandro te lo imprimió en su taller 🖨️ · al seguir, se guarda en tu billetera</p>
        <div class="tl-cupon tl-lector">
          <div class="tl-cupon-talon" aria-hidden="true"><b>CUPÓN</b><span>N.º ${num}</span><em>🦀</em></div>
          <div class="tl-cupon-cuerpo"><small>Cupón para</small><strong>${esc(p.vale)}</strong><p>${esc(p.texto)}</p>
            <i>Canjeable con Eduardo cuando tú quieras · Correo Alejandro</i></div>
        </div>
        <div class="tl-botones">${seguir}</div>`;
    } else if (p.tipo === 'foto') {
      const fotos = p.fotos || [p.foto], varias = fotos.length > 1;
      html = kicker(n, varias ? 'unas fotos' : 'una foto') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <figure class="tl-foto${varias ? ' varias' : ''}${p.ancha ? ' ancha' : ''}">
          <${varias ? 'button type="button" aria-label="Ver la otra foto"' : 'div'} class="tl-foto-marco">${fotos.map((f, k) =>
            `<img src="${esc(f)}" alt="${esc(p.pie || p.titulo)}" decoding="async"${k ? ' hidden' : ''}>`).join('')}</${varias ? 'button' : 'div'}>
          ${p.pie ? `<figcaption>${esc(p.pie)}</figcaption>` : ''}
          <span class="tl-foto-cor" style="left:-6px;top:18%" aria-hidden="true">💛</span><span class="tl-foto-cor" style="right:-8px;top:46%" aria-hidden="true">💖</span></figure>
        ${varias ? `<p class="tl-foto-pista">Toca la foto para ver otra 📷 <span class="tl-foto-puntos" aria-hidden="true">${fotos.map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</span></p>` : ''}
        ${p.texto ? `<p class="tl-texto">${esc(p.texto)}</p>` : ''}${firma}<div class="tl-botones">${seguir}</div>`;
    } else {   // carta
      const st = p.sticker != null ? STICKERS_TALLER[p.sticker] : null;
      html = kicker(n, n === 24 ? 'Nochebuena' : 'una carta') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        ${n === 24 ? '<div class="tl-3d tl-3d-fuegos" aria-hidden="true"></div><p class="tl-3d-pista">Toca el cielo para lanzar un corazón 💖</p>' : ''}
        <div class="tl-carta">${parrafos(p.texto)}${p.firma ? `<p class="f">${esc(p.firma)}</p>` : ''}</div>
        ${st ? `<p class="tl-nota">Y Alejandro te dejó un sticker especial:</p>${brillo(sticker(p.sticker, 'grande'), 'chico')}<span class="tl-ficha">⭐ ${esc(st.nombre)}</span>` : ''}
        <div class="tl-botones">${seguir}</div>`;
    }
    mostrar(cab + html, n === 24 ? 'tl-24' : '');
    const ir3 = cuerpo.querySelector('[data-ir="3"]');
    ir3.onclick = () => paso3(n, nueva);
    if (p.tipo === 'postal') montar3D('postal', { postal: p.postal, lugar: p.lugar, sello: p.sello, texto: p.texto, firma: p.firma, dia: n });
    else if (p.tipo === 'vale') {
      montar3D('cupon', { num: TALLER.slice(0, n).filter(x => x.tipo === 'vale').length, vale: p.vale, texto: p.texto }).then(ctl => {
        if (ctl) ir3.onclick = async () => { ir3.disabled = true; await Promise.race([ctl.guardar(), new Promise(ok => setTimeout(ok, 3500))]); if (dlg.open) paso3(n, nueva); };
      });
    } else if (n === 24) montar3D('fuegos', {}, { sinWebGL: true });
    const marco = cuerpo.querySelector('button.tl-foto-marco');
    if (marco) {   // varias fotos: cada toque muestra la siguiente
      const imgs = marco.querySelectorAll('img'), puntos = cuerpo.querySelectorAll('.tl-foto-puntos i');
      let k = 0;
      marco.onclick = () => {
        imgs[k].hidden = true; puntos[k]?.classList.remove('on');
        k = (k + 1) % imgs.length;
        imgs[k].hidden = false; puntos[k]?.classList.add('on'); vibrar(8);
      };
    }
    enlazarPasos(n);
  }

  function paso3(n, nueva = true) {
    const p = TALLER[n - 1], i = n - 1;
    mostrar(pasos(n, 3, !nueva) + kicker(n, n === 24 ? 'la estrella' : 'adorno para tu árbol')
      + `<h2 id="tallerTitulo">${esc(ADORNOS_TALLER[i])}</h2>` + brillo(adorno(i, 'grande'))
      + `<span class="tl-ficha">🎄 Adorno ${n} de 24</span>
      <p class="tl-texto">«${esc(p.adornoFrase)}»</p>
      <div class="tl-botones"><button class="btn" type="button" data-ir="arbol">${n === 24 ? 'Ponerla en la punta ⭐' : 'Colgarlo en mi árbol 🎄'}</button></div>`, n === 24 ? 'tl-24' : '');
    cuerpo.querySelector('[data-ir="arbol"]').onclick = () => verArbol(n);
    enlazarPasos(n);
  }

  /* ---------- minijuegos ---------- */
  function juego(n, nueva) {
    const p = TALLER[n - 1], st = STICKERS_TALLER[p.sticker], gano = ganados.has(String(n));
    const cab = pasos(n, 2, !nueva) + kicker(n, 'minijuego') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>`;
    const inicio = () => {
      mostrar(cab + `<div class="tl-juego-intro">${gano ? brillo(sticker(p.sticker, 'grande'), 'chico') + '<span class="tl-ficha">🏆 ¡Ya lo ganaste! El sticker está en tu álbum</span>' : `<div class="tl-premio">${sticker(p.sticker)}<span>Si ganas, te llevas<br><b>${esc(st.nombre)}</b></span></div>`}
        <p class="tl-texto chico">${esc(p.texto)}</p></div>
        <div class="tl-botones"><button class="btn" type="button" data-ir="jugar">${gano ? 'Jugar otra vez 🎮' : '¡A jugar! 🎮'}</button>
        ${gano || !nueva ? '<button class="btn secondary" type="button" data-ir="3">Ver el adorno 🎄</button>' : ''}</div>`);
      cuerpo.querySelector('[data-ir="jugar"]').onclick = jugar;
      cuerpo.querySelector('[data-ir="3"]')?.addEventListener('click', () => paso3(n, nueva));
      enlazarPasos(n);
    };
    const jugar = () => {
      mostrar(cab + '<div class="tl-juego" id="tallerJuego"></div>');
      const fn = typeof JUEGOS_TALLER !== 'undefined' && JUEGOS_TALLER[p.juego];
      if (!fn) { resultado(true); return; }
      detenerJuego = fn($('tallerJuego'), p, g => setTimeout(() => resultado(g), 350));
    };
    const resultado = g => {
      if (!dlg.open) return;
      if (g) {
        const primera = !ganados.has(String(n));
        if (primera) { ganados.add(String(n)); guardarSet('dallanaTallerJuegos', ganados); marcarRespaldo(); }
        anotar(`ganó el minijuego «${p.titulo}» del día ${n}${primera ? ` y se llevó el sticker ${st.nombre}` : ''} 🏆`);
        mostrar(cab + `<p class="tl-gano">¡Ganaste, mamá! 🏆</p>` + brillo(sticker(p.sticker, 'grande'))
          + `<span class="tl-ficha">⭐ ${esc(st.nombre)} · ${nStickers()} de ${STICKERS_TALLER.length}</span>
          <div class="tl-botones"><button class="btn" type="button" data-ir="3">Pegarlo en mi álbum ⭐</button></div>`);
        if (primera && typeof lanzarCelebracion === 'function' && movimiento) lanzarCelebracion();
        pintar();
      } else {
        const fz = typeof JUEGOS_TALLER !== 'undefined' && JUEGOS_TALLER.faseGuardada ? JUEGOS_TALLER.faseGuardada(p.juego, p.dificil) : 0;
        anotar(`perdió el minijuego «${p.titulo}» del día ${n} en la fase ${fz + 1} de 3 (lo puede reintentar)`);
        mostrar(cab + `${escenaTaller('envuelve')}<p class="tl-gano casi">¡Casi, mamá!</p>
          <p class="tl-texto">«No pasa nada, yo también me caí como diez veces practicando. ¡Inténtalo otra vez, tú puedes! 💪»</p>
          <div class="tl-botones"><button class="btn" type="button" data-ir="jugar">Intentar de nuevo 💪</button>
          <button class="btn secondary" type="button" data-ir="3">Seguir sin sticker</button></div>
          <p class="tl-nota">${fz ? `Tranquila: el próximo intento parte desde la fase ${fz + 1} 💪` : `Puedes volver a jugar cuando quieras desde la puertita ${n}.`}</p>`);
        cuerpo.querySelector('[data-ir="jugar"]').onclick = jugar;
      }
      cuerpo.querySelector('[data-ir="3"]').onclick = () => paso3(n, nueva);
      enlazarPasos(n);
    };
    inicio();
  }

  /* ---------- el árbol ---------- */
  function verArbol(nuevo = 0) {
    const completo = arbolCompleto(), a = nAdornos();
    const colgados = TALLER.map((_, i) => {
      const n = i + 1, [x, y] = SLOTS_ARBOL[i];
      const pos = `left:${x / 1.2}%;top:${y / 1.56}%`;
      return abiertas.has(String(n))
        ? `<button type="button" class="ad${n === nuevo ? ' nuevo' : ''}${n === 24 ? ' punta' : ''}" style="${pos}" data-n="${n}" aria-label="Día ${n}: ${esc(ADORNOS_TALLER[i])}">${adorno(i)}</button>`
        : `<span class="vacio${n === 24 ? ' punta' : ''}" style="${pos}">${n}</span>`;
    }).join('');
    const faltan = Math.max(0, 24 - Math.min(24, hoy()));
    const ficha = completo ? '🎄 24 de 24 adornos · ¡completo!' : `🎄 ${a} de 24 adornos${faltan ? ` · faltan ${faltan} día${faltan === 1 ? '' : 's'}` : ''}`;
    const confeti = completo ? `<div class="tl-confeti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i % 7) * .35}s;background:${['#e2b04a', '#d6343f', '#7fd0a0', '#9ec3ff', '#fff'][i % 5]}"></i>`).join('')}</div>` : '';
    mostrar(`<span class="chapter-kicker">Diciembre ${new Date().getFullYear()}</span><h2 id="tallerTitulo">${completo ? '¡Tu árbol se encendió! ✨' : 'El árbol de Dallana'}</h2>
      <div class="tl-3d tl-3d-arbol" aria-hidden="true"></div><p class="tl-3d-pista">Gíralo con el dedo y toca un adorno para recordar qué día lo ganaste 🎄</p>
      <div class="tl-arbol-fondo tl-solo2d${completo ? ' noche' : ''}">${completo ? '<div class="tl-noche-estrellas" aria-hidden="true"></div>' : ''}${confeti}
        <div class="tl-arbol-caja">${completo ? '<span class="estrella-brilla" aria-hidden="true"></span>' : ''}<img class="arbol" src="${R}${completo ? 'arbol-encendido' : 'arbol'}.png${V}" alt="Tu árbol de Navidad">${colgados}</div></div>
      <span class="tl-ficha" id="tallerArbolFicha">${ficha}</span>
      <p class="tl-nota" id="tallerArbolNota">${completo ? 'Los 24 adornos están colgados. Feliz Navidad, mi amor 💛' : 'Toca un adorno para recordar qué día lo ganaste. El 24 Alejandro trae la estrella para la punta… y si están todos, el árbol se enciende ✨'}</p>
      <div class="tl-botones"><button class="btn secondary" type="button" data-ir="album">Ver mi álbum ⭐</button></div>`, completo ? 'tl-24' : '');
    const contar = k => {
      $('tallerArbolFicha').textContent = `Día ${k} · ${ADORNOS_TALLER[k - 1]}`;
      $('tallerArbolNota').textContent = `«${TALLER[k - 1].adornoFrase}»`;
    };
    cuerpo.querySelectorAll('.tl-arbol-caja .ad').forEach(b => b.onclick = () => {
      contar(+b.dataset.n);
      cuerpo.querySelectorAll('.tl-arbol-caja .ad.elegido').forEach(x => x.classList.remove('elegido'));
      b.classList.add('elegido');
    });
    cuerpo.querySelector('[data-ir="album"]').onclick = () => verAlbum();
    const celebrar = () => { if (typeof lanzarCelebracion === 'function') lanzarCelebracion(); };
    const con3D = puede3D;
    montar3D('arbol', { abiertos: [...abiertas].map(Number), nuevo, completo, alTocar: contar,
      alColgar: k => { $('tallerArbolFicha').textContent = `✨ ¡Nuevo! Día ${k} · ${ADORNOS_TALLER[k - 1]}`; },
      alEncender: () => { if (nuevo === 24) celebrar(); } });
    if (completo && nuevo === 24) {
      if (!con3D) celebrar();
      try {
        if (localStorage.getItem('dallanaTallerEncendido') !== '1') {
          localStorage.setItem('dallanaTallerEncendido', '1');
          notificar('completó los 24 adornos: ¡su árbol del taller se encendió! 🎄✨', 'christmas_tree,sparkles');
        }
      } catch {}
    }
    if (!nuevo) anotar(`miró su árbol del taller (${a} de 24 adornos)`);
  }

  /* ---------- el álbum ---------- */
  function verAlbum() {
    const s = nStickers(), total = STICKERS_TALLER.length, completo = s >= total;
    const rot = ['-6deg', '5deg', '-3deg', '4deg', '-5deg', '3deg', '-4deg', '6deg', '-2deg', '4deg', '-3deg', '5deg'];
    const celdas = STICKERS_TALLER.map((st, i) => tieneSticker(i)
      ? `<div class="st" style="--r:${rot[i % rot.length]}" title="${esc(st.nombre)}">${sticker(i)}<small>Día ${st.dia}</small></div>`
      : `<div class="st no"><b>?</b><small>Día ${st.dia}</small></div>`).join('');
    const vale = typeof VALE_ALBUM !== 'undefined' ? VALE_ALBUM : null;
    mostrar(`<span class="chapter-kicker">Colección de Navidad</span><h2 id="tallerTitulo">El álbum de Dallana</h2>
      <div class="tl-album">${celdas}</div>
      <span class="tl-ficha">⭐ ${s} de ${total} stickers</span>
      ${completo && vale ? `<div class="tl-vale"><span class="tl-vale-titulo">${esc(vale.titulo)}</span><p>${esc(vale.texto)}</p><small>Premio por completar el álbum · Correo Alejandro 🦀</small></div>`
      : `<p class="tl-nota">Se ganan en las puertitas de sticker, en las cartas y al ganar cada minijuego.${vale ? ' Si completas el álbum, Alejandro te regala un vale especial 🎟️' : ''}</p>`}
      <div class="tl-botones"><button class="btn secondary" type="button" data-ir="arbol">Ver mi árbol 🎄</button></div>`);
    cuerpo.querySelector('[data-ir="arbol"]').onclick = () => verArbol();
    if (completo) {
      try {
        if (localStorage.getItem('dallanaTallerAlbum') !== '1') {
          localStorage.setItem('dallanaTallerAlbum', '1');
          notificar('completó el álbum de stickers del taller y desbloqueó su vale 🎟️', 'christmas_tree,tada');
        }
      } catch {}
    }
    anotar(`miró su álbum del taller (${s} de ${total} stickers)`);
  }

  pintar();
  // a medianoche aparece la puertita nueva sin recargar
  let ultimoDia = hoy();
  setInterval(() => { if (hoy() !== ultimoDia && !dlg.open) { ultimoDia = hoy(); pintar(); } }, 60000);
})();
