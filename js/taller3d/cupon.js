/* TALLER 3D · La imprenta de cupones de Alejandro: el papel sube línea por línea, se corta con borde dentado,
   da una vuelta en el aire y queda frente a ella para leerlo; al seguir, se guarda en una billetera de cuero. */
import { THREE, RoundedBoxGeometry, crearMotor, azar, suave, salida, tramo, madera, confeti, chispas,
  cargarImagen, texturaCanvas, texturaPixel, grano, manchaSombra, sinEmoji, fuentes, FIRMA, SANS, SERIF } from './base.js?v=3';
import { armarTaller } from './escenario.js?v=3';
import { sticker, temaDe } from './stickers.js?v=3';

// datos: { num, vale, texto } → { detener(), guardar(): Promise }
export async function montar(host, { num = 1, vale = '', texto = '' } = {}) {
  const [stickers] = await Promise.all([cargarImagen('assets/pixel/taller/stickers.png?v=2'), fuentes()]);
  const M = crearMotor(host, { fondo: '#1a110c', bloom: [0.5, 0.5, 0.93], exposicion: 1.0, ambiente: .4, fov: 35 });
  const { scene, camera } = M;
  const rnd = azar(41 + num);
  // de fondo, el taller de Alejandro (el mismo del árbol); la imprenta está en su mesa de trabajo
  const taller = new THREE.Group(); taller.position.set(0, -1, -1.5); scene.add(taller);
  armarTaller(taller, { alfombra: false, rincon: false });
  const mesa = new THREE.Mesh(new RoundedBoxGeometry(5.4, .16, 4.3, 2, .04), new THREE.MeshStandardMaterial({ map: madera(1024, 1024, [126, 80, 48]), roughness: .45 }));
  mesa.material.map.repeat.set(1.4, 1.4); mesa.position.set(0, -.08, .45); mesa.receiveShadow = true; scene.add(mesa);
  const luz = new THREE.DirectionalLight('#ffe3c0', 1.1); luz.position.set(-3, 7, 4); scene.add(luz);

  /* ---------- la impresora ---------- */
  const imp = new THREE.Group(); scene.add(imp);
  const plastico = new THREE.MeshPhysicalMaterial({ color: '#d9cdbb', roughness: .42, clearcoat: .35, clearcoatRoughness: .3 });
  const plastico2 = new THREE.MeshPhysicalMaterial({ color: '#cbbca6', roughness: .5, clearcoat: .2 });
  const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(1.8, .9, 1.25, 5, .14), plastico); cuerpo.position.y = .45; cuerpo.castShadow = cuerpo.receiveShadow = true; imp.add(cuerpo);
  const tapaImp = new THREE.Mesh(new RoundedBoxGeometry(1.6, .16, .7, 4, .07), plastico2); tapaImp.position.set(0, .93, -.2); tapaImp.castShadow = true; imp.add(tapaImp);
  const ranura = new THREE.Mesh(new RoundedBoxGeometry(1.55, .05, .09, 2, .02), new THREE.MeshStandardMaterial({ color: '#1f1612', roughness: .8 })); ranura.position.set(0, .905, .26); imp.add(ranura);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .5), new THREE.MeshStandardMaterial({ roughness: .6, transparent: true,
    map: texturaCanvas(900, 300, (g, w, h) => { g.fillStyle = '#d8c8b2'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill(); g.fillStyle = '#efe5d6'; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 32); g.fill();
      g.fillStyle = '#9c7f62'; g.font = `700 48px ${SANS}`; g.fillText('TALLER DE ALEJANDRO', 60, 120); g.font = `600 64px ${FIRMA}`; g.fillStyle = '#c0323f'; g.fillText('imprenta de cupones', 60, 210);
      g.fillStyle = '#cbb79c'; for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect(640 + i * 44, 170, 30, 70, 10); g.fill(); } }) }));
  panel.position.set(-.05, .45, .626); imp.add(panel);
  const ledV = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#5dff8a').multiplyScalar(2.5) }));
  const ledA = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffb02e' }));
  ledV.position.set(.62, .72, .63); ledA.position.set(.74, .72, .63); imp.add(ledV, ledA);
  for (const x of [-.7, .7]) for (const z of [-.45, .45]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .04, 16), new THREE.MeshStandardMaterial({ color: '#3a3030' })); p.position.set(x, .02, z); imp.add(p); }
  const ale = new THREE.Mesh(new THREE.PlaneGeometry(.7, .8), new THREE.MeshBasicMaterial({ map: texturaPixel(stickers, 84 * 4, 0, 84, 96), alphaTest: .5, color: '#d8d8d8', side: THREE.DoubleSide }));
  ale.position.set(-.52, 1.4, -.25); scene.add(ale);

  /* ---------- el cupón ---------- */
  const CW = 1.42, CL = CW * 735 / 1050;
  const VALE = sinEmoji(vale), TEXTO = sinEmoji(texto), TEMA = temaDe(vale, texto);
  // se dibuja a 1400 px (más nítido) con las medidas de siempre (1050 x 735)
  const texCupon = texturaCanvas(1400, 980, (g, W, H) => {
    g.fillStyle = '#fff8ec'; g.fillRect(0, 0, W, H); grano(g, W, H, 6); g.scale(W / 1050, H / 735); const w = 1050, h = 735;
    g.save(); g.beginPath(); g.rect(0, 0, 200, h); g.clip(); g.fillStyle = '#b81f2e'; g.fillRect(0, 0, 200, h); for (let i = -h; i < w; i += 36) { g.fillStyle = '#d33a4b'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 18, 0); g.lineTo(i + 18 + h, h); g.lineTo(i + h, h); g.fill(); } g.restore();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 28px ${SANS}`; g.letterSpacing = '6px'; g.fillText('CUPÓN', 103, 236); g.letterSpacing = '0px';
    g.font = `600 70px ${SERIF}`; g.fillText(`N.º ${num}`, 100, 320);
    g.imageSmoothingEnabled = false; g.drawImage(stickers, 0, 0, 84, 96, 50, 380, 100, 114); g.imageSmoothingEnabled = true;
    g.strokeStyle = '#c42736'; g.lineWidth = 5; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(212, 20); g.lineTo(212, h - 20); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ecdcc2'; g.lineWidth = 2; g.beginPath(); g.roundRect(230, 22, 798, 674, 14); g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#a8700f'; g.font = `700 26px ${SANS}`; g.letterSpacing = '7px'; g.fillText('CUPÓN PARA', 252, 80); g.letterSpacing = '0px';
    // el sticker va abajo a la derecha: las líneas que le pasan por el lado se acortan.
    // Busca los tamaños de letra más grandes que quepan (lo que regala, en Fraunces; el detalle, en DM Sans)
    const SX = 884, SY = 532, ST = 290, X = 252, ANCHO = 748, ANG = 470, ARRIBA = 104, ABAJO = 642;
    const envolver = (txt, y0, paso) => { const out = []; let l = '';
      for (const p of txt.split(' ')) { const t = l ? l + ' ' + p : p; if (l && g.measureText(t).width > (y0 + out.length * paso > SY - ST / 2 - 10 ? ANG : ANCHO)) { out.push(l); l = p; } else l = t; }
      if (l) out.push(l); return out; };
    let lay = null;
    for (let tv = 96; tv >= 56 && !lay; tv -= 4) { g.font = `italic 500 ${tv}px ${SERIF}`; const lv = envolver(VALE, ARRIBA + tv * .85, tv); if (lv.length > 2) continue;
      const yT = ARRIBA + lv.length * tv + 12;
      for (let td = 44; td >= 31 && !lay; td--) { g.font = `500 ${td}px ${SANS}`; const ld = envolver(TEXTO, yT + td * .95, td * 1.32);
        if (yT + ld.length * td * 1.32 <= ABAJO) lay = { tv, lv, td, ld, yT }; } }
    if (!lay) { g.font = `italic 500 56px ${SERIF}`; const lv = envolver(VALE, ARRIBA + 48, 56), yT = ARRIBA + lv.length * 56 + 12; let td = 31, ld;
      do { g.font = `500 ${td}px ${SANS}`; ld = envolver(TEXTO, yT + td * .95, td * 1.32); td--; } while (yT + ld.length * (td + 1) * 1.32 > ABAJO && td > 21); lay = { tv: 56, lv, td: td + 1, ld, yT }; }
    g.font = `italic 500 ${lay.tv}px ${SERIF}`; g.fillStyle = '#b01c2c'; lay.lv.forEach((l, i) => g.fillText(l, X - 3, ARRIBA + lay.tv * .85 + i * lay.tv));
    g.font = `500 ${lay.td}px ${SANS}`; g.fillStyle = '#2a1d14'; lay.ld.forEach((l, i) => g.fillText(l, X, lay.yT + lay.td * .95 + i * lay.td * 1.32));
    g.fillStyle = '#7a6555'; g.font = `700 19px ${SANS}`; g.letterSpacing = '1.5px'; g.fillText('CANJEABLE CON EDUARDO CUANDO TÚ QUIERAS', X, 676); g.letterSpacing = '0px';
    sticker(g, TEMA, SX, SY, ST, .12);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 21) g.lineTo(x, h - (x / 21 % 2 ? 16 : 2)); g.lineTo(w, h); g.closePath(); g.fill();
  });
  const FIL = 60, geoCupon = new THREE.PlaneGeometry(CW, CL, 1, FIL);
  const cuponG = new THREE.Group(); scene.add(cuponG);
  // sin luces encima: se ve tal cual se dibujó (nítido y claro); se aclara al llegar al frente
  const caraA = new THREE.Mesh(geoCupon, new THREE.MeshBasicMaterial({ map: texCupon, color: '#ffffff', alphaTest: .5, side: THREE.FrontSide, toneMapped: false }));
  const texAlfa = texturaCanvas(700, 490, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.scale(W / 1050, H / 735); const w = 1050, h = 735; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 21) g.lineTo(x, h - (x / 21 % 2 ? 16 : 2)); g.lineTo(w, h); g.closePath(); g.fill(); });
  texAlfa.colorSpace = THREE.NoColorSpace;
  const caraB = new THREE.Mesh(geoCupon, new THREE.MeshStandardMaterial({ color: '#d9d0c2', roughness: .9, side: THREE.BackSide, alphaMap: texAlfa, alphaTest: .5 }));
  caraA.castShadow = true; cuponG.add(caraA, caraB);
  const ps = geoCupon.attributes.position;
  const SALIDA = new THREE.Vector3(0, .905, .26);
  function curvarImpresion(L) { for (let i = 0; i < ps.count; i++) { const j = Math.floor(i / 2), v = j / FIL, x = (i % 2 ? .5 : -.5) * CW, s = L - v * CL;
    ps.setXYZ(i, x, SALIDA.y + s, SALIDA.z - (s > 0 ? .1 * s * s : 0)); } ps.needsUpdate = true; geoCupon.computeVertexNormals(); }
  function aplanar(b, L) { for (let i = 0; i < ps.count; i++) { const j = Math.floor(i / 2), v = j / FIL, x = (i % 2 ? .5 : -.5) * CW, s = L - v * CL;
    const cy = SALIDA.y + CL / 2, py = SALIDA.y + s, pz = SALIDA.z - .1 * s * s;
    ps.setXYZ(i, x, (py - cy) * (1 - b) + (CL / 2 - v * CL) * b, (pz - SALIDA.z + .05) * (1 - b)); } ps.needsUpdate = true; geoCupon.computeVertexNormals(); }

  /* ---------- la billetera ---------- */
  const billetera = new THREE.Group(); scene.add(billetera); billetera.visible = false;
  const cuero = new THREE.MeshPhysicalMaterial({ color: '#7b3f1e', roughness: .55, sheen: .6, sheenColor: new THREE.Color('#c98a5a'), clearcoat: .25,
    map: texturaCanvas(512, 256, (g, w, h) => { g.fillStyle = '#9a5a33'; g.fillRect(0, 0, w, h); grano(g, w, h, 26, azar(5)); g.strokeStyle = 'rgba(255,220,170,.55)'; g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeRect(16, 16, w - 32, h - 32); }) });
  const b1 = new THREE.Mesh(new RoundedBoxGeometry(1.25, .12, .8, 4, .05), cuero); b1.castShadow = b1.receiveShadow = true; billetera.add(b1);
  const solapa = new THREE.Mesh(new RoundedBoxGeometry(1.25, .05, .4, 4, .02), cuero); solapa.position.set(0, .085, -.2); solapa.rotation.x = -.5; billetera.add(solapa);
  const broche = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 20), new THREE.MeshStandardMaterial({ color: '#e9c46a', metalness: 1, roughness: .25 })); broche.position.set(0, .07, .26); billetera.add(broche);
  { const m = manchaSombra(.8, .45); m.position.y = -.055; billetera.add(m); }

  const conf = confeti(M, 300, azar(6)), ch = chispas(M, 900);
  const mira = new THREE.Vector3(0, 1.3, 0);
  const T_IMP = [.7, 3.2], T_CORTE = 3.55, T_VUELA = [3.75, 5.0];
  const FINAL = new THREE.Vector3(0, 1.62, 3.6);
  const BOLSILLO = new THREE.Vector3(0, .65, 1.75);
  let estallo = false, guardo = false, tGuarda = Infinity, listo = null;
  const guardar = () => new Promise(ok => {
    if (tGuarda < Infinity) return ok();
    // si todavía se está imprimiendo, se guarda apenas termine de volar
    tGuarda = Math.max(M.t, T_VUELA[1]) + .65; listo = ok;
  });

  await M.iniciar({
    paso(dt, t) {
      if (t >= T_VUELA[1] - .25 && !estallo) { estallo = true; conf.estallido(new THREE.Vector3(0, 1.1, 1.8), { cantidad: 220, fuerza: 4, cono: 1.2, arriba: .8 }); }
      if (t >= tGuarda + .7 && !guardo) { guardo = true; navigator.vibrate?.(12);
        for (let i = 0; i < 140; i++) { const v = new THREE.Vector3(rnd() - .5, rnd() * .8 + .2, rnd() - .5).normalize().multiplyScalar(.8 + rnd() * 1.8); ch.emitir(BOLSILLO, v, { vida: .7 + rnd() * .7, t: .05 + rnd() * .06, c: [1, .8, .4], g: 1.2, roce: .96, tw: 15 }); }
        setTimeout(() => listo?.(), 450); }
      if (t > T_CORTE && t < T_CORTE + .4) for (let k = 0; k < 3; k++) ch.emitir(new THREE.Vector3((rnd() - .5) * CW, SALIDA.y + .02, SALIDA.z + .05), new THREE.Vector3((rnd() - .5) * .6, .3 + rnd() * .6, .4), { vida: .6, t: .04, c: [1, .9, .7], g: 1 });
      conf.paso(dt, t); ch.paso(dt);
    },
    dibujar(t) {
      const imprimiendo = t > T_IMP[0] && t < T_IMP[1];
      imp.position.set(imprimiendo ? Math.sin(t * 90) * .004 : 0, imprimiendo ? Math.abs(Math.sin(t * 70)) * .004 : 0, 0);
      ledA.material.color.set(imprimiendo && Math.sin(t * 20) > 0 ? '#ffb02e' : '#4a3010'); if (imprimiendo) ledA.material.color.multiplyScalar(2.6);
      ale.position.y = 1.4 + (imprimiendo ? Math.abs(Math.sin(t * 9)) * .08 : Math.sin(t * 2) * .03); ale.rotation.z = Math.sin(t * 3) * .06;
      const u = tramo(t, ...T_IMP), lineas = 28, L = CL * (Math.floor(u * lineas) + suave((u * lineas) % 1)) / lineas;
      if (t < T_CORTE) { caraA.material.color.setScalar(.68); cuponG.position.set(0, 0, 0); cuponG.rotation.set(0, 0, 0); cuponG.scale.setScalar(1); curvarImpresion(u >= 1 ? CL : L); }
      else {
        const b = tramo(t, T_CORTE, T_CORTE + .35), base = new THREE.Vector3(0, SALIDA.y + CL / 2, SALIDA.z - .05);
        aplanar(suave(b), CL);
        const v = salida(tramo(t, ...T_VUELA)), g = tramo(t, tGuarda, tGuarda + .7);
        const p = base.clone().lerp(FINAL, v); p.y += Math.sin(v * Math.PI) * .45 + (v >= 1 ? Math.sin((t - T_VUELA[1]) * 2) * .03 : 0);
        if (g > 0) p.lerp(BOLSILLO, suave(g));
        cuponG.position.copy(p);
        cuponG.rotation.set(-.15 * Math.sin(v * Math.PI) - .2 * v - .55 * suave(g) + (v >= 1 ? Math.sin(t * 1.3) * .012 : 0), Math.PI * 2 * suave(tramo(t, T_VUELA[0], T_VUELA[1] + .1)) + (v >= 1 ? Math.sin(t * .9) * .015 : 0), Math.sin(v * Math.PI) * .12);
        const brillo = (.68 + .77 * v) * (1 - .72 * g); caraA.material.color.setRGB(brillo, brillo * .985, brillo * .96); cuponG.scale.setScalar((1 - .85 * suave(g)) * (1 + .1 * v + .05 * Math.sin(v * Math.PI)));
        M.bloomPass.threshold = .93 + 2 * v; cuponG.visible = g < .98;
      }
      // la billetera llega deslizándose por la mesa cuando se va a guardar
      const w = salida(tramo(t, tGuarda - .65, tGuarda)); billetera.visible = t > tGuarda - .65;
      billetera.position.set(2.6 * (1 - w), BOLSILLO.y - .35, BOLSILLO.z); billetera.rotation.set(.75, .05 + .5 * (1 - w), 0);
      billetera.scale.setScalar(1 + .1 * Math.sin(Math.PI * tramo(t, tGuarda + .7, tGuarda + 1.05)));
      // al leer, la cámara se queda quieta y mira el cupón
      const vC = salida(tramo(t, ...T_VUELA)) * (1 - suave(tramo(t, tGuarda - .65, tGuarda)));
      camera.position.set(Math.sin(t * .3) * .15 * (1 - vC), 2.3, 7.0); mira.set(0, 1.3 + .2 * vC, 1.5 * vC); camera.lookAt(mira);
      ch.dibujar(t);
    }
  });
  return { detener: M.detener, guardar };
}
