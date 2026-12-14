/* ============================================================
   RENDIMIENTO: lo que no se ve no se anima.
   - Cada sección congela sus animaciones (luces, dragones, stickers que se mecen…) cuando sale de la pantalla
     y las retoma al volver: el celular solo mueve lo que ella está mirando.
   - Con una ventana abierta (carta, librito, taller 3D…) se congela todo lo de atrás: el cielo, el confeti,
     los destellos y los corazones, así la ventana (y el 3D) tienen el procesador para ellos.
   Usa la clase .fuera-de-vista (en Dallana.css).
   ============================================================ */
(() => {
  // el sobre de la portada, una vez abierto, queda escondido: sus animaciones (destellos, polaroid, sello…) se congelan.
  // body.con-portada reemplaza a un body:has(), que obligaba a revisar toda la página con cada cambio
  const sobre = document.getElementById('welcome');
  if (sobre) { const cerrado = () => { const c = sobre.classList.contains('closed');
      document.body.classList.toggle('con-portada', !c); sobre.classList.toggle('fuera-de-vista', c && !sobre.classList.contains('opening')); };
    cerrado(); new MutationObserver(cerrado).observe(sobre, { attributes: true, attributeFilter: ['class'] }); }
  if (!('IntersectionObserver' in window)) return;
  const secciones = [...document.querySelectorAll('main>header, main>section')];
  const fondos = () => document.querySelectorAll('#cielo, #heartDrift, .nav-nieve, .nav-nieve-fondo, .nav-paisaje, .hw-cielo, .sv-petalos, .an-fuegos, .cp-confeti');
  const enPantalla = new WeakMap();
  let conVentana = false;
  const aplicar = el => el.classList.toggle('fuera-de-vista', conVentana || enPantalla.get(el) === false);
  const io = new IntersectionObserver(es => es.forEach(e => { enPantalla.set(e.target, e.isIntersecting); aplicar(e.target); }), { rootMargin: '200px 0px' });
  secciones.forEach(s => io.observe(s));
  const revisar = () => {
    const v = !!document.querySelector('dialog[open]');
    if (v === conVentana) return;
    conVentana = v; secciones.forEach(aplicar); fondos().forEach(aplicar);
  };
  new MutationObserver(revisar).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
})();
