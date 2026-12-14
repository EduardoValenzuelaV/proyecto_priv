/* ============================================================
   TRAVESURAS DE ALEJANDRO en la ventana del taller.
   travesurasTaller(ventana) anima una ventana .adv-ventana (con .adv-tallercito adentro): mientras se ve, una
   travesura tras otra con 5 s de pausa entre ellas (o al tocarla) Alejandro hace una travesura, sin repetir hasta que pasen todas.
   La usan js/taller.js (en diciembre, dentro de la casita) y js/sala.js (el resto del año, en la sala de juegos).
   Arte: propuesta/taller_travesuras.py y propuesta/taller_peliculas.py.
   ============================================================ */
const travesurasTaller = (() => {
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  return function travesuras(v) {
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
    const C2 = { enchufe: 0, chispa: 1, tetera: 2, regadera: 3, gota: 4, sol: 5, sombrero: 6, lengua: 7, vela: 8, reloj: 9, zzz: 10, nota: 11, uvas: 12, maleta: 13 };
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

    /* 12 · Año Nuevo a la chilena: cuenta regresiva, 12 uvas y la vuelta a la manzana con maleta (del 26 de diciembre a enero) */
    async function anoNuevo() {
      const a = alejandro('ano-nuevo', 50, 2);
      decir('¡Mamá, ya casi es Año Nuevo! 🎆', 50);
      await w(1700); decir('');
      for (const n of ['3…', '2…', '1…']) { gritar(n, 50, 40); await w(850); }
      gritar('¡FELIZ AÑO NUEVO!', 50, 42); pose(a, 0); saltitos(a, 3, 300, 4);
      for (let k = 0; k < 4; k++) nube('estrellas', azar(15, 85), azar(30, 46), 3, 6, 900);
      await w(1400); pose(a, 2); decir('Ahora las 12 uvas… ¡una por cada mes contigo! 🍇', 50);
      await w(1200);
      for (let k = 1; k <= 12; k++) {
        const u = cosa2('uvas', 50 + (k % 2 ? -16 : 16), 30); u.style.width = '5%';
        mover(u, 50, 14, 260, { arco: 6 }); setTimeout(() => u.remove(), 260);
        await w(Math.max(150, 320 - k * 14)); if (k % 3 === 0) gritar(`¡ÑAM! ${k}`, 50, 36);
      }
      pose(a, 10, 1.2); decir('Uf… creo que me comí 13 😵', 50);
      await w(1900); const m = cosa2('maleta', 60, 0); aparecer(m); pose(a, 1); decir('¡Y la vuelta con maleta, para viajar contigo todo el año! 🧳', 50);
      await w(2300); decir(''); pose(a, 5, .5);
      for (const x of [114, -14, 50]) { mover(a, x, 0, 1100); mover(m, x + 9, 0, 1100); await w(1150); }
      pose(a, 8); decir('¡Listo! Este año viajamos juntos, mamá 💖', 50);
      await w(2600);
    }

    // Se pasan solas, una tras otra (5 s de pausa), en orden aleatorio: se baraja la lista completa y no se repite
    // ninguna hasta que pasen todas (y la primera de la nueva vuelta nunca es la última que se vio).
    const f = new Date(), anoNuevoCerca = (f.getMonth() === 11 && f.getDate() >= 26) || f.getMonth() === 0;
    const obras = [grunon, trampas, expreso, plumas, duende, pascuero, lucecitas, lengua, gremlins, frosty, carteles, ...(anoNuevoCerca ? [anoNuevo] : [])], PAUSA = 5000;   // 5 s de respiro entre una travesura y la siguiente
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
      try { await siguiente()(); } catch {}
      decir(''); vivos.forEach(e => e.remove()); vivos = [];
      await w(400); v.classList.remove('jugando'); corriendo = false;
      // la siguiente sale 5 s después de que termina esta
      if (visible) reloj = setTimeout(jugar, PAUSA);
    }
    v.addEventListener('click', () => { visible = true; if (!corriendo && typeof anotar === 'function') anotar('tocó la ventana del taller para ver una travesura'); jugar(); });
    document.addEventListener('visibilitychange', () => { clearTimeout(reloj); if (!document.hidden && visible && !corriendo) reloj = setTimeout(jugar, 1500); });
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting; clearTimeout(reloj);
      if (visible && !corriendo) reloj = setTimeout(jugar, 1500);
    }, { threshold: .3 }).observe(v);
  };
})();
