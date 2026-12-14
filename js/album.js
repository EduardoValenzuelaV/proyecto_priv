/* ============================================================
   07 · NUESTROS MOMENTOS: álbum de fotos (HTML #album, lista ALBUM y TAPA_ALBUM en config.js).
   - La tapa de terciopelo se abre al tocarla; las hojas se pasan deslizando, tocando el borde o con ‹ ›.
   - En móvil se ve una página a la vez y cada hoja gira sobre el lomo. Si hay espacio (tablet o PC) el libro se abre
     en dos páginas y la hoja que se pasa muestra la siguiente en su reverso (copia temporal .alb-giro).
   - Tocar una foto la muestra en grande (#albVer). En la última hoja, › cierra el álbum.
   Arte: encaje de papel en assets/album/encaje.svg (propuesta/album_svg.py); tulipanes de assets/tulipanes/.
   ============================================================ */
(() => {
  const mesa = $('album'), hojasEl = $('albHojas'), tapa = $('albTapa'), libro = $('albLibro');
  if (!mesa || !hojasEl || !tapa || !libro || typeof ALBUM === 'undefined') return;
  const ENCAJE = 'assets/album/encaje.svg?v=1';
  const escapar = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // las fotos se cargan recién cuando su hoja está cerca (si no, el álbum bajaba todas de una vez)
  const foto = (src, alt) => `<img data-src="${escapar(src)}" alt="${escapar(alt)}" loading="lazy" decoding="async">`;
  const encaje = cls => `<img class="alb-encaje ${cls}" src="${ENCAJE}" alt="" aria-hidden="true" decoding="async">`;
  const ale = cls => `<span class="alb-ale-chico ${cls}" aria-hidden="true"><span class="ale-hoja"></span></span>`;
  const deco = '<i class="alb-tul t1" aria-hidden="true"></i><i class="alb-tul t2" aria-hidden="true"></i>'
    + '<i class="alb-cora c1" aria-hidden="true">♥</i><i class="alb-cora c2" aria-hidden="true">♥</i>';
  const num = k => `<span class="alb-num" aria-hidden="true">${k + 1}</span>`;
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fotoTapa = $('albTapaFoto'); if (fotoTapa && typeof TAPA_ALBUM === 'string') fotoTapa.src = TAPA_ALBUM;

  const hoy = new Date(), visible = h => !h.desde || hoy >= new Date(`${h.desde}T00:00:00`);
  const hojas = ALBUM.filter(visible).map((h, k) => {
    const palabra = `<span class="alb-palabra">${escapar(h.palabra)}</span>`;
    if (h.collage) {
      const [a, b, c] = h.collage;
      return `<div class="alb-hoja collage">${encaje('c')}
        <svg class="alb-cordel" viewBox="0 0 330 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q165 40 330 8"/></svg>
        <figure class="alb-polaroid p1">${foto(a, 'Foto nuestra')}</figure><i class="alb-pinza z1" aria-hidden="true"></i>
        ${b ? `<figure class="alb-polaroid p2">${foto(b, 'Foto nuestra')}</figure><i class="alb-pinza z2" aria-hidden="true"></i>` : ''}
        ${c ? `<figure class="alb-estampilla">${foto(c, 'Foto nuestra')}</figure><span class="alb-washi oro" aria-hidden="true"></span>` : ''}
        <i class="alb-tul t3" aria-hidden="true"></i><span class="alb-sobre" aria-hidden="true"></span>
        ${palabra}${deco}${num(k)}<span class="alb-doblez" aria-hidden="true"></span></div>`;
    }
    return `<div class="alb-hoja foto${k % 2 ? ' espejo' : ''}">${encaje('a')}${encaje('b')}
      <span class="alb-washi tul" aria-hidden="true"></span>
      <figure class="alb-foto"><i aria-hidden="true"></i>${foto(h.foto, `Foto nuestra: ${h.palabra || ''}`)}</figure>
      ${palabra}${deco}${ale('')}${num(k)}<span class="alb-doblez" aria-hidden="true"></span></div>`;
  });
  // la última hoja queda esperando el próximo recuerdo
  hojas.push(`<div class="alb-hoja final">${encaje('f')}<span class="alb-vacio" aria-hidden="true">♡</span>
    <span class="alb-palabra">continuará…</span><i class="alb-tul t1" aria-hidden="true"></i>${ale('saluda')}</div>`);
  // guardas: el papel del principio y del final del libro (solo se ven con el libro abierto en dos páginas)
  const guarda = txt => `<div class="alb-hoja guarda">${encaje('g')}<i class="alb-tul t1" aria-hidden="true"></i><span class="alb-palabra">${txt}</span></div>`;
  hojasEl.innerHTML = guarda('nuestro álbum ♡') + hojas.join('') + guarda('♡');
  const todas = [...hojasEl.children], els = todas.slice(1, -1), n = els.length;
  // cada marco toma la forma de su foto, para que se vea completa (sin recortes): la foto cabe entera en el espacio
  // del marco [ancho y alto máximos de la foto, relleno horizontal y vertical, caja original] y el marco queda centrado
  const MARCOS = { 'alb-foto': [242, 280, 20, 20, 262, 300], 'alb-estampilla': [154, 184, 16, 16, 170, 200], 'alb-polaroid': [118, 150, 16, 36, 134, 0] };
  const ajustar = im => {
    const fig = im.closest('figure'), m = fig && MARCOS[[...fig.classList].find(c => MARCOS[c])];
    if (!m || !im.naturalWidth) return;
    const [mw, mh, ph, pv, bw, bh] = m, r = im.naturalWidth / im.naturalHeight, fw = Math.min(mw, mh * r), fh = fw / r;
    fig.style.setProperty('--fw', (fw + ph).toFixed(1)); fig.style.setProperty('--fh', (fh + pv).toFixed(1));
    fig.style.setProperty('--fx', ((bw - fw - ph) / 2).toFixed(1)); fig.style.setProperty('--fy', (bh ? (bh - fh - pv) / 2 : 0).toFixed(1));
    fig.classList.add('ajustada');
  };
  hojasEl.querySelectorAll('figure img').forEach(im => { im.addEventListener('load', () => ajustar(im)); if (im.complete) ajustar(im); });
  els.forEach((e, i) => { e.style.zIndex = String(n - i); e.setAttribute('aria-label', `Hoja ${i + 1} de ${n}`); });
  // en dos páginas: [guarda | hoja 1], [hoja 2 | hoja 3]… y, si sobra un lado, la guarda del final
  const pags = [todas[0], ...els]; if (pags.length % 2) pags.push(todas[todas.length - 1]);
  const nS = pags.length / 2;

  const puntos = $('albPuntos');
  let actual = 0, s = 0, doble = false, girando = false, abierta = false, avisado = false;
  const LADOS = ['pasada', 'lejos', 'izq', 'der', 'oculta'];

  const cargarCerca = () => {
    const cerca = doble ? [-2, -1, 0, 1, 2, 3].map(d => pags[2 * s + d]) : [-1, 0, 1, 2].map(d => els[actual + d]);
    cerca.forEach(e => e?.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); }));
  };
  function pintar() {
    cargarCerca();
    const total = doble ? nS : n, en = doble ? s : actual;
    if (puntos && puntos.children.length !== total) puntos.innerHTML = '<i></i>'.repeat(total);
    puntos?.querySelectorAll('i').forEach((p, i) => p.classList.toggle('on', i === en));
    $('albAnt').disabled = en === 0;
    todas.forEach(e => e.classList.remove(...LADOS));
    if (doble) {
      todas.forEach(e => { e.classList.add('oculta'); e.inert = true; });
      [[pags[2 * s], 'izq'], [pags[2 * s + 1], 'der']].forEach(([e, lado]) => { if (e) { e.classList.remove('oculta'); e.classList.add(lado); e.inert = false; } });
      return;
    }
    els.forEach((e, i) => {
      e.classList.toggle('pasada', i < actual);
      e.classList.toggle('lejos', i > actual + 1);
      e.inert = i !== actual;
    });
  }

  // libro en dos páginas: la hoja que se pasa es una copia con dos caras (la página que se va y la que llega)
  function irDoble(paso) {
    if (girando) return;
    const ns = s + paso;
    if (ns < 0) return;
    if (ns >= nS) { cerrar(); return; }
    const adelante = paso > 0;
    const sale = pags[adelante ? 2 * s + 1 : 2 * s], queda = pags[adelante ? 2 * s : 2 * s + 1];
    const llega = pags[adelante ? 2 * ns : 2 * ns + 1];
    s = ns; pintar();
    anotar(`pasó a las páginas ${2 * s}–${2 * s + 1} del álbum`);
    if (!movimiento || !sale || !llega) return;
    // mientras gira, del lado donde aterriza se sigue viendo la página de antes
    llega.classList.add('oculta');
    if (queda) { queda.classList.remove('oculta'); queda.classList.add(adelante ? 'izq' : 'der'); }
    const cara = (e, lado, cls) => {
      const c = document.createElement('div'), k = e.cloneNode(true);
      c.className = `cara ${cls}`; k.classList.remove(...LADOS); k.classList.add(lado); k.removeAttribute('aria-label'); k.style.zIndex = '';
      c.append(k); return c;
    };
    const g = document.createElement('div');
    g.className = `alb-giro ${adelante ? 'adelante' : 'atras'}`; g.setAttribute('aria-hidden', 'true');
    g.append(cara(sale, adelante ? 'der' : 'izq', 'frente'), cara(llega, adelante ? 'izq' : 'der', 'dorso'));
    hojasEl.append(g); girando = true;
    const a = g.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${adelante ? -180 : 180}deg)` }], { duration: 950, easing: 'cubic-bezier(.45,.05,.25,1)' });
    a.onfinish = a.oncancel = () => { g.remove(); girando = false; pintar(); };
  }

  // dos páginas cuando el espacio de la sección alcanza (tablet y PC)
  const medir = () => {
    const d = (mesa.parentElement?.clientWidth || 0) >= 700;
    if (d === doble) return;
    doble = d; mesa.classList.toggle('doble', d);
    actual = 0; s = 0; pintar();
  };
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(mesa.parentElement); else medir();
  medir();

  // foto en grande
  const ver = img => {
    const d = $('albVer'); if (!d) return;
    $('albVerImg').src = img.currentSrc || img.src;
    $('albVerTxt').textContent = img.closest('.alb-hoja')?.querySelector('.alb-palabra')?.textContent || '';
    d.showModal(); anotar('miró una foto del álbum en grande');
  };
  $('albVer')?.addEventListener('click', e => { if (e.target === e.currentTarget || e.target.tagName === 'IMG') e.currentTarget.close(); });

  function abrir() {
    if (abierta) return;
    abierta = true; actual = 0; s = 0; pintar();
    mesa.classList.add('abierta');
    $('albNav').hidden = false;
    vibrar();
    if (!avisado) { avisado = true; notificar('abrió el álbum de Nuestros momentos 📖', 'camera'); }
  }
  function cerrar() {
    abierta = false;
    mesa.classList.remove('abierta');
    $('albNav').hidden = true;
    setTimeout(() => { if (!abierta) { actual = 0; s = 0; pintar(); } }, 900);
  }
  function ir(paso) {
    if (!abierta) return;
    if (doble) { irDoble(paso); return; }
    const nueva = actual + paso;
    if (nueva < 0) return;
    if (nueva >= n) { cerrar(); return; }
    actual = nueva; pintar();
    anotar(`pasó a la hoja ${actual + 1} del álbum`);
  }

  tapa.addEventListener('click', abrir);
  $('albAnt').addEventListener('click', () => ir(-1));
  $('albSig').addEventListener('click', () => ir(1));
  // deslizar o tocar el borde de la hoja
  let x0 = null, y0 = 0;
  libro.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  libro.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { ir(dx < 0 ? 1 : -1); return; }
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) return;
    if (e.target.closest?.('figure img')) return;   // tocar una foto la abre en grande (en el click, abajo)
    const r = libro.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
    if (f > .62) ir(1); else if (f < .3) ir(-1);
  });
  libro.addEventListener('pointercancel', () => { x0 = null; });
  libro.addEventListener('click', e => { const img = e.target.closest?.('figure img'); if (img && abierta) ver(img); });
  pintar();
})();
