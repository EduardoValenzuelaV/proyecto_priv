/* ============================================================
   LA CAJITA DEL CUMPLEMES: pasado diciembre, cada 17 se abre una cajita con una sorpresa de papá
   (título, texto y vale, en CAJITAS_CUMPLEMES de config.js). Va donde estaba el taller de adviento,
   así siempre hay algo nuevo esperándola. Guarda las abiertas en dallanaCajitas (va en el respaldo).
   ============================================================ */
(() => {
  if (esDiciembre() || typeof CAJITAS_CUMPLEMES === 'undefined' || !CAJITAS_CUMPLEMES.length || typeof mesesJuntos !== 'function') return;
  const hoy = new Date(), meses = mesesJuntos(hoy);
  if (meses < 2) return;
  const DIA = Number(FECHA_INICIO.slice(8, 10));
  const abiertas = new Set((leerJSON('dallanaCajitas', []) || []).map(Number));
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // la cajita de cada mes (desde los 3 meses); si se acaban, vuelven los vales con un mensaje de «otro mes juntos»
  const cajita = n => {
    const i = n - 3, lista = CAJITAS_CUMPLEMES;
    return i < lista.length ? lista[i] : { titulo: `${n} meses juntos`, texto: 'Otro mes contigo, mi amor. Gracias por cada día 💗', vale: lista[i % lista.length].vale };
  };
  const actual = meses >= 3 ? meses : 0;   // la que corresponde este mes (0: todavía ninguna)
  const proximo = new Date(hoy.getFullYear(), hoy.getMonth() + (hoy.getDate() >= DIA ? 1 : 0), DIA);
  const faltan = Math.ceil((proximo - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 864e5);
  const cuando = `el ${proximo.toLocaleDateString('es-CL', { day: 'numeric', month: 'long' })} · ${faltan === 1 ? 'falta 1 día' : `faltan ${faltan} días`}`;

  const sec = document.createElement('section');
  sec.className = 'cajita-feature'; sec.id = 'cajitaSection'; sec.setAttribute('aria-labelledby', 'cajitaTitulo');
  sec.innerHTML = `<span class="chapter-kicker">Cada 17, una sorpresa 🎁</span><h2 id="cajitaTitulo">La cajita del cumplemes</h2>
    <p class="cajita-sub" id="cajitaSub"></p>
    <button class="cajita-caja" id="cajitaCaja" type="button"><span class="cajita-tapa"><i></i><i></i></span><span class="cajita-cuerpo"></span></button>
    <div class="cajita-carta" id="cajitaCarta" hidden><small></small><h3></h3><p></p><span class="fiesta-vale"><small>VALE POR</small><b></b></span></div>
    <div class="cajita-historial" id="cajitaHist"></div>`;
  const ref = $('adviento');
  if (ref) ref.after(sec); else document.querySelector('main')?.prepend(sec);
  const caja = $('cajitaCaja'), carta = $('cajitaCarta'), sub = $('cajitaSub'), hist = $('cajitaHist');

  function mostrar(n) {
    const c = cajita(n);
    carta.querySelector('small').textContent = `Cumplemes ${n} · ${n} meses juntos`;
    carta.querySelector('h3').textContent = c.titulo;
    carta.querySelector('p').textContent = c.texto;
    const v = carta.querySelector('.fiesta-vale'); v.hidden = !c.vale; v.querySelector('b').textContent = c.vale || '';
    carta.hidden = false; carta.classList.remove('aparece'); void carta.offsetWidth; carta.classList.add('aparece');
  }
  function pintarHistorial() {
    const otras = [...abiertas].filter(n => n !== actual).sort((a, b) => b - a);
    hist.innerHTML = otras.length ? `<small>Tus cajitas anteriores</small>${otras.map(n => `<button type="button" data-n="${n}">🎁 ${n} meses</button>`).join('')}` : '';
    hist.querySelectorAll('button').forEach(b => b.onclick = () => { mostrar(Number(b.dataset.n)); anotar(`volvió a leer la cajita de los ${b.dataset.n} meses`); });
  }
  function pintar() {
    caja.classList.toggle('abierta', !!actual && abiertas.has(actual));
    caja.classList.toggle('bloqueada', !actual);
    caja.classList.toggle('lista', !!actual && !abiertas.has(actual));
    caja.setAttribute('aria-label', !actual ? 'La cajita todavía no se abre' : abiertas.has(actual) ? 'Volver a leer la cajita de este mes' : 'Abrir la cajita de este mes');
    sub.textContent = !actual ? `La primera cajita se abre ${cuando} ✨`
      : abiertas.has(actual) ? `La próxima se abre ${cuando} ✨`
      : `¡Llegó tu cajita de los ${actual} meses! Tócala para abrirla 💝`;
    if (actual && abiertas.has(actual) && carta.hidden) mostrar(actual);
    pintarHistorial();
  }
  caja.addEventListener('click', () => {
    if (!actual) { caja.classList.remove('sacude'); void caja.offsetWidth; caja.classList.add('sacude'); vibrar(); return; }
    if (abiertas.has(actual)) { mostrar(actual); return; }
    abiertas.add(actual); guardarJSON('dallanaCajitas', [...abiertas]);
    if (typeof marcarRespaldo === 'function') marcarRespaldo();
    caja.classList.add('abierta'); vibrar();
    if (typeof lanzarCelebracion === 'function' && movimiento) lanzarCelebracion();
    setTimeout(() => mostrar(actual), movimiento ? 650 : 0);
    if (typeof alejandroDice === 'function') setTimeout(() => alejandroDice('¡Otra cajita, mamá! 🎁 Papá la preparó con mucho cariño… ¿te gustó?', 'Alejandro 🦀'), 1600);
    notificar(`abrió la cajita de los ${actual} meses del cumplemes 🎁`, 'gift');
    pintar();
  });
  pintar();
})();
