/* TALLER 3D · Stickers troquelados para los cupones (borde blanco y sombrita), dibujados a mano en canvas:
   helado, plato de comida rica, dos tazas de chocolate (cita navideña) y un corazón para el resto. */

export const temaDe = (...textos) => {
  const t = textos.join(' ').toLowerCase();
  if (/helad|🍦|🍨|🍧/u.test(t)) return 'helado';
  if (/cocin|🍝|🍕|🍲|comida|cena|almuerzo|once|desayuno/u.test(t)) return 'plato';
  if (/navide|🎄|cita|chocolate|☕/u.test(t)) return 'tazas';
  return 'corazon';
};

const circulo = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const corazon = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * .9); g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .75, y - s * 1.25, x, y - s * .45);
  g.bezierCurveTo(x + s * .75, y - s * 1.25, x + s * 1.5, y - s * .1, x, y + s * .9); g.fill(); };
const brillito = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); };

const DIBUJOS = {
  helado(g) {
    g.save(); g.translate(0, 18);
    // cono de barquillo
    g.beginPath(); g.moveTo(-44, -8); g.lineTo(44, -8); g.lineTo(0, 100); g.closePath(); g.fillStyle = '#e3a75a'; g.fill();
    g.save(); g.clip(); g.strokeStyle = '#b8782f'; g.lineWidth = 5; for (let i = -130; i < 130; i += 22) { g.beginPath(); g.moveTo(i, -10); g.lineTo(i + 110, 100); g.moveTo(i, -10); g.lineTo(i - 110, 100); g.stroke(); } g.restore();
    // bola de chocolate (atrás) y de frutilla (adelante) con chorreado
    g.fillStyle = '#8a5434'; circulo(g, 0, -72, 40); g.fillStyle = '#a56b45'; circulo(g, -12, -84, 14);
    g.fillStyle = '#f48fb1'; circulo(g, 0, -24, 48);
    for (const [x, y, r] of [[-40, -4, 11], [-22, 2, 12], [-3, -2, 10], [16, 4, 12], [36, -3, 11]]) circulo(g, x, y, r);
    g.fillStyle = '#fbb8cf'; circulo(g, -18, -40, 13);
    // chispitas de colores
    const cs = ['#ffd54f', '#4fc3f7', '#ffffff', '#81c784', '#ba68c8'];
    [[-26, -18, .5], [8, -38, -.6], [24, -16, .9], [-6, -8, 0], [-30, -48, -1], [30, -40, .3], [12, -4, 1.3]].forEach(([x, y, a], i) => {
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cs[i % cs.length]; g.beginPath(); g.roundRect(-7, -2.5, 14, 5, 2.5); g.fill(); g.restore(); });
    // cereza
    g.strokeStyle = '#5b3a1e'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, -116); g.quadraticCurveTo(12, -134, 26, -138); g.stroke();
    g.fillStyle = '#d81b3c'; circulo(g, 6, -106, 14); g.fillStyle = 'rgba(255,255,255,.75)'; circulo(g, 1, -111, 4);
    g.restore();
  },
  plato(g) {
    g.save(); g.translate(0, 22);
    // vapor
    g.strokeStyle = 'rgba(170,170,185,.95)'; g.lineWidth = 7; g.lineCap = 'round';
    for (const x of [-30, 0, 30]) { g.beginPath(); g.moveTo(x, -38); g.bezierCurveTo(x - 16, -58, x + 16, -72, x, -96); g.stroke(); }
    // plato
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 22, 110, 56, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5c8fd6'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 22, 98, 48, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#e8eef6'; g.beginPath(); g.ellipse(0, 24, 74, 34, 0, 0, Math.PI * 2); g.fill();
    // fideos enrollados
    g.save(); g.beginPath(); g.ellipse(0, 12, 70, 36, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#f0c552'; g.beginPath(); g.ellipse(0, 12, 66, 32, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 22; i++) { g.strokeStyle = i % 3 ? '#f7d774' : '#d9a83a'; g.beginPath(); g.ellipse((r() - .5) * 80, 6 + (r() - .5) * 40, 14 + r() * 22, 6 + r() * 9, r() * 3, 0, Math.PI * (1 + r())); g.stroke(); }
    g.restore();
    // salsa, albóndigas y albahaca
    g.fillStyle = '#d6362c'; g.beginPath(); g.ellipse(2, 2, 36, 18, -.1, 0, Math.PI * 2); g.fill();
    for (const [x, y, rr] of [[-16, 0, 12], [16, -2, 13], [2, 10, 11]]) { g.fillStyle = '#7a3b22'; circulo(g, x, y, rr); g.fillStyle = 'rgba(255,220,190,.45)'; circulo(g, x - rr * .35, y - rr * .35, rr * .3); }
    g.fillStyle = '#3f9a4a'; g.save(); g.translate(26, -14); g.rotate(-.6); g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.translate(14, -20); g.rotate(.5); g.beginPath(); g.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // un corazoncito en el borde del plato
    g.fillStyle = '#e53950'; corazon(g, -78, 18, 11);
    g.restore();
  },
  tazas(g) {
    const taza = (x, rot, color, raya) => {
      g.save(); g.translate(x, 30); g.rotate(rot);
      g.strokeStyle = color; g.lineWidth = 11; g.beginPath(); g.arc(36, 4, 20, -1.2, 1.2); g.stroke();
      g.fillStyle = color; g.beginPath(); g.roundRect(-38, -42, 76, 92, [6, 6, 22, 22]); g.fill();
      g.fillStyle = raya; for (const y of [-14, 14]) g.fillRect(-38, y, 76, 9);
      g.fillStyle = '#6b3e26'; g.beginPath(); g.ellipse(0, -42, 38, 11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; for (const [mx, my] of [[-14, -46], [6, -48], [16, -40], [-2, -38]]) { g.save(); g.translate(mx, my); g.rotate(mx * .05); g.beginPath(); g.roundRect(-7, -6, 14, 12, 3); g.fill(); g.restore(); }
      g.restore(); };
    taza(-44, -.22, '#d32f2f', '#f6d6d6'); taza(44, .22, '#2e7d32', '#d9f0da');
    g.fillStyle = '#ff6f91'; corazon(g, 0, -78, 26); g.fillStyle = 'rgba(255,255,255,.6)'; circulo(g, -9, -88, 6);
    g.fillStyle = '#ffd54f'; brillito(g, -62, -70, 12); brillito(g, 66, -88, 9);
  },
  corazon(g) {
    g.fillStyle = '#e53950'; corazon(g, 0, 6, 74); g.fillStyle = '#ff8fa6'; corazon(g, -6, -2, 52);
    g.fillStyle = 'rgba(255,255,255,.7)'; circulo(g, -30, -30, 12);
    g.fillStyle = '#ffd54f'; brillito(g, 62, -62, 16); brillito(g, -70, 50, 11);
  },
};

// dibuja el sticker con su borde troquelado blanco y una sombrita, centrado en (cx, cy), del tamaño tam y girado rot
const hechos = new Map();
export function sticker(g, tema, cx, cy, tam = 220, rot = 0) {
  let par = hechos.get(tema);
  if (!par) {
    const S = 320, arte = document.createElement('canvas'), borde = document.createElement('canvas');
    arte.width = arte.height = borde.width = borde.height = S;
    const a = arte.getContext('2d'); a.translate(S / 2, S / 2); a.scale(1.02, 1.02); (DIBUJOS[tema] || DIBUJOS.corazon)(a);
    const b = borde.getContext('2d');
    for (let i = 0; i < 28; i++) { const ang = i / 28 * Math.PI * 2; b.drawImage(arte, Math.cos(ang) * 11, Math.sin(ang) * 11); }
    b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fffdf8'; b.fillRect(0, 0, S, S);
    par = { arte, borde, S }; hechos.set(tema, par);
  }
  const { arte, borde, S } = par;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(tam / S, tam / S);
  g.shadowColor = 'rgba(70,40,20,.38)'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.drawImage(borde, -S / 2, -S / 2);
  g.shadowColor = 'transparent'; g.drawImage(arte, -S / 2, -S / 2);
  g.restore();
}
