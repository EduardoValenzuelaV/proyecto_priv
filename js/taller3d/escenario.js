/* TALLER 3D · El taller de Alejandro (paredes de madera, ventana con atardecer, guirnalda, corona, repisas, ventilador),
   compartido por las escenas que pasan ahí (el árbol y la imprenta de cupones). Las texturas quedan guardadas, así la
   segunda escena que lo usa se arma al tiro. */
import { THREE, RoundedBoxGeometry, azar, madera, papelRegalo, materialRaso, regaloCerrado, moño, texturaCanvas, grano, fuentes, fusionarEstaticos } from './base.js?v=3';

const PAPELES_DEF = [{ base: ['#2d6ad8', '#173d8f'], motivo: 'puntos' }, { base: ['#22a05a', '#126236'], motivo: 'rayas' }, { base: ['#dc2b3d', '#9e1220'], motivo: 'estrellas' },
    { base: ['#e86a92', '#b53a63'], motivo: 'corazones' }, { base: ['#e8a33a', '#b8661c'], motivo: 'puntos' }, { base: ['#7a3fb8', '#4a1f7a'], motivo: 'estrellas' }];
const PISO = [1024, 1024, [104, 64, 38], { tablas: 7, semilla: 3 }], PARED = [1024, 1024, [128, 80, 48], { tablas: 8, semilla: 11, juntas: .7 }];

// dibuja las texturas del taller de a poco, en ratos libres, para que después la escena se arme al instante
export function prepararTexturas(libre = f => setTimeout(f, 30)) {
  const tareas = [() => fuentes(), () => madera(...PISO), () => madera(...PARED), ...PAPELES_DEF.map((p, i) => () => papelRegalo({ ...p, semilla: i + 2, tam: 512 })),
    () => armarTaller(new THREE.Group(), { luces: false })];
  const sig = () => { const f = tareas.shift(); if (!f) return; try { f(); } catch {} libre(sig); };
  libre(sig);
}

// opciones: alfombra y regalos del rincón (el árbol los usa; la imprenta no los ve); luces: las del taller
export function armarTaller(T, { alfombra = true, rincon = true, luces = true } = {}) {
  const mPiso = new THREE.MeshStandardMaterial({ map: madera(...PISO), roughness: .5 });
  mPiso.map.rotation = Math.PI / 2; mPiso.map.repeat.set(4, 4);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mPiso); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; T.add(piso);
  const mPared = new THREE.MeshStandardMaterial({ map: madera(...PARED), roughness: .75 });
  mPared.map.repeat.set(2.2, 1);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), mPared); pared.position.set(0, 4, -3.4); pared.receiveShadow = true; T.add(pared);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(16, .22, .06), new THREE.MeshStandardMaterial({ color: '#4a2c1a', roughness: .6 })); zocalo.position.set(0, .11, -3.37); T.add(zocalo);
  for (const x of [-7.8, 7.8]) { const lado = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), mPared); lado.position.set(x, 4, 1.6); lado.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; T.add(lado); }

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
  }, { clave: 'cielo' });
  const VX = -2.35, VY = 3.05, VW = 1.45, VH = 1.75;
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(VW, VH), new THREE.MeshBasicMaterial({ map: cielo, color: '#d9d9d9' })); vidrio.position.set(VX, VY, -3.39); T.add(vidrio);
  const mMarco = new THREE.MeshStandardMaterial({ color: '#5a3520', roughness: .55 });
  const listón = (w, h, x, y, z = -3.33, d = .1) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mMarco); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; T.add(b); return b; };
  listón(VW + .24, .12, VX, VY + VH / 2 + .06); listón(VW + .24, .12, VX, VY - VH / 2 - .06); listón(.12, VH + .24, VX - VW / 2 - .06, VY); listón(.12, VH + .24, VX + VW / 2 + .06, VY);
  listón(VW, .05, VX, VY, -3.36, .04); listón(.05, VH, VX, VY, -3.36, .04);
  listón(VW + .5, .08, VX, VY - VH / 2 - .16, -3.24, .3);
  // plato de cerezas en el alféizar
  { const plato = new THREE.Mesh(new THREE.CylinderGeometry(.2, .14, .04, 24), new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: .3 })); plato.position.set(VX + .25, VY - VH / 2 - .1, -3.2); T.add(plato);
    const mC = new THREE.MeshPhysicalMaterial({ color: '#b3122a', roughness: .2, clearcoat: 1 });
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 10), mC); c.position.set(VX + .25 + Math.cos(i * 1.3) * .08, VY - VH / 2 - .045, -3.2 + Math.sin(i * 1.3) * .06); c.castShadow = true; T.add(c); } }

  // guirnalda de luces en la pared
  const luzPared = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), 30);
  { const pts = [], o = new THREE.Object3D(), PAL = ['#ff5a6e', '#ffd36b', '#6fb0ff', '#7dffa8', '#ffb36b'];
    for (let i = 0; i <= 60; i++) { const u = i / 60, x = -4.2 + u * 8.4; pts.push(new THREE.Vector3(x, 5.35 - .32 * Math.abs(Math.sin(u * Math.PI * 3)), -3.3)); }
    const curva = new THREE.CatmullRomCurve3(pts);
    T.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 120, .012, 5), new THREE.MeshStandardMaterial({ color: '#1f3a24', roughness: .6 })));
    for (let i = 0; i < 30; i++) { o.position.copy(curva.getPointAt((i + .5) / 30)); o.position.y -= .05; o.updateMatrix(); luzPared.setMatrixAt(i, o.matrix); luzPared.setColorAt(i, new THREE.Color(PAL[i % PAL.length]).multiplyScalar(1.4)); } }
  T.add(luzPared);

  // corona en la pared
  { const g = new THREE.Group(); g.position.set(2.3, 4.35, -3.3);
    const texHojas = texturaCanvas(256, 64, (c, w, h) => { c.fillStyle = '#1c4a2a'; c.fillRect(0, 0, w, h); const r = azar(8); for (let i = 0; i < 500; i++) { const v = 60 + r() * 90; c.strokeStyle = `rgb(${20 + v * .15},${v},${40 + v * .2})`; c.lineWidth = 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 16, y + (r() - .5) * 16); c.stroke(); } }, { repetir: true, clave: 'corona' });
    texHojas.repeat.set(6, 1);
    const toro = new THREE.Mesh(new THREE.TorusGeometry(.42, .13, 14, 48), new THREE.MeshStandardMaterial({ map: texHojas, roughness: .8 })); toro.castShadow = true; g.add(toro);
    const mB = new THREE.MeshPhysicalMaterial({ color: '#c8102e', roughness: .25, clearcoat: 1 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2, b = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), mB); b.position.set(Math.cos(a) * .42, Math.sin(a) * .42, .12); g.add(b); }
    const lazo = moño(materialRaso('#c8202f'), .55); lazo.rotation.x = Math.PI / 2; lazo.position.set(0, -.44, .12); g.add(lazo);
    T.add(g); }

  // repisas con juguetes y regalitos
  const raso = materialRaso('#f0bd48'), rasoBlanco = materialRaso('#f4ead8');
  const PAPELES = PAPELES_DEF.map((p, i) => papelRegalo({ ...p, semilla: i + 2, tam: 512 }));
  const mRepisa = new THREE.MeshStandardMaterial({ color: '#6b4228', roughness: .6 });
  for (const y of [2.0, 2.95]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.6, .07, .36), mRepisa); r.position.set(2.4, y, -3.2); r.castShadow = r.receiveShadow = true; T.add(r); }
  { // repisa de abajo: frasco de galletas y regalitos
    const frasco = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .36, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: .9, roughness: .05, thickness: .2, transparent: true, opacity: .5 }));
    frasco.position.set(1.95, 2.22, -3.18); T.add(frasco);
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .05, 24), new THREE.MeshStandardMaterial({ color: '#c8343f', roughness: .4 })); tapa.position.set(1.95, 2.42, -3.18); T.add(tapa);
    const mG = new THREE.MeshStandardMaterial({ color: '#b87333', roughness: .8 });
    for (let i = 0; i < 4; i++) { const gal = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .025, 16), mG); gal.position.set(1.95 + (i % 2 - .5) * .06, 2.08 + i * .05, -3.18); gal.rotation.set(.3 * i, 0, .4); T.add(gal); }
    const r1 = regaloCerrado({ ancho: .34, alto: .26, papel: PAPELES[3], raso: rasoBlanco }); r1.position.set(2.45, 2.035, -3.2); r1.rotation.y = .3; T.add(r1);
    const r2 = regaloCerrado({ ancho: .26, alto: .3, papel: PAPELES[0], raso }); r2.position.set(2.85, 2.035, -3.18); r2.rotation.y = -.2; T.add(r2);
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
    oso.traverse(m => { if (m.isMesh) m.castShadow = true; }); T.add(oso);
    const camion = new THREE.Group(); camion.position.set(2.65, 2.99, -3.16); camion.rotation.y = -.3;
    const mR = new THREE.MeshPhysicalMaterial({ color: '#c8343f', roughness: .3, clearcoat: .8 }), mA = new THREE.MeshPhysicalMaterial({ color: '#3a6fd8', roughness: .3, clearcoat: .8 }), mN = new THREE.MeshStandardMaterial({ color: '#222', roughness: .7 });
    const carga = new THREE.Mesh(new RoundedBoxGeometry(.42, .2, .22, 2, .02), mA); carga.position.set(-.1, .17, 0);
    const cab = new THREE.Mesh(new RoundedBoxGeometry(.18, .26, .22, 2, .03), mR); cab.position.set(.22, .2, 0);
    camion.add(carga, cab);
    for (const [x, z] of [[-.2, .12], [-.2, -.12], [.2, .12], [.2, -.12]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .04, 16), mN); w.rotation.x = Math.PI / 2; w.position.set(x, .06, z); camion.add(w); }
    camion.traverse(m => { if (m.isMesh) m.castShadow = true; }); T.add(camion);
  }
  // regalos apilados en el rincón
  if (rincon) [[2.55, -2.65, .62, .5, 2, .3], [3.1, -2.2, .5, .42, 1, -.4], [2.62, -2.62, .42, .34, 4, .5, .5]].forEach(([x, z, a, h, p, ry, y = 0]) => {
    const r = regaloCerrado({ ancho: a, alto: h, papel: PAPELES[p], raso: p === 2 ? rasoBlanco : raso }); r.position.set(x, y, z); r.rotation.y = ry; T.add(r); });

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
    g.add(aspas); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); T.add(g); }

  // alfombra roja ovalada
  if (alfombra) { const alf = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ roughness: 1,
      map: texturaCanvas(512, 512, (g, w) => { g.fillStyle = '#a3172a'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill();
        for (const [r, c] of [[.92, '#c8283c'], [.84, '#a3172a'], [.55, '#b81f33']]) { g.strokeStyle = c; g.lineWidth = w * .035; g.beginPath(); g.arc(w / 2, w / 2, w / 2 * r, 0, 7); g.stroke(); }
        grano(g, w, w, 22, azar(2)); }, { clave: 'alfombra' }) }));
    alf.rotation.x = -Math.PI / 2; alf.scale.set(2.3, 1.55, 1); alf.position.set(0, .006, .25); alf.receiveShadow = true; T.add(alf); }

  /* ---------- luces de la escena ---------- */
  let clave = null;
  if (luces) { T.add(new THREE.HemisphereLight('#ffe0bc', '#3a2216', .62));
  clave = new THREE.DirectionalLight('#ffd2a0', 1.25); clave.position.set(3.5, 7, 6); clave.castShadow = true;
  clave.shadow.mapSize.set(1024, 1024); Object.assign(clave.shadow.camera, { left: -5, right: 5, top: 7, bottom: -1, near: 1, far: 20 }); clave.shadow.radius = 6; clave.shadow.bias = -.0005; T.add(clave);
  const ventanaLuz = new THREE.DirectionalLight('#ffb98a', .6); ventanaLuz.position.set(-5, 4, -1); T.add(ventanaLuz); }
  // todo lo quieto en pocas mallas (el ventilador sigue girando aparte)
  fusionarEstaticos(T, [aspas]);
  return { aspas, PAPELES, raso, rasoBlanco, clave };
}
