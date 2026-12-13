/* TALLER 3D · La puertita es un regalo de verdad: espera meciéndose sobre la mesa; al tocarlo se sacude,
   la tapa sale volando, sale luz dorada, explota confeti y Alejandro salta desde adentro. */
import { THREE, crearMotor, azar, tramo, suave, salida, rebote, madera, papelRegalo, materialRaso, regalo, confeti, chispas, bokeh,
  degradado, manchaSombra, cargarImagen, hojaPixel, texturaCanvas, fuentes, FIRMA } from './base.js?v=3';

const PAPELES = [
  { base: ['#dc2b3d', '#9e1220'], motivo: 'estrellas', raso: '#f0bd48' },
  { base: ['#2b8a57', '#14583a'], motivo: 'puntos', raso: '#f0bd48' },
  { base: ['#3a6fd8', '#1d3f8f'], motivo: 'estrellas', raso: '#f4e3b8' },
  { base: ['#e86a92', '#b53a63'], motivo: 'corazones', raso: '#f0bd48' },
  { base: ['#7a3fb8', '#4a1f7a'], motivo: 'puntos', raso: '#f4d27a' },
  { base: ['#e8a33a', '#b8661c'], motivo: 'rayas', raso: '#c8343f' }];

// datos: { dia, alAbrir(), alEmpezar() } → devuelve { detener(), abrir() }
export async function montar(host, { dia = 1, alAbrir, alEmpezar } = {}) {
  const [hoja, tallerImg, paredImg] = await Promise.all([cargarImagen('assets/pixel/disfraces/duende-ayudante.png?v=2'),
    cargarImagen('assets/pixel/taller/taller.gif?v=2'), cargarImagen('assets/pixel/taller/pared-arriba.png?v=2'), fuentes()]);
  const M = crearMotor(host, { fondo: '#3a2416', bloom: [0.55, 0.5, 0.92], exposicion: 1.05, ambiente: .45, fov: 34 });
  const { scene, camera } = M;
  scene.fog = new THREE.Fog('#3a2416', 12, 30);
  // de fondo, la pared del taller de Alejandro (el mismo dibujo pixel de la ventanita del calendario)
  const paredTex = texturaCanvas(200, 181, g => { g.imageSmoothingEnabled = false; g.drawImage(paredImg, 0, 0); g.drawImage(tallerImg, 0, 0, 200, 93, 0, 88, 200, 93); });
  paredTex.magFilter = THREE.NearestFilter; paredTex.minFilter = THREE.LinearFilter; paredTex.generateMipmaps = false;
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(14, 14 * 181 / 200), new THREE.MeshBasicMaterial({ map: paredTex, color: '#c9b6a6' }));
  pared.position.set(0, 14 * 181 / 200 / 2, -5); scene.add(pared);
  const rnd = azar(9 + dia);

  const piso = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: madera(1024, 1024, [118, 68, 38]), roughness: .5 }));
  piso.material.map.repeat.set(5, 5); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  const sombra = manchaSombra(1.45, .6); sombra.position.y = .003; scene.add(sombra);
  const sol = new THREE.DirectionalLight('#ffe2bd', 2.2); sol.position.set(-3, 6, 4); sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -4, bottom: -4, right: 4, top: 4 }); sol.shadow.radius = 6; sol.shadow.bias = -.0004;
  scene.add(sol);
  const contra = new THREE.DirectionalLight('#9db4ff', 1.6); contra.position.set(3, 3, -5); scene.add(contra);
  scene.add(new THREE.AmbientLight('#3a2440', .5));
  const luzAdentro = new THREE.PointLight('#ffc45c', 0, 4.5, 1.6); luzAdentro.position.set(0, 1.6, -.5); scene.add(luzAdentro);
  const fondoLuces = bokeh(M, { n: 18, caja: [[-5, 5], [2.5, 5.5], [-4.6, -3]], brillo: .3 });

  const P = PAPELES[dia % PAPELES.length];
  const raso = materialRaso(P.raso);
  const R = regalo({ papel: papelRegalo({ base: P.base, motivo: P.motivo, semilla: dia }), raso });
  scene.add(R.grupo);
  // etiqueta con el número del día
  const etiqueta = new THREE.Mesh(new THREE.PlaneGeometry(.46, .3), new THREE.MeshStandardMaterial({ roughness: .8, transparent: true,
    map: texturaCanvas(368, 240, (g, w, h) => { g.fillStyle = '#fbf3e3'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill();
      g.strokeStyle = '#d9b77c'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 18); g.stroke();
      g.fillStyle = '#b8202f'; g.font = `600 150px ${FIRMA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(dia), w / 2 + 6, h / 2 + 8);
      g.fillStyle = '#c9a46a'; g.beginPath(); g.arc(40, 40, 10, 0, 7); g.fill(); }) }));
  etiqueta.position.set(-.4, .8, .815); etiqueta.rotation.z = .12; etiqueta.scale.setScalar(1.35); R.cuerpo.add(etiqueta);

  // Alejandro duende (animado) escondido adentro
  const fila = 8, hp = hojaPixel(hoja, 12, 11); hp.cuadro(0, 0);
  const ale = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.25), new THREE.MeshBasicMaterial({ map: hp.tex, alphaTest: .5, color: '#d8d8d8', side: THREE.DoubleSide }));
  ale.position.set(0, .4, 0); R.cuerpo.add(ale);

  // columna de luz
  const rayosMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, fuerza: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float t; uniform float fuerza; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float borde=pow(abs(dot(vN,vV)),1.6); float alto=pow(1.-vUv.y,1.4); float vetas=.55+.45*sin(vUv.x*6.2831*9.+t*1.3)*sin(vUv.x*6.2831*4.-t*.8);
        float a=borde*alto*vetas*fuerza; gl_FragColor=vec4(vec3(1.,.74,.36)*a,a); }` });
  const rayos = new THREE.Mesh(new THREE.CylinderGeometry(1.9, .72, 4.2, 64, 1, true), rayosMat); rayos.position.y = 3.4; R.cuerpo.add(rayos);

  const conf = confeti(M, 420, azar(4)), ch = chispas(M, 1600);
  const mira = new THREE.Vector3(0, .95, 0);
  let tToque = Infinity, soltado = false, avisado = false;
  const DUR_SACUDE = .65;
  const abrir = () => { if (tToque === Infinity) { tToque = M.t; navigator.vibrate?.([20, 60, 30]); alEmpezar?.(); } };
  M.puntero({ alTocar: abrir });

  await M.iniciar({
    paso(dt, t) {
      const tA = tToque + DUR_SACUDE;
      if (t >= tA && !soltado) {
        soltado = true;
        conf.estallido(new THREE.Vector3(0, 1.3, 0), { cantidad: 360, fuerza: 5.4, cono: .75 });
        for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, v = 1.5 + rnd() * 3.5;
          ch.emitir(new THREE.Vector3(0, 1.35, 0), new THREE.Vector3(Math.cos(a) * v * .55, 2 + rnd() * 4.5, Math.sin(a) * v * .55), { vida: 1 + rnd() * 1.4, t: .06 + rnd() * .12, c: rnd() < .7 ? [.9, .62, .25] : [.8, .8, .8], g: 3, roce: .97, tw: 14 }); }
      }
      if (t > tA + .2 && rnd() < .55) ch.emitir(new THREE.Vector3((rnd() - .5) * 1.2, 1.25, (rnd() - .5) * 1.2), new THREE.Vector3((rnd() - .5) * .25, .5 + rnd() * .9, (rnd() - .5) * .25), { vida: 2.4, t: .05 + rnd() * .07, c: [.8, .6, .3], tw: 9 });
      // mientras espera: brillitos que invitan a tocarlo
      if (t < tToque && rnd() < .12) ch.emitir(new THREE.Vector3((rnd() - .5) * 2, .3 + rnd() * 1.6, .9 + rnd() * .3), new THREE.Vector3(0, .15, 0), { vida: 1.2, t: .05 + rnd() * .05, c: [1, .85, .5], tw: 10 });
      if (t > tA + 2.1 && !avisado) { avisado = true; alAbrir?.(); }
      conf.paso(dt, t); ch.paso(dt);
    },
    dibujar(t) {
      const g = R.grupo, tA = tToque + DUR_SACUDE;
      const calma = t < tToque ? 1 : 0;
      g.rotation.y = -.5 + Math.sin((Math.min(t, tToque)) * .9) * .28;
      g.position.y = calma ? Math.max(0, Math.sin(t * 1.8) * .04) : 0;
      // de vez en cuando da un saltito, como si algo se moviera adentro
      const salto = calma ? Math.max(0, Math.sin(t * 2.2)) ** 18 : 0;
      g.rotation.z = calma ? Math.sin(t * 30) * .03 * salto : 0;
      const s = tramo(t, tToque, tA);
      if (s > 0 && s < 1) g.rotation.z = Math.sin(s * 40) * .05 * (1 - s * .5);
      R.cuerpo.scale.y = 1 - Math.sin(s * Math.PI) * .05 - salto * .03; R.cuerpo.scale.x = R.cuerpo.scale.z = 1 + Math.sin(s * Math.PI) * .025;
      const u = tramo(t, tA, tA + 1.6), tp = R.tapa;
      tp.position.set(2.6 * salida(u), R.alto + .09 + (s > .85 ? .05 : 0) + salto * .06 + 4.6 * u - 2.4 * u * u, -1.4 * u);
      tp.rotation.set(-1.6 * u, 0, -2.2 * salida(u));
      const l = tramo(t, tA, tA + .35);
      luzAdentro.intensity = 5 * l * (.9 + .1 * Math.sin(t * 7)); rayosMat.uniforms.fuerza.value = .26 * l; rayosMat.uniforms.t.value = t;
      M.bloomPass.strength = .55 + (t > tA ? .5 * Math.exp(-(t - tA) * 3) : 0);
      const a = tramo(t, tA + .15, tA + 1.05);
      ale.position.y = .4 + 1.55 * rebote(a) + (a >= 1 ? Math.sin((t - tA) * 3) * .05 : 0);
      ale.rotation.y = .5 + Math.sin(t * 1.2) * .08; ale.rotation.z = Math.sin(t * 2.4) * .05 * a;
      hp.cuadro(Math.floor(t * 10) % 12, fila);
      const c = suave(tramo(t, tA, tA + 1.8));
      camera.position.set(Math.sin(t * .2) * .3, 2.6 + .4 * c, 9.6 - 1.4 * c); mira.y = .95 + .6 * c; camera.lookAt(mira);
      fondoLuces.dibujar(t); ch.dibujar(t);
    }
  });
  return { detener: M.detener, abrir };
}
