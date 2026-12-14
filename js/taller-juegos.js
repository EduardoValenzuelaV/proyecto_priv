/* ============================================================
   MINIJUEGOS DEL TALLER DE ALEJANDRO (diciembre: Navidad chilena, en verano)
   JUEGOS_TALLER[nombre](caja, opciones, fin) dibuja el juego dentro de «caja» y devuelve detener().
   fin(gano) se llama una sola vez. Los usa js/taller.js en las puertitas de tipo 'juego'
   (opciones = la puertita de TALLER en config.js; 'dificil' sube las metas y la velocidad).
   Todos tienen 3 fases. 'carrera' (Carrera a Nochebuena) es solo de la sala de juegos (js/sala.js). Si pierde, el próximo intento parte desde la fase a la que llegó
   (JUEGOS_TALLER.faseGuardada(juego, dificil) la dice; se olvida al ganar o al recargar la página).
   Para probar una fase en particular: opciones.fase = 0, 1 o 2.
   ============================================================ */

// lugares de los adornos en el árbol (pixeles de assets/pixel/taller/arbol.png, 120x156), en el orden de las puertitas;
// el último es la estrella. Salen de propuesta/taller.py (SLOTS), repartidos para que el árbol se vea parejo desde el principio.
const SLOTS_ARBOL = [[60, 26], [50, 80], [32, 104], [46, 56], [74, 116], [60, 68], [84, 86], [36, 128], [70, 38], [21, 116], [70, 80], [74, 56],
  [100, 116], [60, 92], [50, 38], [58, 128], [84, 68], [89, 104], [36, 68], [87, 125], [36, 86], [46, 116], [60, 50], [60, 6]];

const JUEGOS_TALLER = (() => {
  const R = 'assets/pixel/taller/', V = '?v=2', DISF = 'assets/pixel/disfraces/';
  const cache = {};
  const cargar = src => cache[src] || (cache[src] = new Promise(ok => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src;
  }));
  const azar = (a, b) => a + Math.random() * (b - a);
  const mezclar = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const sacudir = e => { if (!e) return; e.classList.remove('tj-sacude'); void e.offsetWidth; e.classList.add('tj-sacude'); };
  const vibra = () => { if (typeof vibrar === 'function') vibrar(); };

  // fase a la que llegó en cada juego: si pierde, el próximo intento parte desde ahí
  const llegada = {};
  const claveDe = (juego, dificil) => (juego === 'copos' ? 'cerezas' : juego) + (dificil ? '+' : '');
  // fase con la que parte: la guardada, o op.fase si viene (sirve para probar una fase en particular)
  const faseInicial = (op, clave) => Math.max(0, Math.min(2, op.fase ?? llegada[clave] ?? 0));

  // dibuja un adorno de la hoja (18x18 por celda)
  function dibAdorno(cx, img, i, x, y, t = 16) { if (img) cx.drawImage(img, i * 18, 0, 18, 18, Math.round(x - t / 2), Math.round(y - t / 2), t, t); }
  // dibuja un cuadro de una hoja de disfraz de Alejandro (72x86, 12 columnas)
  function dibAle(cx, img, fila, cuadro, x, y, escala, espejo) {
    if (!img) return;
    const w = 72 * escala, h = 86 * escala;
    cx.save();
    cx.translate(Math.round(x), Math.round(y));
    if (espejo) cx.scale(-1, 1);
    cx.drawImage(img, cuadro * 72, fila * 86, 72, 86, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h));
    cx.restore();
  }
  function lienzo(caja, w, h) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h; cv.className = 'tj-lienzo';
    cv.style.setProperty('--ar', (w / h).toFixed(3));
    caja.append(cv);
    const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    return [cv, cx];
  }
  function cabecera(caja, izq, der) {
    caja.insertAdjacentHTML('beforeend', `<div class="tj-hud"><b class="tj-izq">${izq}</b><b class="tj-fz">Fase 1/3</b><b class="tj-der">${der}</b></div><div class="tj-barra"><i></i></div>`);
    return { izq: caja.querySelector('.tj-izq'), fz: caja.querySelector('.tj-fz'), der: caja.querySelector('.tj-der'), barra: caja.querySelector('.tj-barra i') };
  }
  // cartel grande que anuncia cada fase (arriba: un festejo chiquito)
  function cartel(caja, arriba, titulo, sub, ms = 2000) {
    caja.querySelector('.tj-fase')?.remove();
    const c = document.createElement('div');
    c.className = 'tj-fase'; c.setAttribute('role', 'status'); c.style.animationDuration = ms + 'ms';
    c.innerHTML = `${arriba ? `<small>${arriba}</small>` : ''}<b>${titulo}</b>${sub ? `<span>${sub}</span>` : ''}`;
    caja.append(c);
    setTimeout(() => c.remove(), ms);
  }
  // título del cartel según si es el comienzo, si retoma o si pasó de fase
  const anunciar = (caja, i, sub, retoma) => cartel(caja, retoma ? '' : (i ? '¡Bien, mamá! 🎉' : ''),
    retoma && i ? `Seguimos en la fase ${i + 1} 💪` : `Fase ${i + 1} de 3`, sub);
  // posición del dedo/mouse en coordenadas del lienzo
  const xDe = (cv, e, W) => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };

  /* ---------- 1. Atrapa los turrones (el id sigue siendo 'cerezas'): fase 1 turrones · fase 2 ají y helado · fase 3 regalos dorados ---------- */
  function cerezas(caja, op, fin) {
    const dif = !!op.dificil, W = 180, H = 220, SUELO = 198, clave = claveDe('cerezas', dif), k = dif ? 1.15 : 1;
    const FASES = [
      { meta: dif ? 10 : 8, tiempo: 25, cada: .62, vel: [42, 68], carbon: dif ? .16 : .12, aji: 0, helado: 0, oro: 0,
        sub: 'Junta turrones 🍬 y esquiva el carbón' },
      { meta: dif ? 12 : 10, tiempo: 25, cada: .56, vel: [52, 84], carbon: dif ? .17 : .13, aji: .09, helado: .07, oro: 0,
        sub: 'Ojo: el ají 🌶️ te da vuelta los controles y el helado 🍦 pone todo en cámara lenta' },
      { meta: dif ? 16 : 13, tiempo: 28, cada: .48, vel: [62, 100], carbon: dif ? .2 : .16, aji: .07, helado: .06, oro: .07,
        sub: '¡Caen regalos dorados! 🎁 Cada uno vale +3' },
    ];
    let fase = faseInicial(op, clave), F = FASES[fase];
    const hud = cabecera(caja, `🍬 0 / ${F.meta}`, `⏱ ${mmss(F.tiempo)}`);
    const [cv, cx] = lienzo(caja, W, H);
    caja.insertAdjacentHTML('beforeend', '<p class="tj-ayuda">Desliza el dedo para mover a Alejandro · junta 5 seguidas y te ganas una racha 🔥</p>');
    const ale = { x: W / 2, meta: W / 2, mira: false };
    let items = [], chispas = [], puntos = 0, racha = 0, quedan = 0, antes = 0, prox = 0, golpe = 0, aji = 0, lento = 0, pausa = 0, salto = 0, vivo = true, raf = 0;
    let santa = null, adornos = null;
    const flores = Array.from({ length: 16 }, (_, i) => [(i * 37 + 7) % W, SUELO + 6 + (i * 7) % 14, ['#ffd84a', '#ff8fb8', '#ffffff'][i % 3]]);
    const apuntar = x => { ale.meta = Math.max(16, Math.min(W - 16, aji > 0 ? W - x : x)); };
    const mover = e => apuntar(xDe(cv, e, W));
    const tecla = e => {
      const d = (e.key === 'ArrowLeft' ? -26 : e.key === 'ArrowRight' ? 26 : 0) * (aji > 0 ? -1 : 1);
      if (d) ale.meta = Math.max(16, Math.min(W - 16, ale.meta + d));
    };
    cv.addEventListener('pointerdown', mover); cv.addEventListener('pointermove', mover); document.addEventListener('keydown', tecla);
    function terminar(g) {
      if (!vivo) return;
      vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', tecla);
      if (g) delete llegada[clave];
      fin(g);
    }
    function empezar(i, retoma) {
      fase = i; F = FASES[i]; llegada[clave] = i;
      puntos = 0; racha = 0; quedan = F.tiempo; items = []; aji = 0; lento = 0; pausa = 2; prox = .3;
      anunciar(caja, i, F.sub, retoma);
    }
    function soltar() {
      const r = Math.random();
      const tipo = r < F.carbon ? 'carbon' : r < F.carbon + F.aji ? 'aji' : r < F.carbon + F.aji + F.helado ? 'helado'
        : r < F.carbon + F.aji + F.helado + F.oro ? 'oro' : 'turron';
      items.push({ x: azar(12, W - 12), y: -10, v: azar(...F.vel) * k * (tipo === 'oro' ? 1.2 : 1), tipo });
    }
    function atrapar(it) {
      const ch = (txt, c, y = it.y) => chispas.push({ x: Math.max(30, Math.min(W - 30, it.x)), y, t: .9, txt, c });
      if (it.tipo === 'carbon') { puntos = Math.max(0, puntos - 2); racha = 0; golpe = .4; vibra(); ch('-2', '#ff8f8f'); return; }
      if (it.tipo === 'aji') { aji = 3.5; racha = 0; golpe = .3; vibra(); ch('¡Pica!', '#ffb199'); return; }
      if (it.tipo === 'helado') { lento = 4; ch('¡Rico!', '#bfe6ff'); return; }
      puntos += it.tipo === 'oro' ? 3 : 1; racha++;
      ch(it.tipo === 'oro' ? '+3' : '+1', it.tipo === 'oro' ? '#ffe27a' : '#fff3a0');
      if (racha % 5 === 0) { puntos++; salto = .6; chispas.push({ x: W / 2, y: 70, t: 1.1, txt: '¡Racha! +1', c: '#ffd166', grande: true }); }
    }
    // dibujitos
    function nube(x, y, s) {
      cx.fillStyle = '#fff';
      cx.fillRect(x, y, s, s * .35); cx.fillRect(x + s * .2, y - s * .2, s * .45, s * .3); cx.fillRect(x + s * .5, y - s * .12, s * .35, s * .2);
    }
    function aji_(x, y) {
      cx.fillStyle = '#d8262c'; cx.fillRect(x - 5, y - 2, 8, 4); cx.fillRect(x + 2, y, 3, 3); cx.fillRect(x + 4, y + 2, 2, 2);
      cx.fillStyle = '#ff7a6e'; cx.fillRect(x - 4, y - 2, 5, 1);
      cx.fillStyle = '#3c8c3c'; cx.fillRect(x - 8, y - 3, 3, 2); cx.fillRect(x - 9, y - 5, 2, 2);
    }
    function helado(x, y) {
      cx.fillStyle = '#d99a4e'; cx.beginPath(); cx.moveTo(x - 4, y); cx.lineTo(x + 4, y); cx.lineTo(x, y + 9); cx.fill();
      cx.fillStyle = '#f2c27f'; cx.fillRect(x - 2, y + 2, 1, 1); cx.fillRect(x + 1, y + 3, 1, 1);
      cx.fillStyle = '#ff9ec4'; cx.beginPath(); cx.arc(x, y - 1, 5, 0, 7); cx.fill();
      cx.fillStyle = '#ffe3ef'; cx.fillRect(x - 3, y - 4, 2, 2);
      cx.fillStyle = '#d6183a'; cx.fillRect(x, y - 8, 2, 2);
    }
    // turrón chileno: barra de turrón blanco con maní entre dos obleas
    function turron(x, y) {
      x = Math.round(x); y = Math.round(y);
      cx.fillStyle = '#8a5a2a'; cx.fillRect(x - 8, y - 5, 16, 10);
      cx.fillStyle = '#e8c486'; cx.fillRect(x - 7, y - 4, 14, 2); cx.fillRect(x - 7, y + 2, 14, 2);
      cx.fillStyle = '#fffaf0'; cx.fillRect(x - 7, y - 2, 14, 4);
      cx.fillStyle = '#c98a3e'; cx.fillRect(x - 6, y, 2, 1); cx.fillRect(x - 2, y - 2, 1, 2); cx.fillRect(x + 1, y + 1, 2, 1); cx.fillRect(x + 5, y - 1, 1, 2);
      cx.fillStyle = '#f6dca6'; cx.fillRect(x - 6, y - 4, 4, 1);
    }
    function carbon(x, y) {
      cx.fillStyle = '#15121a'; cx.fillRect(Math.round(x - 6), Math.round(y - 5), 12, 10);
      cx.fillStyle = '#2a2630'; cx.fillRect(Math.round(x - 5), Math.round(y - 4), 10, 8);
      cx.fillStyle = '#6a6470'; cx.fillRect(Math.round(x - 3), Math.round(y - 3), 2, 2);
    }
    function palmera(x, base, alto, ts) {
      cx.fillStyle = '#8a6440';
      for (let i = 0; i < alto; i += 3) cx.fillRect(Math.round(x + Math.sin(i / 14) * 3), base - i - 3, 4, 3);
      const tx = x + 2 + Math.sin(alto / 14) * 3, ty = base - alto, mece = Math.sin(ts / 700) * 1.5;
      cx.fillStyle = '#3e8c4a';
      for (const a of [-2.8, -2.2, -1.5, -.9, -.3, .3]) {
        for (let j = 0; j < 16; j += 2) cx.fillRect(Math.round(tx + Math.cos(a) * j + mece), Math.round(ty + Math.sin(a) * j * .6 + j * j * .04), 3, 2);
      }
    }
    function cerezo(x, base) {
      cx.fillStyle = '#7a5232'; cx.fillRect(x - 2, base - 26, 5, 26);
      cx.fillStyle = '#4f9a48'; cx.beginPath(); cx.arc(x, base - 34, 15, 0, 7); cx.arc(x + 11, base - 28, 10, 0, 7); cx.arc(x - 10, base - 27, 9, 0, 7); cx.fill();
      cx.fillStyle = '#fff6e0'; for (const [a, b] of [[-6, -38], [4, -30], [10, -36], [-12, -28], [0, -44], [14, -26]]) cx.fillRect(x + a, base + b, 2, 2);
    }
    function dibujar(ts, dx) {
      const g = cx.createLinearGradient(0, 0, 0, SUELO);
      g.addColorStop(0, '#5fb6ee'); g.addColorStop(.7, '#bfe4f8'); g.addColorStop(1, '#ffe2b0');
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(255,224,120,.35)'; cx.beginPath(); cx.arc(146, 34, 19, 0, 7); cx.fill();
      cx.fillStyle = '#ffd95a'; cx.beginPath(); cx.arc(146, 34, 12, 0, 7); cx.fill();
      cx.fillStyle = '#fff1a8'; cx.beginPath(); cx.arc(143, 31, 6, 0, 7); cx.fill();
      for (const [x0, y, s] of [[10, 30, 26], [100, 16, 20], [150, 64, 16]]) nube(((x0 + ts / 1000 * 5) % (W + 40)) - 30, y, s);
      // mar al fondo, palmera, cerezo y pasto con flores
      cx.fillStyle = '#4b9fd6'; cx.fillRect(0, SUELO - 26, W, 26);
      cx.fillStyle = '#9fd3f2'; for (let x = (ts / 90) % 14; x < W; x += 14) cx.fillRect(Math.round(x), SUELO - 20 + (Math.round(x) % 3) * 5, 5, 1);
      cerezo(16, SUELO); palmera(160, SUELO, 62, ts);
      cx.fillStyle = '#7cc46a'; cx.fillRect(0, SUELO, W, H - SUELO);
      cx.fillStyle = '#5fa85a'; cx.fillRect(0, SUELO, W, 2);
      for (const [x, y, c] of flores) { cx.fillStyle = c; cx.fillRect(x, y, 2, 2); }
      for (const it of items) {
        if (it.tipo === 'carbon') carbon(it.x, it.y);
        else if (it.tipo === 'aji') aji_(Math.round(it.x), Math.round(it.y));
        else if (it.tipo === 'helado') helado(Math.round(it.x), Math.round(it.y));
        else if (it.tipo === 'oro') {
          cx.fillStyle = `rgba(255,220,90,${.35 + Math.sin(ts / 120) * .2})`; cx.beginPath(); cx.arc(it.x, it.y, 11, 0, 7); cx.fill();
          dibAdorno(cx, adornos, 19, it.x, it.y, 16);
        } else turron(it.x, it.y);
      }
      const sacudida = golpe > 0 ? Math.round(Math.sin(ts / 25) * 2) : 0;
      const fila = pausa > 0 && fase > 0 ? 0 : salto > 0 ? 0 : Math.abs(dx) > 2 ? 5 : 2;
      dibAle(cx, santa, fila, Math.floor(ts / 90) % 12, ale.x + sacudida, SUELO + 6, .5, ale.mira);
      if (aji > 0) { cx.fillStyle = '#ff5a3c'; for (let i = 0; i < 3; i++) cx.fillRect(Math.round(ale.x - 6 + i * 6), SUELO - 46 - ((ts / 60 + i * 3) % 6), 2, 3); }
      // efectos activos
      if (lento > 0) { cx.fillStyle = 'rgba(150,205,255,.18)'; cx.fillRect(0, 0, W, H); }
      if (aji > 0) { cx.fillStyle = 'rgba(255,90,60,.12)'; cx.fillRect(0, 0, W, H); }
      cx.font = 'bold 9px sans-serif'; cx.textAlign = 'left';
      let ey = 12;
      for (const [on, txt, c] of [[aji, '¡AL REVÉS! ', '#c8231c'], [lento, 'CÁMARA LENTA ', '#2f6fb0']]) {
        if (on <= 0) continue;
        const t = txt + Math.ceil(on);
        cx.fillStyle = 'rgba(255,255,255,.88)'; cx.fillRect(4, ey - 9, cx.measureText(t).width + 8, 12);
        cx.fillStyle = c; cx.fillText(t, 8, ey); ey += 15;
      }
      cx.textAlign = 'center';
      for (const c of chispas) {
        cx.font = c.grande ? 'bold 14px sans-serif' : 'bold 11px sans-serif';
        cx.fillStyle = 'rgba(60,30,10,.55)'; cx.fillText(c.txt, c.x + 1, c.y - (0.9 - c.t) * 30 + 1);
        cx.fillStyle = c.c; cx.fillText(c.txt, c.x, c.y - (0.9 - c.t) * 30);
      }
    }
    function paso(ts) {
      if (!vivo) return;
      if (!antes) antes = ts;
      const dt = Math.min(.05, (ts - antes) / 1000); antes = ts;
      const lentitud = lento > 0 ? .45 : 1;
      aji = Math.max(0, aji - dt); lento = Math.max(0, lento - dt); golpe = Math.max(0, golpe - dt); salto = Math.max(0, salto - dt);
      if (pausa > 0) pausa -= dt;
      else {
        quedan -= dt;
        if ((prox -= dt * lentitud) <= 0) { prox = F.cada * azar(.75, 1.25); soltar(); }
      }
      const dx = ale.meta - ale.x;
      if (Math.abs(dx) > .5) ale.mira = dx < 0;
      ale.x += dx * Math.min(1, dt * 12);
      for (const it of items) {
        it.y += it.v * dt * lentitud;
        if (!it.fuera && it.y > SUELO - 44 && it.y < SUELO - 14 && Math.abs(it.x - ale.x) < 17) { it.fuera = true; atrapar(it); }
      }
      items = items.filter(it => !it.fuera && it.y < H + 12);
      chispas = chispas.filter(c => (c.t -= dt) > 0);
      dibujar(ts, dx);
      hud.izq.textContent = `🍬 ${Math.min(puntos, F.meta)} / ${F.meta}`;
      hud.fz.textContent = `Fase ${fase + 1}/3`;
      hud.der.textContent = `⏱ ${mmss(quedan)}`;
      hud.barra.style.width = `${Math.min(100, puntos / F.meta * 100)}%`;
      if (pausa <= 0 && puntos >= F.meta) {
        if (fase < 2) empezar(fase + 1);
        else return terminar(true);
      } else if (pausa <= 0 && quedan <= 0) return terminar(false);
      raf = requestAnimationFrame(paso);
    }
    Promise.all([cargar(DISF + 'viejito-pascuero.png?v=2'), cargar(R + 'adornos.png' + V)]).then(([a, b]) => {
      santa = a; adornos = b;
      if (vivo) { empezar(fase, true); raf = requestAnimationFrame(paso); }
    });
    return () => { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', tecla); };
  }

  /* ---------- 2. Alejandro en trineo volador: cielo de verano → atardecer → Nochebuena ---------- */
  function trineo(caja, op, fin) {
    const W = 180, H = 240, CARR = [36, 90, 144], AY = 204, CY = AY - 12, clave = claveDe('trineo', op.dificil);
    const FASES = [
      { meta: 6, vel: 74, cada: .9, doble: .15, obst: ['gaviota'], gorro: .08, estrella: 0,
        cielo: ['#6fc3f2', '#dff3ff'], nube: '#ffffff', sub: 'Cielo de verano ☀️ Junta regalos 🎁 y esquiva las gaviotas' },
      { meta: 7, vel: 88, cada: .8, doble: .25, obst: ['gaviota', 'volantin'], gorro: .07, estrella: .05,
        cielo: ['#ff9f7f', '#ffe0a8'], nube: '#ffe9dc', sub: 'Atardecer 🌅 Llegan los volantines. La estrella ⭐ te da turbo' },
      { meta: 8, vel: 100, cada: .72, doble: .3, obst: ['gaviota', 'volantin', 'cohete'], gorro: .07, estrella: .07,
        cielo: ['#171b48', '#45367c'], nube: '#5a4f8a', sub: 'Nochebuena 🎆 Los cohetes avisan con un ❗ antes de bajar' },
    ];
    let fase = faseInicial(op, clave), F = FASES[fase];
    const hud = cabecera(caja, `🎁 0 / ${F.meta}`, '❤️❤️❤️');
    const [cv, cx] = lienzo(caja, W, H);
    caja.insertAdjacentHTML('beforeend', '<p class="tj-ayuda">Toca a la izquierda o a la derecha para cambiar de carril · el gorrito 🎅 te protege de un choque</p>');
    let carril = 1, x = CARR[1], items = [], chispas = [], fuegos = [], puntos = 0, vidas = 3, invul = 0, escudo = false, turbo = 0;
    let antes = 0, prox = .8, pausa = 0, vivo = true, raf = 0, recorrido = 0;
    let duende = null, adornos = null;
    const nubes = Array.from({ length: 6 }, (_, i) => ({ x: (i * 53) % W, y: i * 44, s: 12 + (i * 7) % 12 }));
    const estrellas = Array.from({ length: 34 }, () => [azar(0, W), azar(0, H - 20), Math.random() < .3 ? 2 : 1]);
    const izq = () => { carril = Math.max(0, carril - 1); }, der = () => { carril = Math.min(2, carril + 1); };
    const tocar = e => { (xDe(cv, e, W) < x ? izq : der)(); };
    const tecla = e => { if (e.key === 'ArrowLeft') izq(); if (e.key === 'ArrowRight') der(); };
    cv.addEventListener('pointerdown', tocar); document.addEventListener('keydown', tecla);
    function terminar(g) {
      if (!vivo) return;
      vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', tecla);
      if (g) delete llegada[clave];
      fin(g);
    }
    function empezar(i, retoma) {
      fase = i; F = FASES[i]; llegada[clave] = i;
      puntos = 0; items = []; pausa = 2; prox = .4; turbo = 0;
      if (!retoma) vidas = Math.min(3, vidas + 1);
      anunciar(caja, i, F.sub, retoma);
    }
    const chispa = (txt, c) => chispas.push({ x: Math.max(34, Math.min(W - 34, x)), y: CY - 26, t: .9, txt, c });
    function poner(tipo, c) {
      if (tipo === 'cohete') { items.push({ tipo: 'aviso', c, x: CARR[c], y: 12, t: .9 }); return; }
      const it = { tipo, c, x: CARR[c], y: -14, v: 1, f: Math.random() * 6 };
      if (tipo === 'gaviota' && fase === 2 && Math.random() < .35) it.va = c === 1 ? (Math.random() < .5 ? 0 : 2) : 1;
      items.push(it);
    }
    function soltar() {
      const lanes = mezclar([0, 1, 2]), r = Math.random();
      const obst = () => F.obst[Math.floor(Math.random() * F.obst.length)];
      poner(r < F.gorro && !escudo ? 'gorro' : r < F.gorro + F.estrella ? 'estrella' : r < .52 ? 'regalo' : obst(), lanes[0]);
      if (Math.random() < F.doble) poner(Math.random() < .4 ? 'regalo' : obst(), lanes[1]);
    }
    function choque(it) {
      it.hecho = true;
      if (it.tipo === 'regalo') { it.fuera = true; puntos++; chispa('+1', '#fff3a0'); return; }
      if (it.tipo === 'gorro') { it.fuera = true; escudo = true; chispa('¡Gorrito!', '#ffd2d2'); return; }
      if (it.tipo === 'estrella') { it.fuera = true; turbo = 3.5; chispa('¡Turbo!', '#ffe27a'); return; }
      if (turbo > 0) { it.fuera = true; chispa('¡Pum!', '#ffffff'); return; }
      if (invul > 0) return;
      if (escudo) { escudo = false; invul = 1; chispa('¡Te salvó el gorrito!', '#ffd2d2'); vibra(); return; }
      vidas--; invul = 1.2; vibra(); chispa('¡Auch!', '#ff9a9a');
    }
    // dibujitos
    function gaviota(px, py, ts, f) {
      // vuela hacia abajo (hacia el trineo), aleteando
      const arriba = Math.sin(ts / 90 + f) > 0;
      cx.fillStyle = '#7d8799';
      for (let j = 0; j < 9; j++) {
        const dy = arriba ? -1 - (j >> 1) : (j / 3 | 0);
        cx.fillRect(px - 5 - j, py + dy, 2, 2); cx.fillRect(px + 3 + j, py + dy, 2, 2);
      }
      cx.fillStyle = '#ffffff'; cx.fillRect(px - 4, py - 3, 8, 7); cx.fillRect(px - 3, py + 4, 6, 3);
      cx.fillStyle = '#d9dee8'; cx.fillRect(px - 4, py - 3, 8, 1);
      cx.fillStyle = '#f2a33a'; cx.fillRect(px - 1, py + 7, 2, 3);
      cx.fillStyle = '#222'; cx.fillRect(px - 3, py + 1, 1, 1); cx.fillRect(px + 2, py + 1, 1, 1);
    }
    function volantin(px, py, ts) {
      px += Math.round(Math.sin(ts / 260) * 3);
      cx.fillStyle = '#e0323c'; cx.beginPath(); cx.moveTo(px, py - 9); cx.lineTo(px + 8, py); cx.lineTo(px, py + 9); cx.fill();
      cx.fillStyle = '#ffd44a'; cx.beginPath(); cx.moveTo(px, py - 9); cx.lineTo(px - 8, py); cx.lineTo(px, py + 9); cx.fill();
      cx.fillStyle = '#ffffff'; cx.fillRect(px, py - 9, 1, 18); cx.fillRect(px - 8, py, 16, 1);
      cx.fillStyle = '#3d72c4';
      for (let j = 0; j < 4; j++) cx.fillRect(px - 1 + Math.round(Math.sin(ts / 150 + j) * 2), py - 13 - j * 4, 3, 2);
    }
    function cohete(px, py, ts) {
      cx.fillStyle = (Math.floor(ts / 60) % 2) ? '#ffd44a' : '#ff8a3c'; cx.fillRect(px - 2, py - 14, 4, 5);
      cx.fillStyle = '#d6343f'; cx.fillRect(px - 3, py - 9, 6, 11);
      cx.fillStyle = '#ffffff'; cx.fillRect(px - 3, py - 4, 6, 2);
      cx.fillStyle = '#f3d27a'; cx.beginPath(); cx.moveTo(px - 3, py + 2); cx.lineTo(px + 3, py + 2); cx.lineTo(px, py + 7); cx.fill();
    }
    function gorrito(px, py, ts) {
      cx.fillStyle = `rgba(255,255,255,${.3 + Math.sin(ts / 140) * .15})`; cx.beginPath(); cx.arc(px, py, 11, 0, 7); cx.fill();
      cx.fillStyle = '#d62c38'; cx.beginPath(); cx.moveTo(px - 7, py + 3); cx.lineTo(px + 1, py - 8); cx.lineTo(px + 7, py + 3); cx.fill();
      cx.fillStyle = '#ffffff'; cx.fillRect(px - 8, py + 2, 16, 4); cx.fillRect(px + 2, py - 10, 4, 4);
    }
    function estrella(px, py, ts, r = 8) {
      cx.fillStyle = `rgba(255,220,90,${.35 + Math.sin(ts / 110) * .2})`; cx.beginPath(); cx.arc(px, py, r + 4, 0, 7); cx.fill();
      cx.fillStyle = '#ffd23f'; cx.beginPath();
      for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? r * .45 : r; cx.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); }
      cx.fill();
    }
    function fondo(ts) {
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, F.cielo[0]); g.addColorStop(1, F.cielo[1]);
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      if (fase === 0) {
        cx.fillStyle = 'rgba(255,230,140,.4)'; cx.beginPath(); cx.arc(150, 30, 18, 0, 7); cx.fill();
        cx.fillStyle = '#ffd95a'; cx.beginPath(); cx.arc(150, 30, 11, 0, 7); cx.fill();
      } else if (fase === 1) {
        cx.fillStyle = 'rgba(255,190,110,.45)'; cx.beginPath(); cx.arc(40, H - 30, 34, 0, 7); cx.fill();
        cx.fillStyle = '#ffb84a'; cx.beginPath(); cx.arc(40, H - 30, 22, 0, 7); cx.fill();
      } else {
        cx.fillStyle = '#fff'; for (const [sx, sy, s] of estrellas) if ((Math.floor(ts / 400) + sx) % 7 > 0) cx.fillRect(Math.round(sx), Math.round(sy), s, s);
        cx.fillStyle = '#fff4c8'; cx.beginPath(); cx.arc(148, 30, 11, 0, 7); cx.fill();
        cx.fillStyle = F.cielo[0]; cx.beginPath(); cx.arc(153, 26, 10, 0, 7); cx.fill();
        if (Math.random() < .02) fuegos.push({ x: azar(20, W - 20), y: azar(30, 120), t: 0, c: ['#ff6e8a', '#ffd44a', '#7ee0a0', '#8fb8ff'][Math.floor(Math.random() * 4)] });
        for (const fw of fuegos) {
          const r = 4 + fw.t * 26; cx.fillStyle = fw.c; cx.globalAlpha = Math.max(0, 1 - fw.t);
          for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5; cx.fillRect(Math.round(fw.x + Math.cos(a) * r), Math.round(fw.y + Math.sin(a) * r), 2, 2); }
          cx.globalAlpha = 1;
        }
      }
      cx.fillStyle = F.nube;
      for (const n of nubes) {
        const ny = ((n.y + recorrido * .4) % (H + 30)) - 20;
        cx.fillRect(n.x, Math.round(ny), n.s * 1.6, n.s * .4); cx.fillRect(n.x + n.s * .3, Math.round(ny - n.s * .25), n.s * .7, n.s * .3);
      }
      if (turbo > 0) { cx.fillStyle = 'rgba(255,255,255,.6)'; for (let j = 0; j < 8; j++) cx.fillRect((j * 23 + 7) % W, Math.round((j * 61 + recorrido * 2) % H), 1, 14); }
    }
    function paso(ts) {
      if (!vivo) return;
      if (!antes) antes = ts;
      const dt = Math.min(.05, (ts - antes) / 1000); antes = ts;
      const vel = F.vel * (op.dificil ? 1.15 : 1) * (turbo > 0 ? 1.5 : 1);
      recorrido += vel * dt;
      invul = Math.max(0, invul - dt); turbo = Math.max(0, turbo - dt);
      fuegos = fuegos.filter(fw => (fw.t += dt * .9) < 1);
      if (pausa > 0) pausa -= dt;
      else if ((prox -= dt) <= 0) { prox = F.cada * azar(.85, 1.15); soltar(); }
      x += (CARR[carril] - x) * Math.min(1, dt * 14);
      const nuevos = [];
      for (const it of items) {
        if (it.tipo === 'aviso') { if ((it.t -= dt) <= 0) { it.fuera = true; nuevos.push({ tipo: 'cohete', c: it.c, x: it.x, y: -16, v: 2.3 }); } continue; }
        it.y += vel * it.v * dt;
        if (it.va !== undefined && it.y > 60 && it.y < 130) it.x += (CARR[it.va] - it.x) * Math.min(1, dt * 4);
        if (it.hecho) continue;
        const cerca = Math.abs(it.y - CY) < 15 && Math.abs(it.x - x) < 16;
        const iman = turbo > 0 && it.tipo === 'regalo' && Math.abs(it.y - CY) < 16;
        if (cerca || iman) choque(it);
      }
      items = items.filter(it => !it.fuera && it.y < H + 24).concat(nuevos);
      chispas = chispas.filter(c => (c.t -= dt) > 0);
      // dibujo
      fondo(ts);
      for (const it of items) {
        const px = Math.round(it.x), py = Math.round(it.y);
        if (it.tipo === 'regalo') dibAdorno(cx, adornos, 19, px, py, 16);
        else if (it.tipo === 'gaviota') gaviota(px, py, ts, it.f);
        else if (it.tipo === 'volantin') volantin(px, py, ts);
        else if (it.tipo === 'cohete') cohete(px, py, ts);
        else if (it.tipo === 'gorro') gorrito(px, py, ts);
        else if (it.tipo === 'estrella') estrella(px, py, ts);
        else if (it.tipo === 'aviso' && Math.floor(ts / 120) % 2) {
          cx.fillStyle = '#ffd44a'; cx.beginPath(); cx.arc(px, py, 7, 0, 7); cx.fill();
          cx.fillStyle = '#c8231c'; cx.fillRect(px - 1, py - 4, 3, 5); cx.fillRect(px - 1, py + 2, 3, 2);
        }
      }
      if (!(invul > 0 && Math.floor(ts / 90) % 2)) {
        if (turbo > 0) { cx.fillStyle = 'rgba(255,226,110,.55)'; for (let j = 0; j < 5; j++) cx.fillRect(Math.round(x - 10 + j * 5), AY + 10 + (j % 2) * 3, 2, 6 + (Math.floor(ts / 60) + j) % 4); }
        dibAle(cx, duende, 2, Math.floor(ts / 90) % 12, x, AY + 1, .42, false);
        cx.fillStyle = '#c8343f'; cx.fillRect(Math.round(x - 15), AY - 3, 30, 9);
        cx.fillStyle = '#e65a63'; cx.fillRect(Math.round(x - 15), AY - 3, 30, 2);
        cx.fillStyle = '#f3d27a'; cx.fillRect(Math.round(x - 17), AY + 8, 34, 2); cx.fillRect(Math.round(x + 15), AY, 2, 9); cx.fillRect(Math.round(x - 17), AY + 3, 2, 6);
        if (escudo) { cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(x, CY - 2, 22, 0, 7); cx.stroke(); }
      }
      cx.font = 'bold 11px sans-serif'; cx.textAlign = 'center';
      for (const c of chispas) {
        cx.fillStyle = 'rgba(30,20,40,.55)'; cx.fillText(c.txt, c.x + 1, c.y - (0.9 - c.t) * 30 + 1);
        cx.fillStyle = c.c; cx.fillText(c.txt, c.x, c.y - (0.9 - c.t) * 30);
      }
      hud.izq.textContent = `🎁 ${Math.min(puntos, F.meta)} / ${F.meta}`;
      hud.fz.textContent = `Fase ${fase + 1}/3`;
      hud.der.textContent = '❤️'.repeat(Math.max(0, vidas)) + '🤍'.repeat(3 - Math.max(0, vidas)) + (escudo ? ' 🎅' : '');
      hud.barra.style.width = `${Math.min(100, puntos / F.meta * 100)}%`;
      if (vidas <= 0) return terminar(false);
      if (pausa <= 0 && puntos >= F.meta) {
        if (fase < 2) empezar(fase + 1);
        else return terminar(true);
      }
      raf = requestAnimationFrame(paso);
    }
    Promise.all([cargar(DISF + 'duende-ayudante.png?v=2'), cargar(R + 'adornos.png' + V)]).then(([a, b]) => {
      duende = a; adornos = b;
      if (vivo) { empezar(fase, true); raf = requestAnimationFrame(paso); }
    });
    return () => { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', tecla); };
  }

  /* ---------- 3. Envuelve los regalos: 4 opciones → 6 parecidísimos → la cinta del taller ---------- */
  function regalos(caja, op, fin) {
    const clave = claveDe('regalos', op.dificil);
    const FASES = [
      { rondas: 4, n: 4, tiempo: 30, sub: 'Toca el regalo igualito al que pide Alejandro 🎁' },
      { rondas: 4, n: 6, tiempo: 36, sub: '¡Ahora son 6 y se parecen muchísimo! 🧐' },
      { rondas: 3, n: 7, tiempo: 40, cinta: true, sub: 'Los regalos pasan por la cinta del taller: ¡atrápalo al pasar! 🏃' },
    ];
    const PAPEL = [['rojo', '#d6343f'], ['verde', '#2f8c5a'], ['azul', '#3d72c4'], ['morado', '#8c4fb0']];
    const DISENO = ['rayas', 'lunares', 'estrellas'];
    const CINTA = [['dorada', '#f3d27a'], ['blanca', '#ffffff'], ['rosada', '#ff9db0']];
    let fase = faseInicial(op, clave), F = FASES[fase];
    const hud = cabecera(caja, `🎁 0 / ${F.rondas}`, `⏱ ${mmss(F.tiempo)}`);
    caja.insertAdjacentHTML('beforeend', '<div class="tj-pedido"><span>Alejandro necesita uno así:</span><div class="tj-regalo-caja"></div></div><div class="tj-zona"></div>');
    const pedidoEl = caja.querySelector('.tj-regalo-caja'), zona = caja.querySelector('.tj-zona');
    const html = r => `<span class="tj-regalo" data-d="${DISENO[r[1]]}" style="--p:${PAPEL[r[0]][1]};--c:${CINTA[r[2]][1]}"></span>`;
    // los que se diferencian del pedido en una sola cosa (papel, diseño o cinta)
    const vecinos = a => { const out = []; [4, 3, 3].forEach((n, k) => { for (let v = 0; v < n; v++) if (v !== a[k]) { const r = [...a]; r[k] = v; out.push(r); } }); return out; };
    let puntos = 0, limite = 0, vivo = true, actual, espera = false;
    function ronda() {
      actual = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 3), Math.floor(Math.random() * 3)];
      const v = mezclar(vecinos(actual));
      const otras = fase === 0 ? [0, 1, 2].map(k => v.find(r => r[k] !== actual[k])) : v.slice(0, F.n - 1);
      const opciones = mezclar([actual, ...otras]);
      pedidoEl.innerHTML = html(actual);
      const cont = document.createElement('div');
      let pista = cont;
      if (F.cinta) {
        cont.className = 'tj-cinta'; pista = document.createElement('div'); pista.className = 'tj-pista';
        pista.style.setProperty('--dur', `${op.dificil ? 10 : 12}s`); cont.append(pista);
      } else cont.className = 'tj-opciones' + (F.n > 4 ? ' seis' : '');
      (F.cinta ? [...opciones, ...opciones] : opciones).forEach(r => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tj-opcion';
        b.innerHTML = html(r); b.setAttribute('aria-label', `Regalo ${PAPEL[r[0]][0]} con ${DISENO[r[1]]} y cinta ${CINTA[r[2]][0]}`);
        b.onclick = () => {
          if (!vivo || espera) return;
          if (r.join() === actual.join()) {
            puntos++; b.classList.add('tj-bien'); espera = true; pintarHud();
            setTimeout(() => {
              espera = false;
              if (!vivo) return;
              if (puntos < F.rondas) ronda();
              else if (fase < 2) empezar(fase + 1);
              else terminar(true);
            }, 320);
          } else { limite -= 3000; sacudir(b); vibra(); pintarHud(); }
        };
        pista.append(b);
      });
      zona.replaceChildren(cont);
    }
    function pintarHud() {
      hud.izq.textContent = `🎁 ${puntos} / ${F.rondas}`;
      hud.fz.textContent = `Fase ${fase + 1}/3`;
      hud.barra.style.width = `${puntos / F.rondas * 100}%`;
      hud.der.textContent = `⏱ ${mmss((limite - Date.now()) / 1000)}`;
    }
    function empezar(i, retoma) {
      fase = i; F = FASES[i]; llegada[clave] = i; puntos = 0;
      limite = Date.now() + (F.tiempo + 2) * 1000;   // +2 s mientras se lee el cartel
      anunciar(caja, i, F.sub, retoma);
      ronda(); pintarHud();
    }
    const reloj = setInterval(() => {
      if (!vivo) return;
      pintarHud();
      if (limite - Date.now() <= 0) terminar(false);
    }, 200);
    function terminar(g) { if (!vivo) return; vivo = false; clearInterval(reloj); if (g) delete llegada[clave]; fin(g); }
    empezar(fase, true);
    return () => { vivo = false; clearInterval(reloj); };
  }

  /* ---------- 4. Memorice navideño: 4, 6 y 8 pares (al empezar se ven un ratito) ---------- */
  function memorice(caja, op, fin) {
    const clave = claveDe('memorice', op.dificil), TODOS = [0, 2, 7, 8, 16, 23, 4, 18];
    const FASES = [
      { pares: 4, tiempo: 45, mira: 1700, sub: 'Mira bien dónde está cada adorno… 👀' },
      { pares: 6, tiempo: 70, mira: 1600, sub: '¡Ahora son 6 pares! Cada par te regala +2 segundos ⏱' },
      { pares: 8, tiempo: 100, mira: 1500, sub: '¡8 pares! La última, mamá 💪' },
    ];
    let fase = faseInicial(op, clave), F = FASES[fase];
    const hud = cabecera(caja, `🧩 0 / ${F.pares}`, `⏱ ${mmss(F.tiempo)}`);
    caja.insertAdjacentHTML('beforeend', '<div class="tj-cartas"></div>');
    const mesa = caja.querySelector('.tj-cartas');
    let abiertas = [], pares = 0, vivo = true, ocupado = true, limite = 0;
    const nombre = a => (typeof ADORNOS_TALLER !== 'undefined' ? ADORNOS_TALLER[a] : String(a));
    function carta(a) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tj-carta'; b.dataset.a = a;
      b.setAttribute('aria-label', 'Carta boca abajo');
      b.innerHTML = `<span class="tj-dorso" aria-hidden="true">🦀</span><span class="tj-cara"><i class="tl-ad" style="--i:${a}"></i></span>`;
      b.onclick = () => {
        if (!vivo || ocupado || b.classList.contains('vuelta')) return;
        b.classList.add('vuelta'); b.setAttribute('aria-label', 'Carta ' + nombre(a));
        abiertas.push(b);
        if (abiertas.length < 2) return;
        const [p, q] = abiertas; abiertas = [];
        if (p.dataset.a === q.dataset.a) {
          p.classList.add('par'); q.classList.add('par'); pares++; limite += 2000; pintarHud();
          if (pares === F.pares) {
            ocupado = true;
            setTimeout(() => { if (!vivo) return; if (fase < 2) empezar(fase + 1); else terminar(true); }, 700);
          }
        } else {
          ocupado = true;
          setTimeout(() => {
            p.classList.remove('vuelta'); q.classList.remove('vuelta');
            p.setAttribute('aria-label', 'Carta boca abajo'); q.setAttribute('aria-label', 'Carta boca abajo');
            ocupado = false;
          }, 800);
        }
      };
      return b;
    }
    function pintarHud() {
      hud.izq.textContent = `🧩 ${pares} / ${F.pares}`;
      hud.fz.textContent = `Fase ${fase + 1}/3`;
      hud.barra.style.width = `${pares / F.pares * 100}%`;
      hud.der.textContent = `⏱ ${mmss(limite ? (limite - Date.now()) / 1000 : F.tiempo)}`;
    }
    function empezar(i, retoma) {
      fase = i; F = FASES[i]; llegada[clave] = i; pares = 0; abiertas = []; ocupado = true; limite = 0;
      const ads = mezclar([...TODOS]).slice(0, F.pares);
      mesa.className = `tj-cartas n${F.pares * 2}`;
      mesa.replaceChildren(...mezclar([...ads, ...ads]).map(carta));
      anunciar(caja, i, F.sub, retoma);
      pintarHud();
      // vistazo: se dan vuelta todas un ratito y vuelven a taparse
      setTimeout(() => {
        if (!vivo) return;
        mesa.querySelectorAll('.tj-carta').forEach(b => b.classList.add('vuelta'));
        setTimeout(() => {
          if (!vivo) return;
          mesa.querySelectorAll('.tj-carta').forEach(b => b.classList.remove('vuelta'));
          ocupado = false; limite = Date.now() + F.tiempo * 1000;
        }, F.mira);
      }, 1900);
    }
    const reloj = setInterval(() => {
      if (!vivo || !limite) return;
      pintarHud();
      if (limite - Date.now() <= 0) terminar(false);
    }, 200);
    function terminar(g) { if (!vivo) return; vivo = false; clearInterval(reloj); if (g) delete llegada[clave]; fin(g); }
    empezar(fase, true);
    return () => { vivo = false; clearInterval(reloj); };
  }

  /* ---------- 5. Arma el árbol: 4 piezas → 9 piezas → bonus: la postal de la U (tocar dos piezas las cambia) ---------- */
  function arbol(caja, op, fin) {
    const clave = claveDe('arbol', op.dificil);
    const FASES = [
      { c: 2, f: 2, img: 'arbol', tiempo: 40, sub: 'Para calentar: solo 4 piezas 🎄' },
      { c: 3, f: 3, img: 'arbol', tiempo: 90, sub: 'Ahora el arbolito en 9 piezas 🧩' },
      { c: 4, f: 3, img: 'udec', tiempo: 150, sub: 'Bonus: ¡arma la postal de la U en verano! ☀️' },
    ];
    let fase = faseInicial(op, clave), F = FASES[fase];
    const hud = cabecera(caja, '✨ 0 / 4', `⏱ ${mmss(F.tiempo)}`);
    caja.insertAdjacentHTML('beforeend', '<div class="tj-puzzle"><div class="tj-piezas"></div><div class="tj-modelo"><span>Así debe quedar</span><img alt=""></div></div><p class="tj-ayuda">Toca dos piezas para cambiarlas de lugar</p>');
    const piezas = caja.querySelector('.tj-piezas'), modelo = caja.querySelector('.tj-modelo img');
    let vivo = true, orden = [], elegida = null, limite = 0, listo = false;
    const IMG = {};
    const bien = () => orden.filter((v, i) => v === i).length;
    function pintarHud() {
      hud.izq.textContent = `✨ ${bien()} / ${orden.length} en su lugar`;
      hud.fz.textContent = `Fase ${fase + 1}/3`;
      hud.barra.style.width = `${orden.length ? bien() / orden.length * 100 : 0}%`;
      hud.der.textContent = `⏱ ${mmss(limite ? (limite - Date.now()) / 1000 : F.tiempo)}`;
    }
    function pintar() {
      piezas.replaceChildren();
      orden.forEach((p, lugar) => {
        const b = document.createElement('button'); b.type = 'button';
        b.className = 'tj-pieza' + (elegida === lugar ? ' elegida' : '') + (p === lugar ? ' bien' : '');
        b.style.backgroundImage = `url(${IMG[F.img].url})`;
        b.style.backgroundSize = `${F.c * 100}% ${F.f * 100}%`;
        b.style.backgroundPosition = `${(p % F.c) / (F.c - 1) * 100}% ${Math.floor(p / F.c) / (F.f - 1) * 100}%`;
        b.setAttribute('aria-label', `Pieza ${p + 1} en el lugar ${lugar + 1}`);
        b.onclick = () => {
          if (!vivo || listo) return;
          if (elegida === null) { elegida = lugar; pintar(); return; }
          if (elegida !== lugar) [orden[elegida], orden[lugar]] = [orden[lugar], orden[elegida]];
          elegida = null; pintar(); pintarHud();
          if (bien() === orden.length) {
            listo = true; piezas.classList.add('lista');
            setTimeout(() => { if (!vivo) return; if (fase < 2) empezar(fase + 1); else terminar(true); }, 900);
          }
        };
        piezas.append(b);
      });
    }
    function empezar(i, retoma) {
      fase = i; F = FASES[i]; llegada[clave] = i; elegida = null; listo = false;
      const n = F.c * F.f, im = IMG[F.img];
      do { orden = mezclar([...Array(n).keys()]); } while (orden.filter((v, j) => v === j).length > (n > 4 ? 1 : 0));
      piezas.classList.remove('lista');
      piezas.style.gridTemplateColumns = `repeat(${F.c},1fr)`;
      piezas.style.gridTemplateRows = `repeat(${F.f},1fr)`;
      piezas.style.aspectRatio = `${im.w}/${im.h}`;
      piezas.classList.toggle('ancha', im.w > im.h);
      modelo.src = im.url; modelo.classList.toggle('ancha', im.w > im.h);
      limite = Date.now() + (F.tiempo + 2) * 1000;
      anunciar(caja, i, F.sub, retoma);
      pintar(); pintarHud();
    }
    const reloj = setInterval(() => {
      if (!vivo || !limite || listo) return;
      pintarHud();
      if (limite - Date.now() <= 0) terminar(false);
    }, 200);
    function terminar(g) { if (!vivo) return; vivo = false; clearInterval(reloj); if (g) delete llegada[clave]; fin(g); }
    Promise.all([cargar(R + 'arbol-encendido.png' + V), cargar(R + 'adornos.png' + V), cargar(R + 'postal-udec.png' + V)]).then(([a, ad, u]) => {
      if (!vivo) return;
      // el arbolito con todos sus adornos, en una noche de verano
      const c = document.createElement('canvas'); c.width = 120; c.height = 156;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const g = x.createLinearGradient(0, 0, 0, 156); g.addColorStop(0, '#2c2a5c'); g.addColorStop(1, '#5a4a8c');
      x.fillStyle = g; x.fillRect(0, 0, 120, 156);
      x.fillStyle = '#fff'; for (let k = 0; k < 40; k++) x.fillRect((k * 37) % 120, (k * 53) % 150, 1, 1);
      if (a) x.drawImage(a, 0, 0);
      SLOTS_ARBOL.forEach(([sx, sy], i) => dibAdorno(x, ad, i, sx, sy, i === 23 ? 18 : 16));
      IMG.arbol = { url: c.toDataURL(), w: 120, h: 156 };
      IMG.udec = u ? { url: u.src, w: u.naturalWidth || 256, h: u.naturalHeight || 144 } : IMG.arbol;
      empezar(fase, true);
    });
    return () => { vivo = false; clearInterval(reloj); };
  }

  /* ---------- 6. Carrera a Nochebuena: Alejandro corre por la playa hasta la casa (solo en la sala de juegos) ----------
     Toca (o barra espaciadora) para saltar; en el aire puedes saltar una vez más. Cada fase termina al llegar a la meta. */
  function carrera(caja, op, fin) {
    const W = 240, H = 150, SUELO = 128, AX = 46, clave = claveDe('carrera', op.dificil);
    const FASES = [
      { vel: 82, cada: [1.25, 2], obst: ['castillo', 'pelota'], largo: 22, cielo: ['#6fc3f2', '#e4f5ff'], mar: '#4b9fd6',
        sub: 'Playa de día ☀️ Toca para saltar los castillos y las pelotas' },
      { vel: 96, cada: [1.05, 1.8], obst: ['castillo', 'pelota', 'gaviota'], largo: 24, cielo: ['#ff9f7f', '#ffe0a8'], mar: '#5a8fc8',
        sub: 'Atardecer 🌅 Cuidado con las gaviotas: pasa por abajo o haz doble salto' },
      { vel: 110, cada: [.95, 1.6], obst: ['castillo', 'pelota', 'gaviota', 'ola'], largo: 26, cielo: ['#171b48', '#45367c'], mar: '#2c3f7a',
        sub: 'Nochebuena 🎆 ¡Ya casi llegas a casa! Las olas son anchas: salta a tiempo' },
    ];
    const TAM = { castillo: [16, 13], pelota: [12, 12], ola: [30, 9], gaviota: [16, 8] };
    let fase = faseInicial(op, clave), F = FASES[fase];
    const hud = cabecera(caja, '🎁 0', '❤️❤️❤️');
    const [cv, cx] = lienzo(caja, W, H);
    caja.insertAdjacentHTML('beforeend', '<p class="tj-ayuda">Toca la pantalla para saltar · en el aire puedes saltar otra vez · junta regalos 🎁 y corazones ❤️</p>');
    let y = 0, vy = 0, saltos = 0, items = [], chispas = [], fuegos = [], puntos = 0, vidas = 3, invul = 0, corrido = 0, avance = 0;
    let antes = 0, prox = 1, pausa = 0, vivo = true, raf = 0, ale = null, adornos = null;
    const estrellas = Array.from({ length: 30 }, () => [azar(0, W), azar(0, 80), Math.random() < .3 ? 2 : 1]);
    function saltar(e) {
      if (e && e.type === 'keydown') { if (e.key !== ' ' && e.key !== 'ArrowUp') return; e.preventDefault(); }
      if (!vivo || saltos >= 2) return;
      vy = saltos ? 160 : 186; saltos++;
    }
    cv.addEventListener('pointerdown', saltar); document.addEventListener('keydown', saltar);
    function terminar(g) {
      if (!vivo) return;
      vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', saltar);
      if (g) delete llegada[clave];
      fin(g);
    }
    function empezar(i, retoma) {
      fase = i; F = FASES[i]; llegada[clave] = i;
      items = []; pausa = 2; prox = 1; avance = 0;
      if (!retoma) vidas = Math.min(3, vidas + 1);
      anunciar(caja, i, F.sub, retoma);
    }
    const chispa = (txt, c) => chispas.push({ x: AX + 10, y: SUELO - y - 30, t: .9, txt, c });
    function soltar() {
      const tipo = F.obst[Math.floor(Math.random() * F.obst.length)], [w, h] = TAM[tipo];
      items.push({ tipo, x: W + 20, w, h, alto: tipo === 'gaviota' ? azar(24, 30) : 0, f: Math.random() * 6 });
      const r = Math.random();
      if (r < .55) items.push({ tipo: 'regalo', x: W + 20 + azar(40, 70), w: 12, h: 12, alto: azar(6, 46) });
      else if (r < .62 && fase > 0 && vidas < 3) items.push({ tipo: 'corazon', x: W + 60, w: 10, h: 10, alto: azar(20, 40) });
    }
    // dibujitos
    function castillo(px) {
      const b = SUELO;
      cx.fillStyle = '#d9b06a'; cx.fillRect(px - 8, b - 9, 16, 9); cx.fillRect(px - 5, b - 13, 10, 4);
      cx.fillStyle = '#f0d08e'; cx.fillRect(px - 8, b - 9, 16, 2); cx.fillRect(px - 8, b - 11, 3, 2); cx.fillRect(px + 5, b - 11, 3, 2);
      cx.fillStyle = '#a77c3e'; cx.fillRect(px - 1, b - 5, 3, 5);
      cx.fillStyle = '#e0323c'; cx.fillRect(px, b - 19, 1, 6); cx.fillRect(px + 1, b - 19, 4, 3);
    }
    function pelota(px, ts) {
      const b = SUELO - 6 - Math.abs(Math.sin(ts / 160)) * 3;
      cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(px, b, 6, 0, 7); cx.fill();
      cx.fillStyle = '#e0323c'; cx.beginPath(); cx.arc(px, b, 6, Math.PI * .1, Math.PI * .5); cx.lineTo(px, b); cx.fill();
      cx.fillStyle = '#3d72c4'; cx.beginPath(); cx.arc(px, b, 6, Math.PI * .9, Math.PI * 1.3); cx.lineTo(px, b); cx.fill();
      cx.fillStyle = '#ffd44a'; cx.beginPath(); cx.arc(px, b, 6, Math.PI * 1.5, Math.PI * 1.9); cx.lineTo(px, b); cx.fill();
    }
    function ola(px, ts) {
      const b = SUELO;
      cx.fillStyle = '#5ab6e8'; cx.beginPath(); cx.moveTo(px - 15, b); cx.quadraticCurveTo(px - 4, b - 16, px + 15, b - 6); cx.lineTo(px + 15, b); cx.fill();
      cx.fillStyle = '#ffffff';
      for (let j = 0; j < 6; j++) cx.fillRect(Math.round(px - 10 + j * 4), Math.round(b - 9 - Math.sin(j / 2 + ts / 120) * 2 - (j < 3 ? j : 5 - j) * 1.5), 3, 2);
    }
    function gaviota(px, py, ts, f) {
      const arriba = Math.sin(ts / 90 + f) > 0;
      cx.fillStyle = '#7d8799';
      for (let j = 0; j < 7; j++) { const dy = arriba ? -1 - (j >> 1) : (j / 3 | 0); cx.fillRect(px - 4 - j, py + dy, 2, 2); cx.fillRect(px + 2 + j, py + dy, 2, 2); }
      cx.fillStyle = '#ffffff'; cx.fillRect(px - 5, py - 2, 10, 5);
      cx.fillStyle = '#f2a33a'; cx.fillRect(px - 8, py, 3, 2);
      cx.fillStyle = '#222'; cx.fillRect(px - 3, py - 1, 1, 1);
    }
    function corazon(px, py) {
      cx.fillStyle = '#e8505a';
      ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'].forEach((fila, r) => [...fila].forEach((v, k) => { if (v === '1') cx.fillRect(px - 4 + k, py - 3 + r, 1, 1); }));
    }
    function palmera(x, ts) {
      const b = 112;
      cx.fillStyle = '#7a5a3a'; for (let i = 0; i < 34; i += 3) cx.fillRect(Math.round(x + Math.sin(i / 12) * 2), b - i - 3, 3, 3);
      cx.fillStyle = fase === 2 ? '#24405a' : '#3e8c4a';
      const tx = x + 1, ty = b - 36, mece = Math.sin(ts / 700) * 1.5;
      for (const a of [-2.8, -2.2, -1.5, -.9, -.3, .3]) for (let j = 0; j < 12; j += 2) cx.fillRect(Math.round(tx + Math.cos(a) * j + mece), Math.round(ty + Math.sin(a) * j * .6 + j * j * .05), 3, 2);
    }
    function fondo(ts) {
      const g = cx.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, F.cielo[0]); g.addColorStop(1, F.cielo[1]);
      cx.fillStyle = g; cx.fillRect(0, 0, W, 100);
      if (fase === 0) { cx.fillStyle = 'rgba(255,230,140,.4)'; cx.beginPath(); cx.arc(200, 26, 16, 0, 7); cx.fill(); cx.fillStyle = '#ffd95a'; cx.beginPath(); cx.arc(200, 26, 10, 0, 7); cx.fill(); }
      else if (fase === 1) { cx.fillStyle = '#ffb84a'; cx.beginPath(); cx.arc(186, 92, 18, 0, 7); cx.fill(); }
      else {
        cx.fillStyle = '#fff'; for (const [sx, sy, s] of estrellas) if ((Math.floor(ts / 400) + sx) % 7 > 0) cx.fillRect(Math.round(sx), Math.round(sy), s, s);
        cx.fillStyle = '#fff4c8'; cx.beginPath(); cx.arc(200, 24, 9, 0, 7); cx.fill(); cx.fillStyle = F.cielo[0]; cx.beginPath(); cx.arc(204, 21, 8, 0, 7); cx.fill();
        if (Math.random() < .03) fuegos.push({ x: azar(20, W - 20), y: azar(14, 70), t: 0, c: ['#ff6e8a', '#ffd44a', '#7ee0a0', '#8fb8ff'][Math.floor(Math.random() * 4)] });
        for (const fw of fuegos) {
          const r = 3 + fw.t * 20; cx.fillStyle = fw.c; cx.globalAlpha = Math.max(0, 1 - fw.t);
          for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5; cx.fillRect(Math.round(fw.x + Math.cos(a) * r), Math.round(fw.y + Math.sin(a) * r), 2, 2); }
          cx.globalAlpha = 1;
        }
      }
      // cerros lejanos, mar y arena
      cx.fillStyle = fase === 2 ? '#2a2c5c' : fase === 1 ? '#c07a7a' : '#8fc0a0';
      for (let k = 0; k < 4; k++) { const hx = ((k * 90 - corrido * .15) % 360 + 360) % 360 - 60; cx.beginPath(); cx.moveTo(hx, 100); cx.quadraticCurveTo(hx + 45, 70, hx + 90, 100); cx.fill(); }
      cx.fillStyle = F.mar; cx.fillRect(0, 98, W, 16);
      cx.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 10; k++) cx.fillRect(Math.round(((k * 31 - corrido * .3) % W + W) % W), 102 + (k % 3) * 4, 5, 1);
      for (let k = 0; k < 3; k++) palmera(((k * 110 - corrido * .6) % 330 + 330) % 330 - 30, ts);
      cx.fillStyle = fase === 2 ? '#b8a37a' : '#f1d79a'; cx.fillRect(0, 112, W, H - 112);
      cx.fillStyle = fase === 2 ? '#a38f68' : '#e2c27e'; for (let k = 0; k < 16; k++) cx.fillRect(Math.round(((k * 17 - corrido) % W + W) % W), 118 + (k % 4) * 7, 2, 1);
      cx.fillStyle = 'rgba(0,0,0,.08)'; cx.fillRect(0, SUELO, W, 1);
      // la casa aparece al final de la fase 3
      if (fase === 2 && avance > .82) {
        const hx = W + 30 - (avance - .82) / .18 * 110;
        cx.fillStyle = '#f6e6c8'; cx.fillRect(hx, SUELO - 30, 34, 30); cx.fillStyle = '#c8343f'; cx.beginPath(); cx.moveTo(hx - 4, SUELO - 30); cx.lineTo(hx + 17, SUELO - 46); cx.lineTo(hx + 38, SUELO - 30); cx.fill();
        cx.fillStyle = '#ffd44a'; cx.fillRect(hx + 6, SUELO - 22, 7, 7); cx.fillStyle = '#7a4a2a'; cx.fillRect(hx + 20, SUELO - 16, 8, 16);
        cx.fillStyle = '#ff5a5a'; for (let k = 0; k < 6; k++) { cx.fillStyle = ['#ff5a5a', '#ffd44a', '#7ee0a0'][k % 3]; cx.fillRect(hx + k * 6, SUELO - 31, 2, 2); }
      }
    }
    function choca(it) {
      const [w, h] = [it.w, it.h], oy = it.tipo === 'gaviota' ? it.alto : it.alto || 0;
      const ax0 = AX - 7, ax1 = AX + 7, ay0 = y + 2, ay1 = y + 17;   // alturas sobre el suelo
      return it.x - w / 2 < ax1 && it.x + w / 2 > ax0 && oy < ay1 && oy + h > ay0;
    }
    function paso(ts) {
      if (!vivo) return;
      if (!antes) antes = ts;
      const dt = Math.min(.05, (ts - antes) / 1000); antes = ts;
      const vel = F.vel * (op.dificil ? 1.12 : 1);
      corrido += vel * dt; invul = Math.max(0, invul - dt);
      fuegos = fuegos.filter(fw => (fw.t += dt * .9) < 1);
      if (saltos || y > 0) { y += vy * dt; vy -= 500 * dt; if (y <= 0) { y = 0; vy = 0; saltos = 0; } }
      if (pausa > 0) pausa -= dt;
      else {
        avance = Math.min(1, avance + dt / F.largo);
        if ((prox -= dt) <= 0 && avance < .9) { prox = azar(...F.cada); soltar(); }
      }
      for (const it of items) {
        it.x -= vel * dt;
        if (it.hecho || !choca(it)) continue;
        if (it.tipo === 'regalo') { it.hecho = it.fuera = true; puntos++; chispa('+1', '#fff3a0'); continue; }
        if (it.tipo === 'corazon') { it.hecho = it.fuera = true; vidas = Math.min(3, vidas + 1); chispa('+❤️', '#ffd2d2'); continue; }
        if (invul > 0) continue;
        it.hecho = true; vidas--; invul = 1.2; vibra(); chispa('¡Auch!', '#ff9a9a');
      }
      items = items.filter(it => !it.fuera && it.x > -30);
      chispas = chispas.filter(c => (c.t -= dt) > 0);
      // dibujo
      fondo(ts);
      for (const it of items) {
        const px = Math.round(it.x);
        if (it.tipo === 'castillo') castillo(px);
        else if (it.tipo === 'pelota') pelota(px, ts);
        else if (it.tipo === 'ola') ola(px, ts);
        else if (it.tipo === 'gaviota') gaviota(px, Math.round(SUELO - it.alto - 4), ts, it.f);
        else if (it.tipo === 'regalo') dibAdorno(cx, adornos, 19, px, Math.round(SUELO - it.alto - 6), 13);
        else if (it.tipo === 'corazon') corazon(px, Math.round(SUELO - it.alto - 5));
      }
      if (!(invul > 0 && Math.floor(ts / 90) % 2)) {
        cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(AX - 7 + Math.min(3, y / 10), SUELO - 1, 14 - Math.min(6, y / 5), 2);
        dibAle(cx, ale, y > 0 ? 0 : 5, Math.floor(ts / 70) % 12, AX, SUELO + 3 - y, .42, false);
      }
      cx.font = 'bold 11px sans-serif'; cx.textAlign = 'center';
      for (const c of chispas) {
        cx.fillStyle = 'rgba(30,20,40,.55)'; cx.fillText(c.txt, c.x + 1, c.y - (0.9 - c.t) * 30 + 1);
        cx.fillStyle = c.c; cx.fillText(c.txt, c.x, c.y - (0.9 - c.t) * 30);
      }
      hud.izq.textContent = `🎁 ${puntos}`;
      hud.fz.textContent = `Fase ${fase + 1}/3`;
      hud.der.textContent = '❤️'.repeat(Math.max(0, vidas)) + '🤍'.repeat(3 - Math.max(0, vidas));
      hud.barra.style.width = `${Math.round(avance * 100)}%`;
      if (vidas <= 0) return terminar(false);
      if (avance >= 1 && !items.some(it => !it.hecho && it.x > AX - 20 && it.tipo !== 'regalo' && it.tipo !== 'corazon')) {
        if (fase < 2) empezar(fase + 1);
        else return terminar(true);
      }
      raf = requestAnimationFrame(paso);
    }
    Promise.all([cargar(DISF + 'sueter-navideno.png?v=2'), cargar(R + 'adornos.png' + V)]).then(([a, b]) => {
      ale = a; adornos = b;
      if (vivo) { empezar(fase, true); raf = requestAnimationFrame(paso); }
    });
    return () => { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', saltar); };
  }

  return {
    cerezas, copos: cerezas, trineo, regalos, memorice, arbol, carrera,
    // fase desde la que partirá el próximo intento (0 = desde el principio)
    faseGuardada: (juego, dificil) => llegada[claveDe(juego, dificil)] || 0,
  };
})();
