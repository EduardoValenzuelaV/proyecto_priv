/* ============================================================
   TALLER 3D · piezas comunes
   Un solo renderizador WebGL para todo el taller (se mueve de una escena a otra), luces con sombras,
   resplandor (bloom), reflejos del ambiente y utilidades: texturas dibujadas en canvas, chispas,
   confeti, bokeh, cintas de raso y regalos. Cada escena (regalo, árbol, postal, cupón) usa crearMotor().
   ============================================================ */
import * as THREE from '../vendor/three-taller.js';
export { THREE };
export const RoundedBoxGeometry = THREE.RoundedBoxGeometry;

export const azar = (semilla = 1) => () => { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const suave = x => { x = lim(x); return x * x * (3 - 2 * x); };
export const salida = x => 1 - Math.pow(1 - lim(x), 3);
export const rebote = x => { x = lim(x); const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const tramo = (t, a, b) => isFinite(a) ? lim((t - a) / (b - a)) : 0;   // a = Infinity: «todavía no»
export const sinEmoji = s => String(s ?? '').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍]/gu, '').replace(/\s+/g, ' ').trim();
export const FIRMA = '"Caveat", "Segoe Script", cursive', SANS = '"DM Sans", system-ui, sans-serif', SERIF = '"Fraunces", Georgia, serif';
export const fuentes = () => Promise.race([
  Promise.all(['600 40px Caveat', '500 40px Caveat', '700 20px "DM Sans"', '500 20px "DM Sans"', '600 40px Fraunces', 'italic 500 40px Fraunces'].map(f => document.fonts.load(f).catch(() => {}))),
  new Promise(ok => setTimeout(ok, 2500))]);

/* ---------- el renderizador (uno solo, compartido) ----------
   Calidad: 2 alta (PC), 1 media (celular), 0 baja (sin bloom, sin sombras, resolución 1x). Si una escena va lenta,
   baja sola de nivel y lo recuerda para las próximas (localStorage «taller3dCalidad»). */
const MOVIL = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
let calidad = (() => { const g = parseInt(localStorage.getItem('taller3dCalidad') ?? '', 10); return g >= 0 && g <= 2 ? g : MOVIL ? 1 : 2; })();
if (window.__taller3dCap) calidad = 2;
const PR = () => Math.min(calidad >= 2 ? 2 : calidad === 1 ? 1.5 : 1, devicePixelRatio || 1);
let R = null, ambienteTex = null;
function renderizador() {
  if (R && !R.getContext().isContextLost()) return R;
  R = new THREE.WebGLRenderer({ antialias: calidad < 2, powerPreference: 'high-performance', stencil: false });
  R.setPixelRatio(PR());
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.shadowMap.type = calidad >= 2 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  R.domElement.className = 'tl-3d-lienzo';
  const pmrem = new THREE.PMREMGenerator(R);
  ambienteTex = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture; pmrem.dispose();
  return R;
}
// deja listo el renderizador (contexto WebGL + luz ambiente) en un momento libre, antes de que ella toque nada
export function precalentar() { try { renderizador(); } catch {} }
export const hay3D = () => { try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); } catch { return false; } };

function liberar(scene) {
  const vistos = new Set();
  scene.traverse(o => {
    o.geometry?.dispose?.();
    for (const m of [].concat(o.material || [])) {
      if (vistos.has(m)) continue; vistos.add(m);
      for (const v of Object.values(m)) if (v && v.isTexture && v !== ambienteTex) v.dispose();
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value?.isTexture) u.value.dispose();
      m.dispose();
    }
  });
  if (scene.background?.isTexture) scene.background.dispose();
}

// crea una escena dentro de «host» (un div con tamaño por CSS). Devuelve el motor con iniciar() y detener().
export function crearMotor(host, { fondo = '#000', bloom = [0.7, 0.55, 0.85], exposicion = 1, fov = 35, sombras = true, ambiente = 0.5 } = {}) {
  const r = renderizador();
  r.setPixelRatio(PR());
  r.toneMappingExposure = exposicion; r.shadowMap.enabled = sombras && calidad > 0; r.shadowMap.needsUpdate = true;
  host.append(r.domElement);
  const scene = new THREE.Scene();
  scene.background = typeof fondo === 'string' ? new THREE.Color(fondo) : fondo;
  scene.environment = ambienteTex; scene.environmentIntensity = ambiente;
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 120);
  // con bloom: escena → bloom (a media resolución) → salida; en calidad baja se dibuja directo
  const composer = new THREE.EffectComposer(r, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: calidad >= 2 ? 4 : 0 }));
  composer.addPass(new THREE.RenderPass(scene, camera));
  const bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), ...bloom);
  composer.addPass(bloomPass); composer.addPass(new THREE.OutputPass());
  let w = 0, h = 0, pr = 0;
  const medir = () => {
    const W = host.clientWidth, H = host.clientHeight, P = PR();
    if (!W || !H || (W === w && H === h && P === pr)) return;
    w = W; h = H; pr = P; r.setPixelRatio(P); r.setSize(W, H, false);
    composer.setPixelRatio(P); composer.setSize(W, H); bloomPass.setSize(Math.round(W * P / 2), Math.round(H * P / 2));
    camera.aspect = W / H; camera.updateProjectionMatrix();
  };
  medir();
  const pintar = () => { if (calidad > 0) composer.render(); else r.render(scene, camera); };
  let visible = true, raf = 0, vivo = true;
  const io = new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; }); io.observe(host);
  const quitar = [];
  // si va lenta (menos de ~35 cuadros por segundo), baja la calidad
  let muestras = 0, suma = 0;
  const vigilar = ms => {
    if (calidad === 0 || ++muestras < 12) return;
    suma += ms; if (muestras < 42) return;
    const prom = suma / 30; muestras = 0; suma = 0;
    if (prom > 29) { calidad--; try { localStorage.setItem('taller3dCalidad', String(calidad)); } catch {} medir(); }
  };
  const M = {
    THREE, renderer: r, scene, camera, composer, bloomPass, host, t: 0,
    get ancho() { return w; }, get alto() { return h; },
    get calidad() { return calidad; },
    // escala de los puntos (chispas) según el alto real del lienzo
    get escalaPuntos() { return h * r.getPixelRatio() * .5; },
    // compila los shaders y sube las texturas antes de empezar, para que la animación no se pegue al partir
    async iniciar(act) {
      const PASO = 1 / 60;
      try { if (r.extensions.has('KHR_parallel_shader_compile')) await r.compileAsync(scene, camera); else r.compile(scene, camera); } catch {}
      if (!vivo) return;
      act.paso?.(0, 0); act.dibujar?.(0); medir(); pintar();
      const cuadro = dt => { M.t += dt; act.paso?.(dt, M.t); act.dibujar?.(M.t); pintar(); };
      if (window.__taller3dCap) {   // solo para pruebas: avanza a pedido con paso fijo
        let tSim = 0; window.__cuadro3d = t => { medir(); while (tSim + PASO <= t) { tSim += PASO; M.t = tSim; act.paso?.(PASO, tSim); } act.dibujar?.(t); pintar(); return true; };
        return;
      }
      let ultimo = 0;
      const ciclo = now => {
        if (!vivo) return;
        raf = requestAnimationFrame(ciclo);
        if (!visible || document.hidden) { ultimo = 0; return; }
        medir();
        const ms = ultimo ? now - ultimo : 16.7; ultimo = now;
        vigilar(ms);
        cuadro(Math.min(.1, ms / 1000));
      };
      raf = requestAnimationFrame(ciclo);
    },
    // toques y arrastres sobre la escena (el arrastre horizontal no bloquea el scroll vertical del diálogo)
    puntero({ alTocar, alArrastrar, alSoltar } = {}) {
      let x0 = 0, y0 = 0, xa = 0, t0 = 0, abajo = false, movio = false;
      const down = e => { abajo = true; movio = false; x0 = xa = e.clientX; y0 = e.clientY; t0 = performance.now(); };
      const move = e => { if (!abajo) return; if (Math.abs(e.clientX - x0) > 8 || Math.abs(e.clientY - y0) > 8) movio = true;
        if (movio && alArrastrar) alArrastrar((e.clientX - xa) / Math.max(1, w), e); xa = e.clientX; };
      const up = e => { if (!abajo) return; abajo = false;
        if (!movio && performance.now() - t0 < 600 && alTocar) alTocar(M.coords(e), e); else alSoltar?.(e); };
      const cancel = () => { abajo = false; alSoltar?.(); };
      host.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); host.addEventListener('pointercancel', cancel);
      quitar.push(() => { host.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); host.removeEventListener('pointercancel', cancel); });
    },
    coords(e) { const b = host.getBoundingClientRect(); return new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); },
    rayo(v) { const ry = new THREE.Raycaster(); ry.setFromCamera(v, camera); return ry; },
    detener() {
      if (!vivo) return; vivo = false;
      cancelAnimationFrame(raf); io.disconnect(); quitar.forEach(f => f());
      if (window.__cuadro3d) delete window.__cuadro3d;
      try { bloomPass.dispose(); composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); } catch {}
      liberar(scene); r.renderLists.dispose();
      if (r.domElement.parentNode === host) r.domElement.remove();
    }
  };
  return M;
}

/* ---------- texturas ---------- */
// roundRect para navegadores que todavía no lo traen (iPhone con iOS 15)
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) {
  r = Math.min(typeof r === 'number' ? r : r[0] ?? 0, w / 2, h / 2);
  this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
};
// clave: guarda el dibujo para no volver a pintarlo la próxima vez que se abra una escena (madera, papeles…)
const lienzos = new Map();
export function texturaCanvas(w, h, dibujar, { repetir = false, clave = '' } = {}) {
  let c = clave && lienzos.get(clave);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; dibujar(c.getContext('2d'), w, h); if (clave) lienzos.set(clave, c); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const imagenes = new Map();
export const cargarImagen = src => {
  if (!imagenes.has(src)) imagenes.set(src, new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { imagenes.delete(src); mal(new Error('no cargó ' + src)); }; i.src = src; }));
  return imagenes.get(src);
};
export function texturaPixel(img, sx = 0, sy = 0, sw = img.width, sh = img.height) {
  const t = texturaCanvas(sw, sh, g => { g.imageSmoothingEnabled = false; g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh); });
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
}
// hoja de animación pixel (cuadros en filas y columnas): devuelve la textura y una función para elegir cuadro
export function hojaPixel(img, cols, filas) {
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.repeat.set(1 / cols, 1 / filas); t.needsUpdate = true;
  return { tex: t, cuadro(col, fila) { t.offset.set(col / cols, 1 - (fila + 1) / filas); } };
}
// grano de papel/madera: un mosaico de ruido hecho una sola vez y pintado encima (mucho más rápido que tocar cada píxel)
let mosaicoGrano = null;
export function grano(g, w, h, fuerza = 10) {
  if (!mosaicoGrano) { mosaicoGrano = document.createElement('canvas'); mosaicoGrano.width = mosaicoGrano.height = 128; const c = mosaicoGrano.getContext('2d'), d = c.createImageData(128, 128), r = azar(77);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - .5) * 64; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = Math.min(1, fuerza / 32);
  g.fillStyle = g.createPattern(mosaicoGrano, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
export function madera(w = 1024, h = 1024, base = [120, 72, 40], { tablas = 6, semilla = 7, juntas = .55 } = {}) {
  const rnd = azar(semilla);
  if (calidad < 2) { w /= 2; h /= 2; }
  return texturaCanvas(w, h, (g) => {
    const ancho = w / tablas;
    for (let k = 0; k < tablas; k++) {
      const tono = (rnd() - .5) * 26; g.fillStyle = `rgb(${base[0] + tono},${base[1] + tono * .7},${base[2] + tono * .5})`; g.fillRect(k * ancho, 0, ancho, h);
      for (let j = 0; j < 70; j++) { const x = k * ancho + rnd() * ancho, a = .05 + rnd() * .12;
        g.strokeStyle = rnd() < .5 ? `rgba(60,30,12,${a})` : `rgba(255,220,170,${a * .6})`; g.lineWidth = .6 + rnd() * 2.2; g.beginPath();
        for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y * .01 + j) * 6 + Math.sin(y * .003 + k) * 10, y); g.stroke(); }
      g.fillStyle = `rgba(30,14,6,${juntas})`; g.fillRect(k * ancho, 0, 3, h);
    }
    grano(g, w, h, 14, rnd);
  }, { repetir: true, clave: `madera${[w, h, base, tablas, semilla, juntas]}` });
}
export function texturaBrillo(tipo = 'suave') {
  return texturaCanvas(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (tipo === 'bokeh') { r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.72, 'rgba(255,255,255,.8)'); r.addColorStop(.86, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.85)'); r.addColorStop(.45, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); }
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    if (tipo === 'estrella') { g.globalCompositeOperation = 'lighter'; const l = g.createLinearGradient(0, 64, 128, 64);
      l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.9)'); l.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = l; g.fillRect(0, 61, 128, 6); g.save(); g.translate(64, 64); g.rotate(Math.PI / 2); g.translate(-64, -64); g.fillRect(0, 61, 128, 6); g.restore(); }
  });
}
export const degradado = (arriba, abajo, medio) => texturaCanvas(16, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, arriba); if (medio) l.addColorStop(.55, medio); l.addColorStop(1, abajo); g.fillStyle = l; g.fillRect(0, 0, w, h); });
export function manchaSombra(radio = 1, opacidad = .55) {
  const t = texturaCanvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.5, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radio * 2, radio * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: opacidad, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}
// texto que se ajusta a un ancho (devuelve líneas)
export function partir(g, texto, ancho) {
  const lineas = [];
  for (const parrafo of String(texto).split('\n')) {
    let l = '';
    for (const p of parrafo.split(' ')) { const prueba = l ? l + ' ' + p : p; if (g.measureText(prueba).width > ancho && l) { lineas.push(l); l = p; } else l = prueba; }
    lineas.push(l);
  }
  return lineas;
}

/* ---------- partículas ---------- */
// chispas: puntos aditivos con tamaño, color y vida propios
export function chispas(M, max = 1500, tex = texturaBrillo('estrella')) {
  const pos = new Float32Array(max * 3), col = new Float32Array(max * 3), tam = new Float32Array(max), alfa = new Float32Array(max);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('tam', new THREE.BufferAttribute(tam, 1)); geo.setAttribute('alfa', new THREE.BufferAttribute(alfa, 1));
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, escala: { value: 400 } },
    vertexShader: `uniform float escala; attribute float tam; attribute float alfa; attribute vec3 color; varying vec3 vC; varying float vA;
      void main(){ vC=color; vA=alfa; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=tam*escala/-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC*t.rgb*vA, t.a*vA); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const puntos = new THREE.Points(geo, mat); puntos.frustumCulled = false; M.scene.add(puntos);
  const P = [];
  return {
    puntos,
    emitir(p, v, { vida = 1, t = .08, c = [1, .85, .4], g = 0, roce = 1, tw = 0 } = {}) { if (P.length < max) P.push({ p: p.clone(), v: v.clone(), vida, max: vida, t, c, g, roce, tw, f: Math.random() * 6 }); },
    paso(dt) {
      for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.vida -= dt; if (q.vida <= 0) { P.splice(i, 1); continue; }
        q.v.multiplyScalar(Math.pow(q.roce, dt * 60)); q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); }
    },
    dibujar(tiempo) {
      mat.uniforms.escala.value = M.escalaPuntos;
      const n = Math.min(P.length, max);
      for (let i = 0; i < n; i++) { const q = P[i], u = q.vida / q.max;
        pos[i * 3] = q.p.x; pos[i * 3 + 1] = q.p.y; pos[i * 3 + 2] = q.p.z;
        col[i * 3] = q.c[0]; col[i * 3 + 1] = q.c[1]; col[i * 3 + 2] = q.c[2];
        tam[i] = q.t * (.6 + .4 * u); alfa[i] = Math.min(1, u * 2.5) * (q.tw ? .55 + .45 * Math.sin(tiempo * q.tw + q.f) : 1); }
      geo.setDrawRange(0, n); for (const k of ['position', 'color', 'tam', 'alfa']) geo.attributes[k].needsUpdate = true;
    },
    vaciar() { P.length = 0; }
  };
}
// confeti 3D: papelitos metalizados que giran y se mecen al caer
export function confeti(M, n = 400, rnd = azar(3), { suelo = -99 } = {}) {
  const geo = new THREE.PlaneGeometry(.055, .09);
  const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness: .55, roughness: .32 });
  const malla = new THREE.InstancedMesh(geo, mat, n); malla.frustumCulled = false; M.scene.add(malla);
  const COL = ['#ff4d6d', '#ffd34d', '#4d8dff', '#4fd17a', '#ff9ec4', '#ffffff', '#b98cff', '#ffb347'].map(c => new THREE.Color(c));
  const P = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), cero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) { malla.setColorAt(i, COL[i % COL.length]); malla.setMatrixAt(i, cero); P.push(null); }
  let sig = 0;
  return {
    malla,
    estallido(origen, { cantidad = 200, fuerza = 4.5, cono = .9, arriba = 1 } = {}) {
      for (let k = 0; k < cantidad; k++) { const i = sig++ % n; const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), .6) * cono;
        const v = new THREE.Vector3(Math.cos(a) * r, arriba, Math.sin(a) * r).normalize().multiplyScalar(fuerza * (.5 + rnd() * .7));
        P[i] = { p: origen.clone().add(new THREE.Vector3((rnd() - .5) * .3, 0, (rnd() - .5) * .3)), v, eje: new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(),
          ang: rnd() * 6, w: 6 + rnd() * 10, fase: rnd() * 6, vida: 6 + rnd() * 2 }; }
    },
    paso(dt, t) {
      for (let i = 0; i < n; i++) { const p = P[i]; if (!p) continue; p.vida -= dt; if (p.vida <= 0) { P[i] = null; malla.setMatrixAt(i, cero); continue; }
        if (p.p.y > suelo) { p.v.y -= 5.2 * dt; const roce = Math.pow(p.v.y < -1.1 ? .86 : .985, dt * 60); p.v.multiplyScalar(roce);
          p.p.addScaledVector(p.v, dt); p.p.x += Math.sin(t * 3 + p.fase) * .004; p.ang += p.w * dt; if (p.p.y <= suelo) { p.p.y = suelo + .003; p.eje.set(1, 0, 0); p.ang = Math.PI / 2; } }
        q.setFromAxisAngle(p.eje, p.ang); const esc = Math.min(1, p.vida); s.set(esc, esc, esc); m.compose(p.p, q, s); malla.setMatrixAt(i, m); }
      malla.instanceMatrix.needsUpdate = true;
    }
  };
}
// bokeh: luces desenfocadas que titilan al fondo
export function bokeh(M, { n = 40, rnd = azar(11), caja = [[-6, 6], [-1, 6], [-12, -6]], colores = ['#ffcf7a', '#ffb35c', '#ff7a6b', '#ffe6b0', '#9fd6ff', '#ff9ec4'], tam = [.5, 1.4], brillo = .5 } = {}) {
  const ch = chispas(M, n, texturaBrillo('bokeh'));
  const datos = [];
  for (let i = 0; i < n; i++) { const c = new THREE.Color(colores[i % colores.length]);
    datos.push({ p: new THREE.Vector3(caja[0][0] + rnd() * (caja[0][1] - caja[0][0]), caja[1][0] + rnd() * (caja[1][1] - caja[1][0]), caja[2][0] + rnd() * (caja[2][1] - caja[2][0])), c: [c.r * brillo, c.g * brillo, c.b * brillo], t: tam[0] + rnd() * (tam[1] - tam[0]), f: rnd() * 6, w: .6 + rnd() * 1.4 }); }
  return { dibujar(t) { ch.vaciar(); for (const d of datos) ch.emitir(d.p, new THREE.Vector3(), { vida: 1, t: d.t, c: d.c.map(x => x * (.55 + .45 * Math.sin(t * d.w + d.f))) }); ch.dibujar(t); } };
}

/* ---------- regalos ---------- */
export function cinta(puntos, ancho, anchoDir = null) {
  const curva = new THREE.CatmullRomCurve3(puntos), N = 64, pos = [], idx = [], uv = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = curva.getPointAt(u), tg = curva.getTangentAt(u);
    const w = anchoDir ? anchoDir.clone() : new THREE.Vector3().crossVectors(tg, new THREE.Vector3(0, 1, 0)).normalize();
    pos.push(p.x - w.x * ancho / 2, p.y - w.y * ancho / 2, p.z - w.z * ancho / 2, p.x + w.x * ancho / 2, p.y + w.y * ancho / 2, p.z + w.z * ancho / 2); uv.push(u, 0, u, 1);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function materialRaso(color = '#f2c14e') {
  const vetas = texturaCanvas(64, 256, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 200 + Math.sin(x * .9) * 20 + Math.random() * 25; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, h); } });
  vetas.colorSpace = THREE.NoColorSpace;
  return new THREE.MeshPhysicalMaterial({ color, metalness: .45, roughness: .3, roughnessMap: vetas, sheen: 1, sheenRoughness: .35, sheenColor: new THREE.Color('#fff1c4'), clearcoat: .35, clearcoatRoughness: .25, side: THREE.DoubleSide });
}
export function moño(matRaso, escala = 1) {
  const g = new THREE.Group(), y = new THREE.Vector3(0, 1, 0);
  for (const s of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; pts.push(new THREE.Vector3(s * (.3 - .3 * Math.cos(a)) * 1.08, 0, .16 * Math.sin(a) * (1 - .25 * Math.cos(a)))); }
    const lazo = new THREE.Mesh(cinta(pts, .19, y), matRaso); lazo.castShadow = true;
    const piv = new THREE.Group(); piv.add(lazo); piv.rotation.z = s * .62; piv.rotation.y = s * -.18; piv.position.y = .08; g.add(piv);
    const cola = new THREE.Mesh(cinta([new THREE.Vector3(0, .02, .03), new THREE.Vector3(s * .14, -.02, .22), new THREE.Vector3(s * .27, -.04, .42), new THREE.Vector3(s * .38, -.05, .6)], .16), matRaso);
    cola.castShadow = true; g.add(cola);
  }
  const nudo = new THREE.Mesh(new RoundedBoxGeometry(.2, .2, .22, 3, .06), matRaso); nudo.position.y = .09; nudo.castShadow = true; g.add(nudo);
  g.scale.setScalar(escala); return g;
}
export function papelRegalo({ base = ['#d42a3a', '#a3141f'], motivo = 'estrellas', semilla = 5, tam = 1024 } = {}) {
  const rnd = azar(semilla);
  if (calidad < 2) tam = Math.min(tam, 512);
  return texturaCanvas(tam, tam, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, base[0]); l.addColorStop(1, base[1]); g.fillStyle = l; g.fillRect(0, 0, w, h);
    const k = w / 1024;
    const estrella = (x, y, r, rot) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const cx = (x + (y % 2) * .5 + .25) * w / 8, cy = (y + .5) * h / 8;
      if (motivo === 'estrellas') { g.fillStyle = 'rgba(255,214,110,.95)'; estrella(cx, cy, 22 * k, rnd() * 6); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(cx + 60 * k, cy + 40 * k, 5 * k, 0, 7); g.fill(); }
      else if (motivo === 'puntos') { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(cx, cy, 16 * k, 0, 7); g.fill(); }
      else if (motivo === 'corazones') { g.fillStyle = 'rgba(255,225,235,.9)'; g.save(); g.translate(cx, cy); g.scale(k, k); g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-26, -6, -12, -26, 0, -12); g.bezierCurveTo(12, -26, 26, -6, 0, 12); g.fill(); g.restore(); }
      else { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 14 * k; g.beginPath(); g.moveTo(cx - 70 * k, cy - 70 * k); g.lineTo(cx + 70 * k, cy + 70 * k); g.stroke(); }
    }
    grano(g, w, h, 10, rnd);
  }, { clave: `papel${[base, motivo, semilla, tam]}` });
}
// regalo con tapa: { grupo, cuerpo, tapa, alto } — el cuerpo es abierto por arriba
export function regalo({ ancho = 1.6, alto = 1.3, papel, raso, conMoño = true, cartulina = '#e8dcc6', alturaTapa = .32, sombras = true } = {}) {
  const grupo = new THREE.Group(), cuerpo = new THREE.Group(), tapa = new THREE.Group();
  const mPapel = new THREE.MeshPhysicalMaterial({ map: papel, roughness: .5, clearcoat: .25, clearcoatRoughness: .4 });
  const mCarton = new THREE.MeshStandardMaterial({ color: cartulina, roughness: .9 });
  const mFondo = new THREE.MeshStandardMaterial({ color: '#5a2a1c', roughness: 1 });
  const e = .035, h = alto, a = ancho;
  const pared = (w, d, x, z, ext) => { const mats = [mCarton, mCarton, mCarton, mCarton, mCarton, mCarton]; mats[ext] = mPapel;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = sombras; cuerpo.add(m); };
  pared(a, e, 0, a / 2 - e / 2, 4); pared(a, e, 0, -a / 2 + e / 2, 5); pared(e, a - 2 * e, a / 2 - e / 2, 0, 0); pared(e, a - 2 * e, -a / 2 + e / 2, 0, 1);
  const fondo = new THREE.Mesh(new THREE.BoxGeometry(a - 2 * e, e, a - 2 * e), mFondo); fondo.position.y = e / 2; fondo.receiveShadow = true; cuerpo.add(fondo);
  const bandas = (w, hh, d, y, g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), raso); b.position.y = y; b.castShadow = sombras; g.add(b); return b; };
  const ab = a * .16;
  bandas(ab, h + .004, a + .012, h / 2, cuerpo); bandas(a + .012, h + .004, ab, h / 2, cuerpo);
  const at = alturaTapa, mt = new THREE.Mesh(new RoundedBoxGeometry(a + .1, at, a + .1, 4, .03), mPapel); mt.castShadow = mt.receiveShadow = sombras; tapa.add(mt);
  bandas(ab, at + .006, a + .112, 0, tapa); bandas(a + .112, at + .006, ab, 0, tapa);
  if (conMoño) { const mo = moño(raso, a / 1.6); mo.position.y = at / 2 + .02; mo.rotation.x = -.08; tapa.add(mo); }
  tapa.position.y = h + at / 2 - .07;
  grupo.add(cuerpo, tapa);
  return { grupo, cuerpo, tapa, alto: h };
}
// regalito cerrado y liviano (sin interior), para poner bajo el árbol o en repisas
export function regaloCerrado({ ancho = .5, alto = .4, fondo = null, papel, raso }) {
  const g = new THREE.Group(), d = fondo ?? ancho;
  const caja = new THREE.Mesh(new RoundedBoxGeometry(ancho, alto, d, 3, .015), new THREE.MeshPhysicalMaterial({ map: papel, roughness: .5, clearcoat: .2 }));
  caja.position.y = alto / 2; caja.castShadow = caja.receiveShadow = true; g.add(caja);
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(ancho * .16, alto + .006, d + .006), raso), b2 = new THREE.Mesh(new THREE.BoxGeometry(ancho + .006, alto + .006, d * .16), raso);
  b1.position.y = b2.position.y = alto / 2; g.add(b1, b2);
  const mo = moño(raso, ancho / 1.7); mo.position.y = alto + .01; g.add(mo);
  return g;
}

// junta en una sola malla por material todo lo que no se mueve dentro de «raiz» (menos llamadas de dibujo = más fluido
// en el celular). Lo de «excluir» (y sus hijos) queda tal cual, para poder animarlo.
export function fusionarEstaticos(raiz, excluir = []) {
  raiz.updateMatrixWorld(true);
  const inv = raiz.matrixWorld.clone().invert(), grupos = new Map(), fuera = new Set();
  excluir.forEach(o => o?.traverse(x => fuera.add(x)));
  raiz.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || fuera.has(m) || Array.isArray(m.material) || !m.geometry.attributes.position) return;
    const k = m.material.uuid + (m.receiveShadow ? 'r' : '');
    if (!grupos.has(k)) grupos.set(k, { mat: m.material, lista: [], sombra: false, recibe: m.receiveShadow });
    const gr = grupos.get(k); gr.lista.push(m); gr.sombra ||= m.castShadow;
  });
  const copiar = (dst, attr, n, o, tam) => { if (!attr) return; for (let i = 0; i < n; i++) for (let c = 0; c < tam; c++) dst[(o + i) * tam + c] = attr.getComponent(i, c); };
  for (const gr of grupos.values()) {
    if (gr.lista.length < 2) continue;
    const partes = gr.lista.map(m => { const g = m.geometry.clone(); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); if (!g.attributes.normal) g.computeVertexNormals(); return g; });
    const nv = partes.reduce((a, g) => a + g.attributes.position.count, 0), ni = partes.reduce((a, g) => a + (g.index ? g.index.count : g.attributes.position.count), 0);
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let o = 0, oi = 0;
    for (const g of partes) { const n = g.attributes.position.count;
      copiar(pos, g.attributes.position, n, o, 3); copiar(nor, g.attributes.normal, n, o, 3); copiar(uv, g.attributes.uv, n, o, 2);
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi++] = g.index.getX(i) + o; else for (let i = 0; i < n; i++) idx[oi++] = i + o;
      o += n; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    gr.lista.forEach(m => m.parent.remove(m));
    const malla = new THREE.Mesh(geo, gr.mat); malla.castShadow = gr.sombra; malla.receiveShadow = gr.recibe; raiz.add(malla);
  }
  return raiz;
}
