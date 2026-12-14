/* ============================================================
   CINE ALEJANDRO (sección 03): los recuerdos pixel en cartelera.
   - Los de HITOS_PIXEL (base.js) están siempre en cartelera; los dibujos del taller de adviento (TALLER, tipo 'escena')
     se estrenan cuando se abre su puertita (taller.js avisa con el evento 'taller-abierta').
   - Tocar un afiche: el telón se cierra, cambia la película y se vuelve a abrir; ‹ › pasan a la anterior o la siguiente.
   - Guarda: dallanaCineVistas (películas ya vistas; los estrenos del taller sin ver llevan la cinta «¡ESTRENO!»).
   Arte: propuesta/cine.py (letrero, butacas, cabritas y afiches en assets/pixel/cine/).
   ============================================================ */
(() => {
  const cine = $('cine'), lista = $('cineCartelera'), escenario = $('cineEscenario'), peli = $('cinePeli');
  if (!cine || !lista || !escenario || !peli) return;
  const lento = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sinVersion = r => r.split('?')[0];
  const afiche = r => `assets/pixel/cine/${sinVersion(r).split('/').pop().replace(/\.gif$/, '')}.png?v=1`;
  const vistas = leerSet('dallanaCineVistas');
  const ale = cine.querySelector('.cine-ale');
  let pelis = [], actual = -1, abierto = false, turno = 0, poseTimer = 0;

  function armar() {
    const abiertas = leerSet('dallanaTaller');
    const todas = HITOS_PIXEL.map(h => ({ id: sinVersion(h.imagen), titulo: h.titulo, imagen: h.imagen, frase: h.frase }));
    const ya = new Set(todas.map(p => p.id));
    (typeof TALLER === 'undefined' ? [] : TALLER).forEach((d, i) => {
      if (d.tipo !== 'escena' || ya.has(sinVersion(d.escena))) return;
      ya.add(sinVersion(d.escena));
      const estreno = abiertas.has(String(i + 1));
      if (!estreno && !esDiciembre()) return;   // fuera de diciembre el taller no está: solo quedan los ya estrenados
      todas.push({ id: sinVersion(d.escena), titulo: d.titulo, imagen: d.escena, frase: d.texto, dia: i + 1, bloqueada: !estreno });
    });
    return todas.map((p, k) => ({ ...p, n: k + 1 }));
  }

  const dosCifras = n => String(n).padStart(2, '0');
  function pintar() {
    lista.replaceChildren(...pelis.map((p, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'listitem');
      b.className = 'cine-afiche' + (p.bloqueada ? ' bloqueada' : '') + (k === actual ? ' activo' : '');
      b.style.setProperty('--r', `${[-2.4, 1.8, -1.2, 2.6, -2, 1.2][k % 6]}deg`);
      const img = new Image(); img.className = 'cine-afiche-img'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.src = afiche(p.imagen); img.onerror = () => { img.onerror = null; img.src = p.imagen; };
      const marco = document.createElement('span'); marco.className = 'cine-afiche-marco'; marco.append(img);
      if (p.dia && !p.bloqueada && !vistas.has(p.id)) marco.insertAdjacentHTML('beforeend', '<span class="cine-cinta">¡Estreno!</span>');
      const titulo = document.createElement('b'); titulo.textContent = p.bloqueada ? 'Próximamente' : p.titulo;
      const pie = document.createElement('small');
      pie.textContent = p.bloqueada ? `Abre la puertita ${p.dia} 🎄` : p.dia ? `Del taller · puertita ${p.dia}` : `Función ${dosCifras(p.n)}`;
      b.append(marco, titulo, pie);
      b.setAttribute('aria-label', p.bloqueada ? `Próximamente: se estrena al abrir la puertita ${p.dia} del taller` : `Ver «${p.titulo}»`);
      b.addEventListener('click', () => elegir(k, b));
      return b;
    }));
  }

  function pose(fila, ms, despues) {
    if (!ale) return;
    clearTimeout(poseTimer); ale.style.setProperty('--fila', fila);
    if (ms) poseTimer = setTimeout(() => ale.style.setProperty('--fila', despues), ms);
  }

  function cartel(sub, titulo) { $('cineCartelSub').textContent = sub; $('cineCartel').textContent = titulo; }

  function elegir(k, boton) {
    const p = pelis[k]; if (!p) return;
    if (p.bloqueada) {
      cartel('Próximamente', `Puertita ${p.dia} del taller`);
      if (boton && lento()) { boton.classList.remove('sacude'); void boton.offsetWidth; boton.classList.add('sacude'); }
      return;
    }
    if (k === actual && abierto) return;
    const r = escenario.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) escenario.scrollIntoView({ behavior: lento() ? 'smooth' : 'auto', block: 'center' });
    vibrar();
    const t = ++turno;
    cartel('Hoy en función', p.titulo);
    const proyectar = () => {
      if (t !== turno) return;
      actual = k; abierto = true;
      peli.src = p.imagen; peli.alt = p.titulo; peli.hidden = false;
      $('cineFuncion').textContent = `Función ${dosCifras(p.n)} · Sala de mamá · Asiento junto a papá`;
      $('cineFrase').textContent = p.frase || 'Una función especial, solo para ti ♥';
      $('cineBoleto').hidden = false;
      escenario.classList.add('abierto');
      $('cineAbrir').hidden = true;
      pose(1, 1800, 8);
      if (!vistas.has(p.id)) { vistas.add(p.id); guardarSet('dallanaCineVistas', vistas); }
      pintar();
      notificar(`vio en el Cine Alejandro «${p.titulo}»`, 'clapper');
    };
    if (abierto) { escenario.classList.remove('abierto'); setTimeout(proyectar, lento() ? 750 : 0); }
    else proyectar();
  }

  const disponibles = () => pelis.map((p, k) => (p.bloqueada ? -1 : k)).filter(k => k >= 0);
  function mover(paso) {
    const d = disponibles(); if (!d.length) return;
    const i = d.indexOf(actual);
    elegir(d[(i < 0 ? 0 : i + paso + d.length) % d.length]);
  }

  // la primera función: un estreno que no haya visto, o una al azar
  function destacada() {
    const d = disponibles(), nueva = d.find(k => pelis[k].dia && !vistas.has(pelis[k].id));
    return nueva ?? d[Math.floor(Math.random() * d.length)];
  }

  pelis = armar(); pintar();
  let proxima = destacada();
  if (pelis[proxima]) cartel(pelis[proxima].dia && !vistas.has(pelis[proxima].id) ? '¡Estreno!' : 'Hoy en función', pelis[proxima].titulo);
  pose(6);
  $('cineAbrir').addEventListener('click', () => elegir(proxima));
  $('cineAnt').addEventListener('click', () => (abierto ? mover(-1) : elegir(proxima)));
  $('cineSig').addEventListener('click', () => (abierto ? mover(1) : elegir(proxima)));
  document.addEventListener('taller-abierta', () => {
    const id = pelis[actual]?.id;
    pelis = armar(); actual = pelis.findIndex(p => p.id === id); pintar();
    if (!abierto) { proxima = destacada(); if (pelis[proxima]) cartel('¡Estreno!', pelis[proxima].titulo); }
  });
})();
