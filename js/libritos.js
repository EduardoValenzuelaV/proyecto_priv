/* ============================================================
   ÁBREME CUANDO: MINI LIBROS QUE SE HOJEAN
   Cada libro de contenido.cartas:
     { titulo: 'Ábreme cuando …', color: 'azul', mensaje: '…' (hoja 1), paginas: [ hoja 2, hoja 3, … ] }
   Hojas posibles, en el orden que quieras:
     { tipo: 'carta', titulo: '…', texto: '…', firma: 'Eduardo' }   (si no cabe, la letra se achica y luego hay scroll)
     { tipo: 'frase', texto: '…', autor: '…' }
     { tipo: 'foto', foto: 'assets/fotos/archivo.jpg', pie: '…' }
     { tipo: 'lista', titulo: '…', items: ['…', '…'] }
     { tipo: 'vale', texto: '…' }   (cupón «Vale por…» para canjear con Eduardo)
     { tipo: 'frase', texto: '…', celebra: true, stickers: ['assets/stickers/….png'], gif: 'assets/…gif' }   (hoja de celebración con confeti; stickers o gif opcionales)
   Portadas (campo «portada»): nubes, cerezos, cristales, ventana, castillo, nudos, nudos-azul, pergamino
   (si no se pone, se van turnando para que no haya dos iguales seguidas).
   Siempre empieza con una portadilla y termina con una hoja de cierre. Recuerda en qué hoja quedó
   (dallanaLibrosPagina) y cuáles terminó de leer (dallanaLibrosLeidos).
   ============================================================ */
/* ---------- Arte de las tapas: marco dorado con nudos de corazón, flores y dos dragoncitos (SVG propio) ----------
   Se dibuja a la medida de la tapa (ancho 300, alto según la proporción) para que no se deforme. */
const PALETAS_TAPA = {
  lila: ['#9b8ad9', '#f2b9d0'], rosa: ['#e59bbf', '#fdd4c8'], azul: ['#8aa2e6', '#e9c3e8'],
  verde: ['#84bfae', '#f2d0dd'], miel: ['#e3ae73', '#f7cfda'], coral: ['#ec9689', '#f9d3cd']
};
const FLOR_COLORES = { rosa: ['#f6aac7', '#d9729a'], lila: ['#bb9ff0', '#8c69cc'], azul: ['#9493f2', '#5f5cc8'] };
let tapaId = 0;

function svgFlor(x, y, r, tono, giro = 0) {
  const [c, c2] = FLOR_COLORES[tono];
  let p = '';
  for (let k = 0; k < 5; k++) p += `<ellipse cx="0" cy="${-r * .62}" rx="${r * .5}" ry="${r * .62}" transform="rotate(${k * 72})"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><g fill="${c}" stroke="${c2}" stroke-width=".9">${p}</g>`
    + `<circle r="${r * .3}" fill="${c2}"/><circle r="${r * .12}" fill="#fff3c9"/>`
    + `<g stroke="${c2}" stroke-width=".8" stroke-linecap="round">${[0, 72, 144, 216, 288].map(a => `<line x1="0" y1="0" x2="0" y2="${-r * .45}" transform="rotate(${a + 36})"/>`).join('')}</g></g>`;
}
function svgHoja(x, y, largo, giro) {
  return `<ellipse cx="${x}" cy="${y}" rx="${largo * .22}" ry="${largo * .5}" transform="rotate(${giro} ${x} ${y})" fill="#6fae9f" stroke="#4d8a7d" stroke-width=".8"/>`;
}
function svgRamillete(x, y, flores, hojas) {
  return hojas.map(([dx, dy, l, g]) => svgHoja(x + dx, y + dy, l, g)).join('') + flores.map(([dx, dy, r, t, g]) => svgFlor(x + dx, y + dy, r, t, g)).join('');
}
/* nudo de corazones entrelazados (arriba; abajo va reflejado) */
function svgNudo(cx, y0) {
  const trazos = [
    `M${cx} ${y0 + 56} C${cx - 30} ${y0 + 36} ${cx - 32} ${y0 + 6} ${cx - 14} ${y0 + 2} C${cx - 5} ${y0} ${cx} ${y0 + 9} ${cx} ${y0 + 15} C${cx} ${y0 + 9} ${cx + 5} ${y0} ${cx + 14} ${y0 + 2} C${cx + 32} ${y0 + 6} ${cx + 30} ${y0 + 36} ${cx} ${y0 + 56} Z`,
    `M${cx - 12} ${y0 + 40} C${cx - 40} ${y0 + 54} ${cx - 70} ${y0 + 42} ${cx - 66} ${y0 + 20} C${cx - 63} ${y0 + 6} ${cx - 44} ${y0 + 6} ${cx - 42} ${y0 + 20} C${cx - 41} ${y0 + 28} ${cx - 52} ${y0 + 30} ${cx - 53} ${y0 + 23}`,
    `M${cx + 12} ${y0 + 40} C${cx + 40} ${y0 + 54} ${cx + 70} ${y0 + 42} ${cx + 66} ${y0 + 20} C${cx + 63} ${y0 + 6} ${cx + 44} ${y0 + 6} ${cx + 42} ${y0 + 20} C${cx + 41} ${y0 + 28} ${cx + 52} ${y0 + 30} ${cx + 53} ${y0 + 23}`,
    `M${cx - 20} ${y0 + 8} C${cx - 40} ${y0 - 4} ${cx - 80} ${y0 - 2} ${cx - 104} ${y0 + 18} C${cx - 112} ${y0 + 26} ${cx - 104} ${y0 + 36} ${cx - 96} ${y0 + 30}`,
    `M${cx + 20} ${y0 + 8} C${cx + 40} ${y0 - 4} ${cx + 80} ${y0 - 2} ${cx + 104} ${y0 + 18} C${cx + 112} ${y0 + 26} ${cx + 104} ${y0 + 36} ${cx + 96} ${y0 + 30}`
  ];
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">`
    + trazos.map(d => `<path d="${d}" stroke="#c98f5c" stroke-width="7.5"/><path d="${d}" stroke="#fbe2bd" stroke-width="4.2"/>`).join('')
    + `<circle cx="${cx}" cy="${y0 + 26}" r="3.2" fill="#fbe2bd" stroke="#c98f5c" stroke-width="1.5"/></g>`;
}
function tapaSVG(color, alto = 415, conDragones = true) {
  const H = Math.max(360, Math.round(alto));
  const [c1, c2] = PALETAS_TAPA[color] || PALETAS_TAPA.lila;
  const id = `tapa${tapaId++}`;
  // brillitos (siempre los mismos)
  let s = 7, brillos = '';
  const azar = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let k = 0; k < 46; k++) brillos += `<circle cx="${(azar() * 280 + 10).toFixed(1)}" cy="${(azar() * (H - 20) + 10).toFixed(1)}" r="${(azar() * 1.3 + .4).toFixed(2)}"/>`;
  const yb = y => H - y;
  const ventana = `M72 ${yb(56)} C48 ${H * .7} 44 ${H * .36} 64 ${H * .28} C86 ${H * .2} 122 ${H * .19} 150 ${H * .16} C178 ${H * .19} 214 ${H * .2} 236 ${H * .28} C256 ${H * .36} 252 ${H * .7} 228 ${yb(56)} C200 ${yb(46)} 176 ${yb(44)} 150 ${yb(30)} C124 ${yb(44)} 100 ${yb(46)} 72 ${yb(56)} Z`;
  return `<svg class="tapa-arte" viewBox="0 0 300 ${H}" aria-hidden="true" focusable="false">`
    + `<defs><linearGradient id="${id}" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
    + `<radialGradient id="${id}v" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="300" height="${H}" fill="url(#${id})"/>`
    + `<path d="${ventana}" fill="url(#${id}v)" stroke="#f3d1a5" stroke-width="2.2"/>`
    + `<g fill="#fff" opacity=".55">${brillos}</g>`
    + `<rect x="11" y="11" width="278" height="${H - 22}" rx="3" fill="none" stroke="#c98f5c" stroke-width="4.5"/>`
    + `<rect x="11" y="11" width="278" height="${H - 22}" rx="3" fill="none" stroke="#f6d6aa" stroke-width="2.4"/>`
    + `<rect x="19" y="19" width="262" height="${H - 38}" rx="2" fill="none" stroke="#f6d6aa" stroke-width="1.1" opacity=".8"/>`
    // ramilletes: esquinas de arriba, costados y abajo
    + svgRamillete(40, 54, [[0, 0, 13, 'rosa', 10], [24, -18, 9, 'rosa', -20]], [[-12, 14, 18, 40], [14, 10, 16, -50], [30, -2, 14, 70], [-6, -16, 14, -20]])
    + svgRamillete(260, 54, [[0, 0, 13, 'rosa', -10], [-24, -18, 9, 'rosa', 20]], [[12, 14, 18, -40], [-14, 10, 16, 50], [-30, -2, 14, -70], [6, -16, 14, 20]])
    + svgRamillete(36, H * .42, [[0, 0, 13, 'rosa', 0], [4, 30, 12, 'lila', 30]], [[12, -16, 16, 30], [-6, 16, 14, -30], [14, 18, 14, 60], [-4, 44, 14, 10]])
    + svgRamillete(264, H * .36, [[0, 0, 13, 'rosa', 20], [-4, 30, 12, 'lila', -10]], [[-12, -16, 16, -30], [6, 16, 14, 30], [-14, 18, 14, -60], [4, 44, 14, -10]])
    + svgRamillete(54, yb(62), [[0, 0, 14, 'azul', 0], [26, 16, 10, 'azul', 40], [-14, -28, 11, 'lila', 15]], [[18, -10, 16, 60], [-16, 10, 16, -40], [6, 24, 14, 20], [-20, -12, 14, -70]])
    + svgRamillete(246, yb(62), [[0, 0, 14, 'lila', 0], [-26, 16, 10, 'azul', -40], [14, -28, 11, 'azul', -15]], [[-18, -10, 16, -60], [16, 10, 16, 40], [-6, 24, 14, -20], [20, -12, 14, 70]])
    // enredadera de hojitas y florcitas que sigue el arco
    + [[.25, 'izq'], [.33, 'izq'], [.5, 'izq'], [.58, 'izq'], [.24, 'der'], [.46, 'der'], [.54, 'der'], [.7, 'der']].map(([f, lado], k) => {
      const x = lado === 'izq' ? 52 + (f > .5 ? -2 : 4) : 248 - (f > .5 ? -2 : 4), y = H * f, g = lado === 'izq' ? 1 : -1;
      return svgHoja(x - 6 * g, y, 12, 40 * g) + svgHoja(x + 7 * g, y + 6, 11, -30 * g) + (k % 2 ? svgFlor(x, y - 2, 6.5, k % 4 === 1 ? 'lila' : 'rosa', k * 25) : `<circle cx="${x}" cy="${y - 3}" r="2.2" fill="#bb9ff0" stroke="#8c69cc" stroke-width=".6"/><circle cx="${x + 4 * g}" cy="${y + 3}" r="1.8" fill="#f6aac7" stroke="#d9729a" stroke-width=".6"/>`);
    }).join('')
    + svgNudo(150, 20)
    + `<g transform="matrix(1 0 0 -1 0 ${H})">${svgNudo(150, 20)}</g>`
    + (conDragones ? dragonElegante('violeta', `translate(18 ${H * .74}) scale(0.3) rotate(-6)`)
      + dragonElegante('crema', `translate(284 ${H * .7}) scale(-0.28 0.28) rotate(-6)`) : '')
    + `</svg>`;
}

/* ---------- Dragones detallados (dibujo propio): alas con huesos y membrana, escamas, vientre con placas, cuernos y espinas ----------
   dragonVuela(paleta, transform): de perfil volando a la derecha, en un cuadro de ~200×130 (origen arriba a la izquierda).
   dragonGuardian2(paleta, x, y, s): sentado de frente con las alas abiertas. */
const PALETAS_DRAGON = {
  azul: { base: '#3f62a8', luz: '#7fa2e0', sombra: '#233a72', ala: '#5f86cc', alaOsc: '#2c4888', vientre: '#c9d6ef', linea: '#1b2b57', ojo: '#ffd36a' },
  rosa: { base: '#b9506f', luz: '#ec93ad', sombra: '#7a2944', ala: '#d97895', alaOsc: '#923856', vientre: '#f6d3dc', linea: '#5a1c31', ojo: '#ffe08a' },
  violeta: { base: '#6a58ae', luz: '#a796e0', sombra: '#3f3178', ala: '#8d7bd0', alaOsc: '#4f3f92', vientre: '#ddd3f3', linea: '#2b2158', ojo: '#ffe29a' },
  crema: { base: '#e8c99a', luz: '#fff0d6', sombra: '#b48a58', ala: '#f3dcb6', alaOsc: '#c79c66', vientre: '#fff7e6', linea: '#7d5a33', ojo: '#6a8fd8' },
  oro: { base: '#e2ad48', luz: '#fbdc8c', sombra: '#a8721f', ala: '#efc56f', alaOsc: '#b8842f', vientre: '#fff0c4', linea: '#6e4710', ojo: '#c94b5c' },
  tinta: { base: '#f7eedf', luz: '#fffbf3', sombra: '#ddc9a8', ala: '#fbf4e7', alaOsc: '#e9d8b8', vientre: '#fffdf8', linea: '#3f3431', ojo: '#c45576' },
  vino: { base: '#7a3f55', luz: '#b67990', sombra: '#4a2133', ala: '#9a5a72', alaOsc: '#5a2a3e', vientre: '#e9c9d3', linea: '#2e1420', ojo: '#ffd36a' }
};
let dragonUid = 0;
function defsDragon(p, id) {
  return `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.luz}"/><stop offset=".45" stop-color="${p.base}"/><stop offset="1" stop-color="${p.sombra}"/></linearGradient>`
    + `<linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.ala}" stop-opacity=".95"/><stop offset="1" stop-color="${p.alaOsc}" stop-opacity=".95"/></linearGradient>`
    + `<pattern id="${id}e" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 4Q2.5 .5 5 4" fill="none" stroke="${p.linea}" stroke-width=".45" opacity=".5"/></pattern></defs>`;
}
function alaDetallada(p, id, S, E, W, puntas, garra = true) {
  // membrana festoneada entre las puntas de los dedos, curvada hacia la muñeca
  let d = `M${S[0]} ${S[1]}L${E[0]} ${E[1]}L${W[0]} ${W[1]}L${puntas[0][0]} ${puntas[0][1]}`;
  for (let k = 1; k < puntas.length; k++) {
    const a = puntas[k - 1], b = puntas[k];
    const cx = (a[0] + b[0]) / 2 + (W[0] - (a[0] + b[0]) / 2) * .46, cy = (a[1] + b[1]) / 2 + (W[1] - (a[1] + b[1]) / 2) * .46;
    d += `Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0]} ${b[1]}`;
  }
  const u = puntas[puntas.length - 1];
  d += `Q${((u[0] + S[0]) / 2 + 6).toFixed(1)} ${((u[1] + S[1]) / 2 - 2).toFixed(1)} ${S[0]} ${S[1]}Z`;
  const huesos = puntas.map((t, k) => `M${W[0]} ${W[1]}Q${((W[0] + t[0]) / 2 + (t[1] - W[1]) * .12).toFixed(1)} ${((W[1] + t[1]) / 2 - (t[0] - W[0]) * .12).toFixed(1)} ${t[0]} ${t[1]}`).join('');
  // venitas finas de la membrana
  const venas = puntas.slice(0, -1).map((t, k) => { const n = puntas[k + 1]; const mx = (t[0] + n[0]) / 2, my = (t[1] + n[1]) / 2; return `M${W[0]} ${W[1]}Q${((W[0] + mx) / 2 + 3).toFixed(1)} ${((W[1] + my) / 2 + 2).toFixed(1)} ${(mx + (W[0] - mx) * .3).toFixed(1)} ${(my + (W[1] - my) * .3).toFixed(1)}`; }).join('');
  return `<path d="${d}" fill="url(#${id}a)" stroke="${p.linea}" stroke-width="1.1" stroke-linejoin="round"/>`
    + `<path d="${venas}" fill="none" stroke="${p.linea}" stroke-width=".5" opacity=".35"/>`
    + `<path d="${huesos}" fill="none" stroke="${p.sombra}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<path d="M${S[0]} ${S[1]}L${E[0]} ${E[1]}L${W[0]} ${W[1]}" fill="none" stroke="${p.sombra}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M${S[0]} ${S[1]}L${E[0]} ${E[1]}L${W[0]} ${W[1]}" fill="none" stroke="${p.luz}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`
    + (garra ? `<path d="M${W[0]} ${W[1]}l-2 -6 4 4z" fill="${p.linea}"/>` : '');
}
function dragonGuardian2(paleta, x, y, s) {
  const p = PALETAS_DRAGON[paleta] || PALETAS_DRAGON.violeta, id = `dg${dragonUid++}`;
  const mitad = (signo) => `<g transform="scale(${signo} 1)">`
    + `<g class="ala-anim ala-frente">${alaDetallada(p, id, [16, -40], [52, -96], [92, -128], [[150, -132], [158, -90], [150, -52], [128, -20], [96, -6]])}</g>`
    + `<path d="M16 6C24 0 30 -6 30 -16C30 -24 26 -30 22 -34L14 -28C18 -20 18 -10 10 -4Z" fill="url(#${id}c)" stroke="${p.linea}" stroke-width="1"/>`
    + `<path d="M28 8C36 8 42 12 42 18H18C20 12 22 9 28 8Z" fill="url(#${id}c)" stroke="${p.linea}" stroke-width="1"/>`
    + `<path d="M22 18l3 4M28 18l2 4M34 18l1 4" stroke="${p.linea}" stroke-width=".9"/>`
    + `<path d="M7 -100C14 -114 26 -124 40 -126C30 -116 22 -106 16 -94Z" fill="${p.vientre}" stroke="${p.linea}" stroke-width=".9"/>`
    + `<path d="M11 -92l9 -2 -6 5 8 1 -9 4" fill="${p.sombra}" stroke="${p.linea}" stroke-width=".6"/>`
    + `</g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${defsDragon(p, id)}`
    + mitad(1) + mitad(-1)
    // cola enroscada a los pies
    + `<path d="M-18 16C-50 22 -70 14 -64 0C-60 -8 -48 -6 -50 2" fill="none" stroke="${p.linea}" stroke-width="9" stroke-linecap="round"/><path d="M-18 16C-50 22 -70 14 -64 0C-60 -8 -48 -6 -50 2" fill="none" stroke="${p.base}" stroke-width="6.5" stroke-linecap="round"/>`
    // torso, cuello y cabeza de frente
    + `<path d="M-24 14C-30 -8 -26 -34 -14 -52C-12 -60 -12 -70 -11 -80H11C12 -70 12 -60 14 -52C26 -34 30 -8 24 14Z" fill="url(#${id}c)" stroke="${p.linea}" stroke-width="1.2"/>`
    + `<path d="M-24 14C-30 -8 -26 -34 -14 -52C-12 -60 -12 -70 -11 -80H11C12 -70 12 -60 14 -52C26 -34 30 -8 24 14Z" fill="url(#${id}e)"/>`
    + `<path d="M-12 10C-16 -10 -12 -32 -5 -46H5C12 -32 16 -10 12 10Z" fill="${p.vientre}" stroke="${p.linea}" stroke-width=".7"/>`
    + Array.from({ length: 9 }, (_, k) => `<path d="M${-11 + k * .5} ${6 - k * 6}Q0 ${8 - k * 6} ${11 - k * .5} ${6 - k * 6}" fill="none" stroke="${p.linea}" stroke-width=".6" opacity=".6"/>`).join('')
    + `<path d="M-13 -92C-14 -102 -9 -110 0 -114C9 -110 14 -102 13 -92C12 -82 8 -70 4 -60C2 -56 -2 -56 -4 -60C-8 -70 -12 -82 -13 -92Z" fill="url(#${id}c)" stroke="${p.linea}" stroke-width="1.1"/>`
    + `<path d="M-10 -96C-6 -99 -3 -99 -1 -96M10 -96C6 -99 3 -99 1 -96" fill="none" stroke="${p.linea}" stroke-width="1"/>`
    + `<path d="M-2 -110C-1 -100 -1 -80 -1 -62M2 -110C1 -100 1 -80 1 -62" fill="none" stroke="${p.luz}" stroke-width=".8" opacity=".5"/>`
    + `<circle cx="-2.2" cy="-62" r=".7" fill="${p.linea}"/><circle cx="2.2" cy="-62" r=".7" fill="${p.linea}"/>`
    + `<path d="M-10 -92C-8 -95 -4 -95 -3 -91C-6 -90 -8 -90 -10 -92ZM10 -92C8 -95 4 -95 3 -91C6 -90 8 -90 10 -92Z" fill="${p.ojo}" stroke="${p.linea}" stroke-width=".7"/>`
    + `</g>`;
}

/* ---------- Dragón elegante: cuerpo que sigue una columna curva (S), alas de huesos curvos, cabeza estilizada ----------
   dragonElegante(paleta, transform, opciones): vuela hacia la derecha en un cuadro de ~280×180.
   opciones.tinta = true → dibujo de línea (para el pergamino y las hojas). */
function catmull(pts, pasos) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < pasos; k++) {
      const t = k / pasos, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
/* camino suave que pasa por los puntos (Catmull-Rom → Bézier) */
function caminoSuave(pts, cerrado = false) {
  const n = pts.length, P = i => pts[cerrado ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < (cerrado ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (cerrado ? 'Z' : '');
}
let elegUid = 0;
function dragonElegante(paleta, transform, op = {}) {
  const p = PALETAS_DRAGON[paleta] || PALETAS_DRAGON.azul, id = `de${elegUid++}`;
  const tinta = Boolean(op.tinta);
  const linea = p.linea, grosorLinea = tinta ? 1.3 : 1.2;
  // columna: de la cabeza (derecha, arriba) a la punta de la cola (izquierda, enroscada)
  const columna = catmull([[232, 26], [218, 40], [205, 62], [190, 82], [170, 92], [146, 94], [122, 92], [100, 98], [78, 110], [54, 122], [32, 126], [16, 118], [12, 104], [22, 96], [32, 102]], 7);
  const N = columna.length;
  const ancho = t => t < .14 ? 5.4 + (t / .14) * 5 : t < .3 ? 10.4 + ((t - .14) / .16) * 5.6 : t < .46 ? 16 - ((t - .3) / .16) * 5 : Math.max(.8, 11 * Math.pow(1 - (t - .46) / .54, 1.5));
  const normal = i => {
    const a = columna[Math.max(0, i - 1)], b = columna[Math.min(N - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];            // apunta hacia «arriba» del lomo cuando el cuerpo va a la izquierda
  };
  const arriba = [], abajo = [], vientre = [];
  columna.forEach((c, i) => {
    const t = i / (N - 1), w = ancho(t), [nx, ny] = normal(i);
    arriba.push([c[0] + nx * w, c[1] + ny * w]);
    abajo.push([c[0] - nx * w, c[1] - ny * w]);
    vientre.push([c[0] - nx * w * .15, c[1] - ny * w * .15]);
  });
  const contorno = caminoSuave(arriba.concat(abajo.slice().reverse()), true);
  const banda = caminoSuave(vientre.slice(2, Math.round(N * .62)).concat(abajo.slice(2, Math.round(N * .62)).reverse()), true);
  // cresta ondulada en cuello y lomo
  const ini = Math.round(.03 * (N - 1)), fin = Math.round(.46 * (N - 1)), base = [], borde = [];
  for (let i = ini; i <= fin; i++) {
    const t = i / (N - 1), [nx, ny] = normal(i), c = arriba[i];
    const alto = (2.4 + ancho(t) * .42) * (.55 + .45 * Math.abs(Math.sin(i * .62))) * Math.sin(Math.PI * (i - ini) / (fin - ini)) + .6;
    base.push(c); borde.push([c[0] + nx * alto, c[1] + ny * alto]);
  }
  const cresta = caminoSuave(base.concat(borde.reverse()), true);
  // brillo a lo largo del lomo
  const brillo = caminoSuave(columna.slice(Math.round(.04 * (N - 1)), Math.round(.8 * (N - 1))).map((c, k) => {
    const i = k + Math.round(.04 * (N - 1)), [nx, ny] = normal(i), w = ancho(i / (N - 1));
    return [c[0] + nx * w * .55, c[1] + ny * w * .55];
  }));
  // espinas a lo largo del lomo (desde donde termina la cresta), inclinadas hacia la cola
  let espinas = '';
  for (let t = .47; t < .9; t += .034) {
    const i = Math.round(t * (N - 1)), [nx, ny] = normal(i), c = arriba[i], s = Math.max(1.4, ancho(t) * .62);
    const tx = columna[Math.min(N - 1, i + 1)][0] - columna[i][0], ty = columna[Math.min(N - 1, i + 1)][1] - columna[i][1], tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl, uy = ty / tl;
    espinas += `M${(c[0] - ux * s * .5).toFixed(1)} ${(c[1] - uy * s * .5).toFixed(1)}Q${(c[0] + nx * s * 1.1).toFixed(1)} ${(c[1] + ny * s * 1.1).toFixed(1)} ${(c[0] + nx * s * 1.4 + ux * s * .9).toFixed(1)} ${(c[1] + ny * s * 1.4 + uy * s * .9).toFixed(1)}Q${(c[0] + ux * s * .3).toFixed(1)} ${(c[1] + uy * s * .3).toFixed(1)} ${(c[0] + ux * s * .7).toFixed(1)} ${(c[1] + uy * s * .7).toFixed(1)}Z`;
  }
  // placas del vientre
  let placas = '';
  for (let t = .12; t < .6; t += .028) {
    const i = Math.round(t * (N - 1)), a = vientre[i], b = abajo[i];
    placas += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  // cabeza orientada según el cuello
  const c0 = columna[0], c1 = columna[3], ang = Math.atan2(c0[1] - c1[1], c0[0] - c1[0]) * 180 / Math.PI;
  const relleno = tinta ? p.base : `url(#${id}c)`;
  const cabeza = `<g transform="translate(${(c0[0] - 4).toFixed(1)} ${c0[1].toFixed(1)}) rotate(${ang.toFixed(1)}) scale(1.32)">`
    + `<path d="M3 -8C-8 -16 -24 -21 -44 -20C-26 -13 -12 -7 -2 -1Z" fill="${p.vientre}" stroke="${linea}" stroke-width="${grosorLinea}" stroke-linejoin="round"/>`
    + `<path d="M8 -9C1 -21 -11 -31 -30 -38C-15 -26 -4 -16 2 -6Z" fill="${p.vientre}" stroke="${linea}" stroke-width="${grosorLinea}" stroke-linejoin="round"/>`
    + `<path d="M-1 -6l-5 -6 1 7M-6 -3l-6 -4 2 6" fill="${tinta ? p.vientre : p.sombra}" stroke="${linea}" stroke-width=".6" stroke-linejoin="round"/>`
    + `<path d="M-6 -7C2 -11 12 -12 22 -10C29 -9 36 -6 42 -3.5C45 -2.2 45 1 42 2L32 3C35 5 35 7.4 31.5 8.4C23 9.6 12 9 3 7.4C-3 6 -7 2 -6 -7Z" fill="${relleno}" stroke="${linea}" stroke-width="${grosorLinea * 1.1}" stroke-linejoin="round"/>`
    + `<path d="M8 2.6C16 4.6 24 4.4 32 3" fill="none" stroke="${linea}" stroke-width=".8"/>`
    + (tinta ? '' : `<ellipse cx="20.5" cy="-6" rx="7" ry="4" fill="${p.ojo}" opacity=".3"/>`)
    + `<path d="M15 -5.6C18 -8 23 -8.2 26 -6C23 -4.6 19 -4.2 15 -5.6Z" fill="${p.ojo}" stroke="${linea}" stroke-width=".7"/><circle cx="21.4" cy="-6.2" r=".95" fill="${linea}"/>`
    + `<path d="M13 -8.4C18 -11 25 -11 29 -8.4" fill="none" stroke="${linea}" stroke-width=".9"/>`
    + `<circle cx="39.5" cy="-1.6" r=".75" fill="${linea}"/>`
    + `<path d="M2 6C-6 10 -12 14 -20 22M4 7.6C-2 13 -6 18 -9 26" fill="none" stroke="${linea}" stroke-width=".7" opacity=".8"/>`
    + `<path d="M0 3l-9 3 7 1-6 6 9-4M2 -2l-8 -1 6 3" fill="${tinta ? p.vientre : p.sombra}" stroke="${linea}" stroke-width=".6" stroke-linejoin="round"/>`
    + (tinta ? '' : `<path d="M2 -7.6C10 -10 18 -10.4 26 -9" fill="none" stroke="${p.luz}" stroke-width="1.1" opacity=".8"/>`)
    + `</g>`;
  // ala: hombro en el origen; huesos curvos y membrana festoneada
  const ala = (escala, giro, tono, tonoOsc, clase) => {
    const W = [-34, -76], E = [-2, -40], tips = [[-132, -92], [-128, -58], [-114, -26], [-92, -4], [-62, 10]];
    let mem = `M0 0Q${E[0] + 6} ${E[1] + 14} ${E[0]} ${E[1]}Q${W[0] + 12} ${W[1] + 4} ${W[0]} ${W[1]}Q${(W[0] + tips[0][0]) / 2} ${W[1] - 22} ${tips[0][0]} ${tips[0][1]}`;
    for (let k = 1; k < tips.length; k++) {
      const a = tips[k - 1], b = tips[k];
      mem += `Q${((a[0] + b[0]) / 2 + (W[0] - (a[0] + b[0]) / 2) * .34).toFixed(1)} ${((a[1] + b[1]) / 2 + (W[1] - (a[1] + b[1]) / 2) * .34).toFixed(1)} ${b[0]} ${b[1]}`;
    }
    mem += `Q-30 10 0 0Z`;
    const huesos = tips.map((t, k) => `M${W[0]} ${W[1]}Q${((W[0] + t[0]) / 2 + (k === 0 ? 0 : 6)).toFixed(1)} ${((W[1] + t[1]) / 2 - 8 + k * 2).toFixed(1)} ${t[0]} ${t[1]}`).join('');
    const brazo = `M0 0Q${E[0] + 6} ${E[1] + 14} ${E[0]} ${E[1]}Q${W[0] + 12} ${W[1] + 4} ${W[0]} ${W[1]}`;
    const venas = tips.slice(0, -1).map((t, k) => { const n = tips[k + 1], mx = (t[0] + n[0]) / 2, my = (t[1] + n[1]) / 2;
      return `M${W[0]} ${W[1]}Q${((W[0] + mx) / 2 + 4).toFixed(1)} ${((W[1] + my) / 2 - 3).toFixed(1)} ${(mx + (W[0] - mx) * .36).toFixed(1)} ${(my + (W[1] - my) * .36).toFixed(1)}`; }).join('');
    return `<g class="${clase}"><g transform="rotate(${giro}) scale(${escala})">`
      + `<path d="${mem}" fill="${tinta ? tono : `url(#${id}${tono})`}" stroke="${linea}" stroke-width="${grosorLinea}" stroke-linejoin="round"/>`
      + (tinta ? '' : `<path d="${mem}" fill="url(#${id}v)" opacity=".55"/>`)
      + (tinta ? '' : tips.slice(0, -1).map((t, k) => { const n = tips[k + 1];
          const cx = ((t[0] + n[0]) / 2 + (W[0] - (t[0] + n[0]) / 2) * .34).toFixed(1), cy = ((t[1] + n[1]) / 2 + (W[1] - (t[1] + n[1]) / 2) * .34).toFixed(1);
          return `<path d="M${W[0]} ${W[1]}L${t[0]} ${t[1]}Q${cx} ${cy} ${n[0]} ${n[1]}Z" fill="${k % 2 ? '#000' : '#fff'}" opacity="${k % 2 ? .07 : .12}"/>`; }).join(''))
      + `<path d="${venas}" fill="none" stroke="${linea}" stroke-width=".5" opacity="${tinta ? .5 : .3}"/>`
      + `<path d="${huesos}" fill="none" stroke="${tinta ? linea : tonoOsc}" stroke-width="${tinta ? 1 : 1.8}" stroke-linecap="round"/>`
      + `<path d="${brazo}" fill="none" stroke="${tinta ? linea : tonoOsc}" stroke-width="${tinta ? 2.2 : 4.2}" stroke-linecap="round"/>`
      + (tinta ? '' : `<path d="${brazo}" fill="none" stroke="${p.luz}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`)
      + `<path d="M${W[0]} ${W[1]}l-1 -8 4 6Z" fill="${linea}"/></g></g>`;
  };
  const hombro = arriba[Math.round(.24 * (N - 1))];
  // patas recogidas
  const pata = (t, s, giro) => {
    const b = abajo[Math.round(t * (N - 1))];
    return `<g transform="translate(${b[0].toFixed(1)} ${b[1].toFixed(1)}) rotate(${giro}) scale(${s})">`
      + `<path d="M-6 -4C-8 4 -6 10 2 14C6 16 8 20 4 24L-2 26L2 28L-3 31L6 30L12 24C16 18 14 12 8 8C6 4 6 0 6 -4Z" fill="${relleno}" stroke="${linea}" stroke-width="${grosorLinea}" stroke-linejoin="round"/>`
      + `<path d="M-2 26l-3 2M-3 31l-3 1M6 30l1 3" stroke="${linea}" stroke-width=".9" stroke-linecap="round"/></g>`;
  };
  const cola = columna[N - 1];
  const puntaCola = tinta
    ? `<path d="M${cola[0]} ${cola[1]}c-4 2 -10 2 -12 -2m12 2c-2 4 -6 8 -12 8m12 -8c2 4 2 9 -2 12" fill="none" stroke="${linea}" stroke-width=".9"/>`
    : `<path d="M${cola[0]} ${cola[1]}C${cola[0] + 3} ${cola[1] - 12} ${cola[0] + 14} ${cola[1] - 16} ${cola[0] + 22} ${cola[1] - 10}C${cola[0] + 16} ${cola[1] - 8} ${cola[0] + 18} ${cola[1] - 2} ${cola[0] + 22} ${cola[1] + 2}C${cola[0] + 12} ${cola[1] + 4} ${cola[0] + 5} ${cola[1] + 3} ${cola[0]} ${cola[1]}Z" fill="${p.alaOsc}" stroke="${linea}" stroke-width="${grosorLinea}" stroke-linejoin="round"/>`
      + `<path d="M${cola[0] + 2} ${cola[1] - 1}L${cola[0] + 18} ${cola[1] - 10}M${cola[0] + 3} ${cola[1]}L${cola[0] + 19} ${cola[1] + 1}" stroke="${linea}" stroke-width=".6" opacity=".6"/>`;
  const defs = tinta ? '' : `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.luz}"/><stop offset=".45" stop-color="${p.base}"/><stop offset="1" stop-color="${p.sombra}"/></linearGradient>`
    + `<linearGradient id="${id}a" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.ala}"/><stop offset="1" stop-color="${p.alaOsc}"/></linearGradient>`
    + `<linearGradient id="${id}o" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.alaOsc}"/><stop offset="1" stop-color="${p.sombra}"/></linearGradient>`
    + `<radialGradient id="${id}v" cx=".3" cy=".3" r=".8"><stop offset="0" stop-color="${p.luz}" stop-opacity=".0"/><stop offset=".75" stop-color="${p.luz}" stop-opacity=".0"/><stop offset="1" stop-color="${p.luz}" stop-opacity=".7"/></radialGradient>`
    + `<pattern id="${id}e" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 4Q2.5 .5 5 4" fill="none" stroke="${linea}" stroke-width=".45" opacity=".45"/></pattern>`
    + `<filter id="${id}s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#28143c" flood-opacity=".32"/></filter></defs>`;
  return `<g transform="${transform}">${defs}<g class="dragon-anim"${tinta ? '' : ` filter="url(#${id}s)"`}>`
    + `<g transform="translate(${(hombro[0] - 10).toFixed(1)} ${(hombro[1] + 2).toFixed(1)})">${ala(1.12, 12, tinta ? p.alaOsc : 'o', p.sombra, 'ala-anim ala-lejos')}</g>`
    + pata(.55, .85, 78)
    + `<path d="${contorno}" fill="${relleno}" stroke="${linea}" stroke-width="${grosorLinea * 1.15}" stroke-linejoin="round"/>`
    + (tinta ? '' : `<path d="${contorno}" fill="url(#${id}e)"/>`)
    + `<path d="${banda}" fill="${p.vientre}" stroke="none" opacity="${tinta ? 1 : .95}"/>`
    + `<path d="${placas}" stroke="${linea}" stroke-width=".55" opacity=".5"/>`
    + `<path d="${espinas}" fill="${tinta ? p.vientre : p.sombra}" stroke="${linea}" stroke-width=".6" stroke-linejoin="round"/>`
    + `<path d="${cresta}" fill="${tinta ? p.vientre : p.alaOsc}" stroke="${linea}" stroke-width=".8" stroke-linejoin="round"/>`
    + (tinta ? '' : `<path d="${brillo}" fill="none" stroke="${p.luz}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>`)
    + puntaCola + pata(.3, .78, 70) + cabeza
    + `<g transform="translate(${hombro[0].toFixed(1)} ${hombro[1].toFixed(1)})">${ala(1.32, -4, tinta ? p.ala : 'a', p.alaOsc, 'ala-anim')}</g>`
    + `</g></g>`;
}

/* rosita de tinta (para el pergamino y las hojas) */
function rosita(x, y, r) {
  return `<g transform="translate(${x} ${y})"><path d="M${-r * 1.5} ${r * .9}C${-r} ${r * .2} ${-r * .4} ${r * .4} 0 ${r * .9}C${r * .2} ${r * 1.4} ${-r * .8} ${r * 1.8} ${-r * 1.5} ${r * .9}Z" fill="#a8c49a" stroke="#5f7d55" stroke-width=".6"/>`
    + `<circle r="${r}" fill="#f4bccb" stroke="#c45576" stroke-width=".8"/><path d="M${-r * .45} ${-r * .1}a${r * .45} ${r * .45} 0 1 1 ${r * .7} ${r * .4}M${-r * .8} ${r * .3}c${r * .4} ${r * .5} ${r * 1.2} ${r * .5} ${r * 1.5} ${-r * .1}" fill="none" stroke="#c45576" stroke-width=".7"/></g>`;
}
function dragonConRosas(transform, paleta = 'tinta') {
  return `<g transform="${transform}">${dragonElegante(paleta, 'translate(0 0)', { tinta: paleta === 'tinta' })}${rosita(150, 98, 6)}${rosita(112, 96, 5)}${rosita(84, 110, 5.5)}${rosita(186, 86, 4.5)}${rosita(40, 126, 4)}</g>`;
}

/* ---------- Portadas distintas para cada librito (dibujos propios en SVG, inspirados en las ideas de Eduardo) ----------
   portadaSVG(estilo, alto): nubes, cerezos, cristales, ventana, castillo, nudos, nudos-azul, pergamino. */
const PORTADAS = ['nubes', 'cerezos', 'cristales', 'ventana', 'castillo', 'nudos', 'nudos-azul', 'pergamino', 'luna'];
const COLOR_PORTADA = { nubes: 'rosa', cerezos: 'lila', cristales: 'azul', ventana: 'azul', castillo: 'rosa', nudos: 'lila', 'nudos-azul': 'azul', pergamino: 'miel', luna: 'lila' };

function azarSemilla(s) { return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function chispa(x, y, r, fill = '#fff', op = 1) {
  return `<path class="titila" style="animation-delay:${((x * 7 + y * 13) % 30) / 10}s" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${fill}" opacity="${op}"/>`;
}
function estrellitas(n, x0, y0, w, h, semilla, fill = '#fff') {
  const az = azarSemilla(semilla); let out = '';
  for (let k = 0; k < n; k++) {
    const x = (x0 + az() * w).toFixed(1), y = (y0 + az() * h).toFixed(1), r = az();
    out += r > .82 ? chispa(+x, +y, 2.5 + r * 3, fill, .95) : `<circle cx="${x}" cy="${y}" r="${(r * 1.2 + .4).toFixed(2)}" fill="${fill}" opacity="${(.45 + r * .5).toFixed(2)}"/>`;
  }
  return out;
}
function luna(x, y, r, fill) { return `<path d="M${x} ${y - r}A${r} ${r} 0 1 0 ${x} ${y + r}A${r * .78} ${r} 0 1 1 ${x} ${y - r}Z" fill="${fill}"/>`; }
function nube(x, y, s, fill, borde = 'none') {
  const c = [[0, 0, 22], [24, -10, 26], [52, -2, 22], [74, 6, 16], [-20, 8, 15], [30, 10, 22]];
  const sombra = `<g fill="#000" opacity=".06" transform="translate(3 6)">${c.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}</g>`;
  const luz = `<g fill="#fff" opacity=".45">${c.map(([a, b, r]) => `<circle cx="${a - r * .2}" cy="${b - r * .35}" r="${r * .55}"/>`).join('')}</g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${sombra}<g fill="${fill}" stroke="${borde}" stroke-width="1.5">${c.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}</g>${luz}</g>`;
}
function montana(x, y, w, h, fill, nieve) {
  return `<path d="M${x - w / 2} ${y}L${x} ${y - h}L${x + w / 2} ${y}Z" fill="${fill}"/>`
    + `<path d="M${x - w * .16} ${y - h * .68}L${x} ${y - h}L${x + w * .16} ${y - h * .68}L${x + w * .07} ${y - h * .74}L${x} ${y - h * .64}L${x - w * .08} ${y - h * .74}Z" fill="${nieve}"/>`;
}
function torre(x, y, w, h, muro, techo, ventana) {
  const punta = y - h - w * 1.3;
  return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${muro}"/>`
    + `<rect x="${x + w * .62}" y="${y - h}" width="${w * .38}" height="${h}" fill="#000" opacity=".07"/>`
    + `<path d="M${x - 1} ${y - h + 3}h${w + 2}" stroke="#000" stroke-opacity=".12" stroke-width="1.5"/>`
    + `<path d="M${x - 3} ${y - h}L${x + w / 2} ${punta}L${x + w + 3} ${y - h}Z" fill="${techo}"/>`
    + `<path d="M${x + w / 2} ${punta}L${x + w + 3} ${y - h}H${x + w / 2}Z" fill="#000" opacity=".14"/>`
    + `<path d="M${x + w / 2} ${punta}v-9" stroke="#8a6a52" stroke-width="1"/><path d="M${x + w / 2} ${punta - 9}l7 2.2 -7 2.2Z" fill="#d6576d"/>`
    + `<rect x="${x + w / 2 - 2.5}" y="${y - h + h * .2}" width="5" height="8" rx="2.5" fill="${ventana}"/>`
    + (h > 40 ? `<rect x="${x + w / 2 - 2.5}" y="${y - h + h * .55}" width="5" height="8" rx="2.5" fill="${ventana}"/>` : '');
}
function castilloSVG(x, y, s, muro, techo, ventana) {
  return `<g transform="translate(${x} ${y}) scale(${s})">`
    + `<rect x="-40" y="-34" width="80" height="34" fill="${muro}"/>`
    + `<path d="M-40 -34h8v-5h8v5h8v-5h8v5h8v-5h8v5h8v-5h8v5h8v-5h8v5" fill="${muro}"/>`
    + torre(-52, 0, 16, 58, muro, techo, ventana) + torre(36, 0, 16, 50, muro, techo, ventana) + torre(-10, -26, 20, 44, muro, techo, ventana)
    + `<path d="M-7 0v-14a7 7 0 0 1 14 0v14Z" fill="${techo}" opacity=".85"/>`
    + [-30, -20, 16, 26].map(xx => `<rect x="${xx}" y="-24" width="5" height="8" rx="2.5" fill="${ventana}"/>`).join('')
    + `<path d="M-40 -12h80" stroke="#000" stroke-opacity=".08" stroke-width="2"/></g>`;
}
function ramaCerezo(x, y, s, giro, semilla) {
  const az = azarSemilla(semilla); let flores = '';
  const pts = [[20, -4], [38, -12], [52, -6], [60, -20], [30, -20], [70, -10], [46, -26], [12, -12], [64, 2], [26, -30], [56, -32], [78, -18], [42, 0], [8, 0], [72, -28], [34, -2]];
  pts.forEach(([a, b], k) => {
    const r = 4.2 + az() * 2.6;
    let p = '';
    for (let j = 0; j < 5; j++) p += `<ellipse cx="0" cy="${-r * .6}" rx="${r * .5}" ry="${r * .6}" transform="rotate(${j * 72})"/>`;
    flores += `<g transform="translate(${a} ${b}) rotate(${az() * 70})" fill="${k % 3 ? '#f9c6d6' : '#f2a3bd'}" stroke="#e07a9c" stroke-width=".5">${p}<circle r="${r * .22}" fill="#c9506f" stroke="none"/></g>`;
  });
  return `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})"><path d="M-6 6C16 -2 40 -10 74 -8M34 -9C42 -18 50 -22 60 -22M18 -4C22 -10 28 -16 32 -20" fill="none" stroke="#8c5a4e" stroke-width="2.4" stroke-linecap="round"/>${flores}</g>`;
}
function tulipan(x, y, h, color, borde, giro = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><path d="M0 0C1 ${-h * .4} -1 ${-h * .7} 0 ${-h}" fill="none" stroke="#6c9e62" stroke-width="2.2"/>`
    + `<path d="M0 ${-h * .25}C-14 ${-h * .4} -16 ${-h * .7} -10 ${-h * .85}C-6 ${-h * .6} -4 ${-h * .45} 0 ${-h * .3}Z" fill="#a8cf96" stroke="#6c9e62" stroke-width="1"/>`
    + `<path d="M-8 ${-h}C-9 ${-h - 12} -5 ${-h - 18} 0 ${-h - 19}C5 ${-h - 18} 9 ${-h - 12} 8 ${-h}C6 ${-h + 5} -6 ${-h + 5} -8 ${-h}Z" fill="${color}" stroke="${borde}" stroke-width="1.1"/>`
    + `<path d="M0 ${-h - 19}C-2 ${-h - 10} -1 ${-h - 4} 0 ${-h + 3}" fill="none" stroke="${borde}" stroke-width=".8" opacity=".6"/></g>`;
}
function cristal(x, y, w, h, c1, c2, giro = 0) {
  const t = w * .5;
  return `<g transform="translate(${x} ${y}) rotate(${giro})" stroke="#fff" stroke-width=".9" stroke-linejoin="round">`
    + `<path d="M${-t} 0L${-t} ${-h + t}L0 ${-h}L${t} ${-h + t}L${t} 0Z" fill="${c1}" opacity=".92"/>`
    + `<path d="M0 ${-h}L${t * .25} ${-h + t}L${t * .25} 0L${t} 0L${t} ${-h + t}Z" fill="${c2}" opacity=".9"/>`
    + `<path d="M${-t * .55} ${-h * .15}L${-t * .55} ${-h + t * 1.2}" stroke-opacity=".7"/>`
    + `<path d="M${-t * .8} ${-h * .3}L${-t * .8} ${-h + t * 1.4}" stroke="#fff" stroke-width="2" stroke-opacity=".45"/>`
    + `<path d="M${-t} ${-h + t}L0 ${-h}L${t} ${-h + t}L${t * .25} ${-h + t * 1.3}Z" fill="#fff" opacity=".28" stroke="none"/></g>`;
}
function librosPila(x, y, s) {
  const libros = [['#7f95cc', '#5b6fa6', 86, 0], ['#a790c9', '#7a65a3', 80, 4], ['#94b5d8', '#6c8db3', 84, -3], ['#c7a4d4', '#9a77a8', 78, 3]];
  return `<g transform="translate(${x} ${y}) scale(${s})">` + libros.map(([c, b, w, dx], k) => {
    const yy = -k * 15;
    return `<rect x="${dx}" y="${yy - 14}" width="${w}" height="14" rx="3" fill="${c}" stroke="${b}" stroke-width="1.2"/>`
      + `<rect x="${dx + w - 10}" y="${yy - 12}" width="8" height="10" fill="#f6ead2"/><path d="M${dx + 12} ${yy - 7}h${w - 30}" stroke="#f6ead2" stroke-width="1" opacity=".7"/>`
      + (k % 2 ? chispa(dx + w * .4, yy - 7, 3.2, '#f6ead2') : '');
  }).join('') + `</g>`;
}
function marcoSimple(H, c1, c2) {
  return `<rect x="10" y="10" width="280" height="${H - 20}" rx="4" fill="none" stroke="${c1}" stroke-width="4"/>`
    + `<rect x="10" y="10" width="280" height="${H - 20}" rx="4" fill="none" stroke="${c2}" stroke-width="2"/>`
    + `<rect x="18" y="18" width="264" height="${H - 36}" rx="2" fill="none" stroke="${c2}" stroke-width=".9" opacity=".7"/>`;
}


/* enredadera con hojas doradas y florcitas (bordes de la portada rosa) */
function enredadera(x, y0, y1, lado, semilla, amp = 10, hojaDx = 7) {
  const az = azarSemilla(semilla), s = lado < 0 ? 1 : -1;
  let d = `M${x} ${y0}`, hojas = '';
  const pasos = 7;
  for (let k = 1; k <= pasos; k++) {
    const y = y0 + (y1 - y0) * k / pasos, xx = x + Math.sin(k * 1.3) * amp * s;
    d += `S${xx + 8 * s} ${y - (y1 - y0) / pasos / 2} ${xx} ${y}`;
    const g = (k % 2 ? 35 : -35) * s, oro = az() > .45;
    hojas += `<ellipse cx="${xx + (k % 2 ? hojaDx : -hojaDx)}" cy="${y}" rx="3.4" ry="8" transform="rotate(${g} ${xx + (k % 2 ? hojaDx : -hojaDx)} ${y})" fill="${oro ? '#e8b95c' : '#8fbf8a'}" stroke="${oro ? '#b9873a' : '#5e8f5a'}" stroke-width=".7"/>`;
    if (k % 3 === 0) hojas += svgFlor(xx, y - 4, 5.5, az() > .5 ? 'lila' : 'rosa', k * 30);
  }
  return `<path d="${d}" fill="none" stroke="#7f9a6a" stroke-width="1.6"/>${hojas}`;
}
/* rosetón con estrella de ocho puntas */
function roseton(cx, cy, r, borde, relleno) {
  let rayos = '';
  for (let k = 0; k < 8; k++) rayos += `<path d="M${cx} ${cy}L${cx + Math.cos(k * .785) * r} ${cy + Math.sin(k * .785) * r}" stroke="${borde}" stroke-width="1.4"/>`;
  const e = r * .55;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${relleno}" stroke="${borde}" stroke-width="4"/>${rayos}`
    + `<rect x="${cx - e / 1.41}" y="${cy - e / 1.41}" width="${e * 1.41}" height="${e * 1.41}" fill="none" stroke="#f3e6b8" stroke-width="1.2"/>`
    + `<rect x="${cx - e / 1.41}" y="${cy - e / 1.41}" width="${e * 1.41}" height="${e * 1.41}" fill="none" stroke="#f3e6b8" stroke-width="1.2" transform="rotate(45 ${cx} ${cy})"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${r * .2}" fill="#f3e6b8"/>`;
}
function globoEstrellas(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M-9 0h18l-3 -4h-12Z" fill="#d6a24e"/><path d="M0 -4v-5" stroke="#d6a24e" stroke-width="2"/>`
    + `<circle cx="0" cy="-22" r="13" fill="#2c3a78" stroke="#1d275a" stroke-width="1"/>`
    + `<path d="M-7 -28l5 3 4 -5 5 4M-8 -18l6 -2 4 4" fill="none" stroke="#e9eefc" stroke-width=".6"/>`
    + [[-7, -28], [-2, -25], [2, -30], [7, -26], [-8, -18], [-2, -20], [2, -16]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".9" fill="#fff"/>`).join('')
    + `<path d="M-15 -22a15 15 0 0 1 30 0" fill="none" stroke="#d6a24e" stroke-width="1.8"/>` + luna(13, -38, 3.6, '#f3d27a') + `</g>`;
}
function telescopio(x, y) {
  return `<g transform="translate(${x} ${y})" stroke-linecap="round"><path d="M0 0L-10 0M0 -30L-12 0M0 -30L12 0M0 -30V0" stroke="#b98a3e" stroke-width="2"/>`
    + `<g transform="translate(0 -32) rotate(-32)"><rect x="-22" y="-5" width="40" height="10" rx="3" fill="#f3e3c3" stroke="#b98a3e" stroke-width="1.2"/>`
    + `<rect x="16" y="-6.5" width="8" height="13" rx="2" fill="#e2b45a" stroke="#b98a3e" stroke-width="1"/><rect x="-30" y="-3.5" width="9" height="7" rx="1.5" fill="#e2b45a" stroke="#b98a3e" stroke-width="1"/>`
    + `<path d="M-6 -5v10M4 -5v10" stroke="#d6a24e" stroke-width="1.4"/></g><circle cx="0" cy="-31" r="2.4" fill="#d6a24e"/></g>`;
}
function arabesco(x, y, s, color = '#d6ad6c') {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round">`
    + `<path d="M0 0C-10 -2 -18 -10 -16 -20C-14 -28 -4 -28 -4 -20C-4 -14 -12 -14 -12 -19"/>`
    + `<path d="M0 0C-6 8 -16 10 -24 6C-30 2 -28 -6 -22 -6C-18 -6 -18 0 -22 1"/>`
    + `<path d="M0 0C4 -8 4 -18 0 -26" stroke-width="1.6"/><circle cx="0" cy="-28" r="2.2" fill="${color}" stroke="none"/></g>`;
}

const PINTORES = {
  nubes(H, id) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9dcf3"/><stop offset=".5" stop-color="#fbe0cf"/><stop offset="1" stop-color="#f5c2d2"/></linearGradient><filter id="${id}b"><feGaussianBlur stdDeviation="2.4"/></filter></defs>`
      + `<rect width="300" height="${H}" fill="url(#${id})"/>`
      + `<g filter="url(#${id}b)" opacity=".85">${nube(60, H * .2, 1.1, '#ffd2b0')}${nube(150, H * .62, 1.2, '#fcd0c4')}${nube(-10, H * .5, 1, '#ffe3cf')}</g>`
      + nube(-20, H * .12, 1.3, '#fbe9dc') + nube(210, H * .08, 1.1, '#fde6d6') + nube(-30, H * .34, 1.2, '#f8cdb5') + nube(230, H * .3, 1.4, '#fbd3bd')
      + nube(-40, H * .72, 1.6, '#f6c0cc') + nube(200, H * .78, 1.5, '#f9cdd3') + nube(60, H * .9, 1.8, '#fde3dc') + nube(250, H * .6, .9, '#fde8dc')
      + estrellitas(14, 30, 20, 240, H * .5, 3, '#fff')
      + dragonElegante('azul', `translate(4 ${H * .6}) scale(0.46) rotate(-6)`)
      + dragonElegante('rosa', `translate(298 ${H * .55}) scale(-0.44 0.44) rotate(-6)`)
      + marcoSimple(H, '#fff', '#f3c9a8');
  },
  cerezos(H, id) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbc2ef"/><stop offset=".6" stop-color="#f3d9e8"/><stop offset="1" stop-color="#f6e6d6"/></linearGradient><filter id="${id}b"><feGaussianBlur stdDeviation="2.6"/></filter>`
      + `<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`
      + `<rect width="300" height="${H}" fill="url(#${id})"/>`
      + `<g filter="url(#${id}b)">${nube(30, H * .5, .9, '#fbe2ee')}${nube(190, H * .46, 1, '#fde9f1')}${nube(110, H * .3, .8, '#f7e4f3')}</g>`
      + montana(90, H * .74, 170, H * .3, '#e7d6ec', '#fff') + montana(205, H * .74, 190, H * .34, '#ddd0ea', '#fff')
      + `<path d="M90 ${H * .44}L5 ${H * .74}H90Z" fill="url(#${id}m)"/><path d="M205 ${H * .4}L110 ${H * .74}H205Z" fill="url(#${id}m)"/>`
      + `<rect x="0" y="${H * .66}" width="300" height="${H * .1}" fill="#fff" opacity=".35" filter="url(#${id}b)"/>`
      + castilloSVG(150, H * .8, 1.05, '#f7e7cc', '#e6a46a', '#c98a52')
      + [30, 58, 86, 214, 242, 270].map((x, k) => `<path d="M${x} ${H}L${x - 13} ${H}L${x} ${H * .82 + (k % 3) * 8}L${x + 13} ${H}Z" fill="${k % 2 ? '#d7b46f' : '#c9a35e'}"/>`).join('')
      + `<rect x="0" y="${H * .93}" width="300" height="${H * .07}" fill="#e9cf9a"/>`
      + dragonElegante('oro', `translate(30 ${H * .6}) scale(0.2) rotate(-10)`)
      + dragonElegante('vino', `translate(146 ${H * .6}) scale(0.32) rotate(-4)`)
      + estrellitas(10, 40, 20, 220, H * .3, 11, '#fff')
      + ramaCerezo(-6, 40, 1.1, 20, 5) + ramaCerezo(306, 40, 1.1, 160, 9).replace('rotate(160)', 'rotate(160) scale(1 -1)')
      + ramaCerezo(-4, H - 70, 1, -20, 13) + ramaCerezo(304, H - 70, 1, 200, 17).replace('rotate(200)', 'rotate(200) scale(1 -1)');
  },
  cristales(H, id) {
    const panel = `M64 ${H * .4}h172v${H * .33}a14 14 0 0 1 -14 14h-144a14 14 0 0 1 -14 -14Z`;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a7e"/><stop offset=".6" stop-color="#6d58a8"/><stop offset="1" stop-color="#b49ad6"/></linearGradient>`
      + `<radialGradient id="${id}l"><stop offset="0" stop-color="#fff6dc"/><stop offset=".55" stop-color="#fbe9c2" stop-opacity=".9"/><stop offset="1" stop-color="#fbe9c2" stop-opacity="0"/></radialGradient></defs>`
      + `<rect width="300" height="${H}" fill="url(#${id})"/>`
      + estrellitas(60, 20, 20, 260, H * .8, 21, '#fff')
      + `<circle cx="150" cy="${H * .17}" r="58" fill="url(#${id}l)"/>`
      + dragonGuardian2('violeta', 150, H * .4 + 2, .8)
      + [[30, H, 26, 120, '#d7a6e3', '#b783c8', -6], [62, H, 20, 86, '#a9c0ef', '#7f98d6', 8], [8, H, 18, 70, '#f1c2dc', '#d593ba', -14],
         [270, H, 26, 124, '#d7a6e3', '#b783c8', 6], [238, H, 20, 90, '#a9c0ef', '#7f98d6', -8], [292, H, 18, 72, '#f1c2dc', '#d593ba', 14],
         [150, H - 4, 30, 70, '#c9a7ec', '#9f7fd0', 0], [124, H - 2, 20, 50, '#f1c2dc', '#d593ba', -18], [176, H - 2, 20, 52, '#a9c0ef', '#7f98d6', 18]]
        .map(([a, b, w, h, c1, c2, g]) => cristal(a, b, w, h, c1, c2, g)).join('')
      + `<ellipse cx="150" cy="${H - 10}" rx="150" ry="26" fill="#f1d8ff" opacity=".25"/>`
      + `<path d="${panel}" fill="#f6ead3" stroke="#d6ad6c" stroke-width="3"/><path d="${panel}" fill="none" stroke="#fff3da" stroke-width="1" transform="translate(0 0)"/>`
      + arabesco(64, H * .43, .9) + `<g transform="matrix(-1 0 0 1 300 0)">${arabesco(64, H * .43, .9)}</g>`
      + arabesco(70, H * .7, .7) + `<g transform="matrix(-1 0 0 1 300 0)">${arabesco(70, H * .7, .7)}</g>`
      + `<circle cx="150" cy="${H * .4}" r="13" fill="#b9a4e6" stroke="#d6ad6c" stroke-width="3"/>` + chispa(150, H * .4, 7, '#fff')
      + `<path d="M150 ${H * .4 + 13}v8" stroke="#d6ad6c" stroke-width="2"/><path d="M146 ${H * .4 + 21}h8l-4 6Z" fill="#d6ad6c"/>`
      + marcoSimple(H, '#a8804a', '#e9c98c')
      + [[22, 22], [278, 22], [22, H - 22], [278, H - 22]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#5a4c9c" stroke="#e9c98c" stroke-width="2"/>` + chispa(a, b, 5, '#f6e2b5')).join('');
  },
  ventana(H, id) {
    const wx = 60, ww = 180, wy = H * .12, wh = H * .7;
    const arco = `M${wx} ${wy + wh}V${wy + 70}C${wx} ${wy + 20} ${wx + ww / 2} ${wy} ${wx + ww / 2} ${wy}C${wx + ww / 2} ${wy} ${wx + ww} ${wy + 20} ${wx + ww} ${wy + 70}V${wy + wh}Z`;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3a78"/><stop offset="1" stop-color="#4f5fa6"/></linearGradient></defs>`
      + `<rect width="300" height="${H}" fill="#dfe5ef"/>`
      + `<path d="${arco}" fill="url(#${id})" stroke="#5b6aa8" stroke-width="10"/>`
      + estrellitas(34, wx + 8, wy + 20, ww - 16, wh - 40, 31, '#fff')
      + luna(wx + 34, wy + 96, 11, '#f7e7b5')
      + `<g fill="none" stroke="#5b6aa8" stroke-width="4" stroke-linejoin="round">`
      + `<path d="M${wx + 12} ${wy + wh}V${wy + 128}C${wx + 12} ${wy + 102} ${wx + 30} ${wy + 90} ${wx + ww / 4 + 3} ${wy + 82}C${wx + ww / 2 - 20} ${wy + 90} ${wx + ww / 2 - 6} ${wy + 102} ${wx + ww / 2 - 6} ${wy + 128}V${wy + wh}"/>`
      + `<path d="M${wx + ww - 12} ${wy + wh}V${wy + 128}C${wx + ww - 12} ${wy + 102} ${wx + ww - 30} ${wy + 90} ${wx + ww * .75 - 3} ${wy + 82}C${wx + ww / 2 + 20} ${wy + 90} ${wx + ww / 2 + 6} ${wy + 102} ${wx + ww / 2 + 6} ${wy + 128}V${wy + wh}"/>`
      + `<path d="M${wx + 12} ${wy + wh * .66}H${wx + ww / 2 - 6}M${wx + ww / 2 + 6} ${wy + wh * .66}H${wx + ww - 12}M${wx + 12} ${wy + wh * .84}H${wx + ww / 2 - 6}M${wx + ww / 2 + 6} ${wy + wh * .84}H${wx + ww - 12}" stroke-width="3"/></g>`
      + roseton(wx + ww / 2, wy + 46, 21, '#5b6aa8', '#384a92')
      + `<path d="M${wx} ${wy + wh * .88}C${wx + 50} ${wy + wh * .74} ${wx + 120} ${wy + wh * .8} ${wx + ww} ${wy + wh * .7}V${wy + wh}H${wx}Z" fill="#6c5a9e" opacity=".7"/>`
      + `<rect x="${wx - 22}" y="${wy + wh}" width="${ww + 44}" height="12" rx="3" fill="#5b6aa8"/>`
      + librosPila(wx - 18, wy + wh, .9) + globoEstrellas(wx + 18, wy + wh - 54) + telescopio(wx + ww + 2, wy + wh)
      + dragonElegante('violeta', `translate(${wx + 30} ${wy + wh * .76}) scale(0.22) rotate(-8)`)
      + dragonElegante('rosa', `translate(${wx + ww + 2} ${wy + wh * .8}) scale(-0.2 0.2) rotate(-4)`)
      + chispa(40, 40, 6, '#c3cbe6') + chispa(262, 70, 5, '#c3cbe6') + chispa(250, H - 40, 6, '#c3cbe6') + chispa(36, H - 34, 4, '#c3cbe6')
      + marcoSimple(H, '#b7c0dc', '#fff');
  },
  castillo(H, id) {
    const wx = 80, ww = 140, wy = H * .45, wh = H * .36;
    const arco = `M${wx} ${wy + wh}V${wy + 56}C${wx} ${wy + 14} ${wx + ww / 2} ${wy} ${wx + ww / 2} ${wy - 6}C${wx + ww / 2} ${wy} ${wx + ww} ${wy + 14} ${wx + ww} ${wy + 56}V${wy + wh}Z`;
    let rayos = '';
    for (let k = 0; k < 24; k++) rayos += `<path d="M246 ${H * .085}L${246 + Math.cos(k / 24 * 6.283) * 34} ${H * .085 + Math.sin(k / 24 * 6.283) * 34}" stroke="#f3cf73" stroke-width="1.2" opacity=".7"/>`;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d63b8"/><stop offset="1" stop-color="#9a8fd6"/></linearGradient></defs>`
      + `<rect width="300" height="${H}" fill="#f6d8e4"/>` + rayos + `<circle cx="246" cy="${H * .085}" r="15" fill="#f6c95e" stroke="#e7ad3b" stroke-width="1.5"/>`
      + enredadera(30, H * .14, H * .84, -1, 3) + enredadera(270, H * .14, H * .84, 1, 7)
      + `<path d="${arco}" fill="url(#${id})" stroke="#7b4f4a" stroke-width="7"/>`
      + estrellitas(20, wx + 10, wy + 40, ww - 20, wh * .4, 41, '#fff')
      + roseton(wx + ww / 2, wy + 26, 17, '#7b4f4a', '#3f4596') + luna(wx + ww / 2 + 2, wy + 26, 7, '#fff8de')
      + `<path d="M${wx + 4} ${wy + wh * .72}C${wx + 40} ${wy + wh * .6} ${wx + 110} ${wy + wh * .66} ${wx + ww - 4} ${wy + wh * .58}V${wy + wh}H${wx + 4}Z" fill="#8cc08a"/>`
      + `<path d="M${wx + 60} ${wy + wh}C${wx + 70} ${wy + wh * .85} ${wx + 100} ${wy + wh * .8} ${wx + 110} ${wy + wh * .66}" stroke="#f1d9a6" stroke-width="7" fill="none" stroke-linecap="round"/>`
      + castilloSVG(wx + ww * .66, wy + wh * .66, .55, '#efe2f4', '#9b7dc4', '#f7d27a')
      + `<rect x="${wx - 14}" y="${wy + wh}" width="${ww + 28}" height="9" rx="2" fill="#7b4f4a"/>`
      + dragonElegante('violeta', `translate(${wx + 14} ${wy + wh * .2}) scale(0.216) rotate(-8)`)
      + `<rect x="0" y="${H * .84}" width="300" height="${H * .16}" fill="#eaf3e2"/>`
      + Array.from({ length: 11 }, (_, k) => tulipan(14 + k * 27, H + 4, 40 + (k * 13) % 22, k % 3 ? '#f6b9cb' : '#f19bb6', '#cf6d8f', (k % 2 ? 4 : -4))).join('')
      + marcoSimple(H, '#fff', '#e8b6c8');
  },
  nudos(H) { return tapaSVG('lila', H, true).replace(/^<svg[^>]*>|<\/svg>$/g, ''); },
  'nudos-azul'(H) { return tapaSVG('azul', H, true).replace(/^<svg[^>]*>|<\/svg>$/g, ''); },
  luna(H, id) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23255c"/><stop offset=".55" stop-color="#5a4a9a"/><stop offset="1" stop-color="#d9a3c8"/></linearGradient>`
      + `<radialGradient id="${id}l"><stop offset="0" stop-color="#fff4d2" stop-opacity=".95"/><stop offset=".5" stop-color="#f6dca0" stop-opacity=".35"/><stop offset="1" stop-color="#f6dca0" stop-opacity="0"/></radialGradient>`
      + `<filter id="${id}b"><feGaussianBlur stdDeviation="2.4"/></filter></defs>`
      + `<rect width="300" height="${H}" fill="url(#${id})"/>`
      + estrellitas(70, 16, 16, 268, H * .7, 61, '#fff')
      + `<circle cx="150" cy="${H * .25}" r="96" fill="url(#${id}l)"/>`
      + luna(150, H * .25, 50, '#fbeec4')
      + `<circle cx="140" cy="${H * .2}" r="5" fill="#ead9a8" opacity=".6"/><circle cx="133" cy="${H * .3}" r="3.5" fill="#ead9a8" opacity=".55"/>`
      + `<path d="M48 ${H * .37}C90 ${H * .46} 210 ${H * .46} 252 ${H * .37}" fill="none" stroke="#fff3cf" stroke-width="1" stroke-dasharray="2 5" opacity=".55"/>`
      + dragonElegante('violeta', `translate(14 ${H * .2}) scale(.36) rotate(-6)`)
      + dragonElegante('rosa', `translate(286 ${H * .23}) scale(-.36 .36) rotate(-6)`)
      + `<g filter="url(#${id}b)">${nube(-30, H * .9, 1.4, '#e7b8d6')}${nube(190, H * .92, 1.3, '#d9b0dd')}${nube(70, H * .97, 1.6, '#f0c6dc')}</g>`
      + marcoSimple(H, '#a8804a', '#f1d6a0')
      + [[22, 22], [278, 22], [22, H - 22], [278, H - 22]].map(([a, b]) => chispa(a, b, 6, '#f6e2b5')).join('');
  },
  pergamino(H, id) {
    return `<defs><radialGradient id="${id}" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#f9efda"/><stop offset=".7" stop-color="#efdcb8"/><stop offset="1" stop-color="#dcc095"/></radialGradient></defs>`
      + `<rect width="300" height="${H}" fill="url(#${id})"/>`
      + nube(170, H * .2, 1.6, '#e9d7b6') + nube(-40, H * .82, 1.8, '#f4e6cc') + nube(200, H * .9, 1.4, '#ecdcbd')
      + estrellitas(30, 10, 10, 280, H - 20, 51, '#c9a77a')
      + dragonConRosas(`translate(150 ${H * .06}) scale(.42) rotate(-18)`) + dragonConRosas(`translate(8 ${H * .88}) scale(.34) rotate(-16)`)
      + marcoSimple(H, '#c9a06a', '#f6e8cc');
  }
};

// la portada va como UNA imagen (antes era un SVG con cientos de elementos por libro: la página entera pesaba el doble
// y el navegador la volvía a pintar con su textura de papel a cada rato); se guarda por estilo y alto
const portadasHechas = new Map();
function portadaSVG(estilo, alto = 415) {
  const H = Math.max(360, Math.round(alto)), clave = `${estilo}|${H}`;
  if (!portadasHechas.has(clave)) portadasHechas.set(clave, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(portadaSVGTexto(estilo, H).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')));
  return `<img class="tapa-arte" src="${portadasHechas.get(clave)}" alt="" aria-hidden="true" decoding="async" draggable="false">`;
}
function portadaSVGTexto(estilo, H) {
  const pintar = PINTORES[estilo] || PINTORES.nudos;
  const id = `pt${tapaId++}`;
  const textura = `<filter id="${id}t"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .5 -.18"/></filter>`
    + `<rect width="300" height="${H}" filter="url(#${id}t)" opacity=".55" style="mix-blend-mode:multiply"/>`;
  return `<svg class="tapa-arte" viewBox="0 0 300 ${H}" aria-hidden="true" focusable="false">${pintar(H, id)}${textura}</svg>`;
}


/* Dragones de las esquinas de las hojas, con los colores del libro */
const DRAGONES_HOJA = { nubes: ['azul', 'rosa'], cerezos: ['vino', 'oro'], cristales: ['violeta', 'azul'], ventana: ['azul', 'rosa'], castillo: ['rosa', 'violeta'],
  nudos: ['violeta', 'crema'], 'nudos-azul': ['azul', 'crema'], pergamino: ['tinta', 'tinta'], luna: ['violeta', 'rosa'] };
function dragonEsquina(paleta, espejo) {
  const tinta = paleta === 'tinta';
  const d = tinta ? dragonConRosas('translate(0 0)') : dragonElegante(paleta, 'translate(0 0)');
  return svgDato(`<svg viewBox="-150 -110 470 300"><g transform="${espejo ? 'matrix(-1 0 0 1 170 0)' : ''}">${d}</g></svg>`);
}

/* Marco de las hojas según la portada del libro: adornos solo en los bordes, el centro queda libre para el texto */
function marcoHojaSVG(estilo, H) {
  const yb = y => H - y;
  const filete = (c, op = .55) => `<rect x="9" y="9" width="282" height="${H - 18}" rx="6" fill="none" stroke="${c}" stroke-width="1.4" opacity="${op}"/>`
    + `<rect x="14" y="14" width="272" height="${H - 28}" rx="4" fill="none" stroke="${c}" stroke-width=".7" opacity="${op * .8}"/>`;
  const M = {
    nubes: () => filete('#e4a7a3') + `<g opacity=".9">${nube(-34, 18, .75, '#fbe3d6')}${nube(236, 10, .7, '#fde9de')}${nube(-30, yb(6), .9, '#f8d3dc')}${nube(210, yb(2), .95, '#fbdde0')}${nube(90, yb(-6), .8, '#fde6e2')}</g>`
      + estrellitas(10, 20, 10, 260, 24, 5, '#f3b6a8') + estrellitas(6, 20, H - 34, 260, 22, 8, '#f3b6a8'),
    cerezos: () => filete('#d7a2c4') + ramaCerezo(-8, 26, 1, 22, 5) + ramaCerezo(308, 26, 1, 158, 9).replace('rotate(158)', 'rotate(158) scale(1 -1)')
      + ramaCerezo(308, yb(30), .9, 196, 13).replace('rotate(196)', 'rotate(196) scale(1 -1)')
      + Array.from({ length: 10 }, (_, k) => `<ellipse cx="${20 + (k * 53) % 260}" cy="${yb(18 + (k * 29) % 40)}" rx="3" ry="2" fill="#f6b8cb" transform="rotate(${k * 37} ${20 + (k * 53) % 260} ${yb(18 + (k * 29) % 40)})"/>`).join(''),
    cristales: () => filete('#c9a6e6', .7)
      + [[22, H, 12, 46, '#d7a6e3', '#b783c8', -10], [38, H, 9, 32, '#a9c0ef', '#7f98d6', 8], [278, H, 12, 48, '#d7a6e3', '#b783c8', 10], [262, H, 9, 30, '#f1c2dc', '#d593ba', -8]]
        .map(([a, b, w, h, c1, c2, g]) => cristal(a, b - 8, w, h, c1, c2, g)).join('')
      + estrellitas(14, 20, 12, 260, 22, 23, '#9b84d4') + chispa(150, 20, 6, '#d6ad6c'),
    ventana: () => `<path d="M16 ${yb(14)}V90C16 46 80 16 150 14C220 16 284 46 284 90V${yb(14)}Z" fill="none" stroke="#7f8fc8" stroke-width="2.2" opacity=".6"/>`
      + `<path d="M22 ${yb(20)}V92C22 52 84 24 150 22C216 24 278 52 278 92V${yb(20)}Z" fill="none" stroke="#7f8fc8" stroke-width=".8" opacity=".5"/>`
      + estrellitas(10, 60, 24, 180, 20, 33, '#7f8fc8') + luna(246, 46, 8, '#e9cf86') + roseton(150, 34, 10, '#7f8fc8', '#e7ebf8'),
    castillo: () => filete('#e2a6bd') + enredadera(11, 40, H - 70, -1, 3, 3, 4) + enredadera(289, 40, H - 70, 1, 7, 3, 4)
      + Array.from({ length: 9 }, (_, k) => tulipan(26 + k * 31, H - 6, 18 + (k * 7) % 10, k % 3 ? '#f6b9cb' : '#f19bb6', '#cf6d8f', (k % 2 ? 4 : -4))).join(''),
    nudos: () => filete('#d9a56a', .7) + `<g transform="translate(45 2) scale(.7)">${svgNudo(150, 8)}</g><g transform="matrix(.7 0 0 -.7 45 ${H - 2})">${svgNudo(150, 8)}</g>`
      + svgRamillete(26, 40, [[0, 0, 9, 'rosa', 0], [16, -10, 6, 'lila', 20]], [[-8, 10, 12, 40], [10, 8, 11, -50]])
      + svgRamillete(274, yb(40), [[0, 0, 9, 'azul', 0], [-16, 10, 6, 'lila', 20]], [[8, -10, 12, 40], [-10, -8, 11, -50]]),
    pergamino: () => filete('#c9a06a', .6) + rosita(28, 28, 5) + rosita(272, yb(28), 5) + rosita(40, yb(22), 3.6) + rosita(262, 22, 3.6),
    luna: () => filete('#b8a3e0', .65) + `<circle cx="252" cy="44" r="30" fill="#f6dca0" opacity=".25"/>` + luna(252, 44, 15, '#f1d98f')
      + estrellitas(20, 16, 10, 220, 26, 63, '#8d7bd0') + estrellitas(12, 16, H - 34, 268, 24, 67, '#8d7bd0')
      + `<path d="M30 ${yb(26)}C100 ${yb(46)} 200 ${yb(46)} 270 ${yb(26)}" fill="none" stroke="#a593d8" stroke-width="1" stroke-dasharray="2 5" opacity=".7"/>`
  };
  M['nudos-azul'] = M.nudos;
  return (M[estilo] || M.nudos)();
}

/* Adornos de las hojas: el mismo nudo dorado arriba y un ramillete en la esquina */
const svgDato = svg => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
const ADORNO_ACUARELA = svgDato(`<svg viewBox="0 0 300 460" preserveAspectRatio="none"><filter id="b"><feGaussianBlur stdDeviation="14"/></filter><g filter="url(#b)">`
  + `<ellipse cx="250" cy="40" rx="90" ry="50" fill="#e7cfa8" opacity=".55"/><ellipse cx="40" cy="430" rx="110" ry="60" fill="#e9cfa6" opacity=".6"/>`
  + `<ellipse cx="300" cy="300" rx="60" ry="80" fill="#f6d9d6" opacity=".45"/><ellipse cx="0" cy="150" rx="50" ry="70" fill="#f3e2c4" opacity=".5"/>`
  + `<ellipse cx="160" cy="240" rx="120" ry="140" fill="#fffaf0" opacity=".55"/></g></svg>`);
const ADORNO_BORDE = (() => {
  const az = azarSemilla(77), pts = [];
  for (let x = 0; x <= 300; x += 10) pts.push([x, az() * 2.2]);
  for (let y = 0; y <= 460; y += 10) pts.push([300 - az() * 2.2, y]);
  for (let x = 300; x >= 0; x -= 10) pts.push([x, 460 - az() * 2.2]);
  for (let y = 460; y >= 0; y -= 10) pts.push([az() * 1.2, y]);
  return svgDato(`<svg viewBox="0 0 300 460" preserveAspectRatio="none"><path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="#000"/></svg>`);
})();
const ADORNO_SEPARADOR = svgDato(`<svg viewBox="0 0 160 24"><g fill="none" stroke="#c99a5c" stroke-width="1.3" stroke-linecap="round">`
  + `<path d="M8 12H58M102 12H152"/><path d="M58 12C64 4 72 4 74 10C76 16 68 18 66 13"/><path d="M102 12C96 4 88 4 86 10C84 16 92 18 94 13"/></g>`
  + `<path d="M80 6c-2-4-8-3-7 1l7 7 7-7c1-4-5-5-7-1z" fill="#d1607e"/><circle cx="4" cy="12" r="1.8" fill="#c99a5c"/><circle cx="156" cy="12" r="1.8" fill="#c99a5c"/></svg>`);
const estiloLibro = (libro, i) => PORTADAS.includes(libro.portada) ? libro.portada : PORTADAS[i % PORTADAS.length];

const STICKERS_LIBRO = ['stikers18', 'stikers4', 'stikers14', 'stikers21', 'stikers22', 'stikers9', 'stikers12', 'stikers6'];
let libroActual = null, hojasLibro = [], hojaIdx = 0, hojeando = false;

function partesTitulo(titulo, i) {
  const m = String(titulo || '').match(/^(ábreme cuando)\s+(.+)$/i);
  return m ? { etiqueta: 'Ábreme cuando', nombre: m[2] } : { etiqueta: `Librito Nº ${i + 1}`, nombre: titulo || `Librito ${i + 1}` };
}

/* Hoja 1 = la carta del libro («mensaje»); después, en orden, lo que haya en «paginas» (hoja 2, 3, 4…) */
function paginasDeLibro(libro) {
  const hojas = [{ tipo: 'portada' }];
  if (libro.mensaje) hojas.push({ tipo: 'carta', texto: libro.mensaje });
  (Array.isArray(libro.paginas) ? libro.paginas : []).forEach(p => hojas.push({ ...p, tipo: p.tipo || 'carta', texto: p.texto || p.mensaje || '' }));
  if (hojas.length === 1) hojas.push({ tipo: 'carta', texto: 'Aquí tienes unas palabras para este momento.' });
  hojas.push({ tipo: 'fin' });
  return hojas;
}

const marcasLibros = () => leerJSON('dallanaLibrosPagina', {});

function crearHoja(p, i) {
  const h = document.createElement('article');
  h.className = `libro-hoja libro-hoja--${p.tipo}`;
  const dentro = document.createElement('div'); dentro.className = 'lh-dentro';
  const add = (tag, cls, txt, padre = dentro) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; padre.append(e); return e; };
  const boton = (cls, txt, fn) => { const b = add('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
  const { etiqueta, nombre } = partesTitulo(libroActual.titulo, libroActual._i);
  if (p.tipo === 'portada') {
    add('span', 'lh-kicker', etiqueta);
    add('h3', 'lh-portada-titulo', nombre);
    add('span', 'lh-separador').setAttribute('aria-hidden', 'true');
    add('p', 'lh-dedicatoria', 'Un librito de Eduardo para Dallana');
    // dos dragones (azul y rosa) que vuelan uno hacia el otro, con un corazón al medio
    const par = add('span', 'lh-pareja');
    par.setAttribute('aria-hidden', 'true');
    par.innerHTML = `<svg viewBox="0 -20 300 150">${dragonElegante('azul', 'translate(-6 8) scale(.5) rotate(-4)')}${dragonElegante('rosa', 'translate(306 2) scale(-.5 .5) rotate(-4)')}`
      + `<path class="lh-pareja-corazon" d="M150 44c-4-9-18-7-16 3l16 15 16-15c2-10-12-12-16-3z" fill="#e0506c" stroke="#a8314a" stroke-width="1.2"/></svg>`;
    const marca = marcasLibros()[libroActual.titulo];
    if (marca > 1 && marca < hojasLibro.length - 1) boton('lh-seguir', `Seguir en la hoja ${marca}`, () => irAHoja(marca, 1));
    else add('span', 'lh-pista', 'Pasa la hoja desde la esquinita');
  } else if (p.tipo === 'carta') {
    if (p.titulo) { add('h3', 'lh-titulo', p.titulo); add('span', 'lh-separador').setAttribute('aria-hidden', 'true'); }
    // cada párrafo en su propio <p>: se separan con un espacio corto en vez de una línea en blanco
    const cuerpo = add('div', 'lh-texto');
    String(p.texto || '').trim().split(/\n\s*\n/).forEach(par => add('p', '', par, cuerpo));
    if (p.firma) add('p', 'lh-firma', p.firma);
  } else if (p.tipo === 'frase' && p.celebra) {
    const fiesta = add('div', 'lh-siu');
    if (p.gif) { const g = add('img', 'lh-siu-gif', null, fiesta); g.src = p.gif; g.alt = p.gifAlt || 'Celebración'; g.loading = 'lazy'; }
    else if (Array.isArray(p.stickers) && p.stickers.length) {
      // stickers recortados (sin fondo) que entran saltando
      const grupo = add('div', 'lh-siu-stickers', null, fiesta);
      p.stickers.forEach((src, k) => { const im = add('img', `lh-siu-st lh-siu-st--${k}`, null, grupo); im.src = src; im.alt = k === 0 ? 'Cristiano Ronaldo celebrando' : ''; im.decoding = 'async'; });
    }
    const fila = add('div', 'lh-siu-fila', null, fiesta);
    add('span', 'lh-siu-ale', null, fila).setAttribute('aria-hidden', 'true');
    const grito = add('p', 'lh-siu-texto', null, fila);
    grito.setAttribute('aria-label', p.texto || '¡Siuuu!');
    [...(p.texto || '¡Siuuu!')].forEach((ch, k) => { const s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--k', k); s.setAttribute('aria-hidden', 'true'); grito.append(s); });
    const conf = add('span', 'lh-confeti', null, fiesta); conf.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < 24; k++) { const c = document.createElement('i'); c.style.setProperty('--x', `${(k * 41) % 100}%`); c.style.setProperty('--d', `${-(k * .37 % 3).toFixed(2)}s`); c.style.setProperty('--c', ['#e0506c', '#f2c14e', '#6f9be0', '#7cc49a', '#b59ce0'][k % 5]); conf.append(c); }
  } else if (p.tipo === 'frase') {
    add('span', 'lh-comillas', '“').setAttribute('aria-hidden', 'true');
    add('blockquote', 'lh-frase', p.texto || '');
    if (p.autor) add('cite', 'lh-autor', p.autor);
  } else if (p.tipo === 'foto') {
    const fig = add('figure', 'lh-polaroid');
    const img = add('img', '', null, fig);
    img.src = urlFoto(p.foto); img.alt = p.pie || 'Una foto para ti'; img.loading = 'lazy'; img.decoding = 'async';
    if (p.pie) add('figcaption', '', p.pie, fig);
  } else if (p.tipo === 'vale') {
    const cupon = add('div', 'lh-vale');
    const cuerpo = add('div', 'lh-vale-cuerpo', null, cupon);
    add('span', 'lh-vale-banda', 'Un vale para Dallana', cuerpo);
    add('span', 'lh-vale-kicker', 'Vale por', cuerpo);
    add('p', 'lh-vale-texto', p.texto || '', cuerpo);
    add('span', 'lh-separador', null, cuerpo).setAttribute('aria-hidden', 'true');
    add('span', 'lh-vale-pie', 'Canjeable con Eduardo cuando tú quieras, sin fecha de vencimiento', cuerpo);
    add('span', 'lh-vale-firma', 'Eduardo', cuerpo);
    const talon = add('div', 'lh-vale-talon', null, cupon);
    add('span', 'lh-vale-num', `Nº ${String(libroActual._i + 1).padStart(2, '0')}${i}`, talon);
    add('span', 'lh-vale-corazon', '♥', talon).setAttribute('aria-hidden', 'true');
    add('span', 'lh-vale-timbre', 'Canjeable', cupon).setAttribute('aria-hidden', 'true');
  } else if (p.tipo === 'lista') {
    if (p.titulo) add('h3', 'lh-titulo', p.titulo);
    const ul = add('ul', 'lh-lista');
    (p.items || []).forEach(it => add('li', '', it, ul));
  } else if (p.tipo === 'fin') {
    add('span', 'lh-fin', 'Fin');
    add('span', 'lh-sello-fin', '♥').setAttribute('aria-hidden', 'true');
    add('span', 'lh-separador').setAttribute('aria-hidden', 'true');
    add('p', 'lh-fin-texto', 'Este librito se queda aquí, para cuando lo necesites.');
    add('p', 'lh-firma', 'Te quiero, Eduardo');
    const acciones = add('div', 'lh-acciones');
    const b1 = add('button', 'lh-seguir lh-seguir--suave', 'Leer de nuevo', acciones); b1.type = 'button'; b1.onclick = () => irAHoja(0, -1);
    const b2 = add('button', 'lh-seguir', 'Cerrar librito', acciones); b2.type = 'button'; b2.onclick = () => $('libroDialog')?.close();
  }
  h.append(dentro);
  if (i % 2 === 0) h.classList.add('par');
  // dragoncitos en las esquinas (arriba a la derecha y abajo a la izquierda), siempre en el margen
  if (p.tipo !== 'portada') {
    const da = add('span', 'lh-dragon lh-dragon--a', null, h); da.setAttribute('aria-hidden', 'true');
    const db = add('span', 'lh-dragon lh-dragon--b', null, h); db.setAttribute('aria-hidden', 'true');
  }
  // partículas suaves según el tema (pétalos, estrellas, brillos…)
  const part = add('span', 'lh-particulas', null, h);
  part.setAttribute('aria-hidden', 'true');
  for (let k = 0; k < 8; k++) {
    const e = document.createElement('i');
    // repartidas por los bordes: arriba, abajo, izquierda y derecha (nunca sobre el texto)
    const lado = k % 4, a = ((k * 37 + i * 13) % 90) + 5, b = ((k * 17 + i * 7) % 3) + 1;
    e.style.setProperty('--x', `${lado < 2 ? a : lado === 2 ? b : 100 - b - 2}%`);
    e.style.setProperty('--y', `${lado === 0 ? b : lado === 1 ? 100 - b - 2 : a}%`);
    e.style.setProperty('--d', `${-((k * 1.7 + i) % 8).toFixed(1)}s`);
    part.append(e);
  }
  // stickers en las frases y vales
  if ((p.tipo === 'frase' && !p.celebra) || p.tipo === 'vale') {
    const st = add('img', 'lh-sticker-hoja', null, h);
    st.src = `assets/stickers/${STICKERS_LIBRO[(libroActual._i * 3 + i) % STICKERS_LIBRO.length]}.png`; st.alt = ''; st.decoding = 'async'; st.loading = 'lazy';
    st.style.setProperty('--giro', `${i % 2 ? 8 : -8}deg`);
  }
  if (i > 0 && p.tipo !== 'fin') add('span', 'lh-num', String(i), h);
  if (p.tipo !== 'fin') {
    const oreja = add('button', 'lh-oreja', null, h);
    oreja.type = 'button'; oreja.setAttribute('aria-label', 'Pasar a la hoja siguiente');
    oreja.onclick = () => irAHoja(i + 1, 1);
  }
  add('span', 'lh-sombra', null, h).setAttribute('aria-hidden', 'true');
  return h;
}

/* En teléfono, achica la letra de una hoja de carta hasta que quepa sin scroll */
function ajustarHoja(h) {
  const dentro = h.querySelector('.lh-dentro'), texto = h.querySelector('.lh-texto');
  if (!dentro || !texto) return;
  texto.style.fontSize = '';
  let size = parseFloat(getComputedStyle(texto).fontSize);
  while (dentro.scrollHeight > dentro.clientHeight + 1 && size > 16) {
    size -= .5;
    texto.style.fontSize = `${size}px`;
  }
  // si igual no cabe, se avisa que hay que deslizar (y el aviso se va al llegar al final)
  const sobra = dentro.scrollHeight > dentro.clientHeight + 4;
  h.classList.toggle('con-scroll', sobra);
  if (sobra && !h.querySelector('.lh-desliza')) {
    const aviso = document.createElement('span');
    aviso.className = 'lh-desliza'; aviso.textContent = 'desliza para seguir leyendo';
    h.append(aviso);
    dentro.addEventListener('scroll', () => h.classList.toggle('al-final', dentro.scrollTop + dentro.clientHeight >= dentro.scrollHeight - 6), { passive: true });
  }
}

function pintarControles() {
  const total = hojasLibro.length;
  const num = $('libroNum'); if (num) num.textContent = `${hojaIdx + 1} / ${total}`;
  const ant = $('libroAnterior'), sig = $('libroSiguiente');
  if (ant) ant.disabled = hojaIdx === 0;
  if (sig) { sig.disabled = hojaIdx >= total - 1; sig.textContent = hojaIdx === 0 ? 'Abrir ›' : 'Siguiente ›'; }
  const puntos = $('libroPuntos');
  if (puntos) {
    puntos.replaceChildren();
    puntos.hidden = total > 16;
    for (let k = 0; k < total; k++) { const d = document.createElement('i'); if (k === hojaIdx) d.className = 'on'; puntos.append(d); }
  }
}

function irAHoja(n, dir = n > hojaIdx ? 1 : -1) {
  const cont = $('libroPaginas'); if (!cont || !libroActual) return;
  const vieja = cont.querySelector('.libro-hoja.actual');
  if (hojeando || n < 0 || n >= hojasLibro.length || (vieja && n === hojaIdx)) return;
  const nueva = crearHoja(hojasLibro[n], n);
  nueva.classList.add('actual');
  hojaIdx = n;
  const animar = vieja && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!vieja) cont.append(nueva);
  else if (dir > 0) {
    cont.prepend(nueva);
    vieja.classList.remove('actual');
    if (animar) { hojeando = true; vieja.classList.add('se-va'); setTimeout(() => { vieja.remove(); hojeando = false; }, 640); }
    else vieja.remove();
  } else {
    cont.append(nueva);
    vieja.classList.remove('actual');
    if (animar) { hojeando = true; nueva.classList.add('llega'); setTimeout(() => { vieja.remove(); nueva.classList.remove('llega'); hojeando = false; }, 640); }
    else vieja.remove();
  }
  ajustarHoja(nueva);
  if (document.fonts) document.fonts.ready.then(() => ajustarHoja(nueva));
  if (vieja) { nueva.classList.add('entra'); setTimeout(() => nueva.classList.remove('entra'), 1400); }
  const aleLibro = $('libroAle');
  if (aleLibro?.classList.contains('asoma')) {
    if (n === hojasLibro.length - 1) setTimeout(libroAleTermina, 500);
    else {
      if (aleLibro.classList.contains('feliz')) { libroAle('asoma'); const g = $('libroAleGlobo'); if (g) g.hidden = true; }
      aleLibro.classList.remove('salta'); void aleLibro.offsetWidth; aleLibro.classList.add('salta');
    }
  }
  pintarControles();
  try { navigator.vibrate?.(8); } catch {}
  // marcador y lectura
  const marcas = marcasLibros();
  if (n > 0 && n < hojasLibro.length - 1) marcas[libroActual.titulo] = n;
  if (n === hojasLibro.length - 1) {
    delete marcas[libroActual.titulo];
    const leidos = leerSet('dallanaLibrosLeidos');
    if (!leidos.has(libroActual.titulo)) {
      leidos.add(libroActual.titulo); guardarSet('dallanaLibrosLeidos', leidos);
      notificar(`terminó de leer el librito «${libroActual.titulo}» 📖`, 'books');
      renderCartas();
    }
  } else if (n > 0) anotar(`leyó la página ${n} de «${libroActual.titulo}»`);
  guardarJSON('dallanaLibrosPagina', marcas);
}

function abrirLibro(libro, i, origen = null) {
  const dlg = $('libroDialog'), cont = $('libroPaginas'), tapa = $('libroTapa');
  if (!dlg || !cont) return;
  libroActual = { ...libro, _i: i };
  hojasLibro = paginasDeLibro(libro);
  hojaIdx = 0; hojeando = false;
  const { etiqueta, nombre } = partesTitulo(libro.titulo, i);
  const estilo = estiloLibro(libro, i);
  dlg.dataset.estilo = estilo;
  dlg.dataset.color = libro.color || COLOR_PORTADA[estilo];
  const t = $('libroTitulo'); if (t) t.textContent = libro.titulo || nombre;
  const te = $('libroTapaEtiqueta'), tn = $('libroTapaNombre');
  if (te) te.textContent = etiqueta; if (tn) tn.textContent = nombre;
  dlg.style.setProperty('--acuarela-hoja', ADORNO_ACUARELA);
  dlg.style.setProperty('--borde-hoja', ADORNO_BORDE);
  dlg.style.setProperty('--separador', ADORNO_SEPARADOR);
  cont.replaceChildren();
  if (tapa) tapa.classList.remove('abierta', 'sin-sello');
  const escena = dlg.querySelector('.libro-escena');
  const vuela = Boolean(origen && escena && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (escena) {
    escena.classList.remove('desde-repisa');
    if (vuela) {
      const r = origen.getBoundingClientRect(), ancho = Math.min(540, innerWidth - 14);
      escena.style.setProperty('--desde-x', `${Math.round(r.left + r.width / 2 - innerWidth / 2)}px`);
      escena.style.setProperty('--desde-y', `${Math.round(r.top + r.height / 2 - innerHeight / 2)}px`);
      escena.style.setProperty('--desde-s', (r.width / ancho).toFixed(3));
      escena.classList.add('desde-repisa');
    }
  }
  if (!dlg.open) dlg.showModal();
  const frente = tapa?.querySelector('.lt-frente');
  if (frente) {
    frente.querySelector('.tapa-arte')?.remove();
    const r = frente.getBoundingClientRect();
    frente.insertAdjacentHTML('afterbegin', portadaSVG(estilo, r.width ? 300 * r.height / r.width : 560));
  }
  const pags = $('libroPaginas');
  const altoHoja = pags.offsetWidth ? Math.round(300 * pags.offsetHeight / pags.offsetWidth) : 520;
  const [da, db] = DRAGONES_HOJA[estilo] || DRAGONES_HOJA.nudos;
  dlg.style.setProperty('--dragon-hoja-a', dragonEsquina(da, false));
  dlg.style.setProperty('--dragon-hoja-b', dragonEsquina(db, true));
  dlg.style.setProperty('--marco-hoja', svgDato(`<svg viewBox="0 0 300 ${altoHoja}" preserveAspectRatio="none">${marcoHojaSVG(estilo, altoHoja)}</svg>`));
  irAHoja(0, 1);
  notificar(`abrió el librito «${libro.titulo || nombre}» 📖`, 'closed_book');
  sumarCorazon();
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // primero salta el sello y cae la cinta; después se abre la tapa
  const extra = vuela ? 650 : 0;
  document.body.classList.add('leyendo-libro');
  const aleLibro = $('libroAle'), spr = $('alejandroSprite');
  const hojaAle = spr && getComputedStyle(spr).getPropertyValue('--hoja').trim();
  if (aleLibro && hojaAle) aleLibro.style.setProperty('--ale-img', hojaAle);
  const globoAle = $('libroAleGlobo'); if (globoAle) globoAle.hidden = true;
  libroAle('escondido');
  setTimeout(() => { if (dlg.open) { libroAle('asoma', 'saludar'); setTimeout(() => { if (dlg.open && !$('libroAle')?.classList.contains('feliz')) libroAle('asoma'); }, 2200); } }, reducir ? 0 : 1700 + extra);
  if (tapa) {
    setTimeout(() => { if (dlg.open) { tapa.classList.add('sin-sello'); if (!reducir) polvoDorado(dlg.querySelector('.libro-abierto')); } }, reducir ? 0 : 520 + extra);
    setTimeout(() => { if (dlg.open) tapa.classList.add('abierta'); }, reducir ? 0 : 1250 + extra);
  }
}

/* ---------- Alejandro, compañero de lectura ----------
   Se asoma por arriba del librito (con el disfraz que tenga puesto), da un saltito en cada hoja
   y al llegar a «Fin» aplaude y le dice algo tierno. Mientras, el Alejandro de la esquina se esconde. */
const FILA_ALE = { salto: 0, aplaudir: 1, saludar: 6, enamorado: 8 };
let libroAleTimer = 0;
function libroAle(estado, fila = 'salto') {
  const ale = $('libroAle'); if (!ale) return;
  ale.style.setProperty('--fila', FILA_ALE[fila] ?? 0);
  ale.classList.toggle('asoma', estado !== 'escondido');
  ale.classList.toggle('feliz', estado === 'feliz');
}
function libroAleDice(texto) {
  const g = $('libroAleGlobo'); if (!g) return;
  g.textContent = texto; g.hidden = false;
  clearTimeout(libroAleTimer);
  libroAleTimer = setTimeout(() => { g.hidden = true; libroAle('asoma', 'enamorado'); }, 6500);
}
function libroAleTermina() {
  const nombre = partesTitulo(libroActual.titulo, libroActual._i).nombre;
  const conVale = hojasLibro.some(p => p.tipo === 'vale');
  const frases = [
    `¡Terminaste «${nombre}», mamá! 👏 Papá escribió cada hoja pensando en ti.`,
    '¡Lo leíste completito! 💗 Ojalá te haya llegado como un abrazo de papá.',
    `👏👏 ¡Bravo, mamá! Este librito se queda aquí para cuando lo necesites.`,
    'Papá se va a poner feliz cuando sepa que lo leíste. 🥹💗'
  ];
  let frase = frases[Math.floor(Math.random() * frases.length)];
  if (conVale) frase += ' ¡Y no olvides tu vale! 🎟️';
  libroAle('feliz', 'aplaudir');
  libroAleDice(frase);
  const ale = $('libroAle');
  if (ale && !sinMovimiento()) for (let k = 0; k < 6; k++) {
    const c = document.createElement('span');
    c.className = 'libro-ale-corazon'; c.textContent = k % 2 ? '💗' : '♥';
    c.style.setProperty('--dx', `${(k - 2.5) * 14}px`); c.style.animationDelay = `${k * .12}s`;
    ale.append(c); setTimeout(() => c.remove(), 2200);
  }
}

/* Polvo dorado que salta cuando se rompe el sello */
function polvoDorado(host) {
  if (!host) return;
  for (let k = 0; k < 22; k++) {
    const s = document.createElement('span');
    s.className = 'polvo';
    const ang = Math.random() * Math.PI - Math.PI, dist = 50 + Math.random() * 110;
    s.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
    s.style.setProperty('--dy', `${Math.sin(ang) * dist - 20}px`);
    s.style.animationDelay = `${Math.random() * .12}s`;
    if (k % 3 === 0) s.classList.add('polvo--chispa');
    host.append(s);
    setTimeout(() => s.remove(), 1300);
  }
}

/* Controles: botones, flechas del teclado, deslizar el dedo y tocar los bordes de la hoja */
(() => {
  const dlg = $('libroDialog'), cont = $('libroPaginas');
  if (!dlg || !cont) return;
  $('libroAnterior')?.addEventListener('click', () => irAHoja(hojaIdx - 1, -1));
  $('libroSiguiente')?.addEventListener('click', () => irAHoja(hojaIdx + 1, 1));
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { irAHoja(hojaIdx + 1, 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { irAHoja(hojaIdx - 1, -1); e.preventDefault(); }
  });
  let x0 = null, y0 = null;
  cont.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  cont.addEventListener('pointerup', e => {
    if (x0 == null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { irAHoja(hojaIdx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); return; }
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8 || e.target.closest('button, a')) return;
    const r = cont.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width;
    if (fx > .78) irAHoja(hojaIdx + 1, 1);
    else if (fx < .18) irAHoja(hojaIdx - 1, -1);
  });
  dlg.addEventListener('close', () => { hojeando = false; document.body.classList.remove('leyendo-libro'); libroAle('escondido'); clearTimeout(libroAleTimer); const g = $('libroAleGlobo'); if (g) g.hidden = true; });
})();

function renderCartas() {
  const host = $('letterCards'); if (!host) return;
  host.replaceChildren();
  host.classList.add('estante-libros');
  if (!(contenido.cartas || []).length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<p>Aún no hay libritos escritos. Pronto llegarán unas palabras para ti.</p>';
    host.append(empty);
    return;
  }
  const leidos = leerSet('dallanaLibrosLeidos');
  const marcas = marcasLibros();
  (contenido.cartas || []).forEach((c, i) => {
    const titulo = c.titulo || `Librito ${i + 1}`;
    const { etiqueta, nombre } = partesTitulo(titulo, i);
    const nHojas = paginasDeLibro(c).length - 2;
    const leido = leidos.has(titulo);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mini-libro';
    const estilo = estiloLibro(c, i);
    b.dataset.estilo = estilo;
    b.dataset.color = c.color || COLOR_PORTADA[estilo];
    b.style.setProperty('--i', i);
    const span = (cls, txt, padre = b) => { const s = document.createElement('span'); s.className = cls; if (txt != null) s.textContent = txt; padre.append(s); return s; };
    // sin leer: cerrado con cinta y sello · leído: sin sello y con una florcita · a medias: cuelga el separador
    span('ml-repisa');
    if (marcas[titulo] && !leido) span('ml-cinta');
    span('ml-hojas');
    if (leido) { b.classList.add('leido'); span('ml-flor'); }
    const tapa = span('ml-tapa');
    tapa.insertAdjacentHTML('afterbegin', portadaSVG(estilo, 415));
    span('ml-lomo', null, tapa);
    const eti = span('ml-etiqueta', null, tapa);
    span('ml-kicker', etiqueta, eti); span('ml-titulo', nombre, eti);
    span('ml-npag', `${nHojas} ${nHojas === 1 ? 'hoja' : 'hojas'}`, eti);
    span('ml-sello', '♥', tapa);
    const estado = leido ? ', ya lo leíste' : marcas[titulo] ? `, quedaste en la hoja ${marcas[titulo]}` : ', sin abrir';
    b.setAttribute('aria-label', `${titulo}: librito de ${nHojas} ${nHojas === 1 ? 'hoja' : 'hojas'}${estado}`);
    b.setAttribute('aria-haspopup', 'dialog');
    b.onclick = () => abrirLibro(c, i, b);
    host.append(b);
  });
  // rincón de la última repisa (el CSS lo muestra solo si queda un hueco): Alejandro durmiendo sobre unos libros
  host.insertAdjacentHTML('beforeend', '<div class="estante-adorno" aria-hidden="true"><span class="ale-dormido"><span class="ale-hoja"></span></span></div>');
}
