/* ============================================================
   MINIJUEGOS DEL TALLER DE ALEJANDRO (diciembre)
   JUEGOS_TALLER[nombre](caja, opciones, fin) dibuja el juego dentro de «caja» y devuelve detener().
   fin(gano) se llama una sola vez. Los usa js/taller.js en las puertitas de tipo 'juego'
   (opciones = la puertita de TALLER en config.js; 'dificil' sube la meta y la velocidad).
   ============================================================ */

// lugares de los adornos en el árbol (pixeles de assets/pixel/taller/arbol.png, 120x156), en el orden de las puertitas;
// el último es la estrella. Salen de propuesta/taller.py (SLOTS), repartidos para que el árbol se vea parejo desde el principio.
const SLOTS_ARBOL = [[60, 26], [50, 80], [32, 104], [46, 56], [74, 116], [60, 68], [84, 86], [36, 128], [70, 38], [21, 116], [70, 80], [74, 56],
  [100, 116], [60, 92], [50, 38], [58, 128], [84, 68], [89, 104], [36, 68], [87, 125], [36, 86], [46, 116], [60, 50], [60, 6]];

const JUEGOS_TALLER = (() => {
  const R = 'assets/pixel/taller/', V = '?v=1';
  const cache = {};
  const cargar = src => cache[src] || (cache[src] = new Promise(ok => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src;
  }));
  const azar = (a, b) => a + Math.random() * (b - a);
  const mezclar = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s)) % 60).padStart(2, '0')}`;
  const sacudir = e => { if (!e) return; e.classList.remove('tj-sacude'); void e.offsetWidth; e.classList.add('tj-sacude'); };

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
    caja.insertAdjacentHTML('beforeend', `<div class="tj-hud"><b class="tj-izq">${izq}</b><b class="tj-der">${der}</b></div><div class="tj-barra"><i></i></div>`);
    return { izq: caja.querySelector('.tj-izq'), der: caja.querySelector('.tj-der'), barra: caja.querySelector('.tj-barra i') };
  }
  // posición del dedo/mouse en coordenadas del lienzo
  const xDe = (cv, e, W) => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };

  /* ---------- 1. Atrapa los copos ---------- */
  function copos(caja, op, fin) {
    const dif = !!op.dificil, META = dif ? 28 : 20, TIEMPO = 30, W = 180, H = 220, SUELO = 198;
    const hud = cabecera(caja, `❄️ 0 / ${META}`, `⏱ ${mmss(TIEMPO)}`);
    const [cv, cx] = lienzo(caja, W, H);
    caja.insertAdjacentHTML('beforeend', '<p class="tj-ayuda">Desliza el dedo para mover a Alejandro · esquiva el carbón</p>');
    const ale = { x: W / 2, meta: W / 2, mira: false };
    let items = [], chispas = [], puntos = 0, t0 = 0, antes = 0, prox = 0, golpe = 0, vivo = true, raf = 0;
    let reno = null, adornos = null;
    const estrellas = Array.from({ length: 26 }, () => [azar(0, W), azar(0, 120), Math.random() < .3 ? 2 : 1]);
    const mover = e => { ale.meta = Math.max(16, Math.min(W - 16, xDe(cv, e, W))); };
    const tecla = e => { if (e.key === 'ArrowLeft') ale.meta = Math.max(16, ale.meta - 26); if (e.key === 'ArrowRight') ale.meta = Math.min(W - 16, ale.meta + 26); };
    cv.addEventListener('pointerdown', mover); cv.addEventListener('pointermove', mover); document.addEventListener('keydown', tecla);
    function terminar(g) { if (!vivo) return; vivo = false; cancelAnimationFrame(raf); fin(g); }
    function paso(ts) {
      if (!vivo) return;
      if (!t0) { t0 = ts; antes = ts; }
      const dt = Math.min(.05, (ts - antes) / 1000); antes = ts;
      const pasado = (ts - t0) / 1000;
      if ((prox -= dt) <= 0) {
        prox = (dif ? .34 : .44) * azar(.7, 1.3);
        items.push({ x: azar(12, W - 12), y: -10, v: dif ? azar(72, 120) : azar(50, 86), carbon: Math.random() < (dif ? .25 : .14), g: azar(0, 6) });
      }
      const dx = ale.meta - ale.x;
      if (Math.abs(dx) > .5) ale.mira = dx < 0;
      ale.x += dx * Math.min(1, dt * 12);
      for (const it of items) {
        it.y += it.v * dt; it.g += dt * 2;
        if (!it.fuera && it.y > SUELO - 44 && it.y < SUELO - 16 && Math.abs(it.x - ale.x) < 17) {
          it.fuera = true;
          if (it.carbon) { puntos = Math.max(0, puntos - 2); golpe = .4; if (typeof vibrar === 'function') vibrar(); chispas.push({ x: it.x, y: it.y, t: .7, txt: '-2', c: '#ff8f8f' }); }
          else { puntos++; chispas.push({ x: it.x, y: it.y, t: .6, txt: '+1', c: '#fff3a0' }); }
        }
      }
      items = items.filter(it => !it.fuera && it.y < H + 12);
      chispas = chispas.filter(c => (c.t -= dt) > 0);
      golpe = Math.max(0, golpe - dt);
      // cielo, luna, estrellas, pinos y nieve del suelo
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141a3e'); g.addColorStop(.65, '#2c3a78'); g.addColorStop(1, '#5a6aa8');
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#fff'; for (const [x, y, s] of estrellas) if ((Math.floor(ts / 400) + x) % 7 > 0) cx.fillRect(Math.round(x), Math.round(y), s, s);
      cx.fillStyle = '#fff4c8'; cx.beginPath(); cx.arc(150, 34, 12, 0, 7); cx.fill();
      cx.fillStyle = '#2c3a78'; cx.beginPath(); cx.arc(155, 30, 11, 0, 7); cx.fill();
      for (const [x, h] of [[12, 40], [30, 28], [160, 46], [176, 30]]) {
        cx.fillStyle = '#1f4c38'; cx.beginPath(); cx.moveTo(x, SUELO - h); cx.lineTo(x - 13, SUELO + 2); cx.lineTo(x + 13, SUELO + 2); cx.fill();
        cx.fillStyle = '#eef4ff'; cx.fillRect(x - 2, SUELO - h, 4, 2);
      }
      cx.fillStyle = '#e6eefc'; cx.fillRect(0, SUELO, W, H - SUELO);
      cx.fillStyle = '#c9d6ee'; for (let x = 0; x < W; x += 9) cx.fillRect(x, SUELO + 6 + (x % 3), 4, 1);
      for (const it of items) {
        if (it.carbon) {
          cx.fillStyle = '#15121a'; cx.fillRect(Math.round(it.x - 6), Math.round(it.y - 5), 12, 10);
          cx.fillStyle = '#2a2630'; cx.fillRect(Math.round(it.x - 5), Math.round(it.y - 4), 10, 8);
          cx.fillStyle = '#6a6470'; cx.fillRect(Math.round(it.x - 3), Math.round(it.y - 3), 2, 2);
        } else dibAdorno(cx, adornos, 8, it.x, it.y, 14);
      }
      const sacudida = golpe > 0 ? Math.round(Math.sin(ts / 25) * 2) : 0;
      const moviendo = Math.abs(dx) > 2;
      dibAle(cx, reno, moviendo ? 5 : 2, Math.floor(ts / 90) % 12, ale.x + sacudida, SUELO + 6, .5, ale.mira);
      cx.font = 'bold 11px sans-serif'; cx.textAlign = 'center';
      for (const c of chispas) { cx.fillStyle = c.c; cx.fillText(c.txt, c.x, c.y - (0.7 - c.t) * 30); }
      hud.izq.textContent = `❄️ ${puntos} / ${META}`;
      hud.der.textContent = `⏱ ${mmss(TIEMPO - pasado)}`;
      hud.barra.style.width = `${Math.min(100, puntos / META * 100)}%`;
      if (puntos >= META) terminar(true);
      else if (pasado >= TIEMPO) terminar(false);
      else raf = requestAnimationFrame(paso);
    }
    Promise.all([cargar('assets/pixel/disfraces/reno.png?v=2'), cargar(R + 'adornos.png' + V)]).then(([a, b]) => {
      reno = a; adornos = b; if (vivo) raf = requestAnimationFrame(paso);
    });
    return () => { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', tecla); };
  }

  /* ---------- 2. Alejandro en trineo ---------- */
  function trineo(caja, op, fin) {
    const META = 12, W = 180, H = 240, CARRILES = [36, 90, 144], ALE_Y = 70;
    const hud = cabecera(caja, `🎁 0 / ${META}`, '❤️❤️❤️');
    const [cv, cx] = lienzo(caja, W, H);
    caja.insertAdjacentHTML('beforeend', '<p class="tj-ayuda">Toca a la izquierda o a la derecha para cambiar de carril</p>');
    let carril = 1, x = CARRILES[1], items = [], puntos = 0, vidas = 3, invul = 0, t0 = 0, antes = 0, prox = .6, vivo = true, raf = 0, recorrido = 0;
    let duende = null, adornos = null;
    const izq = () => { carril = Math.max(0, carril - 1); }, der = () => { carril = Math.min(2, carril + 1); };
    const tocar = e => { (xDe(cv, e, W) < W / 2 ? izq : der)(); };
    const tecla = e => { if (e.key === 'ArrowLeft') izq(); if (e.key === 'ArrowRight') der(); };
    cv.addEventListener('pointerdown', tocar); document.addEventListener('keydown', tecla);
    function terminar(g) { if (!vivo) return; vivo = false; cancelAnimationFrame(raf); fin(g); }
    function pino(px, py) {
      cx.fillStyle = '#1f4c38'; cx.beginPath(); cx.moveTo(px, py - 16); cx.lineTo(px - 10, py + 6); cx.lineTo(px + 10, py + 6); cx.fill();
      cx.fillStyle = '#2f6b4f'; cx.beginPath(); cx.moveTo(px, py - 16); cx.lineTo(px - 10, py + 6); cx.lineTo(px, py + 6); cx.fill();
      cx.fillStyle = '#fff'; cx.fillRect(px - 2, py - 16, 4, 2); cx.fillRect(px - 8, py + 4, 16, 2);
      cx.fillStyle = '#6b4a2c'; cx.fillRect(px - 2, py + 6, 4, 4);
    }
    function paso(ts) {
      if (!vivo) return;
      if (!t0) { t0 = ts; antes = ts; }
      const dt = Math.min(.05, (ts - antes) / 1000); antes = ts;
      const pasado = (ts - t0) / 1000;
      const vel = Math.min(150, 82 + pasado * 3.2);
      recorrido += vel * dt;
      if ((prox -= dt) <= 0) {
        prox = Math.max(.42, .8 - pasado * .012) * azar(.85, 1.15);
        const libres = mezclar([0, 1, 2]);
        const dosPinos = Math.random() < .25;
        items.push({ c: libres[0], y: H + 14, tipo: Math.random() < .45 ? 'regalo' : 'pino' });
        if (dosPinos) items.push({ c: libres[1], y: H + 14, tipo: 'pino' });
      }
      x += (CARRILES[carril] - x) * Math.min(1, dt * 14);
      invul = Math.max(0, invul - dt);
      for (const it of items) {
        it.y -= vel * dt;
        if (!it.fuera && it.c === carril && Math.abs(it.y - ALE_Y) < 13 && Math.abs(x - CARRILES[carril]) < 14) {
          if (it.tipo === 'regalo') { it.fuera = true; puntos++; }
          else if (!invul) { it.fuera = true; vidas--; invul = 1.1; if (typeof vibrar === 'function') vibrar(); }
        }
      }
      items = items.filter(it => !it.fuera && it.y > -24);
      // nieve con huellas del trineo
      cx.fillStyle = '#eef4ff'; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#dbe6f6';
      for (const cxl of CARRILES) for (let y = -(recorrido % 24); y < H; y += 24) cx.fillRect(cxl - 9, Math.round(y), 2, 12), cx.fillRect(cxl + 7, Math.round(y + 6), 2, 12);
      cx.fillStyle = '#c9d6ee';
      for (let k = 0; k < 18; k++) { const yy = ((k * 53 - recorrido) % H + H) % H; cx.fillRect((k * 37) % W, Math.round(yy), 2, 2); }
      for (const it of items) {
        if (it.tipo === 'pino') pino(CARRILES[it.c], it.y);
        else dibAdorno(cx, adornos, 19, CARRILES[it.c], it.y, 16);
      }
      if (!(invul > 0 && Math.floor(ts / 90) % 2)) {
        // trineo y Alejandro duende arriba
        cx.fillStyle = '#8a5530'; cx.fillRect(Math.round(x - 14), ALE_Y - 2, 28, 6);
        cx.fillStyle = '#c8962f'; cx.fillRect(Math.round(x - 16), ALE_Y + 4, 32, 2); cx.fillRect(Math.round(x + 14), ALE_Y, 2, 6);
        dibAle(cx, duende, 2, Math.floor(ts / 90) % 12, x, ALE_Y + 2, .42, false);
      }
      hud.izq.textContent = `🎁 ${puntos} / ${META}`;
      hud.der.textContent = '❤️'.repeat(Math.max(0, vidas)) + '🤍'.repeat(3 - Math.max(0, vidas));
      hud.barra.style.width = `${Math.min(100, puntos / META * 100)}%`;
      if (puntos >= META) terminar(true);
      else if (vidas <= 0) terminar(false);
      else raf = requestAnimationFrame(paso);
    }
    Promise.all([cargar('assets/pixel/disfraces/duende-ayudante.png?v=2'), cargar(R + 'adornos.png' + V)]).then(([a, b]) => {
      duende = a; adornos = b; if (vivo) raf = requestAnimationFrame(paso);
    });
    return () => { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', tecla); };
  }

  /* ---------- 3. Envuelve los regalos (encontrar el igual al pedido) ---------- */
  function regalos(caja, op, fin) {
    const RONDAS = 8, TIEMPO = 45;
    const PAPEL = [['rojo', '#d6343f'], ['verde', '#2f8c5a'], ['azul', '#3d72c4'], ['morado', '#8c4fb0']];
    const DISENO = ['rayas', 'lunares', 'estrellas'];
    const CINTA = [['dorada', '#f3d27a'], ['blanca', '#ffffff'], ['rosada', '#ff9db0']];
    const hud = cabecera(caja, `🎁 0 / ${RONDAS}`, `⏱ ${mmss(TIEMPO)}`);
    caja.insertAdjacentHTML('beforeend', '<div class="tj-pedido"><span>Alejandro necesita uno así:</span><div class="tj-regalo-caja" id="tjPedido"></div></div><div class="tj-opciones"></div>');
    const pedidoEl = caja.querySelector('.tj-regalo-caja'), ops = caja.querySelector('.tj-opciones');
    const html = r => `<span class="tj-regalo" data-d="${DISENO[r[1]]}" style="--p:${PAPEL[r[0]][1]};--c:${CINTA[r[2]][1]}"></span>`;
    let puntos = 0, fin_ = Date.now() + TIEMPO * 1000, vivo = true, actual;
    function ronda() {
      actual = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 3), Math.floor(Math.random() * 3)];
      const vistos = new Set([actual.join()]), opciones = [actual];
      const variar = k => { const r = [...actual]; const n = [4, 3, 3][k]; r[k] = (r[k] + 1 + Math.floor(Math.random() * (n - 1))) % n; return r; };
      let intentos = 0;
      while (opciones.length < 4 && intentos++ < 40) {
        const r = variar(opciones.length - 1 < 3 ? opciones.length - 1 : Math.floor(Math.random() * 3));
        if (!vistos.has(r.join())) { vistos.add(r.join()); opciones.push(r); }
      }
      pedidoEl.innerHTML = html(actual);
      ops.replaceChildren();
      mezclar(opciones).forEach(r => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tj-opcion';
        b.innerHTML = html(r); b.setAttribute('aria-label', `Regalo ${PAPEL[r[0]][0]} con ${DISENO[r[1]]} y cinta ${CINTA[r[2]][0]}`);
        b.onclick = () => {
          if (!vivo) return;
          if (r.join() === actual.join()) {
            puntos++; b.classList.add('tj-bien');
            hud.izq.textContent = `🎁 ${puntos} / ${RONDAS}`; hud.barra.style.width = `${puntos / RONDAS * 100}%`;
            if (puntos >= RONDAS) terminar(true); else setTimeout(() => vivo && ronda(), 260);
          } else { fin_ -= 3000; sacudir(b); if (typeof vibrar === 'function') vibrar(); }
        };
        ops.append(b);
      });
    }
    const reloj = setInterval(() => {
      const quedan = (fin_ - Date.now()) / 1000;
      hud.der.textContent = `⏱ ${mmss(quedan)}`;
      if (quedan <= 0) terminar(false);
    }, 200);
    function terminar(g) { if (!vivo) return; vivo = false; clearInterval(reloj); fin(g); }
    ronda();
    return () => { vivo = false; clearInterval(reloj); };
  }

  /* ---------- 4. Memorice navideño ---------- */
  function memorice(caja, op, fin) {
    const ADS = [0, 2, 7, 8, 16, 23];
    caja.insertAdjacentHTML('beforeend', '<div class="tj-hud"><b class="tj-izq">🧩 0 / 6 pares</b><b class="tj-der">0 intentos</b></div><div class="tj-cartas"></div>');
    const izq = caja.querySelector('.tj-izq'), der = caja.querySelector('.tj-der'), mesa = caja.querySelector('.tj-cartas');
    let abiertas = [], pares = 0, intentos = 0, vivo = true, ocupado = false;
    mezclar([...ADS, ...ADS]).forEach(a => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tj-carta'; b.dataset.a = a;
      b.setAttribute('aria-label', 'Carta boca abajo');
      b.innerHTML = `<span class="tj-dorso" aria-hidden="true">🦀</span><span class="tj-cara"><i class="tl-ad" style="--i:${a}"></i></span>`;
      b.onclick = () => {
        if (!vivo || ocupado || b.classList.contains('vuelta')) return;
        b.classList.add('vuelta'); b.setAttribute('aria-label', 'Carta ' + (typeof ADORNOS_TALLER !== 'undefined' ? ADORNOS_TALLER[a] : a));
        abiertas.push(b);
        if (abiertas.length < 2) return;
        intentos++; der.textContent = `${intentos} intento${intentos === 1 ? '' : 's'}`;
        const [x, y] = abiertas; abiertas = [];
        if (x.dataset.a === y.dataset.a) {
          x.classList.add('par'); y.classList.add('par'); pares++;
          izq.textContent = `🧩 ${pares} / 6 pares`;
          if (pares === 6) { vivo = false; setTimeout(() => fin(true), 650); }
        } else {
          ocupado = true;
          setTimeout(() => { x.classList.remove('vuelta'); y.classList.remove('vuelta'); x.setAttribute('aria-label', 'Carta boca abajo'); y.setAttribute('aria-label', 'Carta boca abajo'); ocupado = false; }, 850);
        }
      };
      mesa.append(b);
    });
    return () => { vivo = false; };
  }

  /* ---------- 5. Arma el árbol (rompecabezas de 3x3: tocar dos piezas las cambia de lugar) ---------- */
  function arbol(caja, op, fin) {
    caja.insertAdjacentHTML('beforeend', '<div class="tj-hud"><b class="tj-izq">🎄 Arma el arbolito</b><b class="tj-der">0 movimientos</b></div><div class="tj-puzzle"><div class="tj-piezas"></div><div class="tj-modelo"><span>Así debe quedar</span></div></div>');
    const der = caja.querySelector('.tj-der'), piezas = caja.querySelector('.tj-piezas'), modelo = caja.querySelector('.tj-modelo');
    let vivo = true, orden = [], elegida = null, movs = 0;
    Promise.all([cargar(R + 'arbol-encendido.png' + V), cargar(R + 'adornos.png' + V)]).then(([a, ad]) => {
      if (!vivo) return;
      // el arbolito con todos sus adornos, en un lienzo
      const c = document.createElement('canvas'); c.width = 120; c.height = 156;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const g = x.createLinearGradient(0, 0, 0, 156); g.addColorStop(0, '#2c2a5c'); g.addColorStop(1, '#5a4a8c');
      x.fillStyle = g; x.fillRect(0, 0, 120, 156);
      x.fillStyle = '#fff'; for (let k = 0; k < 40; k++) x.fillRect((k * 37) % 120, (k * 53) % 150, 1, 1);
      if (a) x.drawImage(a, 0, 0);
      SLOTS_ARBOL.forEach(([sx, sy], i) => dibAdorno(x, ad, i, sx, sy, i === 23 ? 18 : 16));
      const url = c.toDataURL();
      modelo.insertAdjacentHTML('beforeend', `<img src="${url}" alt="">`);
      do { orden = mezclar([...Array(9).keys()]); } while (orden.filter((v, i) => v === i).length > 2);
      const pintar = () => {
        piezas.replaceChildren();
        orden.forEach((p, lugar) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'tj-pieza' + (elegida === lugar ? ' elegida' : '') + (p === lugar ? ' bien' : '');
          b.style.backgroundImage = `url(${url})`;
          b.style.backgroundPosition = `${(p % 3) * 50}% ${Math.floor(p / 3) * 50}%`;
          b.setAttribute('aria-label', `Pieza ${p + 1} en el lugar ${lugar + 1}`);
          b.onclick = () => {
            if (!vivo) return;
            if (elegida === null) { elegida = lugar; pintar(); return; }
            if (elegida !== lugar) { [orden[elegida], orden[lugar]] = [orden[lugar], orden[elegida]]; movs++; der.textContent = `${movs} movimientos`; }
            elegida = null; pintar();
            if (orden.every((v, i) => v === i)) { vivo = false; piezas.classList.add('lista'); setTimeout(() => fin(true), 700); }
          };
          piezas.append(b);
        });
      };
      pintar();
    });
    return () => { vivo = false; };
  }

  return { copos, trineo, regalos, memorice, arbol };
})();
