/* ============================================================
   EL TALLER DE ALEJANDRO (calendario de adviento, todo diciembre)
   Cada puertita tiene 3 pasos: 1) Alejandro en su taller, 2) el regalo del día (sticker, minijuego,
   postal, escena o carta) y 3) un adorno para el árbol de Dallana. El 24 trae la estrella y, si están
   los 24 adornos, el árbol se enciende. El contenido está en config.js (TALLER, STICKERS_TALLER,
   ADORNOS_TALLER y VALE_ALBUM); los minijuegos en js/taller-juegos.js.
   Guarda: dallanaTaller (puertitas abiertas = adornos) y dallanaTallerJuegos (minijuegos ganados).
   ============================================================ */
(() => {
  if (!esDiciembre()) return;
  const sec = $('adviento'), grid = $('advientoGrid'), dlg = $('advientoDialog'), cuerpo = $('tallerCuerpo');
  if (!sec || !grid || !dlg || !cuerpo || typeof TALLER === 'undefined' || TALLER.length < 24) return;
  sec.hidden = false;

  const R = 'assets/pixel/taller/', V = '?v=2';
  const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abiertas = leerSet('dallanaTaller');
  const ganados = leerSet('dallanaTallerJuegos');
  const hoy = () => { const f = new Date(); return f.getMonth() === 11 ? f.getDate() : 25; };   // ?navidad=1 fuera de diciembre: todo abierto
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const parrafos = t => String(t || '').trim().split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');

  const COLORES = ['#c8343f', '#2f6b4f', '#3d72c4', '#b8862f', '#8c3b6e', '#2f8c5a'];
  const ICONO = { sticker: '⭐', juego: '🎮', postal: '✉️', escena: '🖼️', carta: '💌', vale: '🎟️', foto: '📷' };
  const MANANA = { sticker: '¡un sticker nuevo! ⭐', juego: '¡un minijuego! 🎮', postal: '¡una postal! ✉️', escena: '¡un dibujo de ustedes! 🖼️', carta: '¡una carta de papá! 💌', vale: '¡un cupón para canjear! 🎟️', foto: '¡algo muy especial! 📷' };
  const TITULO_TALLER = { pinta: 'Alejandro está pintando…', envuelve: 'Alejandro está envolviendo algo…', hornea: 'Alejandro está horneando…', duerme: 'Alejandro se quedó dormido…', estrella: '¡Llegó la Nochebuena!' };
  const GLOBO = {
    pinta: '¡Hola, mamá! Hoy estoy pintando algo para ti… ¡no mires! 🎨',
    envuelve: '¡Hola, mamá! Hoy te estoy envolviendo algo… ¡no mires! 🙈',
    hornea: '¡Hola, mamá! Estoy horneando galletas… y algo más para ti 🍪',
    duerme: 'Zzz… (me quedé dormidito terminando tu regalo) 😴',
    estrella: '¡Mamá! ¡Es Nochebuena! Te traje algo muy especial ⭐'
  };
  // fila del disfraz de duende y lugar del dibujo de la actividad, en % de la escena (taller.gif mide 200x112)
  const ESCENA = {
    pinta: { fila: 1, prop: 'pinta', ale: 40, px: 70, pw: 40 },
    envuelve: { fila: 2, prop: 'envuelve', ale: 42, px: 67, pw: 40 },
    hornea: { fila: 0, prop: 'hornea', ale: 40, px: 68, pw: 44 },
    duerme: { fila: 3, prop: 'duerme', ale: 38, px: 66, pw: 48 },
    estrella: { fila: 8, prop: null, ale: 50 }
  };

  const tieneSticker = i => {
    const st = STICKERS_TALLER[i]; if (!st) return false;
    const p = TALLER[st.dia - 1];
    return abiertas.has(String(st.dia)) && (p.tipo !== 'juego' || ganados.has(String(st.dia)));
  };
  const nStickers = () => STICKERS_TALLER.filter((_, i) => tieneSticker(i)).length;
  const nAdornos = () => TALLER.filter((_, i) => abiertas.has(String(i + 1))).length;
  const arbolCompleto = () => nAdornos() >= 24;
  const adorno = (i, cls = '') => `<i class="tl-ad ${cls}" style="--i:${i}" aria-hidden="true"></i>`;
  const sticker = (i, cls = '') => `<i class="tl-st ${cls}" style="--i:${i}" aria-hidden="true"></i>`;
  const fecha = n => {
    if (n === 24) return 'Nochebuena';
    const t = new Date(new Date().getFullYear(), 11, n).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
    return t.replace(',', '');
  };

  function escenaTaller(actividad, globo = '') {
    const e = ESCENA[actividad] || ESCENA.envuelve;
    return `<div class="tl-escena tl-${actividad}" aria-hidden="true"><img class="fondo" src="${R}taller.gif${V}" alt="" decoding="async">
      ${e.prop ? `<img class="tl-prop" src="${R}prop-${e.prop}.png${V}" alt="" style="left:${e.px}%;width:${e.pw / 2}%">` : ''}
      ${actividad === 'estrella' ? `<span class="tl-estrella-sube">${adorno(23)}</span>` : ''}
      ${actividad === 'duerme' ? '<span class="tl-zzz" style="left:46%">z</span><span class="tl-zzz" style="left:50%">z</span>' : ''}
      <span class="tl-ale" style="--fila:${e.fila};left:${e.ale}%"></span>
    </div>${globo ? `<p class="tl-globo" style="--cola:${e.ale}%">${esc(globo)}</p>` : ''}`;
  }

  /* ---------- escenas 3D (js/taller3d/): regalo, árbol, postal, cupón y fuegos ----------
     Se cargan solo al abrirlas. Sin WebGL o con «reducir movimiento» queda la versión de siempre. */
  const V3D = '4';
  const puede3D = movimiento && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  let escena3D = null, turno3D = 0;
  const parar3D = () => { turno3D++; if (escena3D) { try { escena3D.detener(); } catch {} escena3D = null; } };
  const importar3D = nombre => import(new URL(`js/taller3d/${nombre}.js?v=${V3D}`, location.href).href);
  // monta la escena en el .tl-3d del diálogo; si falla, la quita y se ve la versión de siempre
  async function montar3D(nombre, datos, { sinWebGL = false, alFallar } = {}) {
    const host = cuerpo.querySelector('.tl-3d');
    if (!host) return null;
    if (!(sinWebGL ? movimiento : puede3D)) { host.remove(); alFallar?.(); return null; }
    const turno = ++turno3D;
    cuerpo.classList.add('con-3d');
    try {
      const m = await importar3D(nombre);
      if (turno !== turno3D || !host.isConnected) return null;
      const ctl = await m.montar(host, datos);
      if (turno !== turno3D || !host.isConnected) { ctl.detener(); return null; }
      escena3D = ctl; host.classList.add('listo');
      return ctl;
    } catch (e) {
      console.warn('taller 3D:', e);
      if (turno === turno3D) { cuerpo.classList.remove('con-3d'); host.remove(); alFallar?.(); }
      return null;
    }
  }
  // deja el motor 3D descargado de antemano (sin bloquear nada) para que la primera escena abra rápido;
  // cuando el taller se acerca a la pantalla, prepara también el renderizador y las escenas más usadas
  if (puede3D) {
    const libre = f => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200);
    setTimeout(() => libre(() => importar3D('base').catch(() => {})), 4000);
    const io = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; io.disconnect();
      libre(() => importar3D('base').then(m => { m.precalentar?.(); ['regalo', 'arbol', 'cupon'].forEach(n => importar3D(n).catch(() => {}));
        importar3D('escenario').then(e => e.prepararTexturas(libre)).catch(() => {}); }).catch(() => {})); }, { rootMargin: '600px 0px' });
    io.observe(sec);
  }

  /* ---------- la sección ---------- */
  const arriba = $('tallerArriba'), colecciones = $('tallerColecciones'), pie = $('advientoPie');
  let pieTimer = 0;
  const textoPie = () => {
    const d = hoy();
    if (d >= 24) return '¡Feliz Navidad, mamá! 🎄';
    if (d === 23) return 'Mañana: ¡Nochebuena y la estrella! ⭐';
    return `Mañana: ${MANANA[TALLER[d].tipo] || '¡otra sorpresa!'}`;
  };
  const decir = texto => {
    if (!pie) return;
    pie.textContent = texto;
    clearTimeout(pieTimer);
    pieTimer = setTimeout(() => { pie.textContent = textoPie(); }, 4500);
  };
  const pendiente = () => { const d = Math.min(24, hoy()); for (let n = 1; n <= d; n++) if (!abiertas.has(String(n))) return n; return 0; };

  /* ---------- la ventana de la casita: el taller entero, con travesuras de Alejandro ----------
     Cada tanto (o al tocar la ventana) Alejandro hace una travesura: se disfraza de gruñón verde y se roba
     un regalo (pero se arrepiente), o llegan dos ladrones y los espanta con canicas y un tarro de pintura. */
  let ventana = null, ventanaAct = '', tv = null;
  function ventanaTaller(act) {
    if (!ventana) {
      ventana = el('div', 'adv-ventana');
      ventana.setAttribute('aria-hidden', 'true');
      ventana.innerHTML = '<span class="adv-pared"></span><div class="adv-tallercito"></div>';
      if (movimiento) travesuras(ventana);
    }
    if (act !== ventanaAct) {
      ventanaAct = act;
      const caja = ventana.querySelector('.adv-tallercito');
      caja.querySelector('.tl-escena')?.remove();
      caja.insertAdjacentHTML('afterbegin', escenaTaller(act));
    }
    return ventana;
  }

  function travesuras(v) {
    const T = 'assets/pixel/disfraces/', caja = v.querySelector('.adv-tallercito');
    const capa = el('div', 'tv');
    capa.innerHTML = `<span class="tv-ale"><i class="ale-hoja"></i></span><span class="tv-ladron a"></span><span class="tv-ladron b"></span>
      <span class="tv-cosa regalo"></span><span class="tv-cosa tarro"></span><span class="tv-cosa canica"></span><span class="tv-cosa canica"></span><span class="tv-cosa canica"></span>
      <span class="tv-cosa estrellas"></span><span class="tv-cosa estrellas"></span><span class="tv-cosa corazon"></span><p class="tv-globo"></p>`;
    caja.append(capa);
    const q = s => capa.querySelector(s), [ale, la, lb, regalo, tarro, globo] = ['.tv-ale', '.a', '.b', '.regalo', '.tarro', '.tv-globo'].map(q);
    const canicas = [...capa.querySelectorAll('.canica')], estrellas = [...capa.querySelectorAll('.estrellas')], corazon = q('.corazon');
    const espera = ms => new Promise(r => setTimeout(r, ms));
    // pone a un actor en x (% del ancho de la escena) e y (alto sobre el piso, también en % del ancho), en «s» segundos
    const ir = (e, x, s = 0, y) => { e.style.transitionDuration = `${s}s, .35s, 1.2s`; e.style.setProperty('--x', x); if (y != null) e.style.setProperty('--y', y); };
    const ver = (e, si = true) => e.classList.toggle('on', si);
    const pose = (fila, vel = 1.1) => { ale.style.setProperty('--fila', fila); ale.style.setProperty('--vel', `${vel}s`); };
    const ladron = (e, col) => { e.classList.toggle('camina', col === 'camina'); if (col !== 'camina') e.style.setProperty('--col', col); };
    const decir = (txt, x = 50) => { globo.textContent = txt; globo.style.setProperty('--x', Math.max(30, Math.min(70, x))); ver(globo, !!txt); };

    async function grunon() {
      ale.style.setProperty('--hoja', `url(${T}grunon-verde.png?v=2)`);
      pose(5, .9); ir(ale, -12); ir(regalo, 82, 0, 0); ver(regalo);
      await espera(60); ver(ale); ir(ale, 30, 2.2); decir('Shhh… nadie me está viendo 🤫', 34);
      await espera(2300); ir(ale, 72, 1.8); decir('');
      await espera(1900); pose(9); ir(regalo, 72, .4, 17); decir('¡Este regalo es mío! 😈', 60);
      await espera(1700); pose(5, .55); ir(ale, 28, 1.5); ir(regalo, 28, 1.5); decir('');
      await espera(1600); pose(8); ir(corazon, 42, 0, 16); ver(corazon); corazon.classList.add('crece'); decir('…mejor se lo dejo a mamá 💚', 34);
      await espera(2600); ver(corazon, false); corazon.classList.remove('crece'); pose(5, .9); ir(ale, 74, 1.8); ir(regalo, 74, 1.8); decir('');
      await espera(1900); ir(regalo, 82, .4, 0); pose(2); decir('¡Feliz Navidad, mamá! 🎄', 60);
      await espera(2300);
    }

    async function ladrones() {
      ale.style.setProperty('--hoja', `url(${T}mi-pobre-angelito.png?v=2)`);
      pose(6); ir(ale, 64); ir(la, -14); ir(lb, -32); ladron(la, 'camina'); ladron(lb, 'camina');
      await espera(60); ver(ale); ver(la); ver(lb); ir(la, 24, 2.4); ir(lb, 8, 2.4);
      await espera(1200); pose(0); decir('¡Ladrones en el taller! 😱', 64);
      await espera(1300); ladron(la, 4); ladron(lb, 4); pose(9); decir('¡Nadie toca los regalos de mamá! 😤', 60);
      await espera(1700); pose(1); decir('');
      canicas.forEach((c, i) => { ir(c, 60, 0, 0); ver(c); });
      await espera(60); canicas.forEach((c, i) => ir(c, 30 + i * 4, 1));
      await espera(500); ladron(la, 'camina'); ir(la, 32, .6);
      await espera(600); ladron(la, 6); ir(estrellas[0], 26, 0, 8); ver(estrellas[0]);
      await espera(700); ladron(lb, 'camina'); ir(lb, 22, .9); ir(tarro, 24, 0, 74); ver(tarro);
      await espera(900); ladron(lb, 4); ir(tarro, 24, .3, 27);
      await espera(320); ladron(lb, 7); ir(tarro, 24, .5, 74); ir(estrellas[1], 22, 0, 24); ver(estrellas[1]); pose(2);
      await espera(1300); [la, lb].forEach(e => ladron(e, 5)); estrellas.forEach(e => ver(e, false)); canicas.forEach(c => ver(c, false)); ver(tarro, false); decir('¡Fuera de aquí! 💪', 64);
      await espera(500); ir(la, -20, 1.1); ir(lb, -26, 1.2);
      await espera(1300); ver(la, false); ver(lb, false); decir('¡Taller a salvo, mamá! 🎄', 60);
      await espera(2300);
    }

    const obras = [grunon, ladrones];
    let turno = 0, corriendo = false, visible = false, reloj = 0;
    async function jugar() {
      if (corriendo || document.hidden) return;
      corriendo = true; clearTimeout(reloj); v.classList.add('jugando');
      try { await obras[turno++ % obras.length](); } catch {}
      decir(''); capa.querySelectorAll('.on').forEach(e => ver(e, false));
      await espera(400); v.classList.remove('jugando'); corriendo = false;
      if (visible) reloj = setTimeout(jugar, 22000);
    }
    v.addEventListener('click', jugar);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting; clearTimeout(reloj);
      if (visible && !corriendo) reloj = setTimeout(jugar, 4000);
    }, { threshold: .6 }).observe(v);
  }

  // Casita de madera: 5 cajones por lado, 2 filas de 7 abajo y la ventana con el taller al medio (fila, columna, cara r/b/g, ícono).
  const CAJONES = [[1,1,'r','copo'],[5,7,'r','arbol'],[2,1,'b','copo'],[2,7,'b','flor'],[6,1,'g','corazon'],[3,7,'g','rama'],[4,1,'b','estrella'],[4,7,'b','flor'],[5,1,'r','regalo'],[1,7,'r','copo'],[7,4,'b','flor'],[6,2,'g','rama'],[7,7,'r','copo'],[6,4,'b','corazon'],[6,5,'r','copo'],[6,6,'g','flor'],[6,7,'b','rama'],[7,1,'r','arbol'],[7,2,'b','corona'],[7,3,'g','campana'],[3,1,'r','regalo'],[7,5,'g','esfera'],[7,6,'b','estrella'],[6,3,'r','estrella']];

  function pintar() {
    const d = hoy(), dia = Math.min(24, d), hoyAbierta = abiertas.has(String(dia)), falta = pendiente();
    const act = d > 24 || (d === 24 && hoyAbierta) ? 'estrella' : TALLER[dia - 1].actividad;
    const globo = d > 24 || (d === 24 && hoyAbierta) ? (arbolCompleto() ? '¡Feliz Navidad, mamá! Tu árbol quedó precioso 🎄✨' : '¡Feliz Navidad, mamá! Todavía te quedan puertitas por abrir 🎁')
      : hoyAbierta ? (falta ? `¡Ya abriste la de hoy! Pero te quedó pendiente la ${falta} 👀` : '¡Ya abriste la de hoy! Mañana te tengo otra sorpresa 💛')
      : GLOBO[act];
    const a = nAdornos(), s = nStickers();
    if (arriba) {
      arriba.innerHTML = `<p class="tl-globo" style="--cola:50%">${esc(globo)}</p>`
        + `<div class="tl-progreso"><p><span>🎄 Tu árbol: <b>${a}</b> de 24 adornos</span><span>⭐ ${s} de ${STICKERS_TALLER.length}</span></p><div class="tl-barra"><i style="--p:${a / 24 * 100}%"></i></div></div>`;
      const b = el('button', 'btn tl-hoy'); b.type = 'button';
      if (falta) {
        b.textContent = falta === dia ? `🎁 Abrir la puertita de hoy · día ${dia}` : `🎁 Abrir la puertita ${falta} (te quedó pendiente)`;
        b.onclick = () => tocar(falta);
      } else {
        b.textContent = '🎄 Ver mi árbol';
        b.onclick = () => verArbol();
      }
      arriba.append(b);
    }
    grid.replaceChildren(ventanaTaller(act));
    TALLER.slice(0, 24).forEach((p, i) => {
      const n = i + 1, b = el('button', 'adv-dia'), [fila, col, cara, ico] = CAJONES[i];
      b.type = 'button';
      b.style.gridArea = `${fila}/${col}`;
      b.dataset.cara = cara;
      b.dataset.ico = ico;
      if (n === 24) b.classList.add('d24');
      if (abiertas.has(String(n))) {
        b.classList.add('abierto');
        const sinGanar = p.tipo === 'juego' && !ganados.has(String(n));
        b.innerHTML = `<small>${n}</small><span class="adv-icono">${adorno(i)}</span><span class="tipo">${sinGanar ? '🎮' : ICONO[p.tipo] || '🎁'}</span>`;
        b.setAttribute('aria-label', `Día ${n}: ${ADORNOS_TALLER[i]} (ya abierta${sinGanar ? ', falta ganar el minijuego' : ''})`);
      } else {
        if (n > d) b.classList.add('cerrada');
        if (n === d) b.classList.add('hoy');
        b.style.setProperty('--c', COLORES[n % COLORES.length]);
        b.innerHTML = `<span class="ico"></span><b>${n}</b>${n === d ? '<span>¡Ábreme hoy!</span>' : n === 24 ? '<span>Nochebuena ⭐</span>' : ''}`;
        b.setAttribute('aria-label', n > d ? `Día ${n}: todavía no se puede abrir` : `Abrir la puertita del día ${n}`);
      }
      b.addEventListener('click', () => tocar(n));
      grid.append(b);
    });
    if (colecciones) {
      const mini = TALLER.map((_, i) => abiertas.has(String(i + 1))
        ? `<span style="left:${SLOTS_ARBOL[i][0] / 1.2}%;top:${SLOTS_ARBOL[i][1] / 1.56}%">${adorno(i)}</span>` : '').join('');
      const tengo = STICKERS_TALLER.map((_, i) => i).filter(tieneSticker).slice(-3);
      const rot = ['-10deg', '8deg', '-3deg'], pos = [['2%', '12%'], ['40%', '2%'], ['24%', '40%']];
      const minis = tengo.length ? tengo.map((i, k) => `<span style="left:${pos[k][0]};top:${pos[k][1]};rotate:${rot[k]}">${sticker(i)}</span>`).join('')
        : '<span class="vacio">?</span>';
      colecciones.innerHTML = `<button type="button" class="tl-col" data-ver="arbol"><span class="mini-arbol${arbolCompleto() ? ' encendido' : ''}">${mini}</span><strong>Tu árbol</strong><small>${a} de 24 adornos</small></button>
        <button type="button" class="tl-col" data-ver="album"><span class="mini-stickers">${minis}</span><strong>Tu álbum</strong><small>${s} de ${STICKERS_TALLER.length} stickers</small></button>`;
      colecciones.querySelector('[data-ver="arbol"]').onclick = () => verArbol();
      colecciones.querySelector('[data-ver="album"]').onclick = () => verAlbum();
    }
    if (pie) { clearTimeout(pieTimer); pie.textContent = textoPie(); }
  }

  /* ---------- tocar una puertita ---------- */
  function tocar(n) {
    if (typeof ADVIENTO_EN_PAUSA !== 'undefined' && ADVIENTO_EN_PAUSA) { enPausa(n); return; }
    const faltan = n - hoy();
    if (faltan > 0) {
      vibrar();
      decir(faltan === 1 ? '¡Esa se abre mañana, mamá! 🎁' : `¡Todavía no, mamá! Faltan ${faltan} días para esa puertita 🎁`);
      const b = grid.children[n - 1];
      if (b && movimiento) { b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude'); }
      return;
    }
    const nueva = !abiertas.has(String(n));
    const p = TALLER[n - 1];
    if (nueva) {
      abiertas.add(String(n)); guardarSet('dallanaTaller', abiertas);
      marcarRespaldo();
      notificar(`abrió la puertita ${n} del taller de Alejandro 🎄 (${p.tipo}: ${p.titulo})`, 'christmas_tree');
      pintar();
      abrirRegalo(n);
    } else {
      anotar(`volvió a abrir la puertita ${n} del taller («${p.titulo}»)`);
      paso2(n, false);
    }
  }

  // calendario en pausa (ADVIENTO_EN_PAUSA en config.js): cualquier puertita muestra el aviso de Eduardo
  function enPausa(n) {
    mostrar(`<span class="chapter-kicker">Día ${n} · Taller de Alejandro</span><h2 id="tallerTitulo">Un momentito ✨</h2>
      <div class="tl-brillo chico"><span class="tl-emoji">🛠️</span></div><p class="tl-texto">${esc(ADVIENTO_MENSAJE_PAUSA)}</p>`);
    anotar(`tocó la puertita ${n} del taller (en pausa)`);
  }

  /* ---------- el diálogo ---------- */
  let detenerJuego = null;
  const pararJuego = () => { if (detenerJuego) { try { detenerJuego(); } catch {} detenerJuego = null; } };
  dlg.addEventListener('close', () => { if (dlg.open) return; pararJuego(); parar3D(); dlg.classList.remove('tl-24'); });

  function mostrar(html, clase = '') {
    pararJuego(); parar3D(); cuerpo.classList.remove('con-3d');
    dlg.classList.toggle('tl-24', clase === 'tl-24');
    cuerpo.innerHTML = html;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    // el contenido cambia de alto entre pasos: Alejandro (que anda por encima) se vuelve a apartar
    if (typeof apartarseDeCartas === 'function') setTimeout(apartarseDeCartas, 150);
  }
  // los 3 pasos arriba; al volver a abrir una puertita se puede saltar entre ellos
  function pasos(n, paso, libre) {
    const t = ['Taller', 'Regalo', 'Adorno'];
    return `<div class="tl-pasos">${t.map((x, i) => {
      const k = i + 1, cls = k === paso ? 'si' : k < paso || libre ? 'ya' : '';
      const txt = `${k < paso ? '✓ ' : ''}${k} · ${x}`;
      return libre && k !== paso ? `<button type="button" class="${cls}" data-paso="${k}">${txt}</button>` : `<span class="${cls}">${txt}</span>`;
    }).join('')}</div>`;
  }
  function enlazarPasos(n) {
    cuerpo.querySelectorAll('[data-paso]').forEach(b => b.onclick = () => [paso1, paso2, paso3][b.dataset.paso - 1](n, false));
  }
  const kicker = (n, txt) => `<span class="chapter-kicker">Día ${n} · ${txt}</span>`;
  const brillo = (html, cls = '') => `<div class="tl-brillo ${cls}">${html}<span class="tl-chispa" style="left:14%;top:16%">✦</span><span class="tl-chispa" style="right:14%;top:26%">✧</span><span class="tl-chispa" style="left:24%;bottom:16%">✧</span></div>`;

  // puertita nueva: primero un regalo 3D que se abre al tocarlo (y adentro está Alejandro)
  function abrirRegalo(n) {
    if (!puede3D) { paso1(n); return; }
    mostrar(kicker(n, 'una sorpresa') + `<h2 id="tallerTitulo">¡Una puertita nueva!</h2>
      <div class="tl-3d cuadrada" aria-hidden="true"></div>
      <p class="tl-3d-pista">Toca el regalo para abrirlo 🎁</p>
      <div class="tl-botones"><button class="btn" type="button" data-ir="abrir">Abrir el regalo 🎁</button></div>`);
    let hecho = false;
    const seguir = () => { if (hecho || !dlg.open) return; hecho = true; paso1(n); };
    const b = cuerpo.querySelector('[data-ir="abrir"]');
    b.onclick = seguir;   // mientras carga, el botón pasa directo
    const abriendo = () => { b.disabled = true; b.textContent = '¡Abriendo! ✨'; };
    montar3D('regalo', { dia: n, alAbrir: seguir, alEmpezar: abriendo }, { alFallar: seguir }).then(ctl => { if (ctl) b.onclick = () => ctl.abrir(); });
  }

  function paso1(n, nueva = true) {
    const p = TALLER[n - 1];
    mostrar(pasos(n, 1, !nueva) + kicker(n, fecha(n)) + escenaTaller(p.actividad)
      + `<h2 id="tallerTitulo">${TITULO_TALLER[p.actividad] || 'Alejandro está en su taller…'}</h2>
      <p class="tl-texto">«${esc(p.frase)}»</p>
      <div class="tl-botones"><button class="btn" type="button" data-ir="2">Ver mi regalito 🎁</button></div>
      ${n === 1 && nueva ? '<p class="tl-nota">Cada día Alejandro hace algo distinto en el taller: pinta, envuelve, hornea galletas… y a veces se queda dormido 😴</p>' : ''}`);
    cuerpo.querySelector('[data-ir="2"]').onclick = () => paso2(n, nueva);
    enlazarPasos(n);
  }

  function paso2(n, nueva = true) {
    const p = TALLER[n - 1], cab = pasos(n, 2, !nueva);
    const seguir = `<button class="btn" type="button" data-ir="3">${n === 24 ? 'Ver la estrella ⭐' : 'Seguir: tu adorno 🎄'}</button>`;
    const firma = p.firma ? `<p class="tl-firma">— ${esc(p.firma)}</p>` : '';
    let html = '';
    if (p.tipo === 'sticker') {
      const st = STICKERS_TALLER[p.sticker];
      html = kicker(n, 'tu regalo') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>` + brillo(sticker(p.sticker, 'grande'))
        + `<span class="tl-ficha">⭐ ${esc(st.nombre)} · ${nStickers()} de ${STICKERS_TALLER.length}</span>
        <p class="tl-texto">«${esc(p.texto)}»</p><div class="tl-botones"><button class="btn" type="button" data-ir="3">Pegarlo en mi álbum ⭐</button></div>`;
    } else if (p.tipo === 'juego') {
      juego(n, nueva); return;
    } else if (p.tipo === 'postal') {
      html = kicker(n, 'postal') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <div class="tl-3d cuadrada" aria-hidden="true"></div><p class="tl-3d-pista">Toca la postal para darla vuelta · pasa el dedo para ver el brillo ✨</p>
        <div class="tl-postal tl-solo2d"><img src="${R}postal-${p.postal}.png${V}" alt="Postal: ${esc(p.lugar)}" decoding="async"><span class="pie">${esc(p.lugar)}</span>
          <div class="sello" aria-hidden="true"><div><em>🦀</em>CORREO<br>ALEJANDRO</div></div>
          <div class="matasello" aria-hidden="true">${esc(p.sello)}<br>${n} DIC<br>${new Date().getFullYear()}</div></div>
        <div class="tl-reverso tl-lector">${parrafos(p.texto)}${p.firma ? `<p class="f">${esc(p.firma)}</p>` : ''}</div>
        <div class="tl-botones">${seguir}</div>`;
    } else if (p.tipo === 'escena') {
      html = kicker(n, 'un dibujo de ustedes') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <div class="tl-marco"><img src="${esc(p.escena)}${p.escena.includes('?') ? '' : V}" alt="${esc(p.titulo)}" decoding="async"></div>
        ${p.texto ? `<p class="tl-texto">${esc(p.texto)}</p>` : ''}${firma}<div class="tl-botones">${seguir}</div>`;
    } else if (p.tipo === 'vale') {
      const num = TALLER.slice(0, n).filter(x => x.tipo === 'vale').length;
      html = kicker(n, 'un cupón') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <div class="tl-3d" aria-hidden="true"></div><p class="tl-3d-pista">Alejandro te lo imprimió en su taller 🖨️ · al seguir, se guarda en tu billetera</p>
        <div class="tl-cupon tl-lector">
          <div class="tl-cupon-talon" aria-hidden="true"><b>CUPÓN</b><span>N.º ${num}</span><em>🦀</em></div>
          <div class="tl-cupon-cuerpo"><small>Cupón para</small><strong>${esc(p.vale)}</strong><p>${esc(p.texto)}</p>
            <i>Canjeable con Eduardo cuando tú quieras · Correo Alejandro</i></div>
        </div>
        <div class="tl-botones">${seguir}</div>`;
    } else if (p.tipo === 'foto') {
      const fotos = p.fotos || [p.foto], varias = fotos.length > 1;
      html = kicker(n, varias ? 'unas fotos' : 'una foto') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        <figure class="tl-foto${varias ? ' varias' : ''}${p.ancha ? ' ancha' : ''}">
          <${varias ? 'button type="button" aria-label="Ver la otra foto"' : 'div'} class="tl-foto-marco">${fotos.map((f, k) =>
            `<img src="${esc(f)}" alt="${esc(p.pie || p.titulo)}" decoding="async"${k ? ' hidden' : ''}>`).join('')}</${varias ? 'button' : 'div'}>
          ${p.pie ? `<figcaption>${esc(p.pie)}</figcaption>` : ''}
          <span class="tl-foto-cor" style="left:-6px;top:18%" aria-hidden="true">💛</span><span class="tl-foto-cor" style="right:-8px;top:46%" aria-hidden="true">💖</span></figure>
        ${varias ? `<p class="tl-foto-pista">Toca la foto para ver otra 📷 <span class="tl-foto-puntos" aria-hidden="true">${fotos.map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</span></p>` : ''}
        ${p.texto ? `<p class="tl-texto">${esc(p.texto)}</p>` : ''}${firma}<div class="tl-botones">${seguir}</div>`;
    } else {   // carta
      const st = p.sticker != null ? STICKERS_TALLER[p.sticker] : null;
      html = kicker(n, n === 24 ? 'Nochebuena' : 'una carta') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>
        ${n === 24 ? '<div class="tl-3d tl-3d-fuegos" aria-hidden="true"></div><p class="tl-3d-pista">Toca el cielo para lanzar un corazón 💖</p>' : ''}
        <div class="tl-carta">${parrafos(p.texto)}${p.firma ? `<p class="f">${esc(p.firma)}</p>` : ''}</div>
        ${st ? `<p class="tl-nota">Y Alejandro te dejó un sticker especial:</p>${brillo(sticker(p.sticker, 'grande'), 'chico')}<span class="tl-ficha">⭐ ${esc(st.nombre)}</span>` : ''}
        <div class="tl-botones">${seguir}</div>`;
    }
    mostrar(cab + html, n === 24 ? 'tl-24' : '');
    const ir3 = cuerpo.querySelector('[data-ir="3"]');
    ir3.onclick = () => paso3(n, nueva);
    if (p.tipo === 'postal') montar3D('postal', { postal: p.postal, lugar: p.lugar, sello: p.sello, texto: p.texto, firma: p.firma, dia: n });
    else if (p.tipo === 'vale') {
      montar3D('cupon', { num: TALLER.slice(0, n).filter(x => x.tipo === 'vale').length, vale: p.vale, texto: p.texto }).then(ctl => {
        if (ctl) ir3.onclick = async () => { ir3.disabled = true; await Promise.race([ctl.guardar(), new Promise(ok => setTimeout(ok, 3500))]); if (dlg.open) paso3(n, nueva); };
      });
    } else if (n === 24) montar3D('fuegos', {}, { sinWebGL: true });
    const marco = cuerpo.querySelector('button.tl-foto-marco');
    if (marco) {   // varias fotos: cada toque muestra la siguiente
      const imgs = marco.querySelectorAll('img'), puntos = cuerpo.querySelectorAll('.tl-foto-puntos i');
      let k = 0;
      marco.onclick = () => {
        imgs[k].hidden = true; puntos[k]?.classList.remove('on');
        k = (k + 1) % imgs.length;
        imgs[k].hidden = false; puntos[k]?.classList.add('on'); vibrar(8);
      };
    }
    enlazarPasos(n);
  }

  function paso3(n, nueva = true) {
    const p = TALLER[n - 1], i = n - 1;
    mostrar(pasos(n, 3, !nueva) + kicker(n, n === 24 ? 'la estrella' : 'adorno para tu árbol')
      + `<h2 id="tallerTitulo">${esc(ADORNOS_TALLER[i])}</h2>` + brillo(adorno(i, 'grande'))
      + `<span class="tl-ficha">🎄 Adorno ${n} de 24</span>
      <p class="tl-texto">«${esc(p.adornoFrase)}»</p>
      <div class="tl-botones"><button class="btn" type="button" data-ir="arbol">${n === 24 ? 'Ponerla en la punta ⭐' : 'Colgarlo en mi árbol 🎄'}</button></div>`, n === 24 ? 'tl-24' : '');
    cuerpo.querySelector('[data-ir="arbol"]').onclick = () => verArbol(n);
    enlazarPasos(n);
  }

  /* ---------- minijuegos ---------- */
  function juego(n, nueva) {
    const p = TALLER[n - 1], st = STICKERS_TALLER[p.sticker], gano = ganados.has(String(n));
    const cab = pasos(n, 2, !nueva) + kicker(n, 'minijuego') + `<h2 id="tallerTitulo">${esc(p.titulo)}</h2>`;
    const inicio = () => {
      mostrar(cab + `<div class="tl-juego-intro">${gano ? brillo(sticker(p.sticker, 'grande'), 'chico') + '<span class="tl-ficha">🏆 ¡Ya lo ganaste! El sticker está en tu álbum</span>' : `<div class="tl-premio">${sticker(p.sticker)}<span>Si ganas, te llevas<br><b>${esc(st.nombre)}</b></span></div>`}
        <p class="tl-texto chico">${esc(p.texto)}</p></div>
        <div class="tl-botones"><button class="btn" type="button" data-ir="jugar">${gano ? 'Jugar otra vez 🎮' : '¡A jugar! 🎮'}</button>
        ${gano || !nueva ? '<button class="btn secondary" type="button" data-ir="3">Ver el adorno 🎄</button>' : ''}</div>`);
      cuerpo.querySelector('[data-ir="jugar"]').onclick = jugar;
      cuerpo.querySelector('[data-ir="3"]')?.addEventListener('click', () => paso3(n, nueva));
      enlazarPasos(n);
    };
    const jugar = () => {
      mostrar(cab + '<div class="tl-juego" id="tallerJuego"></div>');
      const fn = typeof JUEGOS_TALLER !== 'undefined' && JUEGOS_TALLER[p.juego];
      if (!fn) { resultado(true); return; }
      detenerJuego = fn($('tallerJuego'), p, g => setTimeout(() => resultado(g), 350));
    };
    const resultado = g => {
      if (!dlg.open) return;
      if (g) {
        const primera = !ganados.has(String(n));
        if (primera) { ganados.add(String(n)); guardarSet('dallanaTallerJuegos', ganados); marcarRespaldo(); }
        anotar(`ganó el minijuego «${p.titulo}» del día ${n}${primera ? ` y se llevó el sticker ${st.nombre}` : ''} 🏆`);
        mostrar(cab + `<p class="tl-gano">¡Ganaste, mamá! 🏆</p>` + brillo(sticker(p.sticker, 'grande'))
          + `<span class="tl-ficha">⭐ ${esc(st.nombre)} · ${nStickers()} de ${STICKERS_TALLER.length}</span>
          <div class="tl-botones"><button class="btn" type="button" data-ir="3">Pegarlo en mi álbum ⭐</button></div>`);
        if (primera && typeof lanzarCelebracion === 'function' && movimiento) lanzarCelebracion();
        pintar();
      } else {
        const fz = typeof JUEGOS_TALLER !== 'undefined' && JUEGOS_TALLER.faseGuardada ? JUEGOS_TALLER.faseGuardada(p.juego, p.dificil) : 0;
        anotar(`perdió el minijuego «${p.titulo}» del día ${n} en la fase ${fz + 1} de 3 (lo puede reintentar)`);
        mostrar(cab + `${escenaTaller('envuelve')}<p class="tl-gano casi">¡Casi, mamá!</p>
          <p class="tl-texto">«No pasa nada, yo también me caí como diez veces practicando. ¡Inténtalo otra vez, tú puedes! 💪»</p>
          <div class="tl-botones"><button class="btn" type="button" data-ir="jugar">Intentar de nuevo 💪</button>
          <button class="btn secondary" type="button" data-ir="3">Seguir sin sticker</button></div>
          <p class="tl-nota">${fz ? `Tranquila: el próximo intento parte desde la fase ${fz + 1} 💪` : `Puedes volver a jugar cuando quieras desde la puertita ${n}.`}</p>`);
        cuerpo.querySelector('[data-ir="jugar"]').onclick = jugar;
      }
      cuerpo.querySelector('[data-ir="3"]').onclick = () => paso3(n, nueva);
      enlazarPasos(n);
    };
    inicio();
  }

  /* ---------- el árbol ---------- */
  function verArbol(nuevo = 0) {
    const completo = arbolCompleto(), a = nAdornos();
    const colgados = TALLER.map((_, i) => {
      const n = i + 1, [x, y] = SLOTS_ARBOL[i];
      const pos = `left:${x / 1.2}%;top:${y / 1.56}%`;
      return abiertas.has(String(n))
        ? `<button type="button" class="ad${n === nuevo ? ' nuevo' : ''}${n === 24 ? ' punta' : ''}" style="${pos}" data-n="${n}" aria-label="Día ${n}: ${esc(ADORNOS_TALLER[i])}">${adorno(i)}</button>`
        : `<span class="vacio${n === 24 ? ' punta' : ''}" style="${pos}">${n}</span>`;
    }).join('');
    const faltan = Math.max(0, 24 - Math.min(24, hoy()));
    const ficha = completo ? '🎄 24 de 24 adornos · ¡completo!' : `🎄 ${a} de 24 adornos${faltan ? ` · faltan ${faltan} día${faltan === 1 ? '' : 's'}` : ''}`;
    const confeti = completo ? `<div class="tl-confeti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i % 7) * .35}s;background:${['#e2b04a', '#d6343f', '#7fd0a0', '#9ec3ff', '#fff'][i % 5]}"></i>`).join('')}</div>` : '';
    mostrar(`<span class="chapter-kicker">Diciembre ${new Date().getFullYear()}</span><h2 id="tallerTitulo">${completo ? '¡Tu árbol se encendió! ✨' : 'El árbol de Dallana'}</h2>
      <div class="tl-3d tl-3d-arbol" aria-hidden="true"></div><p class="tl-3d-pista">Gíralo con el dedo y toca un adorno para recordar qué día lo ganaste 🎄</p>
      <div class="tl-arbol-fondo tl-solo2d${completo ? ' noche' : ''}">${completo ? '<div class="tl-noche-estrellas" aria-hidden="true"></div>' : ''}${confeti}
        <div class="tl-arbol-caja">${completo ? '<span class="estrella-brilla" aria-hidden="true"></span>' : ''}<img class="arbol" src="${R}${completo ? 'arbol-encendido' : 'arbol'}.png${V}" alt="Tu árbol de Navidad">${colgados}</div></div>
      <span class="tl-ficha" id="tallerArbolFicha">${ficha}</span>
      <p class="tl-nota" id="tallerArbolNota">${completo ? 'Los 24 adornos están colgados. Feliz Navidad, mi amor 💛' : 'Toca un adorno para recordar qué día lo ganaste. El 24 Alejandro trae la estrella para la punta… y si están todos, el árbol se enciende ✨'}</p>
      <div class="tl-botones"><button class="btn secondary" type="button" data-ir="album">Ver mi álbum ⭐</button></div>`, completo ? 'tl-24' : '');
    const contar = k => {
      $('tallerArbolFicha').textContent = `Día ${k} · ${ADORNOS_TALLER[k - 1]}`;
      $('tallerArbolNota').textContent = `«${TALLER[k - 1].adornoFrase}»`;
    };
    cuerpo.querySelectorAll('.tl-arbol-caja .ad').forEach(b => b.onclick = () => {
      contar(+b.dataset.n);
      cuerpo.querySelectorAll('.tl-arbol-caja .ad.elegido').forEach(x => x.classList.remove('elegido'));
      b.classList.add('elegido');
    });
    cuerpo.querySelector('[data-ir="album"]').onclick = () => verAlbum();
    const celebrar = () => { if (typeof lanzarCelebracion === 'function') lanzarCelebracion(); };
    const con3D = puede3D;
    montar3D('arbol', { abiertos: [...abiertas].map(Number), nuevo, completo, alTocar: contar,
      alColgar: k => { $('tallerArbolFicha').textContent = `✨ ¡Nuevo! Día ${k} · ${ADORNOS_TALLER[k - 1]}`; },
      alEncender: () => { if (nuevo === 24) celebrar(); } });
    if (completo && nuevo === 24) {
      if (!con3D) celebrar();
      try {
        if (localStorage.getItem('dallanaTallerEncendido') !== '1') {
          localStorage.setItem('dallanaTallerEncendido', '1');
          notificar('completó los 24 adornos: ¡su árbol del taller se encendió! 🎄✨', 'christmas_tree,sparkles');
        }
      } catch {}
    }
    if (!nuevo) anotar(`miró su árbol del taller (${a} de 24 adornos)`);
  }

  /* ---------- el álbum ---------- */
  function verAlbum() {
    const s = nStickers(), total = STICKERS_TALLER.length, completo = s >= total;
    const rot = ['-6deg', '5deg', '-3deg', '4deg', '-5deg', '3deg', '-4deg', '6deg', '-2deg', '4deg', '-3deg', '5deg'];
    const celdas = STICKERS_TALLER.map((st, i) => tieneSticker(i)
      ? `<div class="st" style="--r:${rot[i % rot.length]}" title="${esc(st.nombre)}">${sticker(i)}<small>Día ${st.dia}</small></div>`
      : `<div class="st no"><b>?</b><small>Día ${st.dia}</small></div>`).join('');
    const vale = typeof VALE_ALBUM !== 'undefined' ? VALE_ALBUM : null;
    mostrar(`<span class="chapter-kicker">Colección de Navidad</span><h2 id="tallerTitulo">El álbum de Dallana</h2>
      <div class="tl-album">${celdas}</div>
      <span class="tl-ficha">⭐ ${s} de ${total} stickers</span>
      ${completo && vale ? `<div class="tl-vale"><span class="tl-vale-titulo">${esc(vale.titulo)}</span><p>${esc(vale.texto)}</p><small>Premio por completar el álbum · Correo Alejandro 🦀</small></div>`
      : `<p class="tl-nota">Se ganan en las puertitas de sticker, en las cartas y al ganar cada minijuego.${vale ? ' Si completas el álbum, Alejandro te regala un vale especial 🎟️' : ''}</p>`}
      <div class="tl-botones"><button class="btn secondary" type="button" data-ir="arbol">Ver mi árbol 🎄</button></div>`);
    cuerpo.querySelector('[data-ir="arbol"]').onclick = () => verArbol();
    if (completo) {
      try {
        if (localStorage.getItem('dallanaTallerAlbum') !== '1') {
          localStorage.setItem('dallanaTallerAlbum', '1');
          notificar('completó el álbum de stickers del taller y desbloqueó su vale 🎟️', 'christmas_tree,tada');
        }
      } catch {}
    }
    anotar(`miró su álbum del taller (${s} de ${total} stickers)`);
  }

  pintar();
  // a medianoche aparece la puertita nueva sin recargar
  let ultimoDia = hoy();
  setInterval(() => { if (hoy() !== ultimoDia && !dlg.open) { ultimoDia = hoy(); pintar(); } }, 60000);
})();
