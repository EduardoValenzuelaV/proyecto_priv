/* TALLER 3D · El árbol de Dallana dentro del taller de Alejandro.
   Al abrirlo se ve cómo se va decorando: cada puertita abierta cuelga su adorno pixel y suma esferas de vidrio,
   guirnalda, cinta y lucecitas; Alejandro trae el adorno nuevo y lo cuelga. El 24 llega la estrella volando y,
   con los 24 adornos, el árbol se enciende de colores. Se gira con el dedo y cada adorno se puede tocar. */
import { THREE, RoundedBoxGeometry, crearMotor, azar, lim, suave, salida, rebote, tramo, madera, papelRegalo, materialRaso, regaloCerrado, moño,
  chispas, confeti, manchaSombra, cargarImagen, texturaPixel, hojaPixel, texturaCanvas, grano, fusionarEstaticos } from './base.js?v=3';
import { armarTaller } from './escenario.js?v=3';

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
  // desde Nochebuena (24 de diciembre) la estrella va en la punta aunque la puertita 24 no se haya abierto;
  // la primera vez que se ve el árbol desde ese día, llega volando
  const hoyF = new Date(), diaEstrella = (hoyF.getMonth() === 11 && hoyF.getDate() >= 24) || hoyF.getMonth() === 0;
  const estrellaPuesta = tiene.has(24) || diaEstrella;
  const nuevoAdorno = nuevo >= 1 && nuevo <= 23 && tiene.has(nuevo) ? nuevo : 0;
  let llegaEstrella = nuevo === 24 && estrellaPuesta;
  if (!llegaEstrella && diaEstrella && !tiene.has(24)) {
    try { const k = 'dallanaEstrellaVista', ano = String(hoyF.getMonth() === 0 ? hoyF.getFullYear() - 1 : hoyF.getFullYear()); if (localStorage.getItem(k) !== ano) { llegaEstrella = true; localStorage.setItem(k, ano); } } catch {}
  }
  // orden en que se van poniendo (el nuevo queda para el final)
  const orden = [...tiene].filter(d => d >= 1 && d <= 23 && d !== nuevoAdorno).sort((a, b) => a - b);
  const total = orden.length + (nuevoAdorno ? 1 : 0);

  /* ---------- el taller (compartido con la imprenta de cupones) ---------- */
  const tallerG = new THREE.Group(); scene.add(tallerG);
  const { aspas, PAPELES, raso, rasoBlanco } = armarTaller(tallerG);

  /* ---------- el pino: una sola malla de pisos con puntas caídas, agujas pintadas y luz más clara en las puntas ---------- */
  const arbol = new THREE.Group(); scene.add(arbol);
  const texAgujas = texturaCanvas(256, 256, (g, w, h) => { g.fillStyle = '#c4cfc0'; g.fillRect(0, 0, w, h); const r = azar(5);
    for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, l = 7 + r() * 14, v = 120 + r() * 135; g.strokeStyle = `rgb(${v * .88},${v},${v * .86})`;
      g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y + l); g.stroke(); } }, { repetir: true, clave: 'agujas' });
  texAgujas.repeat.set(9, 1);
  const geoPino = (() => { const pos = [], col = [], uv = [], idx = [], S = 96, OSCURO = new THREE.Color('#0a2c17'), CLARO = new THREE.Color('#3f8c48'), c = new THREE.Color();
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
  const pino = new THREE.Mesh(geoPino, new THREE.MeshStandardMaterial({ map: texAgujas, vertexColors: true, roughness: .92, envMapIntensity: .4, side: THREE.DoubleSide }));
  pino.castShadow = true; pino.receiveShadow = true; arbol.add(pino);
  // ramitas: tarjetas con agujas dibujadas, todas en una sola malla instanciada. Rompen el contorno liso (lo que lo hacía
  // ver de plastilina), se dan sombra entre ellas y se iluminan como follaje (normal hacia afuera y arriba)
  const texRama = texturaCanvas(256, 128, (g, w, h) => { const r = azar(9); g.lineCap = 'round';
    const rama = (x0, y0, x1, y1, grosor, largo, n, cuerpo) => { const ang = Math.atan2(y1 - y0, x1 - x0);
      if (cuerpo) { g.fillStyle = '#1d5a2c'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 - cuerpo, x1, y1); g.quadraticCurveTo((x0 + x1) / 2, y0 + cuerpo, x0, y0); g.fill(); }
      g.strokeStyle = '#4a3220'; g.lineWidth = grosor; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      for (let i = 0; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, l = largo * (1 - .45 * u) * (.75 + r() * .5);
        for (const s of [-1, 1]) { const a = ang + s * (.55 + r() * .5), v = 70 + r() * 90 + u * 60;
          g.strokeStyle = `rgb(${v * .3 | 0},${v | 0},${v * .48 | 0})`; g.lineWidth = 2.4 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } } };
    rama(8, 64, 248, 62, 3.5, 32, 34, 34);
    for (const [u, s] of [[.2, -1], [.36, 1], [.52, -1], [.66, 1]]) { const x = 8 + 236 * u; rama(x, 64, x + 62, 64 + s * 38, 2, 18, 11, 0); }
  }, { clave: 'ramita' });
  const geoRama = new THREE.PlaneGeometry(.44, .22, 4, 1); geoRama.translate(.2, 0, 0);
  { const p = geoRama.attributes.position; for (let i = 0; i < p.count; i++) { const x = Math.max(0, p.getX(i)); p.setZ(i, -.45 * x * x); } geoRama.computeVertexNormals(); }
  const matRama = new THREE.MeshStandardMaterial({ map: texRama, alphaTest: .42, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .35 });
  matRama.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n  transformedNormal = normalMatrix * normalize(vec3(instanceMatrix[3].x, .5 + .6 * position.x, instanceMatrix[3].z));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = gl_FrontFacing ? 1.0 : -1.0;\n  vec3 normal = normalize(vNormal);\n  vec3 nonPerturbedNormal = normal;'); };
  matRama.customProgramCacheKey = () => 'ramas';
  { const r = azar(31), lista = [], X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), m = new THREE.Matrix4(), DENS = M.calidad >= 1 ? 8.5 : 5.5;
    const poner = (fi, h, rr, caida, largo, rollMax, v) => { const rad = new THREE.Vector3(Math.cos(fi), 0, Math.sin(fi)), tg = new THREE.Vector3(-Math.sin(fi), 0, Math.cos(fi));
      X.copy(rad).multiplyScalar(Math.cos(caida)).add(new THREE.Vector3(0, -Math.sin(caida), 0)).addScaledVector(tg, (r() - .5) * .6).normalize();
      Y.copy(tg).applyAxisAngle(X, (r() - .5) * rollMax); Y.addScaledVector(X, -X.dot(Y)).normalize(); Z.crossVectors(X, Y);
      P.copy(rad).multiplyScalar(rr).setY(h); m.makeBasis(X, Y, Z).scale(new THREE.Vector3(largo, largo, largo)).setPosition(P); lista.push([m.clone(), v]); };
    PISOS.forEach(([yb, yt, rb, rt], k) => { const pend = Math.atan2(yt - yb, rb - rt);
      for (const s of [.1, .3, .5, .72, .94]) { const rr = rt + (rb - rt) * Math.pow(s, .8), h = yt - s * (yt - yb), n = Math.max(10, Math.round(Math.PI * 2 * rr * DENS * (1.5 - .4 * rb)));
        for (let i = 0; i < n; i++) { const fi = (i + r() * .7) / n * Math.PI * 2 + k * .7 + s * 3;
          poner(fi, h + .03, rr - .07 - .1 * s, pend * (1 - .45 * s * s) * (k >= 5 ? .62 : 1) + (r() - .5) * .25, (.75 + .3 * rb) * (.8 + r() * .4), 1.1, .62 + .38 * r() + .12 * s); } } });
    for (let i = 0; i < 16; i++) poner(i * 2.4, BASE + ALTO - .75 + i * .028, .03, -.35 - r() * .55 - i * .02, .5 + r() * .18, 1, .85 + .25 * r());   // la punta
    const ramas = new THREE.InstancedMesh(geoRama, matRama, lista.length), c = new THREE.Color();
    lista.forEach(([mm, v], i) => { ramas.setMatrixAt(i, mm); ramas.setColorAt(i, c.setRGB(v * .95, v, v * (.9 + .15 * r()))); });
    ramas.castShadow = true; ramas.receiveShadow = true; arbol.add(ramas); }
  const punta = new THREE.Mesh(new THREE.ConeGeometry(.09, .4, 12), new THREE.MeshStandardMaterial({ color: '#2f6e36', roughness: .9 })); punta.position.y = BASE + ALTO - .05; arbol.add(punta);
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
    datosEsf.push({ p: sobre(h, fi, 1.08, radioReal).add(new THREE.Vector3(0, -.05, 0)), r }); bolas.setColorAt(i, new THREE.Color(COLS[i % COLS.length])); bolas.setMatrixAt(i, CERO0); tapitas.setMatrixAt(i, CERO0); }
  arbol.add(bolas, tapitas);
  // guirnalda dorada de cuentas y cinta de raso (de arriba hacia abajo, crecen con los adornos)
  const curvaGuirnalda = (vueltas, fase, k, caida) => { const pts = []; for (let i = 0; i <= 240; i++) { const u = i / 240, h = BASE + ALTO - .45 - u * (ALTO - .75), fi = u * Math.PI * 2 * vueltas + fase;
      pts.push(sobre(h, fi, k).add(new THREE.Vector3(0, -caida * Math.abs(Math.sin(u * vueltas * 7)), 0))); } return new THREE.CatmullRomCurve3(pts); };
  const geoG = new THREE.TubeGeometry(curvaGuirnalda(4.2, .5, 1.08, .06), 700, .016, 6);
  const guirnalda = new THREE.Mesh(geoG, new THREE.MeshStandardMaterial({ color: '#f0c860', metalness: 1, roughness: .22, emissive: '#3a2400' })); arbol.add(guirnalda);
  const totalG = geoG.index.count; geoG.setDrawRange(0, 0); guirnalda.frustumCulled = false;
  const curvaC = curvaGuirnalda(3.1, 2.6, 1.1, .0), geoC = (() => { const N = 400, pos = [], idx = [], ancho = .07;
    for (let i = 0; i <= N; i++) { const p = curvaC.getPointAt(i / N); pos.push(p.x, p.y - ancho / 2, p.z, p.x, p.y + ancho / 2, p.z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const cintaArbol = new THREE.Mesh(geoC, materialRaso('#b3142b')); cintaArbol.castShadow = true; arbol.add(cintaArbol);
  const totalC = geoC.index.count; geoC.setDrawRange(0, 0); cintaArbol.frustumCulled = false;
  // lucecitas
  const NL = 180, focos = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), NL);
  const datosLuz = [];
  { const o = new THREE.Object3D(), PAL = ['#ffd27a', '#ff5468', '#5da4ff', '#7bff9a', '#ffd27a', '#ffb0d0'];
    for (let i = 0; i < NL; i++) { const u = i / NL, h = BASE + ALTO - .3 - u * (ALTO - .45), fi = u * Math.PI * 2 * 6.5; o.position.copy(sobre(h, fi, 1.1)); o.updateMatrix();
      datosLuz.push({ h, m: o.matrix.clone(), c: new THREE.Color(PAL[i % PAL.length]), f: rnd() * 6 }); focos.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); focos.setColorAt(i, new THREE.Color('#000')); } }
  arbol.add(focos);

  // sus adornos pixel: los que ganó, cada uno en su lugar
  const dijes = new Map();
  for (let d = 1; d <= 23; d++) {
    if (!tiene.has(d)) continue;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaPixel(imgAdornos, (d - 1) * 18, 0, 18, 18), alphaTest: .5, color: '#e2e2e2' }));
    sp.center.set(.5, .82); const L = LUGAR[d - 1]; sp.position.copy(sobre(L.h, L.fi, 1.2, radioReal)); sp.userData.dia = d; sp.visible = false; sp.scale.setScalar(0);
    arbol.add(sp); dijes.set(d, sp);
  }
  // regalos bajo el árbol (aparecen a medida que avanza)
  const regalosArbol = [[{ p: 0 }, .5, [-1.35, 1.25], .5, 0], [{ p: 1 }, .42, [.95, 1.58], -.4, 0], [{ p: 2 }, .36, [.18, 1.9], .2, 4], [{ p: 3 }, .3, [-.62, 1.85], .7, 9], [{ p: 4 }, .28, [2.15, .6], -.3, 14], [{ p: 5 }, .38, [-1.98, .42], .2, 19]]
    .map(([{ p }, a, [x, z], ry, desde]) => { const r = regaloCerrado({ ancho: a, alto: a * .78, papel: PAPELES[p], raso: p === 2 ? rasoBlanco : raso }); r.position.set(x, 0, z); r.rotation.y = ry; r.visible = false; fusionarEstaticos(r); scene.add(r); return { r, desde }; });

  // estrella de la punta
  // estrella de cristal dorado con facetas (cada punta tiene dos caras que brillan distinto), halo, rayos y una luz cálida
  const PTS = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .13 : .32; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const vEst = [];
  for (let i = 0; i < 10; i++) { const [x1, y1] = PTS[i], [x2, y2] = PTS[(i + 1) % 10]; vEst.push(0, 0, .11, x1, y1, 0, x2, y2, 0, 0, 0, -.11, x2, y2, 0, x1, y1, 0); }
  const geoEst = new THREE.BufferGeometry(); geoEst.setAttribute('position', new THREE.Float32BufferAttribute(vEst, 3)); geoEst.computeVertexNormals();
  const matEst = new THREE.MeshPhysicalMaterial({ color: '#ffd35a', metalness: .9, roughness: .1, emissive: '#ffb020', emissiveIntensity: .45, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide });
  const estrella = new THREE.Mesh(geoEst, matEst); estrella.visible = false; estrella.userData.dia = 24; scene.add(estrella);
  const brillo = (clave, dibujar) => new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaCanvas(128, 128, dibujar, { clave }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  const halo = brillo('estrella-halo', (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(255,244,200,.95)'); r.addColorStop(.22, 'rgba(255,214,120,.55)'); r.addColorStop(.55, 'rgba(255,170,60,.15)'); r.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const rayos = brillo('estrella-rayos', (g, w, h) => { g.translate(w / 2, h / 2);
    for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); const l = i % 2 ? w * .3 : w * .48, gr = g.createLinearGradient(0, 0, 0, -l); gr.addColorStop(0, 'rgba(255,236,170,.9)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-2.2, 0); g.lineTo(0, -l); g.lineTo(2.2, 0); g.fill(); } });
  halo.scale.setScalar(1.5); rayos.scale.setScalar(2.1); halo.renderOrder = rayos.renderOrder = 5;
  const luzEst = new THREE.PointLight('#ffd27a', 0, 2.6, 1.6);
  estrella.add(halo, rayos, luzEst);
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
          const destino = sobre(L.h, L.fi, 1.2, radioReal), u = tramo(t, tNuevo, tNuevo + DUR_VUELO), e = suave(u);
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
      if (estrella.visible) {
        halo.material.opacity = .7 + .18 * Math.sin(t * 2.1); rayos.material.rotation = t * .22; rayos.material.opacity = .45 + .2 * Math.sin(t * 1.4 + 1);
        luzEst.intensity = 1.6 + .3 * Math.sin(t * 3);
        if (rnd() < .18) ch.emitir(estrella.position.clone().add(new THREE.Vector3((rnd() - .5) * .5, (rnd() - .5) * .5, (rnd() - .5) * .3)), new THREE.Vector3(0, .12 + rnd() * .1, 0), { vida: 1.2, t: .03 + rnd() * .02 });
      }
      const on = encendido ? tramo(t, tEncender, tEncender + .3) : 0;
      matEst.emissiveIntensity = .45 + .6 * on + (encendido ? 1.4 * Math.exp(-(t - tEncender) * 3) : 0);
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
