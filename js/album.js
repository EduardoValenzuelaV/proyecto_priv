/* ============================================================
   07 · NUESTROS MOMENTOS: álbum de fotos (HTML #album, lista ALBUM y TAPA_ALBUM en config.js).
   - La tapa de terciopelo se abre al tocarla; las hojas se pasan deslizando, tocando el borde o con ‹ ›.
   - Cada hoja gira sobre el lomo (transform 3D); en la última, › cierra el álbum.
   Arte: encaje de papel en assets/album/encaje.svg (propuesta/album_svg.py); tulipanes de assets/tulipanes/.
   ============================================================ */
(() => {
  const mesa = $('album'), hojasEl = $('albHojas'), tapa = $('albTapa'), libro = $('albLibro');
  if (!mesa || !hojasEl || !tapa || !libro || typeof ALBUM === 'undefined') return;
  const ENCAJE = 'assets/album/encaje.svg?v=1';
  const escapar = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const foto = (src, alt) => `<img src="${escapar(src)}" alt="${escapar(alt)}" loading="lazy" decoding="async">`;
  const encaje = cls => `<img class="alb-encaje ${cls}" src="${ENCAJE}" alt="" aria-hidden="true" decoding="async">`;
  const ale = cls => `<span class="alb-ale-chico ${cls}" aria-hidden="true"><span class="ale-hoja"></span></span>`;
  const deco = '<i class="alb-tul t1" aria-hidden="true"></i><i class="alb-tul t2" aria-hidden="true"></i>'
    + '<i class="alb-cora c1" aria-hidden="true">♥</i><i class="alb-cora c2" aria-hidden="true">♥</i>';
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
        ${palabra}${deco}<span class="alb-doblez" aria-hidden="true"></span></div>`;
    }
    return `<div class="alb-hoja foto${k % 2 ? ' espejo' : ''}">${encaje('a')}${encaje('b')}
      <span class="alb-washi tul" aria-hidden="true"></span>
      <figure class="alb-foto"><i aria-hidden="true"></i>${foto(h.foto, `Foto nuestra: ${h.palabra || ''}`)}</figure>
      ${palabra}${deco}${ale('')}<span class="alb-doblez" aria-hidden="true"></span></div>`;
  });
  // la última hoja queda esperando el próximo recuerdo
  hojas.push(`<div class="alb-hoja final">${encaje('f')}<span class="alb-vacio" aria-hidden="true">♡</span>
    <span class="alb-palabra">continuará…</span><i class="alb-tul t1" aria-hidden="true"></i>${ale('saluda')}</div>`);
  hojasEl.innerHTML = hojas.join('');
  const els = [...hojasEl.children], n = els.length;
  els.forEach((e, i) => { e.style.zIndex = String(n - i); e.setAttribute('aria-label', `Hoja ${i + 1} de ${n}`); });

  const puntos = $('albPuntos');
  if (puntos) puntos.innerHTML = els.map(() => '<i></i>').join('');
  let actual = 0, abierta = false, avisado = false;

  function pintar() {
    els.forEach((e, i) => {
      e.classList.toggle('pasada', i < actual);
      e.classList.toggle('lejos', i > actual + 1);
      e.inert = i !== actual;
    });
    puntos?.querySelectorAll('i').forEach((p, i) => p.classList.toggle('on', i === actual));
    $('albAnt').disabled = actual === 0;
  }

  function abrir() {
    if (abierta) return;
    abierta = true; actual = 0; pintar();
    mesa.classList.add('abierta');
    $('albNav').hidden = false;
    vibrar();
    if (!avisado) { avisado = true; notificar('abrió el álbum de Nuestros momentos 📖', 'camera'); }
  }
  function cerrar() {
    abierta = false;
    mesa.classList.remove('abierta');
    $('albNav').hidden = true;
    setTimeout(() => { if (!abierta) { actual = 0; pintar(); } }, 900);
  }
  function ir(paso) {
    if (!abierta) return;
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
    const r = libro.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
    if (f > .62) ir(1); else if (f < .3) ir(-1);
  });
  libro.addEventListener('pointercancel', () => { x0 = null; });
  pintar();
})();
