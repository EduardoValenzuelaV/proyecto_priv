/* ============================================================
   PANTALLA DE CARGA: los corazones se llenan según lo que va cargando
   ============================================================ */
(() => {
  const carga = $('carga'); if (!carga) return;
  const corazones = [...document.querySelectorAll('#cargaBarra i')];
  const inicio = performance.now();
  let progreso = 0, terminado = false;
  const pintar = frac => {
    progreso = Math.max(progreso, frac);
    const n = Math.round(progreso * corazones.length);
    corazones.forEach((c, k) => c.classList.toggle('llena', k < n));
  };
  const imagenes = [...document.images];
  const contar = () => {
    if (terminado) return;
    const listas = imagenes.filter(im => im.complete).length;
    pintar(.15 + .75 * (imagenes.length ? listas / imagenes.length : 1));
  };
  imagenes.forEach(im => { if (!im.complete) { im.addEventListener('load', contar, { once: true }); im.addEventListener('error', contar, { once: true }); } });
  contar();
  const terminar = () => {
    if (terminado) return;
    terminado = true;
    pintar(1);
    // se queda al menos un ratito para que se vea a Alejandro corriendo
    const espera = Math.max(0, 1100 - (performance.now() - inicio));
    setTimeout(() => { carga.classList.add('lista'); setTimeout(() => carga.remove(), 600); }, espera + 250);
  };
  const listo = () => (document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve()).then(terminar);
  if (document.readyState === 'complete') listo();
  else addEventListener('load', listo, { once: true });
  setTimeout(terminar, 6000);   // por si alguna imagen nunca termina (sin internet)
})();

/* ============================================================
   CAMBIO DE DÍA SIN RECARGAR: a medianoche se vacían los corazones y cuenta el día nuevo
   ============================================================ */
let diaActual = hoyLocal();
setInterval(() => {
  const hoy = hoyLocal();
  if (document.visibilityState === 'visible') registrarDia();   // solo si la está mirando (una pestaña olvidada no cuenta como visita)
  if (hoy === diaActual) return;
  diaActual = hoy;
  actualizarProgreso();
  actualizarContador();
}, 30000);

/* ============================================================
   INICIALIZACIÓN
   ============================================================ */
recuperarDesdeEnlace();
setTimeout(enviarRespaldo, 15000);
// también al volver a una pestaña que quedó abierta (si no, el resumen diario no saldría nunca)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(enviarRespaldo, 15000); });
actualizarContador();
if (document.visibilityState === 'visible') registrarDia();
actualizarProgreso();
if (!$('welcome')) saludoAlejandro();
estadoAlejandro();
pintarSobre();
programarPaseo();
actualizarBotonFavoritos();
renderContenido();
setInterval(actualizarContador, 30000);
pintarPostal();
setInterval(pintarPostal, 600000);
if (!$('welcome')) setTimeout(escribirNombre, 400);

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
