/* ============================================================
   TEMPORADAS: Halloween, San Valentín y Año Nuevo (datos en TEMPORADAS, config.js; la Navidad va en js/navidad.js).
   Cada una pone su clase en body (body.halloween, body.sanvalentin, body.anonuevo) y unas pocas decoraciones
   livianas: banderines pixel en las secciones, un adorno en la esquina, el cielo de fondo y la portada.
   Arte: assets/pixel/temporadas.png (propuesta/temporadas.py). Pocas animaciones y solo de transform/opacity;
   en el teléfono, menos. Alejandro saluda con una frase de la temporada una vez al día.
   ============================================================ */
(() => {
  const activas = temporadasActivas().map(t => t.id).filter(id => id !== 'navidad');
  if (!activas.length) return;
  activas.forEach(id => document.body.classList.add(id));
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOVIL = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const deco = cls => { const e = el('div', cls); e.setAttribute('aria-hidden', 'true'); return e; };
  const sprite = (i, cls = '') => { const e = el('i', `tp-sp ${cls}`); e.style.setProperty('--i', i); return e; };
  const secciones = [...document.querySelectorAll('main>header, main>section')];
  const portada = $('welcome');
  const azar = (a, b) => a + Math.random() * (b - a);

  // banderín: los adornos cuelgan de un cordel curvo (el del centro se mece; los demás quietos, para no gastar)
  function banderin(items, cls) {
    const g = deco(`tp-banderin ${cls}`);
    items.forEach((i, k) => {
      const t = (k + .5) / items.length, s = sprite(i, k === Math.floor(items.length / 2) && movimiento ? 'mece' : '');
      s.style.left = `calc(${(t * 100).toFixed(1)}% - 16px)`; s.style.top = `${(4 + 84 * t * (1 - t) - 4).toFixed(1)}px`;
      g.append(s);
    });
    return g;
  }
  // capa fija detrás de las secciones (se pausa sola al hacer scroll: ver js/rendimiento.js)
  const capa = cls => { const c = deco(cls); document.body.append(c); return c; };

  /* ---------- Halloween: calabazas, murciélagos, fantasmitas y dulces; telarañas, luna naranja ---------- */
  if (activas.includes('halloween')) {
    secciones.forEach((s, k) => {
      s.append(banderin(k % 2 ? [3, 0, 4, 1, 4, 0, 3] : [0, 1, 3, 4, 3, 1, 0], 'hw'));
      if (s.tagName !== 'HEADER' && !s.classList.contains('letter-feature')) { const t = deco('hw-telarana'); if (movimiento) t.append(deco('hw-arana')); s.append(t); }   // en el encabezado taparía el texto
      if (k % 3 === 1) s.append(deco('hw-espia'));   // un fantasmita que se asoma por el borde (solo en pantallas anchas)
      if (!s.classList.contains('letter-feature')) { const c = deco('hw-esquina'); c.append(sprite(0, 'grande'), sprite(4), sprite(k % 2 ? 3 : 0)); s.append(c); }
    });
    const cielo = capa('hw-cielo'); cielo.append(deco('hw-luna'));
    if (movimiento) for (let i = 0, n = MOVIL ? 2 : 4; i < n; i++) {
      const m = deco('hw-murcielago');
      m.style.cssText = `--y:${azar(8, 46).toFixed(1)}%;--d:${azar(16, 26).toFixed(1)}s;--r:${(-azar(0, 26)).toFixed(1)}s;--s:${azar(.8, 1.25).toFixed(2)}`;
      cielo.append(m);
    }
    if (portada) {
      // la portada se tiñe de atardecer morado con luna naranja; calabazas a los dos lados y dos murciélagos
      const fondo = deco('hw-portada-fondo'); fondo.append(deco('hw-luna'));
      if (movimiento) for (let i = 0; i < 2; i++) { const m = deco('hw-murcielago'); m.style.cssText = `--y:${8 + i * 14}%;--d:${14 + i * 5}s;--r:${-i * 6}s;--s:1.2`; fondo.append(m); }
      portada.prepend(fondo);
      const izq = deco('hw-portada'); izq.append(sprite(0, 'grande'), sprite(4), sprite(3, 'flota'));
      const der = deco('hw-portada der'); der.append(sprite(4), sprite(0, 'grande'), sprite(0));
      portada.append(izq, der);
    }
  }

  /* ---------- San Valentín: corazones de papel, cartita, tulipanes y pétalos que caen ---------- */
  if (activas.includes('sanvalentin')) {
    secciones.forEach((s, k) => {
      s.append(banderin(k % 2 ? [6, 5, 7, 8, 7, 5, 6] : [5, 7, 6, 8, 6, 7, 5], 'sv'));
      if (!s.classList.contains('letter-feature')) { const r = deco('sv-ramito'); r.append(el('i'), sprite(k % 3 === 2 ? 7 : 5)); s.append(r); }
      if (k % 2 && !s.classList.contains('letter-feature')) { const c = deco('sv-carta'); c.append(sprite(8)); s.append(c); }
    });
    if (movimiento) {
      const petalos = capa('sv-petalos');
      for (let i = 0, n = MOVIL ? 7 : 12; i < n; i++) {
        const p = el('i');
        p.style.cssText = `--x:${azar(0, 100).toFixed(1)}%;--d:${azar(11, 19).toFixed(1)}s;--r:${(-azar(0, 19)).toFixed(1)}s;--v:${azar(-60, 60).toFixed(0)}px;--t:${azar(9, 15).toFixed(1)}px;--c:${['#ff9db0', '#ffc2d4', '#e8607a', '#d8b4f0'][i % 4]}`;
        petalos.append(p);
      }
    }
    if (portada) {
      portada.prepend(deco('sv-portada-fondo')); portada.append(banderin([5, 6, 7, 5, 8, 5, 7, 6, 5], 'sv sv-portada'));
      // globos de corazón que suben despacio por los costados
      if (movimiento) { const g = deco('sv-globos'); [[8, 5, 0], [86, 6, -7], [16, 7, -13]].forEach(([x, i, r]) => { const b = el('i'); b.append(sprite(i, 'grande')); b.style.cssText = `--x:${x}%;--r:${r}s`; g.append(b); }); portada.append(g); }
    }
  }

  /* ---------- Año Nuevo: fuegos artificiales, banderín «¡Feliz año!» y copas que brindan ---------- */
  if (activas.includes('anonuevo')) {
    const f = new Date(), ano = f.getMonth() === 11 ? f.getFullYear() + 1 : f.getFullYear();
    const fuegos = (dentro, n) => {
      const c = deco('an-fuegos');
      for (let i = 0; i < n; i++) {
        const b = el('i');
        b.style.cssText = `--x:${azar(8, 88).toFixed(1)}%;--y:${azar(4, 40).toFixed(1)}%;--r:${(i * 1.1 + azar(0, .5)).toFixed(2)}s;--k:${i % 4}`;
        c.append(b);
      }
      dentro.append(c);
    };
    if (movimiento) fuegos(document.body, MOVIL ? 3 : 5);
    const letrero = () => {
      const b = deco('an-banderin');
      [...`¡FELIZ ${ano}!`].forEach((ch, k) => { const i = el('i', ch === ' ' ? 'esp' : `k${k % 3}`); i.textContent = ch === ' ' ? '' : ch; b.append(i); });
      return b;
    };
    if (portada) { portada.append(letrero()); if (movimiento) fuegos(portada, MOVIL ? 2 : 4); const c = deco('an-copas grande'); c.append(sprite(9, 'grande izq'), sprite(9, 'grande der')); portada.append(c); }
    secciones.forEach((s, k) => {
      if (k % 2 && !s.classList.contains('letter-feature')) { const c = deco('an-copas'); c.append(sprite(9, 'izq'), sprite(9, 'der')); s.append(c); }
      if (s.tagName !== 'HEADER') s.append(deco(`an-serpentina${k % 2 ? ' otra' : ''}`));
    });
  }

  /* ---------- Alejandro saluda con una frase de la temporada (una vez al día) ---------- */
  const t = temporadaActual();
  if (t?.frases?.length) {
    const clave = 'dallanaTemporadaSaludo', hoy = `${t.id} ${new Date().toDateString()}`;
    const decir = (n = 0) => {
      if (leerJSON(clave, '') === hoy || (typeof esMuyTarde === 'function' && esMuyTarde())) return;
      const frase = t.frases[Math.floor(Math.random() * t.frases.length)];
      if (typeof alejandroDice === 'function' && alejandroDice(frase, `Alejandro · ${t.nombre}`)) {
        guardarJSON(clave, hoy);
        if (typeof alejandroReacciona === 'function') alejandroReacciona('saludar', 2200);
      } else if (n < 20) setTimeout(() => decir(n + 1), 6000);
    };
    setTimeout(decir, 7000);
  }
})();
