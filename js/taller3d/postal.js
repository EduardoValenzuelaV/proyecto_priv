/* TALLER 3D · Postal de verdad: papel satinado sobre el escritorio con brillo holográfico que se mueve al pasar
   el dedo, sello dentado de Alejandro y matasellos; al tocarla se da vuelta y atrás está el mensaje escrito a mano. */
import { THREE, crearMotor, azar, suave, tramo, madera, chispas, bokeh, degradado, cargarImagen, texturaCanvas, grano, partir, sinEmoji, fuentes, FIRMA, SANS } from './base.js?v=3';

// datos: { postal, lugar, sello, texto, firma, dia, alVoltear(lado) } → { detener(), voltear() }
export async function montar(host, { postal = 'talca', lugar = '', sello = '', texto = '', firma = '', dia = 1, alVoltear } = {}) {
  const [foto, stickers] = await Promise.all([cargarImagen(`assets/pixel/taller/postal-${postal}.png?v=2`), cargarImagen('assets/pixel/taller/stickers.png?v=2'), fuentes()]);
  const M = crearMotor(host, { fondo: degradado('#3a2418', '#120a06', '#24160e'), bloom: [0.4, 0.45, 0.96], exposicion: .95, ambiente: .35, fov: 35 });
  const { scene, camera } = M;
  scene.fog = new THREE.Fog('#160d08', 10, 22);
  const rnd = azar(31 + dia);
  const anio = String(new Date().getFullYear()), dic = `${dia} DIC`;
  const SELLO = sinEmoji(sello || 'CORREO').toUpperCase().slice(0, 10);

  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: madera(1024, 1024, [132, 86, 52]), roughness: .45 }));
  mesa.material.map.repeat.set(4, 4); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; scene.add(mesa);
  const lampara = new THREE.DirectionalLight('#ffe1b8', 1.9); lampara.position.set(-3, 8, 2.5); lampara.castShadow = true; lampara.shadow.mapSize.set(1024, 1024);
  Object.assign(lampara.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); lampara.shadow.radius = 7; lampara.shadow.bias = -.0005; scene.add(lampara);
  const frio = new THREE.DirectionalLight('#a9c2ff', .7); frio.position.set(4, 2, 3); scene.add(frio);
  scene.add(new THREE.AmbientLight('#3b2a22', .6));
  const fondoLuces = bokeh(M, { n: 34, caja: [[-7, 7], [1.5, 6], [-14, -8]], brillo: .45, colores: ['#ffcf7a', '#ffb35c', '#ffe6b0', '#ff9a6b'] });

  /* ---------- texturas ---------- */
  const W = 1500, H = 1000;
  const papel = (g, w, h, c = '#fbf6ea') => { g.fillStyle = c; g.fillRect(0, 0, w, h); grano(g, w, h, 9, azar(3)); const r = azar(6); for (let i = 0; i < 260; i++) { g.strokeStyle = 'rgba(150,120,80,.06)'; g.lineWidth = 1; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 30, y + (r() - .5) * 30); g.stroke(); } };
  const sol = (g, x, y, r) => { g.fillStyle = '#f2a516'; g.strokeStyle = '#f2a516'; g.lineWidth = r * .22; g.beginPath(); g.arc(x, y, r * .5, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } };
  const corazon = (g, x, y, s, c = '#d6344a') => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * .3); g.bezierCurveTo(x, y, x - s * .5, y, x - s * .5, y + s * .3); g.bezierCurveTo(x - s * .5, y + s * .6, x, y + s * .8, x, y + s); g.bezierCurveTo(x, y + s * .8, x + s * .5, y + s * .6, x + s * .5, y + s * .3); g.bezierCurveTo(x + s * .5, y, x, y, x, y + s * .3); g.fill(); };
  const matasellos = (g, x, y, r) => { g.save(); g.translate(x, y); g.rotate(-.25); g.strokeStyle = 'rgba(40,50,90,.55)'; g.fillStyle = 'rgba(40,50,90,.6)'; g.lineWidth = 5;
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * .78, 0, 7); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; [SELLO, dic, anio].forEach((l, i) => { g.font = `700 ${r * (i ? .22 : Math.min(.22, 1.3 / Math.max(5, l.length)))}px ${SANS}`; g.fillText(l, 0, -r * .18 + i * r * .3); });
    for (let k = 0; k < 4; k++) { g.beginPath(); for (let s = 0; s <= 60; s++) g.lineTo(r * 1.15 + s * 9, -r * .45 + k * r * .3 + Math.sin(s * .5) * 8); g.stroke(); } g.restore(); };
  const LUGAR = sinEmoji(lugar);
  const texFrente = texturaCanvas(W, H, (g) => {
    papel(g, W, H);
    const fx = 56, fy = 56, fw = W - 112, fh = 760;
    g.save(); g.beginPath(); g.rect(fx, fy, fw, fh); g.clip(); g.imageSmoothingEnabled = false;
    const esc = Math.max(fw / foto.width, fh / foto.height); g.drawImage(foto, fx + (fw - foto.width * esc) / 2, fy + (fh - foto.height * esc) / 2, foto.width * esc, foto.height * esc);
    const v = g.createRadialGradient(W / 2, fy + fh / 2, fh * .3, W / 2, fy + fh / 2, fw * .7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,20,10,.25)'); g.fillStyle = v; g.fillRect(fx, fy, fw, fh); g.restore();
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; g.strokeRect(fx, fy, fw, fh);
    g.fillStyle = '#c0323f'; g.textBaseline = 'middle'; let tam = 104; do { g.font = `600 ${tam}px ${FIRMA}`; tam -= 4; } while (g.measureText(LUGAR).width > 900 && tam > 50);
    g.fillText(LUGAR, 70, 900); const fin = 70 + g.measureText(LUGAR).width + 60;
    if (/verano/i.test(lugar)) sol(g, fin, 896, 42); else corazon(g, fin, 870, 52);
    matasellos(g, 1270, 868, 92);
  });
  const texReverso = texturaCanvas(W, H, (g) => {
    papel(g, W, H, '#fcf8ee');
    g.strokeStyle = '#ddcdb6'; g.lineWidth = 4; g.beginPath(); g.moveTo(985, 70); g.lineTo(985, 930); g.stroke();
    g.fillStyle = '#7b6a57'; g.font = `700 26px ${SANS}`; g.textBaseline = 'alphabetic'; g.fillText('TARJETA POSTAL · CORREO ALEJANDRO', 70, 90);
    // el mensaje, del tamaño más grande que quepa
    const msg = sinEmoji(texto), x0 = 70, y0 = 120, ancho = 880, alto = 680;
    let tam = 86, lineas, paso;
    do { g.font = `500 ${tam}px ${FIRMA}`; lineas = partir(g, msg, ancho); paso = tam * 1.08; tam -= 2; } while (lineas.length * paso > alto && tam > 30);
    g.fillStyle = '#2f2a3a';
    lineas.forEach((l, i) => { g.save(); g.translate(x0, y0 + paso * .8 + i * paso); g.rotate(-.012); g.fillText(l, 0, 0); g.restore(); });
    const F = sinEmoji(firma) || 'Eduardo';
    g.fillStyle = '#c0323f'; g.font = `600 ${Math.min(84, tam + 10)}px ${FIRMA}`; g.textAlign = 'right'; g.fillText(F, 950, Math.min(915, y0 + lineas.length * paso + 100)); g.textAlign = 'left';
    g.strokeStyle = '#cdbca4'; g.lineWidth = 3; [600, 720, 840].forEach(y => { g.beginPath(); g.moveTo(1015, y); g.lineTo(1440, y); g.stroke(); });
    g.fillStyle = '#2f2a3a'; g.font = `600 62px ${FIRMA}`; g.fillText('Para: Dallana', 1022, 588); g.fillText('Arauco', 1022, 708); g.fillText('Chile', 1022, 828); corazon(g, 1250, 660, 40);
    matasellos(g, 1110, 300, 74);
  });
  const texSello = texturaCanvas(420, 500, (g, w, h) => {
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
    for (let x = 0; x <= w; x += 28) { g.beginPath(); g.arc(x, 0, 11, 0, 7); g.fill(); g.beginPath(); g.arc(x, h, 11, 0, 7); g.fill(); }
    for (let y = 0; y <= h; y += 28) { g.beginPath(); g.arc(0, y, 11, 0, 7); g.fill(); g.beginPath(); g.arc(w, y, 11, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    const l = g.createLinearGradient(0, 30, 0, h - 30); l.addColorStop(0, '#e2404e'); l.addColorStop(1, '#a51d2b'); g.fillStyle = l; g.fillRect(30, 30, w - 60, h - 60);
    g.imageSmoothingEnabled = false; g.drawImage(stickers, 0, 0, 84, 96, w / 2 - 126, 78, 252, 288);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 30px ${SANS}`; g.fillText('CORREO ALEJANDRO', w / 2, 410); g.font = `600 56px ${FIRMA}`; g.fillText('1 beso', w / 2, 462);
  });

  /* ---------- la postal ---------- */
  const grupo = new THREE.Group(); scene.add(grupo);
  const PW = 2.15, PH = PW * H / W;
  const borde = new THREE.MeshStandardMaterial({ color: '#efe6d4', roughness: .9 });
  const carta = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, .014), [borde, borde, borde, borde,
    new THREE.MeshPhysicalMaterial({ map: texFrente, color: '#dcd6cc', roughness: .6, clearcoat: .35, clearcoatRoughness: .3 }),
    new THREE.MeshStandardMaterial({ map: texReverso, color: '#e4ded4', roughness: .9 })]);
  carta.castShadow = true; grupo.add(carta);
  const selloM = new THREE.Mesh(new THREE.PlaneGeometry(.36, .43), new THREE.MeshStandardMaterial({ map: texSello, color: '#dddddd', alphaTest: .5, roughness: .7, side: THREE.DoubleSide }));
  selloM.position.set(-PW / 2 + .32, PH / 2 - .32, -.009); selloM.rotation.set(0, Math.PI, -.06); grupo.add(selloM);
  const holoMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { tilt: { value: new THREE.Vector2() }, t: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec2 tilt; uniform float t; varying vec2 vUv;
      vec3 hue(float h){ return clamp(abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.); }
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      void main(){ float h=vUv.x*.8+vUv.y*.45+tilt.x*1.8-tilt.y*1.3; vec3 c=hue(h);
        float rayas=.8+.2*sin((vUv.x*1.4+vUv.y)*140.);
        float banda=smoothstep(.22,0.,abs((vUv.x*.85+vUv.y*.35)-(.62+tilt.x*1.6-tilt.y*.9)));
        vec2 celda=floor(vUv*vec2(180.,100.)); float brillito=step(.988,hash(celda))*(.5+.5*sin(t*5.+hash(celda+7.)*30.));
        float fuerza=.35+.65*clamp(length(tilt)*3.,0.,1.);
        gl_FragColor=vec4((c*.13*rayas+vec3(1.,.96,.88)*banda*.3+vec3(1.)*brillito*.7)*fuerza,1.); }` });
  const holo = new THREE.Mesh(new THREE.PlaneGeometry(PW * (W - 112) / W, PH * 760 / H), holoMat);
  holo.position.set(0, PH / 2 - PH * (56 + 380) / H, .0075); grupo.add(holo);

  /* ---------- el escritorio ---------- */
  const taza = new THREE.Group(); scene.add(taza);
  { const perfil = []; for (let i = 0; i <= 20; i++) { const u = i / 20; perfil.push(new THREE.Vector2(.42 + .04 * Math.sin(u * 3), u * .9)); } perfil.push(new THREE.Vector2(.38, .9), new THREE.Vector2(.38, .1));
    const ceramica = new THREE.MeshPhysicalMaterial({ color: '#f4efe8', roughness: .25, clearcoat: .8 });
    const cuerpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), ceramica); cuerpo.castShadow = cuerpo.receiveShadow = true; taza.add(cuerpo);
    const cafe = new THREE.Mesh(new THREE.CircleGeometry(.38, 40), new THREE.MeshPhysicalMaterial({ color: '#3b2112', roughness: .15, clearcoat: 1 })); cafe.rotation.x = -Math.PI / 2; cafe.position.y = .8; taza.add(cafe);
    const asa = new THREE.Mesh(new THREE.TorusGeometry(.2, .05, 12, 32), ceramica); asa.position.set(.46, .45, 0); asa.castShadow = true; taza.add(asa);
    const banda = new THREE.Mesh(new THREE.CylinderGeometry(.445, .445, .1, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#c0323f', roughness: .4 })); banda.position.y = .62; taza.add(banda); }
  taza.position.set(1.65, 0, -2.2); taza.rotation.y = -.6;
  const lapiz = new THREE.Group(); scene.add(lapiz);
  { const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1.5, 6), new THREE.MeshStandardMaterial({ color: '#f2b632', roughness: .5 })); cuerpo.rotation.z = Math.PI / 2; cuerpo.castShadow = true; lapiz.add(cuerpo);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(.045, .18, 6), new THREE.MeshStandardMaterial({ color: '#e8c9a0', roughness: .8 })); punta.rotation.z = -Math.PI / 2; punta.position.x = .84; lapiz.add(punta);
    const goma = new THREE.Mesh(new THREE.CylinderGeometry(.047, .047, .14, 12), new THREE.MeshStandardMaterial({ color: '#e98aa0', roughness: .7 })); goma.rotation.z = Math.PI / 2; goma.position.x = -.82; lapiz.add(goma); }
  lapiz.position.set(-1.3, .05, 1.05); lapiz.rotation.y = .5;
  { const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .035 : .085; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const g = new THREE.ExtrudeGeometry(f, { depth: .012, bevelEnabled: false }), m = new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 1, roughness: .25 });
    for (let i = 0; i < 16; i++) { const e = new THREE.Mesh(g, m); e.rotation.set(-Math.PI / 2, 0, rnd() * 6); e.position.set((rnd() - .5) * 4.2, .006, .2 + rnd() * 2.2); e.castShadow = true; scene.add(e); } }

  const ch = chispas(M, 800);
  const mira = new THREE.Vector3(0, 1.2, 0);
  // entra deslizándose, se da vuelta sola una vez para mostrar el mensaje y después se voltea al tocarla
  const T_ENTRA = .9, T_AUTO = 3.2, DUR = 1.1;
  const vueltas = [T_AUTO];
  const tilt = new THREE.Vector2(), tiltObj = new THREE.Vector2();
  let lado = 0, acerca = 0;
  const voltear = () => { const ult = vueltas[vueltas.length - 1]; if (M.t < ult + DUR) return; vueltas.push(M.t); navigator.vibrate?.(10); };
  M.puntero({ alTocar: voltear, alArrastrar: (dx) => { tiltObj.x = THREE.MathUtils.clamp(tiltObj.x + dx * 1.2, -.45, .45); } });
  const mover = e => { const b = host.getBoundingClientRect(); tiltObj.set(((e.clientX - b.left) / b.width - .5) * .7, ((e.clientY - b.top) / b.height - .5) * .5); };
  host.addEventListener('pointermove', mover);

  await M.iniciar({
    paso(dt, t) {
      vueltas.forEach((a, i) => { if (t >= a + DUR * .45 && !vueltas['h' + i]) { vueltas['h' + i] = true; lado = 1 - lado; alVoltear?.(lado);
        for (let k = 0; k < 90; k++) { const v = new THREE.Vector3(rnd() - .5, rnd() - .2, rnd() - .5).normalize().multiplyScalar(.8 + rnd() * 1.6);
          ch.emitir(new THREE.Vector3((rnd() - .5) * PW, grupo.position.y + (rnd() - .5) * PH, grupo.position.z + .2), v, { vida: .8 + rnd() * .8, t: .04 + rnd() * .06, c: rnd() < .6 ? [1, .82, .45] : [1, 1, 1], g: .6, roce: .96, tw: 16 }); } } });
      acerca += ((lado === 1 ? 1 : 0) - acerca) * Math.min(1, dt * 3);
      tiltObj.multiplyScalar(Math.pow(.985, dt * 60)); tilt.lerp(tiltObj, Math.min(1, dt * 5));
      ch.paso(dt);
    },
    dibujar(t) {
      let giro = 0, alza = 0;
      vueltas.forEach(a => { const u = tramo(t, a, a + DUR); giro += Math.PI * suave(u); alza += Math.sin(Math.PI * u); });
      const e = suave(tramo(t, 0, T_ENTRA));
      const rx = -.1 + Math.sin(t * 1.15) * .1 + tilt.y, ry = Math.sin(t * .8) * .18 + tilt.x;
      // cuando muestra el mensaje la cámara se acerca para leerlo mejor
      grupo.position.set(0, 1.2 + Math.sin(t * 1.4) * .03 + alza * .2 - (1 - e) * 1.1, .45 + alza * .3 + (1 - e) * 1.2);
      grupo.rotation.set(rx - (1 - e) * 1.2, ry + giro, Math.sin(t * .6) * .02 + alza * .05 + (1 - e) * .3);
      holoMat.uniforms.tilt.value.set(ry, rx); holoMat.uniforms.t.value = t;
      const k = suave(acerca); camera.position.set(Math.sin(t * .25) * .12 * (1 - k), 2.0 - .55 * k, 4.9 - 1.0 * k); mira.set(0, 1.2 + .02 * k, 0); camera.lookAt(mira);
      fondoLuces.dibujar(t); ch.dibujar(t);
    }
  });
  return { detener: () => { host.removeEventListener('pointermove', mover); M.detener(); }, voltear };
}
