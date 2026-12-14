/* ============================================================
   NAVIDAD (temporada navideña: 1 de diciembre al 14 de enero, ver temporadaNavidad en base.js;
   desde el 15 de enero la página queda sin decoraciones navideñas)
   Confeti y destellos de verano, guirnaldas con luces, lazos y acebo en las secciones y pino en la portada.
   El calendario de adviento («El taller de Alejandro») va aparte, en js/taller.js.
   Los disfraces navideños de Alejandro van aparte, en alejandro.js (hasta el 14 de enero).
   ============================================================ */
(() => {
  if (!temporadaNavidad()) return;
  document.body.classList.add('navidad');
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ---------- confeti de verano que cae (en Chile la Navidad es en verano: nada de nieve) ---------- */
  // en el teléfono, menos partículas (cada una es una capa que el celular mueve 60 veces por segundo)
  const MOVIL = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  if (movimiento) {
    const TONOS = ['#e8505a', '#e2b04a', '#3d72c4', '#4f9a4a', '#ff9db0'];
    const nieve = el('div', 'nav-nieve'); nieve.setAttribute('aria-hidden', 'true');
    for (let i = 0, n = MOVIL ? 12 : 22; i < n; i++) {
      const c = el('i');
      c.style.cssText = `--x:${Math.random() * 100}%;--t:${2.5 + Math.random() * 3.5}px;--d:${7 + Math.random() * 9}s;--r:${-Math.random() * 16}s;--v:${(Math.random() - .5) * 80}px;--c:${TONOS[i % 5]};--g:${Math.round(Math.random() * 360)}deg`;
      nieve.append(c);
    }
    document.body.append(nieve);

    // destellos dorados de fondo, grandes y chicos (algunos con forma de estrella), que caen detrás de las secciones
    // y también sobre el mantel de la portada; se mecen de lado a lado mientras bajan (una sola animación por destello)
    const fondo = (n, cls) => {
      const capa = el('div', cls); capa.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < n; i++) {
        const c = el('i');
        const cerca = Math.random() < .3;   // los de «cerca» son más grandes, rápidos y nítidos
        const t = cerca ? 7 + Math.random() * 7 : 3 + Math.random() * 4;
        c.style.cssText = `--x:${Math.random() * 100}%;--t:${t}px;--d:${(cerca ? 9 : 14) + Math.random() * 10}s;--r:${-Math.random() * 24}s;`
          + `--m:${(cerca ? 18 : 10) + Math.random() * 20}px;--o:${cerca ? .95 : .6 + Math.random() * .25}`;
        if (Math.random() < .25) c.className = 'cristal';
        capa.append(c);
      }
      return capa;
    };
    document.body.append(fondo(MOVIL ? 20 : 40, 'nav-nieve-fondo'));
    $('welcome')?.prepend(fondo(MOVIL ? 16 : 30, 'nav-nieve-fondo nav-nieve-fondo--portada'));
  }

  /* ---------- guirnalda de pino con luces, lazo y acebo en cada sección ---------- */
  const COLORES = ['#e8505a', '#e2b04a', '#3d72c4', '#4f9a4a', '#ff9db0'];
  function guirnalda(k) {
    const g = el('div', 'nav-guirnalda'); g.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 7; i++) {
      const t = (i + .5) / 7;
      const b = el('i');
      b.style.cssText = `left:calc(${t * 100}% - 4px);top:${8 + 26 * 4 * t * (1 - t) * .9 - 2}px;--c:${COLORES[(i + k) % 5]};--r:${-(i * .3)}s`;
      g.append(b);
    }
    return g;
  }
  document.querySelectorAll('main>header, main>section').forEach((s, k) => {
    s.append(guirnalda(k));
    if (k % 2 === 0) { const l = el('div', 'nav-lazo'); l.setAttribute('aria-hidden', 'true'); s.append(l); }
    const a = el('div', 'nav-acebo'); a.setAttribute('aria-hidden', 'true'); s.append(a);
  });

  /* ---------- paisaje nevado, nieve acumulada sobre las secciones, ramitos de pino, gorrito y moño ---------- */
  const deco = cls => { const e = el('div', cls); e.setAttribute('aria-hidden', 'true'); return e; };
  document.body.append(deco('nav-paisaje'));
  document.querySelectorAll('main>header, main>section').forEach(s => {
    if (!s.classList.contains('letter-feature')) s.append(deco('nav-nevado'));
    s.append(deco('nav-ramito-i'));
  });
  document.querySelector('.letter-feature')?.append(deco('nav-mono'));
  $('albumArt')?.append(deco('nav-gorro'));
  const portadaNav = $('welcome');
  if (portadaNav) {
    // esferas que cuelgan del pino y se mecen, y un arbolito con regalos en la esquina
    const esferas = deco('nav-esferas');
    [[8, 60, '#d1343f', 26, 0], [22, 34, '#e2b04a', 20, -.8], [78, 44, '#3d72c4', 22, -1.6], [92, 70, '#d1343f', 28, -2.2]]
      .forEach(([x, h, c, t, r]) => { const i = el('i'); i.style.cssText = `--x:${x}%;--h:${h}px;--c:${c};--t:${t}px;--r:${r}s`; esferas.append(i); });
    portadaNav.append(esferas, deco('nav-arbolito'));
  }

  /* ---------- portada y encabezado ---------- */
  const pino = el('div', 'nav-pino-portada'); pino.setAttribute('aria-hidden', 'true');
  $('welcome')?.append(pino);
  const nievePostal = el('div', 'nav-nieve-postal'); nievePostal.setAttribute('aria-hidden', 'true');
  document.querySelector('.cover-postal')?.append(nievePostal);
})();
