/* TALLER · Nochebuena: fuegos artificiales sobre el mar de Arauco (canvas 2D, sin WebGL).
   Estelas, humo, destellos que iluminan el cielo y el agua, reflejo ondulado y la luna. Ellos dos miran
   sentados en el muelle con Alejandro; después las chispas escriben «Feliz Navidad, mi amor».
   Al tocar el cielo sale un corazón. */
const azar = (semilla = 1) => () => { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const cargar = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
const PALETAS = [['rgb(255,90,130)', 'rgb(255,190,210)'], ['rgb(255,200,80)', 'rgb(255,240,190)'], ['rgb(110,170,255)', 'rgb(210,230,255)'], ['rgb(120,240,150)', 'rgb(220,255,225)'], ['rgb(200,130,255)', 'rgb(240,220,255)'], ['rgb(255,150,60)', 'rgb(255,220,160)']];
const TIPOS = ['corazon', 'peonia', 'sauce', 'anillo', 'corazon', 'crisantemo'];

// datos: { linea1, linea2 } → { detener() }
export async function montar(host, { linea1 = 'Feliz Navidad', linea2 = 'mi amor' } = {}) {
  const [pareja, stickers] = await Promise.all([cargar('assets/pixel/taller/pareja.png?v=1'), cargar('assets/pixel/taller/stickers.png?v=2'),
    Promise.race([document.fonts.load('600 40px Caveat').catch(() => {}), new Promise(ok => setTimeout(ok, 2500))])]);
  const lienzo = document.createElement('canvas'); lienzo.className = 'tl-3d-lienzo'; host.append(lienzo);
  const ctx = lienzo.getContext('2d');
  const DPR = Math.min(2, devicePixelRatio || 1);
  let W = 0, H = 0, HOR = 0, cielo, fuegos, mezcla, cf, cm, estrellas = [];
  const rnd = azar(55);
  const capa = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cerro = (g, base, amp, f, color, semilla) => { const r = azar(semilla); const fases = [r() * 6, r() * 6, r() * 6]; g.fillStyle = color; g.beginPath(); g.moveTo(0, HOR);
    for (let x = 0; x <= W; x += 4) { const u = x / W; g.lineTo(x, HOR - base - amp * (Math.sin(u * f + fases[0]) * .5 + Math.sin(u * f * 2.3 + fases[1]) * .3 + Math.sin(u * f * 5.1 + fases[2]) * .12 + .5)); }
    g.lineTo(W, HOR); g.fill(); };
  function pintarFondo() {
    const g = cielo.getContext('2d');
    const l = g.createLinearGradient(0, 0, 0, HOR); l.addColorStop(0, '#03050f'); l.addColorStop(.55, '#0d1030'); l.addColorStop(.88, '#2a1f4d'); l.addColorStop(1, '#4a2c55'); g.fillStyle = l; g.fillRect(0, 0, W, HOR);
    const r = azar(9); estrellas = Array.from({ length: 130 }, () => ({ x: r() * W, y: r() * HOR * .8, s: (.4 + r() * 1.1) * DPR, f: r() * 6 }));
    const lx = W * .83, ly = H * .1, lr = 11 * DPR; const halo = g.createRadialGradient(lx, ly, 0, lx, ly, lr * 7); halo.addColorStop(0, 'rgba(255,240,210,.35)'); halo.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = halo; g.fillRect(0, 0, W, HOR);
    g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(lx, ly, lr, 0, 7); g.fill(); g.fillStyle = 'rgba(200,190,170,.35)'; g.beginPath(); g.arc(lx - lr * .3, ly - lr * .2, lr * .25, 0, 7); g.arc(lx + lr * .35, ly + lr * .3, lr * .18, 0, 7); g.fill();
    cerro(g, H * .015, H * .07, 5, '#120f2c', 3);
    cerro(g, 0, H * .045, 9, '#0a0a1d', 8);
    const rr = azar(4); for (let i = 0; i < 60; i++) { const x = rr() * W, y = HOR - rr() * H * .035; g.fillStyle = rr() < .8 ? 'rgba(255,196,110,.85)' : 'rgba(255,240,210,.9)'; g.fillRect(x, y, DPR * (1 + rr()), DPR); }
  }
  const medir = () => {
    const w = Math.round(host.clientWidth * DPR), h = Math.round(host.clientHeight * DPR);
    if (!w || !h || (w === W && h === H)) return;
    W = lienzo.width = w; H = lienzo.height = h; HOR = Math.round(H * .6);
    cielo = capa(); fuegos = capa(); mezcla = capa(); cf = fuegos.getContext('2d'); cm = mezcla.getContext('2d'); pintarFondo();
    if (texto) texto = null, hayTexto = false;
  };

  const cache = new Map();
  const brillo = color => { if (cache.has(color)) return cache.get(color); const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, color); r.addColorStop(.4, color.replace('rgb', 'rgba').replace(')', ',.35)')); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); cache.set(color, c); return c; };

  const S = () => W / DPR / 390 * .95 * DPR;
  const cohetes = [], chispas = [], humos = [], flashes = [];
  let texto = null, hayTexto = false;
  const PLAN = [[.3, .34, .26, 'corazon', 0], [.9, .72, .19, 'peonia', 2], [1.5, .5, .14, 'sauce', 1], [2.15, .22, .3, 'anillo', 4], [2.6, .74, .29, 'corazon', 0],
    [3.2, .46, .2, 'crisantemo', 5], [3.8, .28, .17, 'corazon', 4], [4.3, .8, .23, 'peonia', 3], [4.8, .62, .3, 'sauce', 1], [5.4, .3, .26, 'corazon', 0], [5.9, .5, .2, 'crisantemo', 2],
    [8.4, .2, .47, 'corazon', 0], [8.9, .8, .46, 'corazon', 4], [9.5, .5, .49, 'peonia', 3], [10.1, .28, .48, 'corazon', 0], [10.5, .74, .47, 'anillo', 2]];
  const SUBIDA = .95, T_TEXTO = 6.9; let lanzados = 0, proximo = 11.4;
  const lanzar = ([, fx, fy, tipo, pal]) => { const x = fx * W, y = fy * H; cohetes.push({ x: x + (rnd() - .5) * W * .08, y: HOR, x1: x, y1: y, t: 0, tipo, pal: PALETAS[pal] }); };
  function explotar(k) {
    const [c1, c2] = k.pal, s = S();
    const add = (vx, vy, o) => chispas.push(Object.assign({ x: k.x, y: k.y, px: k.x, py: k.y, edad: 0, vx, vy, vida: 1.6 + rnd() * .5, max: 2, c: rnd() < .8 ? c1 : c2, tam: 1, roce: .985, g: 26 * s, parpadeo: false, estela: 0 }, o));
    if (k.tipo === 'corazon') { for (let i = 0; i < 150; i++) { const a = i / 150 * Math.PI * 2; const hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        const v = (7.6 + rnd() * .5) * s; add(hx * v, hy * v, { roce: .972 }); } for (let i = 0; i < 30; i++) { const a = rnd() * 6.28, v = rnd() * 40 * s; add(Math.cos(a) * v, Math.sin(a) * v, { c: c2, tam: .7 }); } }
    else if (k.tipo === 'anillo') { for (let i = 0; i < 110; i++) { const a = i / 110 * Math.PI * 2, v = 150 * s; add(Math.cos(a) * v, Math.sin(a) * v * .45, { roce: .975 }); } }
    else if (k.tipo === 'sauce') { for (let i = 0; i < 130; i++) { const a = rnd() * 6.283, v = (60 + rnd() * 110) * s; add(Math.cos(a) * v, Math.sin(a) * v - 30 * s, { c: rnd() < .7 ? 'rgb(255,190,90)' : 'rgb(255,230,170)', vida: 2.2 + rnd() * .6, max: 2.8, roce: .955, g: 34 * s, estela: 1, tam: .8 }); } }
    else { const n = k.tipo === 'crisantemo' ? 170 : 140; for (let i = 0; i < n; i++) { const a = rnd() * 6.283, u = Math.acos(2 * rnd() - 1), v = (120 + rnd() * 25) * s * Math.sin(u) * 1.05;
        add(Math.cos(a) * v, Math.sin(a) * v, { parpadeo: k.tipo === 'crisantemo', vida: 1.8 + rnd() * .6, roce: .975 }); } }
    for (let i = 0; i < 7; i++) humos.push({ x: k.x + (rnd() - .5) * 60 * s, y: k.y + (rnd() - .5) * 50 * s, r: (40 + rnd() * 50) * s, vida: 4, vx: (6 + rnd() * 6) * s });
    flashes.push({ x: k.x, y: k.y, c: c1, vida: .55 });
  }
  function escribir() {
    const o = capa(), g = o.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = `600 ${Math.round(W * .16)}px Caveat, cursive`; g.fillText(linea1, W / 2, H * .2); g.font = `600 ${Math.round(W * .13)}px Caveat, cursive`; g.fillText(linea2, W / 2, H * .2 + W * .14);
    const d = g.getImageData(0, 0, W, Math.round(H * .45)).data, paso = Math.round(3 * DPR), pts = [];
    for (let y = 0; y < H * .45; y += paso) for (let x = 0; x < W; x += paso) if (d[(y * W + x) * 4 + 3] > 140) pts.push([x, y]);
    const cx = W / 2, cy = H * .27;
    texto = pts.map(([x, y], i) => ({ x: cx + (rnd() - .5) * 30, y: cy + (rnd() - .5) * 30, tx: x, ty: y, d: rnd() * .35, c: i % 5 === 0 ? 'rgb(255,170,200)' : 'rgb(255,205,110)', f: rnd() * 6, t0: 0 }));
    flashes.push({ x: cx, y: cy, c: 'rgb(255,210,140)', vida: .8 });
  }
  function paso(dt, t) {
    while (lanzados < PLAN.length && t >= PLAN[lanzados][0] - SUBIDA) lanzar(PLAN[lanzados++]);
    if (t >= proximo) { proximo = t + 1.1 + rnd() * .9; lanzar([0, .15 + rnd() * .7, .44 + rnd() * .08, TIPOS[Math.floor(rnd() * TIPOS.length)], Math.floor(rnd() * 6)]); }
    if (!hayTexto && t >= T_TEXTO) { hayTexto = true; escribir(); texto.forEach(p => p.t0 = t + p.d); }
    for (let i = cohetes.length - 1; i >= 0; i--) { const k = cohetes[i]; k.t += dt; const u = lim(k.t / SUBIDA), e = 1 - Math.pow(1 - u, 2.2);
      k.x = k.x + (k.x1 - k.x) * .06; k.y = HOR + (k.y1 - HOR) * e;
      if (rnd() < .9) chispas.push({ x: k.x + (rnd() - .5) * 2, y: k.y, px: k.x, py: k.y, edad: 0, vx: (rnd() - .5) * 20, vy: 30 + rnd() * 40, vida: .45, max: .45, c: 'rgb(255,200,120)', tam: .55, roce: .95, g: 40, parpadeo: true });
      if (u >= 1) { explotar(k); cohetes.splice(i, 1); } }
    for (let i = chispas.length - 1; i >= 0; i--) { const p = chispas[i]; p.vida -= dt; if (p.vida <= 0) { chispas.splice(i, 1); continue; }
      const r = Math.pow(p.roce, dt * 60); p.vx *= r; p.vy = p.vy * r + p.g * dt; p.px = p.x; p.py = p.y; p.edad += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.estela && rnd() < .25) chispas.push({ x: p.x, y: p.y, px: p.x, py: p.y, edad: 0, vx: 0, vy: 8, vida: .5, max: .5, c: 'rgb(255,170,70)', tam: .4, roce: .9, g: 10 }); }
    for (let i = humos.length - 1; i >= 0; i--) { const h = humos[i]; h.vida -= dt; h.x += h.vx * dt; h.r *= 1 + dt * .08; if (h.vida <= 0) humos.splice(i, 1); }
    for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].vida -= dt; if (flashes[i].vida <= 0) flashes.splice(i, 1); }
    if (texto) for (const p of texto) { if (t < p.t0) continue; const k = 1 - Math.pow(1 - .075, dt * 60); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; }
    cf.globalCompositeOperation = 'destination-out'; cf.globalAlpha = 1; cf.fillStyle = `rgba(0,0,0,${lim(.11 * dt * 60)})`; cf.fillRect(0, 0, W, H); cf.globalCompositeOperation = 'lighter'; cf.lineCap = 'round';
    for (const p of chispas) { let a = lim(p.vida / p.max * 1.6); if (p.parpadeo && p.vida < p.max * .55) a *= rnd() < .55 ? 1 : .1;
      cf.globalAlpha = a; cf.strokeStyle = p.edad < .22 ? 'rgb(255,248,235)' : p.c; cf.lineWidth = (p.tam * 1.3 + .6) * DPR; cf.beginPath(); cf.moveTo(p.px, p.py); cf.lineTo(p.x, p.y); cf.stroke();
      const tam = (p.tam * 3.2 + 1.4) * DPR; cf.globalAlpha = a * .55; cf.drawImage(brillo(p.c), p.x - tam, p.y - tam, tam * 2, tam * 2); }
    for (const k of cohetes) { cf.globalAlpha = 1; cf.drawImage(brillo('rgb(255,220,150)'), k.x - 3.5 * DPR, k.y - 3.5 * DPR, 7 * DPR, 7 * DPR); }
    cf.globalAlpha = 1;
  }
  // sprites pixel de ellos y Alejandro (oscurecidos e iluminados por los destellos)
  const spr = [[pareja, 0, 0, 34, 24], [stickers, 84 * 11, 0, 84, 96]].map(([img, sx, sy, sw, sh]) => { const c = document.createElement('canvas'); c.width = sw; c.height = sh; return { img, sx, sy, sw, sh, c, g: c.getContext('2d') }; });
  const pintarSprite = (o, luz, x, y, esc) => { const { g } = o; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, o.sw, o.sh); g.imageSmoothingEnabled = false; g.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, 0, 0, o.sw, o.sh);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(6,8,24,.5)'; g.fillRect(0, 0, o.sw, o.sh); g.fillStyle = `rgba(${luz[0] | 0},${luz[1] | 0},${luz[2] | 0},.14)`; g.fillRect(0, 0, o.sw, o.sh);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(o.c, x, y, o.sw * esc, o.sh * esc); };
  function dibujar(t) {
    cm.globalCompositeOperation = 'source-over'; cm.globalAlpha = 1; cm.drawImage(cielo, 0, 0);
    for (const e of estrellas) { cm.fillStyle = `rgba(255,255,255,${.35 + .35 * Math.sin(t * 2 + e.f)})`; cm.fillRect(e.x, e.y, e.s, e.s); }
    for (const h of humos) { const a = lim(h.vida / 4) * .1; const g = cm.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.r); g.addColorStop(0, `rgba(150,140,170,${a})`); g.addColorStop(1, 'rgba(150,140,170,0)'); cm.fillStyle = g; cm.fillRect(h.x - h.r, h.y - h.r, h.r * 2, h.r * 2); }
    cm.globalCompositeOperation = 'lighter';
    for (const f of flashes) { const a = f.vida / .55 * .32, R = H * .45; const g = cm.createRadialGradient(f.x, f.y, 0, f.x, f.y, R); g.addColorStop(0, f.c.replace('rgb', 'rgba').replace(')', `,${a})`)); g.addColorStop(1, 'rgba(0,0,0,0)'); cm.fillStyle = g; cm.fillRect(0, 0, W, HOR); }
    cm.drawImage(fuegos, 0, 0);
    if (texto) for (const p of texto) { if (t < p.t0) continue; const tam = (3.4 + 1.4 * Math.sin(t * 7 + p.f)) * DPR; cm.globalAlpha = .85 + .15 * Math.sin(t * 5 + p.f); cm.drawImage(brillo(p.c), p.x - tam, p.y - tam, tam * 2, tam * 2); }
    cm.globalAlpha = 1; cm.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(mezcla, 0, 0, W, HOR, 0, 0, W, HOR);
    const ag = ctx.createLinearGradient(0, HOR, 0, H); ag.addColorStop(0, '#0d1238'); ag.addColorStop(1, '#03050f'); ctx.fillStyle = ag; ctx.fillRect(0, HOR, W, H - HOR);
    for (let y = HOR; y < H; y += 1) { const d = y - HOR, sy = HOR - 1 - Math.round(d * 1.55); if (sy < 0) break;
      const off = Math.sin(d * .09 / DPR + t * 2.6) * (1.5 + d * .035) + Math.sin(d * .023 / DPR - t * 1.4) * 3 * DPR;
      ctx.globalAlpha = .7 * (1 - d / (H - HOR)) + .12; ctx.drawImage(mezcla, 0, sy, W, 1, off, y, W, 1); }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter'; const lr = azar(Math.floor(t * 6) + 1);
    for (const f of flashes) for (let i = 0; i < 14; i++) { const y = HOR + 4 + lr() * (H - HOR) * .5, w = (10 + lr() * 40) * DPR; ctx.fillStyle = f.c.replace('rgb', 'rgba').replace(')', `,${f.vida * .35})`); ctx.fillRect(f.x + (lr() - .5) * W * .3 - w / 2, y, w, DPR); }
    for (let i = 0; i < 46; i++) { const u = lr(), y = HOR + 3 + Math.pow(u, 1.3) * (H - HOR) * .95, w = (3 + u * 26 + lr() * 10) * DPR; ctx.fillStyle = `rgba(255,236,200,${(.12 + lr() * .3) * (1 - u * .4)})`; ctx.fillRect(W * .83 - w / 2 + (lr() - .5) * (8 + u * 50) * DPR, y, w, DPR * (1 + u)); }
    ctx.globalCompositeOperation = 'source-over';
    let luz = [0, 0, 0]; for (const f of flashes) { const m = f.c.match(/\d+/g).map(Number), k = f.vida / .55; luz = luz.map((v, i) => v + m[i] * k * .6); } luz = luz.map(v => Math.min(v, 200));
    // muelle
    const s = S(), my = H * .85;
    const madera = k => `rgb(${(34 + k * 16 + luz[0] * .05) | 0},${(23 + k * 11 + luz[1] * .04) | 0},${(24 + k * 9 + luz[2] * .04) | 0})`;
    const L0 = W * .02, R0 = W * .64, L1 = -W * .32, R1 = W * .72;
    ctx.fillStyle = '#07060b'; ctx.fillRect(L0 + 8 * s, my, 9 * s, 40 * s); ctx.fillRect(R0 - 17 * s, my, 9 * s, 40 * s);
    const n = 9; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, f = u => Math.pow(u, 1.6), y0 = my + (H - my) * f(u0), y1 = my + (H - my) * f(u1);
      const xl = u => L0 + (L1 - L0) * f(u), xr = u => R0 + (R1 - R0) * f(u);
      ctx.fillStyle = madera(.6 + (i % 3) * .2); ctx.beginPath(); ctx.moveTo(xl(u0), y0); ctx.lineTo(xr(u0), y0); ctx.lineTo(xr(u1), y1); ctx.lineTo(xl(u1), y1); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(xl(u1), y1 - 1.2 * s, xr(u1) - xl(u1), 1.2 * s); }
    ctx.fillStyle = `rgba(${(200 + luz[0] * .2) | 0},${(160 + luz[1] * .2) | 0},${(130 + luz[2] * .2) | 0},.4)`; ctx.fillRect(L0, my - 1.5 * s, R0 - L0, 1.5 * s);
    ctx.fillStyle = '#0b080c'; ctx.fillRect(L0, my, R0 - L0, 5 * s);
    const e = 3.4 * s;
    pintarSprite(spr[0], luz, W * .2, my - 22 * e, e);
    pintarSprite(spr[1], luz, W * .2 + 37 * e, my - 96 * e * .22 + 6 * s, e * .22);
  }

  // ciclo (y modo de prueba con paso fijo)
  const PASO = 1 / 60; let t = 0, raf = 0, vivo = true, visible = true, ultimo = 0;
  const io = new IntersectionObserver(en => { visible = en[en.length - 1].isIntersecting; }); io.observe(host);
  medir();
  const tocar = ev => { const b = host.getBoundingClientRect(); const fy = (ev.clientY - b.top) / b.height; if (fy > .58) return;
    lanzar([0, (ev.clientX - b.left) / b.width, Math.max(.12, fy), 'corazon', [0, 4, 3, 2][Math.floor(rnd() * 4)]]); navigator.vibrate?.(10); };
  host.addEventListener('pointerdown', tocar);
  if (window.__taller3dCap) {
    let tSim = 0; window.__cuadro3d = tt => { medir(); while (tSim + PASO <= tt) { tSim += PASO; paso(PASO, tSim); } dibujar(tt); return true; };
  } else {
    const ciclo = now => { if (!vivo) return; raf = requestAnimationFrame(ciclo); if (!visible || document.hidden) { ultimo = 0; return; }
      medir(); const dt = ultimo ? Math.min(.05, (now - ultimo) / 1000) : PASO; ultimo = now; t += dt; paso(dt, t); dibujar(t); };
    raf = requestAnimationFrame(ciclo);
  }
  return { detener() { vivo = false; cancelAnimationFrame(raf); io.disconnect(); host.removeEventListener('pointerdown', tocar); lienzo.remove(); if (window.__cuadro3d) delete window.__cuadro3d; } };
}
