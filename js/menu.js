/* ============================================================
   MENÚ DE ACCESOS
   ============================================================ */

/* ---------- Menú de accesos: una cinta de estampillas arriba para llegar a todo sin tanto scroll ---------- */
const ATAJOS = [
  ['adviento', '🎄', 'Taller'],   // solo aparece en diciembre (la sección está oculta el resto del año)
  ['fiestaSection', '🎂', 'Hoy'],   // solo el día del cumpleaños o del aniversario (js/temporadas.js)
  ['cajitaSection', '🎁', 'Cajita'],   // desde enero: la cajita del cumplemes (js/cajita.js)
  ['musicaSection', '🎵', 'Canción'],
  ['corazonesSection', '💗', 'Corazones'],
  ['salaSection', '🎮', 'Juegos'],
  ['cineSection', '🎬', 'Cine'],
  ['recuerdoSection', '💌', 'Recuerdo'],
  ['lettersWhenSection', '📖', 'Libritos'],
  ['buzonSection', '📬', 'Buzón'],
  ['photoSection', '📷', 'Momentos'],
  ['museumSection', '🖼️', 'Museo'],
  ['cartaSection', '✉️', 'Carta']
];
(() => {
  const nav = $('atajos'), cinta = $('atajosCinta'), main = document.querySelector('main');
  if (!nav || !cinta || !main) return;
  const botones = new Map();
  function pintar() {
    cinta.replaceChildren();
    botones.clear();
    for (const [id, icono, nombre] of ATAJOS) {
      const destino = $(id);
      if (!destino || destino.closest('[hidden]')) continue;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'atajo';
      b.innerHTML = `<span class="atajo-in"><span class="atajo-icono" aria-hidden="true">${icono}</span>${nombre}</span>`;
      b.addEventListener('click', () => {
        vibrar();
        anotar(`usó el menú: ${nombre}`);
        destino.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        marcar(id);
      });
      cinta.append(b);
      botones.set(id, b);
    }
  }
  function marcar(id) {
    botones.forEach((b, k) => b.classList.toggle('activo', k === id));
    const b = botones.get(id);
    if (b && cinta.scrollWidth > cinta.clientWidth) {
      const x = b.offsetLeft - (cinta.clientWidth - b.offsetWidth) / 2;
      cinta.scrollTo({ left: x, behavior: 'smooth' });
    }
  }
  pintar();

  // aparece cuando ya pasó la portada de la página (no tapa el comienzo)
  const portada = document.querySelector('main > header');
  const mostrar = () => {
    const pasada = portada ? portada.getBoundingClientRect().bottom < 40 : scrollY > 300;
    nav.classList.toggle('visible', pasada && $('welcome')?.classList.contains('closed') !== false);
  };
  addEventListener('scroll', mostrar, { passive: true });
  addEventListener('resize', mostrar);
  mostrar();

  // la estampilla de la parte que está mirando queda marcada
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(e => { if (e.isIntersecting && botones.has(e.target.id)) marcar(e.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    botones.forEach((_, id) => { const el = $(id); if (el) io.observe(el); });
  }
})();
