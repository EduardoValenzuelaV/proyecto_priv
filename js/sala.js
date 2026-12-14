/* ============================================================
   04 · SALA DE JUEGOS: todos los minijuegos juntos, para jugarlos las veces que quiera.
   - «Atrapa corazones» abre su propio diálogo (js/juego.js, botón #juegoAbrir).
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

  function lista() {
    const abiertas = leerSet('dallanaTaller'), ganados = leerSet('dallanaTallerJuegos'), vistos = new Set();
    const out = [{ id: 'corazones', titulo: 'Atrapa corazones', icono: '💗' }];
    (typeof TALLER === 'undefined' ? [] : TALLER).forEach((p, i) => {
      const clave = p.juego + (p.dificil ? '+' : '');
      if (p.tipo !== 'juego' || vistos.has(clave)) return;
      vistos.add(clave);
      out.push({ id: clave, p, dia: i + 1, titulo: p.titulo, icono: ICONOS[p.juego] || '🎮',
        bloqueado: esDiciembre() && !abiertas.has(String(i + 1)), ganado: ganados.has(String(i + 1)) });
    });
    return out;
  }

  function maquina(j, k) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sala-maquina' + (j.bloqueado ? ' bloqueada' : '');
    b.style.setProperty('--c', COLORES[k % COLORES.length]);
    b.innerHTML = '<span class="sala-marquesina"></span><span class="sala-pantalla"><i></i></span><b></b><small></small><span class="sala-mandos" aria-hidden="true"><i></i><s></s><s></s></span>';
    b.querySelector('.sala-marquesina').textContent = j.bloqueado ? '★ ★ ★' : j.p?.dificil ? 'NIVEL 2' : 'ARCADE';
    b.querySelector('.sala-pantalla i').textContent = j.bloqueado ? '🔒' : j.icono;
    b.querySelector('b').textContent = j.bloqueado ? 'Próximamente' : j.titulo;
    b.querySelector('small').textContent = j.bloqueado ? `se abre en la puertita ${j.dia}` : j.ganado ? '🏆 ya lo ganaste' : '▶ ¡a jugar!';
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
    if (j.id === 'corazones') { $('juegoAbrir')?.click(); return; }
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
    anotar(gano ? `ganó «${j.titulo}» en la sala de juegos 🏆` : `perdió «${j.titulo}» en la sala de juegos (fase ${fase + 1} de 3)`);
    zona.innerHTML = `<p class="tl-gano${gano ? '' : ' casi'}">${gano ? '¡Ganaste, mamá! 🏆' : '¡Casi, mamá!'}</p>
      <p class="tl-texto">${gano ? '«¡Eres la campeona de mi sala de juegos!» 🦀' : `«¡Otra vez! Tú puedes 💪»${fase ? `<br><small>El próximo intento parte desde la fase ${fase + 1}</small>` : ''}`}</p>
      <div class="tl-botones"><button class="btn" type="button" data-otra>Jugar otra vez 🎮</button>
      <button class="btn secondary" type="button" data-sala>Volver a la sala</button></div>`;
    zona.querySelector('[data-otra]').onclick = () => jugar(j);
    zona.querySelector('[data-sala]').onclick = () => dlg.close();
    if (gano && typeof lanzarCelebracion === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) lanzarCelebracion();
  }

  dlg.addEventListener('close', () => { detener?.(); detener = null; zona.replaceChildren(); pintar(); });
  document.addEventListener('taller-abierta', pintar);
  pintar();
})();
