/* TALLER 3D · El árbol de Dallana dentro del taller de Alejandro.
   Al abrirlo se ve cómo se va decorando: cada puertita abierta cuelga su adorno pixel y suma esferas de vidrio,
   guirnalda, cinta y lucecitas; Alejandro trae el adorno nuevo y lo cuelga. El 24 llega la estrella volando y,
   con los 24 adornos, el árbol se enciende de colores. Se gira con el dedo y cada adorno se puede tocar. */
import { THREE, RoundedBoxGeometry, crearMotor, azar, lim, suave, salida, rebote, tramo, madera, papelRegalo, materialRaso, regaloCerrado, moño,
  chispas, confeti, manchaSombra, cargarImagen, texturaPixel, hojaPixel, texturaCanvas, grano } from './base.js?v=2';

const ALTO = 3.5, BASE = .46, RMAX = 1.3;
const radio = h => RMAX * Math.pow(lim(1 - (h - BASE) / ALTO), .92) + .05;
// el pino son 8 pisos de ramas (cada uno un faldón con puntas caídas); PISOS guarda [abajo, arriba, radio abajo, radio arriba]
const PISOS = Array.from({ length: 7 }, (_, i) => { const yb = BASE + .12 + (ALTO - .6) * Math.pow(i / 7, 1.08), yt = yb + 1.08 - i * .06, rb = radio(yb) * 1.04 + .04;
  return [yb, Math.min(BASE + ALTO, yt), rb, Math.max(.05, rb * .3)]; });
const enPiso = ([yb, yt, rb, rt], h) => h < yb - .02 || h > yt ? 0 : rt + (rb - rt) * Math.pow(lim((yt - h) / (yt - yb)), .8);
const radioReal = h => Math.max(.05, ...PISOS.map(p => enPiso(p, h)));
// radio suavizado (para que la guirnalda y las luces no salten entre pisos)
const radioSuave = h => { let s = 0; for (let k = -4; k <= 4; k++) s += radioReal(h + k * .03); return s / 9; };
const sobre = (h, fi, k = 1, r = radioSuave) => new THREE.Vector3(Math.cos(fi) * r(h) * k, h, Math.sin(fi) * r(h) * k);
// lugar de cada adorno en el árbol (día 1 a 23): repartidos en espiral, de abajo hacia arriba alternando lados
const LUGAR = Array.from({ length: 23 }, (_, i) => { const u = (i + .5) / 23; return { h: BASE + .38 + Math.pow(u, .9) * (ALTO - .95), fi: i * 2.4 + .6 }; });

// datos: { abiertos:[días], nuevo, completo, alTocar(dia), alColgar(dia), alEncender() }
export async function montar(host, { abiertos = [], nuevo = 0, completo = false, alTocar, alColgar, alEncender } = {}) {
  const [imgAdornos, hoja] = await Promise.all([cargarImagen('assets/pixel/taller/adornos.png?v=2'), cargarImagen('assets/pixel/disfraces/duende-ayudante.png?v=2')]);
  const M = crearMotor(host, { fondo: '#1a110c', bloom: [0.55, 0.45, 0.9], exposicion: 1.0, ambiente: .32, fov: 34 });
  const { scene, camera } = M;
  const rnd = azar(21);
  const tiene = new Set(abiertos.map(Number));
  const estrellaPuesta = tiene.has(24);
  const nuevoAdorno = nuevo >= 1 && nuevo <= 23 && tiene.has(nuevo) ? nuevo : 0;
  const llegaEstrella = nuevo === 24 && estrellaPuesta;
  // orden en que se van poniendo (el nuevo queda para el final)
  const orden = [...tiene].filter(d => d >= 1 && d <= 23 && d !== nuevoAdorno).sort((a, b) => a - b);
  const total = orden.length + (nuevoAdorno ? 1 : 0);

  /* ---------- el taller ---------- */
  const mPiso = new THREE.MeshStandardMaterial({ map: madera(1024, 1024, [104, 64, 38], { tablas: 7, semilla: 3 }), roughness: .5 });
  mPiso.map.rotation = Math.PI / 2; mPiso.map.repeat.set(4, 4);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mPiso); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  const mPared = new THREE.MeshStandardMaterial({ map: madera(1024, 1024, [128, 80, 48], { tablas: 8, semilla: 11, juntas: .7 }), roughness: .75 });
  mPared.map.repeat.set(2.2, 1);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), mPared); pared.position.set(0, 4, -3.4); pared.receiveShadow = true; scene.add(pared);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(16, .22, .06), new THREE.MeshStandardMaterial({ color: '#4a2c1a', roughness: .6 })); zocalo.position.set(0, .11, -3.37); scene.add(zocalo);
  for (const x of [-7.8, 7.8]) { const lado = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), mPared); lado.position.set(x, 4, 1.6); lado.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(lado); }

  // ventana con un atardecer de verano (cerros, palmera y las primeras estrellas)
  const cielo = texturaCanvas(512, 600, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#22306e'); l.addColorStop(.42, '#6a4c9c'); l.addColorStop(.7, '#ef8f63'); l.addColorStop(.86, '#ffcf86'); l.addColorStop(1, '#ffe2a8');
    g.fillStyle = l; g.fillRect(0, 0, w, h);
    const sol = g.createRadialGradient(w * .62, h * .84, 0, w * .62, h * .84, 160); sol.addColorStop(0, 'rgba(255,240,200,.95)'); sol.addColorStop(.25, 'rgba(255,200,120,.5)'); sol.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = sol; g.fillRect(0, 0, w, h);
    const r = azar(5); for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,255,255,${.4 + r() * .5})`; const s = 1.5 + r() * 2.5; g.fillRect(r() * w, r() * h * .45, s, s); }
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(w * .22, h * .16, 26, 0, 7); g.fill(); g.fillStyle = '#2b3571'; g.beginPath(); g.arc(w * .22 + 12, h * .16 - 6, 23, 0, 7); g.fill();
    const cerro = (y, amp, f, col, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y - amp * (Math.sin(x * f + s) * .6 + Math.sin(x * f * 2.7 + s * 2) * .4)); g.lineTo(w, h); g.fill(); };
    cerro(h * .86, 30, .012, '#7a4a6e', 1); cerro(h * .92, 26, .018, '#3d2d4a', 4);
    // palmera
    g.strokeStyle = '#24182c'; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(w * .24, h); g.quadraticCurveTo(w * .2, h * .8, w * .3, h * .62); g.stroke();
    const cx = w * .3, cy = h * .62;
    for (const [ang, largo] of [[-2.9, 110], [-2.4, 120], [-1.9, 95], [-1.2, 100], [-.6, 125], [-.15, 110], [-3.3, 90]]) {
      const ex = cx + Math.cos(ang) * largo, ey = cy + Math.sin(ang) * largo * .55 + 40, mx = cx + Math.cos(ang) * largo * .5, my = cy + Math.sin(ang) * largo * .5 - 22;
      g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      for (let k = 1; k < 12; k++) { const u = k / 12, px = (1 - u) ** 2 * cx + 2 * (1 - u) * u * mx + u * u * ex, py = (1 - u) ** 2 * cy + 2 * (1 - u) * u * my + u * u * ey;
        g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 6, py + 16 * (1 - u * .5)); g.moveTo(px, py); g.lineTo(px - 6, py + 16 * (1 - u * .5)); g.stroke(); } }
    g.fillStyle = '#24182c'; g.beginPath(); g.arc(cx, cy + 4, 9, 0, 7); g.fill();
  });
  const VX = -2.35, VY = 3.05, VW = 1.45, VH = 1.75;
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(VW, VH), new THREE.MeshBasicMaterial({ map: cielo, color: '#d9d9d9' })); vidrio.position.set(VX, VY, -3.39); scene.add(vidrio);
  const mMarco = new THREE.MeshStandardMaterial({ color: '#5a3520', roughness: .55 });
  const listón = (w, h, x, y, z = -3.33, d = .1) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mMarco); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; scene.add(b); return b; };
  listón(VW + .24, .12, VX, VY + VH / 2 + .06); listón(VW + .24, .12, VX, VY - VH / 2 - .06); listón(.12, VH + .24, VX - VW / 2 - .06, VY); listón(.12, VH + .24, VX + VW / 2 + .06, VY);
  listón(VW, .05, VX, VY, -3.36, .04); listón(.05, VH, VX, VY, -3.36, .04);
  listón(VW + .5, .08, VX, VY - VH / 2 - .16, -3.24, .3);
  // plato de cerezas en el alféizar
  { const plato = new THREE.Mesh(new THREE.CylinderGeometry(.2, .14, .04, 24), new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: .3 })); plato.position.set(VX + .25, VY - VH / 2 - .1, -3.2); scene.add(plato);
    const mC = new THREE.MeshPhysicalMaterial({ color: '#b3122a', roughness: .2, clearcoat: 1 });
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 10), mC); c.position.set(VX + .25 + Math.cos(i * 1.3) * .08, VY - VH / 2 - .045, -3.2 + Math.sin(i * 1.3) * .06); c.castShadow = true; scene.add(c); } }

  // guirnalda de luces en la pared
  const luzPared = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), 30);
  { const pts = [], o = new THREE.Object3D(), PAL = ['#ff5a6e', '#ffd36b', '#6fb0ff', '#7dffa8', '#ffb36b'];
    for (let i = 0; i <= 60; i++) { const u = i / 60, x = -4.2 + u * 8.4; pts.push(new THREE.Vector3(x, 5.35 - .32 * Math.abs(Math.sin(u * Math.PI * 3)), -3.3)); }
    const curva = new THREE.CatmullRomCurve3(pts);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 120, .012, 5), new THREE.MeshStandardMaterial({ color: '#1f3a24', roughness: .6 })));
    for (let i = 0; i < 30; i++) { o.position.copy(curva.getPointAt((i + .5) / 30)); o.position.y -= .05; o.updateMatrix(); luzPared.setMatrixAt(i, o.matrix); luzPared.setColorAt(i, new THREE.Color(PAL[i % PAL.length]).multiplyScalar(1.4)); } }
  scene.add(luzPared);

  // corona en la pared
  { const g = new THREE.Group(); g.position.set(2.3, 4.35, -3.3);
    const texHojas = texturaCanvas(256, 64, (c, w, h) => { c.fillStyle = '#1c4a2a'; c.fillRect(0, 0, w, h); const r = azar(8); for (let i = 0; i < 500; i++) { const v = 60 + r() * 90; c.strokeStyle = `rgb(${20 + v * .15},${v},${40 + v * .2})`; c.lineWidth = 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 16, y + (r() - .5) * 16); c.stroke(); } }, { repetir: true });
    texHojas.repeat.set(6, 1);
    const toro = new THREE.Mesh(new THREE.TorusGeometry(.42, .13, 14, 48), new THREE.MeshStandardMaterial({ map: texHojas, roughness: .8 })); toro.castShadow = true; g.add(toro);
    const mB = new THREE.MeshPhysicalMaterial({ color: '#c8102e', roughness: .25, clearcoat: 1 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2, b = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), mB); b.position.set(Math.cos(a) * .42, Math.sin(a) * .42, .12); g.add(b); }
    const lazo = moño(materialRaso('#c8202f'), .55); lazo.rotation.x = Math.PI / 2; lazo.position.set(0, -.44, .12); g.add(lazo);
    scene.add(g); }

  // repisas con juguetes y regalitos
  const raso = materialRaso('#f0bd48'), rasoBlanco = materialRaso('#f4ead8');
  const PAPELES = [{ base: ['#2d6ad8', '#173d8f'], motivo: 'puntos' }, { base: ['#22a05a', '#126236'], motivo: 'rayas' }, { base: ['#dc2b3d', '#9e1220'], motivo: 'estrellas' },
    { base: ['#e86a92', '#b53a63'], motivo: 'corazones' }, { base: ['#e8a33a', '#b8661c'], motivo: 'puntos' }, { base: ['#7a3fb8', '#4a1f7a'], motivo: 'estrellas' }].map((p, i) => papelRegalo({ ...p, semilla: i + 2, tam: 512 }));
  const mRepisa = new THREE.MeshStandardMaterial({ color: '#6b4228', roughness: .6 });
  for (const y of [2.0, 2.95]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.6, .07, .36), mRepisa); r.position.set(2.4, y, -3.2); r.castShadow = r.receiveShadow = true; scene.add(r); }
  { // repisa de abajo: frasco de galletas y regalitos
    const frasco = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .36, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: .9, roughness: .05, thickness: .2, transparent: true, opacity: .5 }));
    frasco.position.set(1.95, 2.22, -3.18); scene.add(frasco);
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .05, 24), new THREE.MeshStandardMaterial({ color: '#c8343f', roughness: .4 })); tapa.position.set(1.95, 2.42, -3.18); scene.add(tapa);
    const mG = new THREE.MeshStandardMaterial({ color: '#b87333', roughness: .8 });
    for (let i = 0; i < 4; i++) { const gal = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .025, 16), mG); gal.position.set(1.95 + (i % 2 - .5) * .06, 2.08 + i * .05, -3.18); gal.rotation.set(.3 * i, 0, .4); scene.add(gal); }
    const r1 = regaloCerrado({ ancho: .34, alto: .26, papel: PAPELES[3], raso: rasoBlanco }); r1.position.set(2.45, 2.035, -3.2); r1.rotation.y = .3; scene.add(r1);
    const r2 = regaloCerrado({ ancho: .26, alto: .3, papel: PAPELES[0], raso }); r2.position.set(2.85, 2.035, -3.18); r2.rotation.y = -.2; scene.add(r2);
  }
  { // repisa de arriba: osito y camioncito
    const mO = new THREE.MeshStandardMaterial({ color: '#a8703f', roughness: .95 }), mO2 = new THREE.MeshStandardMaterial({ color: '#e2bf94', roughness: .95 });
    const oso = new THREE.Group(); oso.position.set(1.95, 2.99, -3.16);
    const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 16), mO); cuerpo.position.y = .16; cuerpo.scale.y = 1.05;
    const cabeza = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 16), mO); cabeza.position.y = .4;
    const hocico = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), mO2); hocico.position.set(0, .38, .11);
    const nariz = new THREE.Mesh(new THREE.SphereGeometry(.02, 8, 6), new THREE.MeshStandardMaterial({ color: '#2a1a10' })); nariz.position.set(0, .4, .165);
    oso.add(cuerpo, cabeza, hocico, nariz);
    for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), mO); o.position.set(s * .1, .51, 0); const ojo = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), nariz.material); ojo.position.set(s * .05, .44, .115);
      const brazo = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), mO); brazo.position.set(s * .16, .2, .06); brazo.scale.set(1, 1.4, 1); oso.add(o, ojo, brazo); }
    oso.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(oso);
    const camion = new THREE.Group(); camion.position.set(2.65, 2.99, -3.16); camion.rotation.y = -.3;
    const mR = new THREE.MeshPhysicalMaterial({ color: '#c8343f', roughness: .3, clearcoat: .8 }), mA = new THREE.MeshPhysicalMaterial({ color: '#3a6fd8', roughness: .3, clearcoat: .8 }), mN = new THREE.MeshStandardMaterial({ color: '#222', roughness: .7 });
    const carga = new THREE.Mesh(new RoundedBoxGeometry(.42, .2, .22, 2, .02), mA); carga.position.set(-.1, .17, 0);
    const cab = new THREE.Mesh(new RoundedBoxGeometry(.18, .26, .22, 2, .03), mR); cab.position.set(.22, .2, 0);
    camion.add(carga, cab);
    for (const [x, z] of [[-.2, .12], [-.2, -.12], [.2, .12], [.2, -.12]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .04, 16), mN); w.rotation.x = Math.PI / 2; w.position.set(x, .06, z); camion.add(w); }
    camion.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(camion);
  }
  // regalos apilados en el rincón
  [[2.55, -2.65, .62, .5, 2, .3], [3.1, -2.2, .5, .42, 1, -.4], [2.62, -2.62, .42, .34, 4, .5, .5]].forEach(([x, z, a, h, p, ry, y = 0]) => {
    const r = regaloCerrado({ ancho: a, alto: h, papel: PAPELES[p], raso: p === 2 ? rasoBlanco : raso }); r.position.set(x, y, z); r.rotation.y = ry; scene.add(r); });

  // ventilador de verano
  const aspas = new THREE.Group();
  { const g = new THREE.Group(); g.position.set(-2.55, 0, -2.2); g.rotation.y = .45;
    const mMetal = new THREE.MeshStandardMaterial({ color: '#d7dde3', metalness: .7, roughness: .3 }), mCeleste = new THREE.MeshPhysicalMaterial({ color: '#8fc4ea', roughness: .25, clearcoat: .6, side: THREE.DoubleSide });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.3, .34, .06, 32), mMetal); base.position.y = .03;
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 12), mMetal); palo.position.y = .63;
    const motor = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), mMetal); motor.position.set(0, 1.28, -.06); motor.scale.z = 1.4;
    g.add(base, palo, motor);
    const reja = new THREE.Group(); reja.position.set(0, 1.28, .08);
    for (const r of [.38, .26, .14]) reja.add(new THREE.Mesh(new THREE.TorusGeometry(r, .008, 6, 48), mMetal));
    for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.008, .76, .008), mMetal); b.rotation.z = i / 12 * Math.PI; reja.add(b); }
    g.add(reja);
    aspas.position.set(0, 1.28, .05);
    for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.CircleGeometry(.15, 20), mCeleste); a.scale.set(1, .55, 1); a.position.set(Math.cos(i * 2.094) * .17, Math.sin(i * 2.094) * .17, 0); a.rotation.z = i * 2.094; aspas.add(a); }
    g.add(aspas); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(g); }

  // alfombra roja ovalada
  { const alf = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ roughness: 1,
      map: texturaCanvas(512, 512, (g, w) => { g.fillStyle = '#a3172a'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill();
        for (const [r, c] of [[.92, '#c8283c'], [.84, '#a3172a'], [.55, '#b81f33']]) { g.strokeStyle = c; g.lineWidth = w * .035; g.beginPath(); g.arc(w / 2, w / 2, w / 2 * r, 0, 7); g.stroke(); }
        grano(g, w, w, 22, azar(2)); }) }));
    alf.rotation.x = -Math.PI / 2; alf.scale.set(2.3, 1.55, 1); alf.position.set(0, .006, .25); alf.receiveShadow = true; scene.add(alf); }

  /* ---------- luces de la escena ---------- */
  scene.add(new THREE.HemisphereLight('#ffe0bc', '#3a2216', .62));
  const clave = new THREE.DirectionalLight('#ffd2a0', 1.25); clave.position.set(3.5, 7, 6); clave.castShadow = true;
  clave.shadow.mapSize.set(1024, 1024); Object.assign(clave.shadow.camera, { left: -5, right: 5, top: 7, bottom: -1, near: 1, far: 20 }); clave.shadow.radius = 6; clave.shadow.bias = -.0005; scene.add(clave);
  const ventanaLuz = new THREE.DirectionalLight('#ffb98a', .6); ventanaLuz.position.set(-5, 4, -1); scene.add(ventanaLuz);

  /* ---------- el pino: una sola malla de pisos con puntas caídas, agujas pintadas y luz más clara en las puntas ---------- */
  const arbol = new THREE.Group(); scene.add(arbol);
  const texAgujas = texturaCanvas(256, 256, (g, w, h) => { g.fillStyle = '#c4cfc0'; g.fillRect(0, 0, w, h); const r = azar(5);
    for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, l = 7 + r() * 14, v = 120 + r() * 135; g.strokeStyle = `rgb(${v * .88},${v},${v * .86})`;
      g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y + l); g.stroke(); } }, { repetir: true, clave: 'agujas' });
  texAgujas.repeat.set(9, 1);
  const geoPino = (() => { const pos = [], col = [], uv = [], idx = [], S = 96, OSCURO = new THREE.Color('#0d3a1e'), CLARO = new THREE.Color('#72c26c'), c = new THREE.Color();
    PISOS.forEach(([yb, yt, rb, rt], k) => {
      const lob = Math.round(6 + rb * 7), fase = k * 1.7, P = 12, base0 = pos.length / 3;
      for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2, nl = Math.round(((a * lob + fase) / 6.2832) % lob), amp = .7 + .6 * ((Math.sin(nl * 12.99 + k * 78.2) * 43758.5) % 1 + 1) % 1, punta = amp * Math.pow(.5 + .5 * Math.cos(a * lob + fase), 1.5);
        for (let i = 0; i <= P; i++) {
          let s = i / P, r, y;
          if (s <= .82) { const u = s / .82; r = rt + (rb - rt) * Math.pow(u, .8) * (1 + .12 * punta * u * u); y = yt - u * (yt - yb) - .17 * punta * u * u * u; }
          else { const u = (s - .82) / .18; r = rb * (1 + .12 * punta) * (1 - .35 * u); y = yb - .17 * punta + u * (.18 + .12 * punta); }
          pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(j / S * (lob / 8), s);
          const luz = s <= .82 ? .12 + .88 * Math.pow(s / .82, 1.3) * (.6 + .4 * Math.min(1, punta)) : .32; c.copy(OSCURO).lerp(CLARO, luz * .85 + k * .012); col.push(c.r, c.g, c.b); } }
      for (let j = 0; j < S; j++) for (let i = 0; i < P; i++) { const a0 = base0 + j * (P + 1) + i, b0 = a0 + P + 1; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const pino = new THREE.Mesh(geoPino, new THREE.MeshStandardMaterial({ map: texAgujas, vertexColors: true, roughness: .82, side: THREE.DoubleSide }));
  pino.castShadow = true; pino.receiveShadow = true; arbol.add(pino);
  const punta = new THREE.Mesh(new THREE.ConeGeometry(.09, .4, 12), new THREE.MeshStandardMaterial({ color: '#4f9a4a', roughness: .8 })); punta.position.y = BASE + ALTO - .05; arbol.add(punta);
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, .6, 16), new THREE.MeshStandardMaterial({ color: '#4b3020', roughness: .9 })); tronco.position.y = .3; arbol.add(tronco);
  // macetero de mimbre
  { const tex = texturaCanvas(256, 128, (g, w, h) => { g.fillStyle = '#b98a4e'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = y % 16 ? '#a87a40' : '#c99a5c'; g.fillRect(0, y, w, 5); } for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(90,55,25,.35)'; g.fillRect(x, 0, 3, h); } grano(g, w, h, 18, azar(4)); }, { repetir: true });
    tex.repeat.set(4, 1);
    const mac = new THREE.Mesh(new THREE.CylinderGeometry(.46, .36, .44, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 })); mac.position.y = .22; mac.castShadow = mac.receiveShadow = true; scene.add(mac);
    const borde = new THREE.Mesh(new THREE.TorusGeometry(.46, .035, 10, 48), new THREE.MeshStandardMaterial({ color: '#8a5f30', roughness: .8 })); borde.rotation.x = Math.PI / 2; borde.position.y = .44; scene.add(borde);
    const cinta = new THREE.Mesh(new THREE.CylinderGeometry(.425, .405, .09, 40, 1, true), materialRaso('#c8202f')); cinta.position.y = .27; scene.add(cinta); }
  const sombra = manchaSombra(1.7, .55); sombra.position.y = .009; scene.add(sombra);

  /* ---------- lo que se va poniendo ---------- */
  const pop = []; // { obj, esc, t0, tipo }
  const aparecer = (obj, esc, t0, dur = .4) => { obj.scale.setScalar(0); obj.visible = false; pop.push({ obj, esc, t0, dur }); };

  // esferas de vidrio
  const CERO0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const COLS = ['#c8102e', '#e0a92c', '#2f6fd6', '#f2f2f2', '#c8102e', '#7a2fd0', '#1f8a52'];
  const NE = 38, datosEsf = [], m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v1 = new THREE.Vector3();
  const bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ metalness: .65, roughness: .16, envMapIntensity: 1.6 }), NE);
  const tapitas = new THREE.InstancedMesh(new THREE.CylinderGeometry(.28, .28, .3, 8), new THREE.MeshStandardMaterial({ color: '#d8b35a', metalness: 1, roughness: .3 }), NE);
  for (let i = 0; i < NE; i++) { const h = BASE + .3 + ((i * 7) % NE / NE) * (ALTO - .75), fi = i * 2.399 + 1.9, r = .07 + rnd() * .03;
    datosEsf.push({ p: sobre(h, fi, 1.0, radioReal).add(new THREE.Vector3(0, -.05, 0)), r }); bolas.setColorAt(i, new THREE.Color(COLS[i % COLS.length])); bolas.setMatrixAt(i, CERO0); tapitas.setMatrixAt(i, CERO0); }
  arbol.add(bolas, tapitas);
  // guirnalda dorada de cuentas y cinta de raso (de arriba hacia abajo, crecen con los adornos)
  const curvaGuirnalda = (vueltas, fase, k, caida) => { const pts = []; for (let i = 0; i <= 240; i++) { const u = i / 240, h = BASE + ALTO - .45 - u * (ALTO - .75), fi = u * Math.PI * 2 * vueltas + fase;
      pts.push(sobre(h, fi, k).add(new THREE.Vector3(0, -caida * Math.abs(Math.sin(u * vueltas * 7)), 0))); } return new THREE.CatmullRomCurve3(pts); };
  const geoG = new THREE.TubeGeometry(curvaGuirnalda(4.2, .5, 1.0, .06), 700, .016, 6);
  const guirnalda = new THREE.Mesh(geoG, new THREE.MeshStandardMaterial({ color: '#f0c860', metalness: 1, roughness: .22, emissive: '#3a2400' })); arbol.add(guirnalda);
  const totalG = geoG.index.count; geoG.setDrawRange(0, 0); guirnalda.frustumCulled = false;
  const curvaC = curvaGuirnalda(3.1, 2.6, 1.02, .0), geoC = (() => { const N = 400, pos = [], idx = [], ancho = .07;
    for (let i = 0; i <= N; i++) { const p = curvaC.getPointAt(i / N); pos.push(p.x, p.y - ancho / 2, p.z, p.x, p.y + ancho / 2, p.z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const cintaArbol = new THREE.Mesh(geoC, materialRaso('#b3142b')); cintaArbol.castShadow = true; arbol.add(cintaArbol);
  const totalC = geoC.index.count; geoC.setDrawRange(0, 0); cintaArbol.frustumCulled = false;
  // lucecitas
  const NL = 180, focos = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), NL);
  const datosLuz = [];
  { const o = new THREE.Object3D(), PAL = ['#ffd27a', '#ff5468', '#5da4ff', '#7bff9a', '#ffd27a', '#ffb0d0'];
    for (let i = 0; i < NL; i++) { const u = i / NL, h = BASE + ALTO - .3 - u * (ALTO - .45), fi = u * Math.PI * 2 * 6.5; o.position.copy(sobre(h, fi, 1.03)); o.updateMatrix();
      datosLuz.push({ h, m: o.matrix.clone(), c: new THREE.Color(PAL[i % PAL.length]), f: rnd() * 6 }); focos.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); focos.setColorAt(i, new THREE.Color('#000')); } }
  arbol.add(focos);

  // sus adornos pixel: los que ganó, cada uno en su lugar
  const dijes = new Map();
  for (let d = 1; d <= 23; d++) {
    if (!tiene.has(d)) continue;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaPixel(imgAdornos, (d - 1) * 18, 0, 18, 18), alphaTest: .5, color: '#e2e2e2' }));
    sp.center.set(.5, .82); const L = LUGAR[d - 1]; sp.position.copy(sobre(L.h, L.fi, 1.13, radioReal)); sp.userData.dia = d; sp.visible = false; sp.scale.setScalar(0);
    arbol.add(sp); dijes.set(d, sp);
  }
  // regalos bajo el árbol (aparecen a medida que avanza)
  const regalosArbol = [[{ p: 0 }, .5, [1.02, .62], .5, 0], [{ p: 1 }, .42, [-1.05, .7], -.4, 0], [{ p: 2 }, .36, [.25, 1.22], .2, 4], [{ p: 3 }, .3, [-.45, 1.18], .7, 9], [{ p: 4 }, .28, [1.45, 1.05], -.3, 14], [{ p: 5 }, .38, [-1.55, .1], .2, 19]]
    .map(([{ p }, a, [x, z], ry, desde]) => { const r = regaloCerrado({ ancho: a, alto: a * .78, papel: PAPELES[p], raso: p === 2 ? rasoBlanco : raso }); r.position.set(x, 0, z); r.rotation.y = ry; r.visible = false; scene.add(r); return { r, desde }; });

  // estrella de la punta
  const forma = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .12 : .29; forma[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const geoEst = new THREE.ExtrudeGeometry(forma, { depth: .06, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelSegments: 4 }); geoEst.center();
  const matEst = new THREE.MeshPhysicalMaterial({ color: '#ffcf4a', metalness: 1, roughness: .18, emissive: '#ffb020', emissiveIntensity: .25, clearcoat: 1 });
  const estrella = new THREE.Mesh(geoEst, matEst); estrella.visible = false; estrella.userData.dia = 24; scene.add(estrella);
  const CIMA = new THREE.Vector3(0, BASE + ALTO + .16, 0);

  // Alejandro duende, al lado del árbol
  const hp = hojaPixel(hoja, 12, 11);
  const ale = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.19), new THREE.MeshBasicMaterial({ map: hp.tex, alphaTest: .5, color: '#d0d0d0' }));
  const ALE = new THREE.Vector3(1.62, .56, 1.2); ale.position.copy(ALE); scene.add(ale);
  const sombraAle = manchaSombra(.42, .45); sombraAle.position.set(ALE.x, .008, ALE.z); scene.add(sombraAle);

  const ch = chispas(M, 2400), conf = confeti(M, 320, azar(8), { suelo: .01 });

  /* ---------- guion ---------- */
  const T0 = 1.25, PASO = orden.length ? Math.min(.11, 1.6 / orden.length) : 0;
  const tFinOrden = T0 + orden.length * PASO;
  const tNuevo = nuevoAdorno ? tFinOrden + .55 : Infinity, DUR_VUELO = 1.25;
  const tEstrella = llegaEstrella ? (nuevoAdorno ? tNuevo + DUR_VUELO + .5 : tFinOrden + .5) : Infinity, DUR_EST = 2.6;
  const tEstrellaPuesta = estrellaPuesta && !llegaEstrella ? tFinOrden + .2 : tEstrella + DUR_EST;
  const tEncender = completo ? (llegaEstrella ? tEstrellaPuesta + .1 : tFinOrden + .4) : Infinity;
  const progreso = (t) => { // cuántos adornos van puestos (con fracción)
    let k = PASO ? lim((t - T0) / PASO, 0, orden.length) : 0;
    if (t >= tNuevo + DUR_VUELO) k += 1;
    return total ? k / 23 : 0;
  };
  const TD = .46;
  orden.forEach((d, k) => aparecer(dijes.get(d), TD, T0 + k * PASO + .05, .45));
  if (nuevoAdorno) dijes.get(nuevoAdorno).scale.setScalar(TD);
  // la dirección en que mira el árbol: el adorno nuevo queda de frente (un poquito hacia Alejandro)
  const giroBase = nuevoAdorno ? LUGAR[nuevoAdorno - 1].fi - Math.PI / 2 + .35 : (orden.length ? LUGAR[orden[orden.length - 1] - 1].fi - Math.PI / 2 : .3);
  let giro = giroBase - .9, vel = 0, arrastrando = false, tSoltó = -9;
  const tCalma = Math.max(tFinOrden, nuevoAdorno ? tNuevo + DUR_VUELO : 0, llegaEstrella ? tEstrella + DUR_EST : 0) + 2.2;

  // toques: girar el árbol y tocar adornos
  M.puntero({
    alArrastrar: dx => { arrastrando = true; vel = dx * 9; giro += dx * 5.5; },
    alSoltar: () => { arrastrando = false; tSoltó = M.t; },
    alTocar: v => {
      const objs = [...dijes.values()].filter(s => s.visible && s.scale.x > .1); if (estrella.visible) objs.push(estrella);
      const hit = M.rayo(v).intersectObjects(objs, false)[0];
      if (hit) { const o = hit.object; o.userData.toque = M.t; alTocar?.(o.userData.dia); navigator.vibrate?.(8);
        const p = o.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 24; i++) ch.emitir(p, new THREE.Vector3(rnd() - .5, rnd() - .2, rnd() - .5).multiplyScalar(1.4), { vida: .7 + rnd() * .4, t: .05 + rnd() * .05, c: [1, .85, .45], g: .6, roce: .95, tw: 14 }); }
    }
  });

  const mira = new THREE.Vector3(0, 2.05, 0), tmp = new THREE.Vector3(), col = new THREE.Color(), CALIDA = new THREE.Color('#ffd59a'), CERO = new THREE.Matrix4().makeScale(0, 0, 0);
  let colgado = !nuevoAdorno, encendido = false, puesta = !llegaEstrella;
  const brote = (p, n = 30, c = [1, .82, .42], f = 1.2) => { for (let i = 0; i < n; i++) ch.emitir(p, new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(f * (.3 + rnd() * .7)), { vida: .6 + rnd() * .6, t: .04 + rnd() * .07, c, g: .5, roce: .95, tw: 16 }); };
  const posVueloEstrella = t => { const u = tramo(t, tEstrella, tEstrella + DUR_EST), e = 1 - Math.pow(1 - u, 2.2), R = 2.6 * (1 - e), fi = -1.2 + e * Math.PI * 3.2;
    return new THREE.Vector3(Math.cos(fi) * R, ALE.y + .3 + e * (CIMA.y - ALE.y - .3) + Math.sin(e * Math.PI) * .5, Math.sin(fi) * R + .9 * (1 - e)); };

  await M.iniciar({
    paso(dt, t) {
      // pops con chispitas
      for (const p of pop) if (!p.hecho && t >= p.t0) { p.hecho = true; p.obj.visible = true; brote(p.obj.getWorldPosition(tmp), 14, [1, .85, .5], .8); }
      // el adorno nuevo vuela desde las manos de Alejandro
      if (nuevoAdorno && t >= tNuevo && t < tNuevo + DUR_VUELO) { const s = dijes.get(nuevoAdorno); ch.emitir(s.getWorldPosition(tmp), new THREE.Vector3((rnd() - .5) * .3, (rnd() - .5) * .3, (rnd() - .5) * .3), { vida: .6 + rnd() * .4, t: .05 + rnd() * .06, c: rnd() < .7 ? [1, .8, .4] : [1, 1, 1], g: .3, tw: 18 }); }
      if (!colgado && t >= tNuevo + DUR_VUELO) { colgado = true; const s = dijes.get(nuevoAdorno); brote(s.getWorldPosition(tmp), 70, [1, .85, .45], 1.6); navigator.vibrate?.(15); alColgar?.(nuevoAdorno); }
      if (llegaEstrella && t > tEstrella && t < tEstrella + DUR_EST) { const p = posVueloEstrella(t); for (let k = 0; k < 4; k++) ch.emitir(p, new THREE.Vector3((rnd() - .5) * .5, (rnd() - .5) * .5 - .2, (rnd() - .5) * .5), { vida: .7 + rnd() * .6, t: .05 + rnd() * .08, c: rnd() < .75 ? [1, .78, .35] : [1, 1, 1], g: .4, tw: 18 }); }
      if (!puesta && t >= tEstrella + DUR_EST) { puesta = true; brote(CIMA, 260, [1, .8, .4], 2.6); }
      if (!encendido && t >= tEncender) { encendido = true; conf.estallido(CIMA.clone().add(new THREE.Vector3(0, .2, 0)), { cantidad: 200, fuerza: 3.2, cono: 1.6, arriba: .5 }); alEncender?.(); }
      // luciérnagas doradas cuando está encendido
      if (encendido && rnd() < .4) ch.emitir(sobre(BASE + rnd() * ALTO, rnd() * 6.283, 1.35), new THREE.Vector3(0, .15 + rnd() * .25, 0), { vida: 3, t: .035 + rnd() * .04, c: [.95, .9, .5], tw: 6 });
      ch.paso(dt); conf.paso(dt, t);
      // giro del árbol: al principio se acomoda solo; después gira lento o con el dedo
      if (!arrastrando) {
        if (t < tCalma) giro += (giroBase - giro) * Math.min(1, dt * 1.6);
        else { vel *= Math.pow(.9, dt * 60); giro += vel * dt + (t - tSoltó > 2.5 ? .12 * dt : 0); }
      }
    },
    dibujar(t) {
      arbol.rotation.y = giro;
      const k = progreso(t);
      // guirnalda, cinta, esferas, luces y regalos según el avance
      // la decoración de base se pone completa al principio (guirnalda de arriba abajo, cinta, esferas y luces)
      geoG.setDrawRange(0, Math.floor(totalG * suave(tramo(t, .1, 1.2)) / 3) * 3);
      geoC.setDrawRange(0, Math.floor(totalC * suave(tramo(t, .3, 1.35)) / 3) * 3);
      datosEsf.forEach((d, i) => { const e = rebote(tramo(t, .25 + i * .022, .55 + i * .022)); if (e <= 0) return;
        v1.setScalar(d.r * e); m4.compose(d.p, q0, v1); bolas.setMatrixAt(i, m4); v1.setScalar(d.r * e); tmp.copy(d.p); tmp.y += d.r * e; m4.compose(tmp, q0, v1); tapitas.setMatrixAt(i, m4); });
      bolas.instanceMatrix.needsUpdate = tapitas.instanceMatrix.needsUpdate = true;
      const lucesOn = encendido ? NL : Math.round(NL * suave(tramo(t, .4, 1.3)));
      datosLuz.forEach((d, i) => {
        if (i >= lucesOn) { focos.setMatrixAt(i, CERO); return; }
        focos.setMatrixAt(i, d.m);
        if (encendido) { const ti = tEncender + .1 + (CIMA.y - d.h) * .28, u = tramo(t, ti, ti + .25); col.copy(u > 0 ? d.c : CALIDA).multiplyScalar(u > 0 ? (2.1 + .9 * Math.sin(t * 3 + d.f)) * u + .9 * (1 - u) : 1.2); }
        else col.copy(CALIDA).multiplyScalar(1 + .45 * Math.sin(t * 2.2 + d.f));
        focos.setColorAt(i, col); });
      focos.instanceMatrix.needsUpdate = true; focos.instanceColor.needsUpdate = true;
      regalosArbol.forEach(({ r, desde }, i) => { const vis = t > .9 + i * .1 && k * 23 >= desde - .01; if (vis && !r.visible) { r.visible = true; r.userData.t0 = t; brote(r.getWorldPosition(tmp).add(new THREE.Vector3(0, .3, 0)), 16, [1, .85, .5], 1); }
        r.visible = vis; if (vis) r.scale.setScalar(rebote(tramo(t, r.userData.t0, r.userData.t0 + .45))); });
      // pops de los adornos
      for (const p of pop) if (p.obj.visible) p.obj.scale.setScalar(p.esc * rebote(tramo(t, p.t0, p.t0 + p.dur)));
      // el adorno nuevo
      if (nuevoAdorno) {
        const s = dijes.get(nuevoAdorno), L = LUGAR[nuevoAdorno - 1];
        if (t < tNuevo) { s.visible = false; }
        else {
          s.visible = true; arbol.updateMatrixWorld();
          const destino = sobre(L.h, L.fi, 1.13, radioReal), u = tramo(t, tNuevo, tNuevo + DUR_VUELO), e = suave(u);
          if (u < 1) { const ini = arbol.worldToLocal(new THREE.Vector3(ALE.x - .25, ALE.y + .35, ALE.z + .1));
            s.position.lerpVectors(ini, destino, e); s.position.y += Math.sin(u * Math.PI) * .9; s.scale.setScalar(TD + Math.sin(u * Math.PI) * .25); s.material.rotation = Math.sin(u * 12) * .3 * (1 - u); }
          else { s.position.copy(destino); const b = tramo(t, tNuevo + DUR_VUELO, tNuevo + DUR_VUELO + .5); s.scale.setScalar(TD * (1 + Math.sin(b * Math.PI) * .45)); s.material.rotation = Math.sin((t - tNuevo) * 5) * .25 * Math.exp(-(t - tNuevo - DUR_VUELO) * 1.2); }
        }
      }
      // adornos que se mecen y responden al toque
      for (const [d, s] of dijes) { if (d === nuevoAdorno && t < tNuevo + DUR_VUELO + .4) continue; const tq = s.userData.toque ?? -9, b = tramo(t, tq, tq + .5);
        s.material.rotation = Math.sin(t * 1.6 + d) * .06 + Math.sin(b * Math.PI) * Math.sin(b * 18) * .3;
        if (b > 0 && b < 1) s.scale.setScalar(TD * (1 + Math.sin(b * Math.PI) * .4)); }
      // la estrella
      if (estrellaPuesta && t >= (llegaEstrella ? tEstrella : tEstrellaPuesta)) {
        estrella.visible = true;
        if (llegaEstrella && t < tEstrella + DUR_EST) { estrella.position.copy(posVueloEstrella(t)); estrella.rotation.set(0, t * 6, Math.sin(t * 3) * .3); estrella.scale.setScalar(.7 + .3 * tramo(t, tEstrella, tEstrella + DUR_EST)); }
        else { const b = tramo(t, tEstrellaPuesta, tEstrellaPuesta + .6), tq = tramo(t, estrella.userData.toque ?? -9, (estrella.userData.toque ?? -9) + .6);
          estrella.position.copy(CIMA); estrella.rotation.set(0, Math.sin(t * .8) * .35 + (1 - b) * 6.283 + tq * 6.283, 0); estrella.scale.setScalar(rebote(b) * (1 + Math.sin(tq * Math.PI) * .25)); }
      }
      const on = encendido ? tramo(t, tEncender, tEncender + .3) : 0;
      matEst.emissiveIntensity = .25 + .6 * on + (encendido ? 1.4 * Math.exp(-(t - tEncender) * 3) : 0);
      M.bloomPass.strength = .55 + .25 * on + (encendido ? .45 * Math.exp(-(t - tEncender) * 2.5) : 0);
      // Alejandro: saluda, y cuando cuelga el adorno o se enciende el árbol pone ojitos de corazón
      const feliz = (nuevoAdorno && colgado && t < tNuevo + DUR_VUELO + 3) || (encendido && t < tEncender + 4);
      hp.cuadro(Math.floor(t * 10) % 12, feliz ? 8 : 0);
      const lanza = nuevoAdorno ? Math.sin(Math.PI * tramo(t, tNuevo - .3, tNuevo + .25)) : 0;
      ale.position.y = ALE.y + Math.abs(Math.sin(t * 2.4)) * .04 + lanza * .18; ale.rotation.z = -lanza * .12;
      aspas.rotation.z = -t * 14;
      // cámara: se acerca un poquito mientras se arma el árbol
      const c = suave(tramo(t, 0, Math.min(tCalma, 6)));
      camera.position.set(Math.sin(t * .17) * .25, 2.45 - .1 * c, 10.4 - .8 * c); mira.set(0, 2.05, 0); camera.lookAt(mira);
      ch.dibujar(t);
    }
  });
  return { detener: M.detener };
}
