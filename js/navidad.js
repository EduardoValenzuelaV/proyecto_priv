/* ============================================================
   NAVIDAD (todo diciembre, ver esDiciembre en base.js)
   Nieve, guirnaldas con luces, lazos y acebo en las secciones, pino en la portada
   y el calendario de adviento con una puertita por día (ADVIENTO en config.js).
   Los disfraces navideños de Alejandro van aparte, en alejandro.js (hasta el 14 de enero).
   ============================================================ */
(() => {
  if (!esDiciembre()) return;
  document.body.classList.add('navidad');
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ---------- nieve que cae ---------- */
  if (movimiento) {
    const nieve = el('div', 'nav-nieve'); nieve.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 26; i++) {
      const c = el('i');
      c.style.cssText = `--x:${Math.random() * 100}%;--t:${2.5 + Math.random() * 3.5}px;--d:${7 + Math.random() * 9}s;--r:${-Math.random() * 16}s;--v:${(Math.random() - .5) * 80}px`;
      nieve.append(c);
    }
    document.body.append(nieve);

    // nieve de fondo: copos grandes y chicos (algunos con forma de cristal) que caen detrás de las secciones
    // y también sobre el mantel de la portada; se mecen de lado a lado mientras bajan
    const fondo = (n, cls) => {
      const capa = el('div', cls); capa.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < n; i++) {
        const c = el('i');
        const cerca = Math.random() < .3;   // los de «cerca» son más grandes, rápidos y nítidos
        const t = cerca ? 7 + Math.random() * 7 : 3 + Math.random() * 4;
        c.style.cssText = `--x:${Math.random() * 100}%;--t:${t}px;--d:${(cerca ? 9 : 14) + Math.random() * 10}s;--r:${-Math.random() * 24}s;`
          + `--m:${(cerca ? 18 : 10) + Math.random() * 20}px;--md:${2.5 + Math.random() * 3}s;--o:${cerca ? .95 : .6 + Math.random() * .25}`;
        if (Math.random() < .25) c.className = 'cristal';
        capa.append(c);
      }
      return capa;
    };
    document.body.append(fondo(70, 'nav-nieve-fondo'));
    $('welcome')?.prepend(fondo(40, 'nav-nieve-fondo nav-nieve-fondo--portada'));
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

  /* ---------- calendario de adviento ---------- */
  const sec = $('adviento'), grid = $('advientoGrid');
  if (!sec || !grid || !Array.isArray(ADVIENTO) || !ADVIENTO.length) return;
  sec.hidden = false;
  const COLOR_PUERTA = ['#b0243a', '#2f6b4f', '#3d72c4', '#c8962f', '#d1343f', '#1f4c38'];
  const abiertas = leerSet('dallanaAdviento');
  const hoy = () => { const f = new Date(); return f.getMonth() === 11 ? f.getDate() : 25; };   // ?navidad=1 fuera de diciembre: todo abierto
  const pie = $('advientoPie');
  let pieTimer = 0;
  const decir = texto => {
    if (!pie) return;
    pie.textContent = texto;
    clearTimeout(pieTimer);
    pieTimer = setTimeout(() => { pie.textContent = 'El duende Alejandro cuida tus regalitos'; }, 4500);
  };

  function pintar() {
    grid.replaceChildren();
    const d0 = hoy();
    ADVIENTO.slice(0, 24).forEach((p, i) => {
      const n = i + 1;
      const b = el('button', 'adv-dia');
      b.type = 'button';
      if (n === 24) b.classList.add('d24');
      if (abiertas.has(String(n))) {
        b.classList.add('abierto');
        b.innerHTML = `<small>${n}</small><span class="adv-icono">${p.icono || '🎁'}</span>`;
        b.setAttribute('aria-label', `Día ${n}: ${p.titulo || 'sorpresa'} (ya abierta)`);
      } else {
        if (n > d0) b.classList.add('cerrada');
        if (n === d0) b.classList.add('hoy');
        b.style.setProperty('--c', COLOR_PUERTA[n % COLOR_PUERTA.length]);
        b.innerHTML = `<b>${n === 24 ? '24 · Nochebuena' : n}</b>${n === d0 ? '<span>¡Ábreme hoy!</span>' : ''}`;
        b.setAttribute('aria-label', n > d0 ? `Día ${n}: todavía no se puede abrir` : `Abrir la puertita del día ${n}`);
      }
      b.addEventListener('click', () => tocar(n));
      grid.append(b);
    });
  }

  function tocar(n) {
    if (typeof ADVIENTO_EN_PAUSA !== 'undefined' && ADVIENTO_EN_PAUSA) { enPausa(n); return; }
    const faltan = n - hoy();
    if (faltan > 0) {
      vibrar();
      decir(faltan === 1 ? '¡Esa se abre mañana, mamá! 🎁' : `¡Todavía no, mamá! Faltan ${faltan} días para esa puertita 🎁`);
      const b = grid.children[n - 1];
      if (b && movimiento) { b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude'); }
      return;
    }
    const nueva = !abiertas.has(String(n));
    if (nueva) {
      abiertas.add(String(n)); guardarSet('dallanaAdviento', abiertas);
      marcarRespaldo();
      notificar(`abrió la puertita ${n} del calendario de adviento 🎄`, 'christmas_tree');
    } else anotar(`volvió a abrir la puertita ${n} del adviento`);
    abrir(n, nueva);
    pintar();
  }

  // calendario en pausa (ADVIENTO_EN_PAUSA en config.js): cualquier puertita muestra el aviso de Eduardo
  function enPausa(n) {
    const dlg = $('advientoDialog'); if (!dlg) return;
    $('advientoDiaKicker').textContent = `Día ${n} · Adviento`;
    $('advientoIcono').textContent = '🛠️';
    $('advientoDiaTitulo').textContent = 'Un momentito ✨';
    const cuerpo = $('advientoCuerpo');
    cuerpo.replaceChildren();
    const q = el('p', ''); q.textContent = ADVIENTO_MENSAJE_PAUSA; cuerpo.append(q);
    if (!dlg.open) dlg.showModal();
    anotar(`tocó la puertita ${n} del adviento (calendario en pausa)`);
  }

  function abrir(n, nueva) {
    const p = ADVIENTO[n - 1]; if (!p) return;
    const dlg = $('advientoDialog'); if (!dlg) return;
    $('advientoDiaKicker').textContent = `Día ${n} · Adviento`;
    $('advientoIcono').textContent = p.icono || '🎁';
    $('advientoDiaTitulo').textContent = p.titulo || 'Una sorpresita';
    const cuerpo = $('advientoCuerpo');
    cuerpo.replaceChildren();
    const parrafos = (t, padre = cuerpo) => String(t || '').trim().split(/\n\s*\n/).forEach(x => { const q = el('p', ''); q.textContent = x; padre.append(q); });
    if (p.tipo === 'vale') {
      const v = el('div', 'adv-vale');
      v.append(el('span', 'adv-vale-titulo', 'Vale por'));
      parrafos(p.texto, v);
      v.append(el('span', 'adv-vale-pie', `Canjeable con Eduardo · Nº ${String(n).padStart(2, '0')}`));
      cuerpo.append(v);
    } else {
      if (p.tipo === 'foto' && p.foto) {
        const f = el('figure', 'adv-foto');
        const img = el('img'); img.src = p.foto; img.alt = p.titulo || 'Una foto nuestra'; img.decoding = 'async';
        f.append(img); cuerpo.append(f);
      }
      parrafos(p.texto);
      if (p.firma) { const f = el('p', 'adv-firma'); f.textContent = p.firma; cuerpo.append(f); }
      if (p.tipo === 'cancion' && PLAYLIST[p.cancion]) {
        const b = el('button', 'btn adv-accion'); b.type = 'button';
        b.textContent = `▶ Escuchar «${PLAYLIST[p.cancion].nombre.split(' - ').pop().replace(/\s*\(.*$/, '')}»`;
        b.onclick = () => {
          dlg.close();
          actualizarPista(p.cancion, true);
          $('musicaSection')?.scrollIntoView({ behavior: movimiento ? 'smooth' : 'auto', block: 'start' });
          anotar(`puso la canción de la puertita ${n} del adviento`);
        };
        cuerpo.append(b);
      }
      if (p.tipo === 'pregunta') {
        const b = el('button', 'btn adv-accion'); b.type = 'button';
        b.textContent = 'Contestarle a papá 💌';
        b.onclick = () => { dlg.close(); abrirParaPapa(); };
        cuerpo.append(b);
      }
    }
    if (!dlg.open) dlg.showModal();
    if (nueva && n === 24 && typeof lanzarCelebracion === 'function') lanzarCelebracion();
  }

  pintar();
  // a medianoche aparece la puertita nueva sin recargar
  let ultimoDia = hoy();
  setInterval(() => { if (hoy() !== ultimoDia) { ultimoDia = hoy(); pintar(); } }, 60000);
})();
