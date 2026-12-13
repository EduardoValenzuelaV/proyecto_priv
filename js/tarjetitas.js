/* ============================================================
   03 · UN RECUERDO PARA TI — el mazo de tarjetitas
   - «Regálame una sonrisa» bota la tarjetita leída hacia un lado y da vuelta la siguiente del mazo;
     el mensaje aparece palabra por palabra. Todo con transform/opacity (liviano en el celular).
   - Cada tipo de mensaje tiene su papel: para reírte (post-it), tiernito (rosado), recién escrito (cuaderno), de nosotros (kraft).
   - Se puede deslizar la tarjetita con el dedo, tocarla dos veces para guardarla (sale el timbre «♥ guardada»)
     y reaccionar con 😂 🥹 😍 (a Eduardo le llega por ntfy cuál le gustó).
   - Con «reducir movimiento» cambia sin animaciones.
   ============================================================ */
(() => {
  const paper = $('paper'), mazo = $('mazo'), reac = $('reacciones'), btn = $('random'), favBtn = $('favorite');
  if (!paper || !mazo || !btn) return;
  const mueve = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GIRO = 'rotate(-.6deg)';

  // tipo de cada mensaje según su lugar en RESPALDO (config.js): 15 para reírse, 34 tiernitos, 16 nuevos y los de ustedes
  const TIPOS = { risa: '😂 Para reírte', tierno: '💗 Tiernito', nuevo: '✏️ Recién escrito', nosotros: '🌙 De nosotros' };
  const tipoDe = id => { const n = parseInt(String(id).replace('offline-', ''), 10) - 1; if (!(n >= 0)) return '';
    return n < 15 ? 'risa' : n < 49 ? 'tierno' : n < 65 ? 'nuevo' : 'nosotros'; };

  // el mensaje aparece palabra por palabra (respeta los resaltes de colores)
  function palabras(el) {
    let i = 0;
    const envolver = nodo => { for (const n of [...nodo.childNodes]) {
      if (n.nodeType === 3) { const f = document.createDocumentFragment();
        for (const w of n.data.split(/(\s+)/)) { if (!w) continue; if (/^\s+$/.test(w)) { f.append(w); continue; }
          const s = document.createElement('span'); s.className = 'palabra'; s.style.setProperty('--i', i++); s.textContent = w; f.append(s); }
        n.replaceWith(f); }
      else if (n.nodeType === 1) envolver(n); } };
    envolver(el);
  }

  const REAC = leerJSON('dallanaReacciones', {});
  function pintarReac() {
    if (!reac) return;
    reac.hidden = !currentId;
    reac.querySelectorAll('button').forEach(b => b.classList.toggle('elegida', REAC[currentId] === b.dataset.r));
  }

  // después de cada mostrar(): papel según el tipo, etiqueta, timbre de guardada, palabras y reacciones
  const mostrarBase = window.mostrar;
  let animarTexto = false;
  window.mostrar = function (d, label = 'Un mensaje para ti') {
    mostrarBase(d, label);
    const tipo = tipoDe(currentId);
    paper.dataset.tipo = tipo;
    const tag = $('tag'); if (tag && label === 'Un mensaje para ti' && tipo) tag.textContent = TIPOS[tipo];
    paper.classList.toggle('es-favorita', favorites.has(currentId));
    if (animarTexto && mueve()) { const msg = $('message'); if (msg) palabras(msg); }
    animarTexto = false;
    pintarReac();
  };

  // la tarjetita leída sale volando y la siguiente del mazo se da vuelta
  let ocupado = false;
  async function cambiar(hacer, dir = -1) {
    if (!mueve() || ocupado) { animarTexto = false; if (!ocupado) paper.classList.remove('boca-abajo'); hacer(); return; }
    ocupado = true;
    try {
      const yaHabia = !paper.classList.contains('boca-abajo');
      if (yaHabia) {
        const r = paper.getBoundingClientRect(), m = mazo.getBoundingClientRect();
        const copia = paper.cloneNode(true); copia.removeAttribute('id'); copia.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
        copia.classList.remove('new'); copia.classList.add('paper-sale'); copia.setAttribute('aria-hidden', 'true');
        Object.assign(copia.style, { position: 'absolute', left: `${r.left - m.left}px`, top: `${r.top - m.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0' });
        mazo.append(copia);
        copia.animate([{ transform: GIRO, opacity: 1 }, { transform: `translate(${dir * 120}%, -24px) rotate(${dir * 24}deg)`, opacity: 0 }],
          { duration: 560, easing: 'cubic-bezier(.45,0,.7,.4)' }).finished.then(() => copia.remove(), () => copia.remove());
        paper.classList.add('boca-abajo');
      }
      paper.classList.add('volteando');
      await paper.animate([{ transform: `perspective(1100px) ${GIRO}` }, { transform: `perspective(1100px) ${GIRO} translateY(-12px) rotateY(90deg) scale(1.04)` }],
        { duration: 240, delay: yaHabia ? 160 : 0, easing: 'cubic-bezier(.5,0,.8,.3)', fill: 'backwards' }).finished;
      animarTexto = true; hacer();
      paper.classList.remove('boca-abajo');
      await paper.animate([{ transform: `perspective(1100px) ${GIRO} translateY(-12px) rotateY(-90deg) scale(1.04)` }, { transform: `perspective(1100px) ${GIRO}` }],
        { duration: 460, easing: 'cubic-bezier(.2,1.35,.45,1)' }).finished;
    } catch { paper.classList.remove('boca-abajo'); }
    ocupado = false;
    setTimeout(() => paper.classList.remove('volteando'), 500);
  }

  // «Regálame una sonrisa» y «Mi mensaje de hoy» pasan por el mazo
  const pedirOriginal = btn.onclick;
  btn.onclick = () => cambiar(() => pedirOriginal?.());
  const daily = $('daily'), dailyOriginal = daily?.onclick;
  if (daily && dailyOriginal) daily.onclick = () => cambiar(() => dailyOriginal());

  // al empezar, la primera tarjetita está boca abajo: se abre tocándola
  if (!currentId) paper.classList.add('boca-abajo');

  // timbre «♥ guardada» al guardar en favoritos
  const favOriginal = favBtn?.onclick;
  if (favBtn && favOriginal) favBtn.onclick = () => {
    favOriginal();
    const es = favorites.has(currentId);
    paper.classList.toggle('es-favorita', es);
    if (es && mueve()) { paper.classList.remove('sellando'); void paper.offsetWidth; paper.classList.add('sellando'); setTimeout(() => paper.classList.remove('sellando'), 700); }
  };

  // deslizar con el dedo (a cualquier lado) = otra sonrisa; tocar dos veces = guardar
  let x0 = null, y0 = 0, dx = 0, tUltimo = 0;
  paper.addEventListener('pointerdown', e => { if (ocupado || (e.pointerType === 'mouse' && e.button)) return; x0 = e.clientX; y0 = e.clientY; dx = 0; });
  paper.addEventListener('pointermove', e => {
    if (x0 === null) return;
    const mx = e.clientX - x0, my = e.clientY - y0;
    if (!dx && Math.abs(my) > 12 && Math.abs(my) > Math.abs(mx)) { x0 = null; return; }   // es scroll
    if (Math.abs(mx) > 8) { dx = mx; paper.style.transform = `${GIRO} translateX(${mx}px) rotate(${mx / 28}deg)`; }
  });
  const soltar = () => {
    if (x0 === null) return;
    x0 = null; const d = dx; dx = 0; paper.style.transform = '';
    if (Math.abs(d) > 70) { cambiar(() => pedirOriginal?.(), Math.sign(d)); return; }
    if (Math.abs(d) > 8) return;
    // un toque: boca abajo → se abre; dos toques seguidos → guardar
    if (paper.classList.contains('boca-abajo')) { btn.click(); return; }
    const ahora = performance.now();
    if (ahora - tUltimo < 330) { tUltimo = 0; if (currentId && !favorites.has(currentId)) favBtn?.click(); }
    else tUltimo = ahora;
  };
  paper.addEventListener('pointerup', soltar);
  paper.addEventListener('pointercancel', () => { x0 = null; dx = 0; paper.style.transform = ''; });

  // reacciones: quedan guardadas en la tarjetita y le avisan a Eduardo
  reac?.addEventListener('click', e => {
    const b = e.target.closest('button[data-r]'); if (!b || !currentId) return;
    const r = b.dataset.r, antes = REAC[currentId];
    REAC[currentId] = r; guardarJSON('dallanaReacciones', REAC); pintarReac();
    navigator.vibrate?.(10);
    if (mueve()) for (let i = 0; i < 5; i++) { const f = document.createElement('span'); f.className = 'reac-flota'; f.textContent = r; f.setAttribute('aria-hidden', 'true');
      f.style.setProperty('--dx', `${Math.round((Math.random() - .5) * 70)}px`); f.style.animationDelay = `${i * 70}ms`; b.append(f); setTimeout(() => f.remove(), 1300); }
    if (antes !== r) notificar(`reaccionó ${r} a la sonrisa: «${String(currentMensaje || '').slice(0, 110)}»`, 'smile');
  });
})();
