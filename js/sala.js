/* ============================================================
   04 · SALA DE JUEGOS: todos los minijuegos juntos, para jugarlos las veces que quiera.
   - «Atrapa corazones» abre su propio diálogo (js/juego.js escucha el evento 'abrir-corazones'); muestra su récord.
   - Cada maquinita cuenta sus victorias en la sala (dallanaSalaVictorias, va en el respaldo).
   - «Carrera a Nochebuena» es solo de la sala (JUEGOS_TALLER.carrera), siempre disponible.
   - Los del taller (JUEGOS_TALLER, js/taller-juegos.js) salen de TALLER en config.js: uno por juego y nivel.
     En diciembre cada uno se desbloquea al abrir su puertita (así no se adelantan sorpresas);
     fuera de diciembre están todos. Jugar aquí no da stickers: esos se ganan en el taller.
   ============================================================ */
(() => {
  const caja = $('salaMaquinas'), dlg = $('salaDialog'), zona = $('salaJuego'), titulo = $('salaJuegoTitulo');
  if (!caja || !dlg || !zona) return;
  const ICONOS = { cerezas: '🍬', regalos: '🎁', trineo: '🛷', memorice: '🃏', arbol: '🎄' };
  const COLORES = ['#e8505a', '#4aa3df', '#57b36b', '#f0a83c', '#9a72bd', '#e86fa6', '#3fb5a8'];
  let detener = null;
  const victorias = () => leerJSON('dallanaSalaVictorias', {}) || {};

  function lista() {
    const abiertas = leerSet('dallanaTaller'), ganados = leerSet('dallanaTallerJuegos'), vistos = new Set();
    const out = [{ id: 'corazones', titulo: 'Atrapa corazones', icono: '💗', record: Number(leerJSON('dallanaRecordJuego', 0)) || 0 }], v = victorias();
    // juego propio de la sala (no viene del taller): siempre disponible
    out.push({ id: 'carrera', titulo: 'Carrera a Nochebuena', icono: '🏖️', p: { juego: 'carrera' }, victorias: v.carrera || 0 });
    (typeof TALLER === 'undefined' ? [] : TALLER).forEach((p, i) => {
      const clave = p.juego + (p.dificil ? '+' : '');
      if (p.tipo !== 'juego' || vistos.has(clave)) return;
      vistos.add(clave);
      out.push({ id: clave, p, dia: i + 1, titulo: p.titulo, icono: ICONOS[p.juego] || '🎮',
        bloqueado: esDiciembre() && !abiertas.has(String(i + 1)), ganado: ganados.has(String(i + 1)), victorias: v[clave] || 0 });
    });
    return out;
  }

  const PORTADA = { corazones: 'corazones', carrera: 'carrera', 'cerezas': 'turrones', 'cerezas+': 'turrones2', regalos: 'regalos', trineo: 'trineo', memorice: 'memorice', arbol: 'arbol' };
  const corto = t => String(t).replace(/\s*\(nivel 2\)/i, '');
  function maquina(j, k) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sala-maquina' + (j.bloqueado ? ' bloqueada' : '');
    b.style.setProperty('--c', COLORES[k % COLORES.length]);
    b.innerHTML = '<span class="sala-marquesina"><b></b></span><span class="sala-pantalla"><img alt="" decoding="async" loading="lazy"><em></em></span>'
      + '<span class="sala-panel" aria-hidden="true"><i></i><s></s><s></s></span><span class="sala-placa"></span>';
    b.querySelector('.sala-marquesina b').textContent = j.bloqueado ? '¿¿ ??' : corto(j.titulo);
    const img = b.querySelector('img'), em = b.querySelector('em');
    if (j.bloqueado) { img.remove(); em.textContent = `🔒 puertita ${j.dia}`; }
    else { img.src = `assets/pixel/sala/${PORTADA[j.id] || 'corazones'}.png?v=1`; em.textContent = j.p?.dificil ? 'NIVEL 2' : ''; if (!em.textContent) em.remove(); }
    b.querySelector('.sala-placa').textContent = j.bloqueado ? 'PRÓXIMAMENTE'
      : j.record ? `🏆 RÉCORD ${j.record}` : j.victorias ? `🏆 ${j.victorias} ${j.victorias === 1 ? 'VICTORIA' : 'VICTORIAS'}`
      : j.ganado ? '🏆 GANADO EN EL TALLER' : '▶ JUGAR';
    b.setAttribute('aria-label', j.bloqueado ? `Juego bloqueado: se abre en la puertita ${j.dia}` : `Jugar ${j.titulo}`);
    b.addEventListener('click', () => jugar(j));
    return b;
  }
  const pintar = () => caja.replaceChildren(...lista().map(maquina));

  function jugar(j) {
    if (j.bloqueado) {
      vibrar?.();
      const s = caja.querySelectorAll('.sala-maquina')[lista().findIndex(x => x.id === j.id)];
      s?.classList.remove('tj-sacude'); void s?.offsetWidth; s?.classList.add('tj-sacude');
      return;
    }
    if (j.id === 'corazones') { document.dispatchEvent(new Event('abrir-corazones')); return; }
    const fn = typeof JUEGOS_TALLER !== 'undefined' && JUEGOS_TALLER[j.p.juego];
    if (!fn) return;
    detener?.();
    titulo.textContent = j.titulo;
    zona.replaceChildren();
    if (!dlg.open) dlg.showModal();
    anotar(`jugó «${j.titulo}» en la sala de juegos 🎮`);
    detener = fn(zona, { dificil: j.p.dificil }, g => setTimeout(() => resultado(j, g), 350));
  }

  function resultado(j, gano) {
    detener = null;
    if (!dlg.open) return;
    const fase = !gano && JUEGOS_TALLER.faseGuardada ? JUEGOS_TALLER.faseGuardada(j.p.juego, j.p.dificil) : 0;
    let n = 0;
    if (gano) { const v = victorias(); n = v[j.id] = (v[j.id] || 0) + 1; guardarJSON('dallanaSalaVictorias', v); if (typeof marcarRespaldo === 'function') marcarRespaldo(); }
    anotar(gano ? `ganó «${j.titulo}» en la sala de juegos (victoria ${n}) 🏆` : `perdió «${j.titulo}» en la sala de juegos (fase ${fase + 1} de 3)`);
    zona.innerHTML = `<p class="tl-gano${gano ? '' : ' casi'}">${gano ? '¡Ganaste, mamá! 🏆' : '¡Casi, mamá!'}</p>
      <p class="tl-texto">${gano ? `«¡Eres la campeona de mi sala de juegos!» 🦀<br><small>🏆 ${n} ${n === 1 ? 'victoria' : 'victorias'} en esta maquinita</small>` : `«¡Otra vez! Tú puedes 💪»${fase ? `<br><small>El próximo intento parte desde la fase ${fase + 1}</small>` : ''}`}</p>
      <div class="tl-botones"><button class="btn" type="button" data-otra>Jugar otra vez 🎮</button>
      <button class="btn secondary" type="button" data-sala>Volver a la sala</button></div>`;
    zona.querySelector('[data-otra]').onclick = () => jugar(j);
    zona.querySelector('[data-sala]').onclick = () => dlg.close();
    if (gano && typeof lanzarCelebracion === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) lanzarCelebracion();
  }

  // del 1 al 14 de enero el taller ya no está: su ventana con las travesuras (todas navideñas) se queda aquí, en la sala,
  // hasta que termina la temporada navideña
  const caja2 = $('salaVentana');
  if (caja2 && !esDiciembre() && temporadaNavidad() && typeof travesurasTaller === 'function') {
    const v = document.createElement('div');
    v.className = 'adv-ventana'; v.setAttribute('aria-hidden', 'true');
    v.innerHTML = '<span class="adv-pared"></span><div class="adv-tallercito"><div class="tl-escena tl-envuelve"><img class="fondo" src="assets/pixel/taller/taller.gif?v=2" alt="" decoding="async"><span class="tl-ale" style="--fila:2;left:50%"></span></div></div>';
    caja2.prepend(v); caja2.hidden = false;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) travesurasTaller(v);
  }

  dlg.addEventListener('close', () => { detener?.(); detener = null; zona.replaceChildren(); pintar(); });
  document.addEventListener('taller-abierta', pintar);
  $('juegoDialog')?.addEventListener('close', pintar);   // por si hizo un récord nuevo
  pintar();
})();
