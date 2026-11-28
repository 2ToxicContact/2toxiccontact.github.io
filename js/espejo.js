/* =========================================================
   El Espejo de Comunicación en la web
   Pantallas: entrar → crear personaje → inicio con apps.
   Apps: Lechuzas, Retratos, Amortentia, Contactos, Trámites,
   Gaceta, Gestión (staff) y Ajustes.
   ========================================================= */
(function () {
  const screen = document.getElementById('screen');
  const aviso = document.getElementById('modoAviso');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iniciales = (n) => esc(String(n || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase());
  const hace = (iso) => {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`;
  };
  const avatar = (c, size = 40) => `<span class="av" style="--c:${esc((c && c.color) || '#1e1810')};--s:${size}px">${iniciales(c && c.nombre)}</span>`;

  aviso.innerHTML = Datos.conectado
    ? 'Conectado a la base de datos de 2Toxic RP.'
    : '<b>Modo demostración.</b> Todo lo que hagas aquí se queda en tu navegador. Así se verá el Espejo cuando esté conectado al servidor.';

  /* iconos grabados, uno por app */
  const ICON = {
    lechuzas: '<path d="M6 9h20v14H6z"/><path d="M6 9l10 8 10-8"/>',
    retratos: '<rect x="7" y="6" width="18" height="20" rx="2"/><circle cx="16" cy="14" r="4"/><path d="M10 24c1-4 11-4 12 0"/>',
    amortentia: '<path d="M13 5h6M14 5v5l-6 10a5 5 0 0 0 4 7h8a5 5 0 0 0 4-7l-6-10V5"/><path d="M16 22c-3-2-4-3-4-4.5a2 2 0 0 1 4-.5 2 2 0 0 1 4 .5c0 1.5-1 2.5-4 4.5z"/>',
    contactos: '<circle cx="16" cy="12" r="5"/><path d="M7 26c1-6 17-6 18 0"/>',
    tramites: '<path d="M9 5h11l5 5v17H9z"/><path d="M20 5v5h5M12 15h9M12 19h9M12 23h6"/>',
    gaceta: '<path d="M6 8h16v18H8a2 2 0 0 1-2-2z"/><path d="M22 12h4v12a2 2 0 0 1-4 0M10 12h8M10 16h8M10 20h5"/>',
    perfil: '<circle cx="16" cy="12" r="5"/><path d="M8 26c1-5 15-5 16 0"/><path d="M4 16a12 12 0 0 1 24 0" stroke-dasharray="2 3"/>',
    tablon: '<rect x="6" y="6" width="20" height="18" rx="1"/><path d="M10 11h6M10 15h12M10 19h9"/><circle cx="22" cy="10" r="1.6"/>',
    grupos: '<circle cx="11" cy="12" r="3.5"/><circle cx="21" cy="12" r="3.5"/><path d="M4 24c1-4 13-4 14 0M14 24c1-4 13-4 14 0"/>',
    llamadas: '<path d="M10 6l3 5-2 2c1 3 4 6 7 7l2-2 5 3-2 4C13 25 7 19 6 8z"/>',
    emergencias: '<path d="M16 5l12 21H4z"/><path d="M16 13v6M16 22v.5"/>',
    gestion: '<path d="M16 4l10 4v7c0 6-4 10-10 13C10 25 6 21 6 15V8z"/><path d="M12 16l3 3 5-6"/>',
    ajustes: '<circle cx="16" cy="16" r="4"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l3 3M21.5 21.5l3 3M7.5 24.5l3-3M21.5 10.5l3-3"/>'
  };
  const icon = (k) => `<svg viewBox="0 0 32 32" aria-hidden="true">${ICON[k]}</svg>`;

  /* hora de la barra de estado */
  const hora = document.getElementById('mhora');
  const ponerHora = () => { if (hora) { const d = new Date(); hora.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; } };
  ponerHora(); setInterval(ponerHora, 20000);
  /* apps fijas en el dock de abajo */
  const DOCK = ['lechuzas', 'tablon', 'retratos', 'ajustes'];

  let perfil = null, yo = null, estilo = null;

  /* Qué apps hay y cuándo se abren:
     social → cerradas antes de la Alpha (el staff puede verlas)
     juego  → solo funcionan con el Espejo del personaje dentro del juego */
  const APPS = [
    { k: 'perfil', n: 'Perfil' }, { k: 'tablon', n: 'Tablón' }, { k: 'tramites', n: 'Trámites' }, { k: 'gaceta', n: 'Gaceta', link: 'rp.html' },
    { k: 'lechuzas', n: 'Lechuzas', social: true }, { k: 'grupos', n: 'Grupos', social: true }, { k: 'retratos', n: 'Retratos', social: true }, { k: 'amortentia', n: 'Amortentia', social: true },
    { k: 'contactos', n: 'Contactos', social: true }, { k: 'llamadas', n: 'Llamadas', juego: true }, { k: 'emergencias', n: 'Emergencias', juego: true },
    { k: 'gestion', n: 'Gestión', staff: true, link: 'gestion.html' }, { k: 'ajustes', n: 'Ajustes' }
  ];
  const esStaff = () => perfil && perfil.rol === 'staff';
  const abierta = (a) => !a.social || Datos.fase !== 'antes' || esStaff();
  const cos = (id) => COSMETICOS.find((c) => c.id === id) || {};
  const ORIGEN = { gratis: 'Gratis', juego: 'Se consigue jugando', apoyo: 'Apoyo al servidor', evento: 'Evento' };
  function tarjeta(c, e, grande) {
    const ins = (e.insignias || []).map((i) => `<span class="ins ins--${esc(i)}" title="${esc(cos(i).nombre)}">${esc((cos(i).nombre || '?')[0])}</span>`).join('');
    return `<div class="pcard pcard--${esc(e.fondo)} ${grande ? 'pcard--big' : ''}">
      <span class="pav pav--${esc(e.marco)}" style="--c:${esc((c && c.color) || '#1e1810')}">${iniciales(c && c.nombre)}</span>
      <span class="pcard__txt"><b class="pname pname--${esc(e.color)}">${esc(c && c.nombre)}</b><small>${esc(cos(e.titulo).nombre || '')}</small>${ins ? `<span class="pins">${ins}</span>` : ''}</span>
    </div>`;
  }
  const pila = [];

  function pintar(html, { titulo, atras = true, clase = '' } = {}) {
    screen.className = 'screen ' + clase;
    screen.innerHTML = (titulo ? `<header class="mbar">${atras ? '<button class="mbar__back" data-back aria-label="Volver">‹</button>' : '<span></span>'}<h2>${esc(titulo)}</h2><span></span></header>` : '') + `<div class="view">${html}</div>`;
    const b = screen.querySelector('[data-back]'); if (b) b.addEventListener('click', atrasPantalla);
  }
  function ir(nombre, params) { pila.push([nombre, params]); PANTALLAS[nombre](params); }
  function atrasPantalla() { pila.pop(); const [n, p] = pila[pila.length - 1] || ['inicio']; PANTALLAS[n](p); }
  const $ = (s) => screen.querySelector(s);
  const $$ = (s) => [...screen.querySelectorAll(s)];

  /* reduce una foto a 900 px y la pasa a JPEG para que no pese */
  function comprimir(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 900 / Math.max(img.width, img.height));
        const cv = document.createElement('canvas'); cv.width = img.width * k; cv.height = img.height * k;
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        res(cv.toDataURL('image/jpeg', .8));
      };
      img.onerror = rej; img.src = url;
    });
  }

  const PANTALLAS = {
    /* ---------------- entrar ---------------- */
    entrar() {
      pintar(`<div class="welcome">
          <img src="assets/emblem.webp" alt="" width="120" class="welcome__emblem">
          <p class="welcome__title">Espejo de Comunicación</p>
          <p class="welcome__text">Entra con la cuenta de Discord que usas en la whitelist.</p>
          <button class="mbtn mbtn--discord" id="go">Entrar con Discord</button>
          ${Datos.conectado ? '' : '<p class="welcome__small">En la demostración no se usa tu Discord de verdad.</p>'}
        </div>`, { clase: 'is-welcome' });
      $('#go').addEventListener('click', async () => {
        $('#go').disabled = true;
        try { perfil = await Datos.entrar(); if (perfil) arrancar(); } catch (e) { alert('No se pudo entrar: ' + e.message); $('#go').disabled = false; }
      });
    },

    /* ---------------- sin ficha aprobada: el Espejo está dormido ---------------- */
    async camino() {
      let est = null;
      try { est = await Datos.admision.estado(); } catch (e) { est = null; }
      const paso = (ok, abierto, t, d) => `<li class="camino__paso ${ok ? 'is-ok' : abierto ? 'is-now' : 'is-lock'}"><span class="camino__n">${ok ? '✓' : abierto ? '•' : '·'}</span><span><b>${t}</b><small>${d}</small></span></li>`;
      const a = est ? est.alpha : {}, x = est ? est.examen : {}, f = est ? est.ficha : {};
      const fichaTxt = { sin: f.abierta ? 'Abierta: ya puedes escribirla.' : 'Se abrirá más adelante.', pendiente: 'Enviada. El staff la está revisando.', cambios: 'El staff te pide cambios.', rechazada: 'Rechazada. Lee la nota del staff.', aprobada: 'Aprobada.' }[f.estado || 'sin'];
      pintar(`<div class="camino">
          <img src="assets/emblem.webp" alt="" width="84" class="camino__emblem">
          <p class="camino__t">Tu Espejo todavía está dormido</p>
          <p class="camino__d">Despierta cuando el staff aprueba la ficha de tu personaje. Hasta entonces, este es tu camino:</p>
          <ol class="camino__pasos">
            ${paso(a.apuntado, true, 'Alpha', a.apuntado ? 'Estás apuntado.' : 'Apúntate desde la carta de la Alpha.')}
            ${paso(x.aprobado, x.abierto, 'Examen de whitelist', x.aprobado ? 'Aprobado.' : x.abierto ? 'Abierto.' : 'Se abrirá más adelante.')}
            ${paso(f.estado === 'aprobada', f.abierta || (f.estado && f.estado !== 'sin'), 'Ficha de personaje', fichaTxt)}
            ${paso(false, false, 'Carta de la ceremonia', 'Te llega al aprobarse la ficha.')}
          </ol>
          <a class="mbtn mbtn--wide" href="admision.html">Ver mi admisión</a>
          ${a.apuntado ? '' : '<a class="mbtn mbtn--ghost mbtn--wide" href="alpha.html">Apuntarme a la Alpha</a>'}
          ${Datos.conectado ? '' : '<button class="mbtn mbtn--ghost mbtn--wide" id="staffDemo">Ver como staff (demo)</button>'}
          <button class="mbtn mbtn--ghost mbtn--wide" id="out">Cerrar sesión</button>
        </div>`, { clase: 'is-welcome' });
      const sd = $('#staffDemo'); if (sd) sd.addEventListener('click', async () => { await Datos.verComoStaff(true); arrancar(); });
      $('#out').addEventListener('click', async () => { await Datos.salir(); location.reload(); });
    },

    /* ---------------- ficha aprobada y carta sin abrir ---------------- */
    lechuza() {
      pintar(`<div class="camino">
          <div class="camino__sobre" aria-hidden="true"><span></span></div>
          <p class="camino__t">Te ha llegado una lechuza</p>
          <p class="camino__d">Trae una carta de la Universidad Mágica de Hogwarts a nombre de <b>${esc(yo.nombre)}</b>.</p>
          <a class="mbtn mbtn--wide" href="carta.html">Abrir la carta</a>
          <button class="mbtn mbtn--ghost mbtn--wide" id="luego">Más tarde</button>
        </div>`, { clase: 'is-welcome' });
      $('#luego').addEventListener('click', () => { pila.length = 0; ir('inicio'); });
    },

    /* ---------------- personaje de pruebas (solo staff) ---------------- */
    nuevo() {
      pintar(`<form class="form" id="f">
          <p class="lead-s">Eres staff: puedes crear un personaje de pruebas sin pasar por la ficha.</p>
          <label>Nombre y apellido<input name="nombre" required maxlength="40" autocomplete="off"></label>
          <label>Edad<input name="edad" type="number" min="18" max="200" value="18" required></label>
          <p class="hint">Los jugadores no ven esto: su Espejo se activa al aprobarse su ficha.</p>
          <button class="mbtn">Grabar mi nombre en el espejo</button>
        </form>`, { titulo: 'Personaje de pruebas', atras: false });
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault(); const f = new FormData(e.target);
        yo = await Datos.crearPersonaje({ nombre: f.get('nombre').trim(), edad: +f.get('edad') });
        pila.length = 0; ir('inicio');
      });
    },

    /* ---------------- inicio ---------------- */
    async inicio() {
      const sinLeer = abierta(APPS.find((x) => x.k === 'lechuzas')) ? await Datos.lechuzas.sinLeer() : 0;
      estilo = await Datos.estilo.get();
      const h = new Date();
      const visibles = APPS.filter((a) => !a.staff || esStaff());
      const boton = (a) => {
        const cerrada = !abierta(a);
        const badge = a.k === 'lechuzas' && sinLeer ? `<b class="badge">${sinLeer}</b>` : '';
        const marca = cerrada ? '<i class="lock" aria-hidden="true"><svg viewBox="0 0 12 14"><rect x="1" y="6" width="10" height="7.5" rx="2"/><path d="M3.5 6V4.2a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></i>' : a.juego ? '<i class="tag-juego">juego</i>' : '';
        return `<button class="app ${cerrada ? 'is-locked' : ''} ${a.juego ? 'is-game' : ''}" data-app="${a.k}" aria-label="${a.n}${cerrada ? ' (cerrada hasta la Alpha)' : a.juego ? ' (solo en el juego)' : ''}">${icon(a.k)}<span>${a.n}</span>${badge}${marca}</button>`;
      };
      const fecha = h.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
      pintar(`<div class="mhome">
          <p class="mhome__fecha">${esc(fecha)}</p>
          <button class="home__me" data-app="perfil">${tarjeta(yo, estilo)}</button>
          ${Datos.fase === 'antes' ? `<p class="home__note">Antes de la Alpha${esStaff() ? ' · vista de staff' : ''}: algunas apps abren con el servidor</p>` : ''}
          <div class="apps">${visibles.filter((a) => !DOCK.includes(a.k)).map(boton).join('')}</div>
          <div class="mdock">${DOCK.map((k) => visibles.find((a) => a.k === k)).filter(Boolean).map(boton).join('')}</div>
        </div>`, { clase: 'is-home' });
      $$('[data-app]').forEach((b) => b.addEventListener('click', () => {
        const a = APPS.find((x) => x.k === b.dataset.app);
        if (a.link) { location.href = a.link; return; }
        if (a.juego) { ir('solojuego', a); return; }
        if (!abierta(a)) { ir('cerrada', a); return; }
        ir(a.k);
      }));
    },

    cerrada(a) {
      pintar(`<div class="closed"><span class="closed__lock">🔒</span><p class="lead-s">${esc(a.n)} se abre con la Alpha.</p>
        <p class="hint">Mientras tanto, puedes preparar tu perfil, mirar el tablón y enviar tu ficha de personaje en Trámites.</p>
        <button class="mbtn" id="pf">Preparar mi perfil</button></div>`, { titulo: a.n });
      $('#pf').addEventListener('click', () => ir('perfil'));
    },
    solojuego(a) {
      const textos = {
        llamadas: 'Las llamadas de voz solo funcionan con el Espejo de tu personaje dentro del juego: allí os oiréis aunque estéis lejos.',
        emergencias: 'Los avisos de emergencia (sanadores, aurores) se mandan desde el Espejo del juego, con tu posición.'
      };
      pintar(`<div class="closed">${icon(a.k)}<p class="lead-s">${esc(textos[a.k] || 'Esta función solo está en el juego.')}</p>
        <p class="hint">En el juego se abre con la tecla del Espejo.</p></div>`, { titulo: a.n });
    },

    /* ---------------- perfil ---------------- */
    async perfil() {
      estilo = await Datos.estilo.get();
      pintar(`${tarjeta(yo, estilo, true)}
        <p class="bio">${esc(yo.bio || 'Todavía no has escrito nada sobre tu personaje.')}</p>
        <button class="mbtn mbtn--wide" id="pz">Personalizar</button>
        <button class="mbtn mbtn--ghost mbtn--wide" id="bio">Editar presentación</button>`, { titulo: 'Perfil' });
      $('#pz').addEventListener('click', () => ir('personalizar', 'marco'));
      $('#bio').addEventListener('click', () => ir('bio'));
    },
    bio() {
      pintar(`<form class="form" id="f"><label>Cómo es tu personaje<textarea name="bio" rows="5" maxlength="240">${esc(yo.bio)}</textarea></label><button class="mbtn">Guardar</button></form>`, { titulo: 'Presentación' });
      $('#f').addEventListener('submit', async (e) => { e.preventDefault(); const t = e.target.bio.value.trim(); await Datos.guardarBio(t); yo.bio = t; pila.pop(); PANTALLAS.perfil(); });
    },
    async personalizar(tipo) {
      estilo = await Datos.estilo.get();
      const tengo = await Datos.estilo.tengo();
      const TIPOS = [['marco', 'Marcos'], ['fondo', 'Fondos'], ['color', 'Nombre'], ['titulo', 'Títulos'], ['insignia', 'Insignias']];
      const lista = COSMETICOS.filter((c) => c.tipo === tipo);
      const puesto = (c) => (tipo === 'insignia' ? (estilo.insignias || []).includes(c.id) : estilo[tipo] === c.id);
      pintar(`${tarjeta(yo, estilo)}
        <div class="seg">${TIPOS.map(([k, n]) => `<button data-t="${k}" class="${k === tipo ? 'is-on' : ''}">${n}</button>`).join('')}</div>
        <ul class="cos">${lista.map((c) => {
          const mio = tengo.has(c.id);
          return `<li class="cos__item ${mio ? '' : 'is-locked'}">
            <span class="cos__prev cos__prev--${esc(tipo)} ${esc(c.id)}">${tipo === 'color' ? 'Aa' : tipo === 'titulo' ? '«»' : tipo === 'insignia' ? esc(c.nombre[0]) : ''}</span>
            <span class="row__main"><b>${esc(c.nombre)}</b><small class="src src--${esc(c.origen)}">${ORIGEN[c.origen]}${!mio && c.como ? ' · ' + esc(c.como) : ''}</small></span>
            ${mio ? `<button class="mbtn mbtn--s ${puesto(c) ? 'mbtn--ghost' : ''}" data-usar="${esc(c.id)}">${puesto(c) ? (tipo === 'insignia' ? 'Quitar' : 'Puesto') : 'Usar'}</button>` : '<span class="pill">🔒</span>'}
          </li>`;
        }).join('')}</ul>
        <p class="hint">Lo que se consigue apoyando al servidor es solo estético. La tienda de apoyo abrirá más adelante; lo de «Se consigue jugando» llega solo cuando lo logras en el juego.</p>`, { titulo: 'Personalizar' });
      $$('[data-t]').forEach((b) => b.addEventListener('click', () => { pila[pila.length - 1][1] = b.dataset.t; PANTALLAS.personalizar(b.dataset.t); }));
      $$('[data-usar]').forEach((b) => b.addEventListener('click', async () => {
        const id = b.dataset.usar;
        if (tipo === 'insignia') {
          let l = [...(estilo.insignias || [])];
          l = l.includes(id) ? l.filter((x) => x !== id) : [...l, id].slice(-3);
          await Datos.estilo.guardar({ insignias: l });
        } else if (estilo[tipo] !== id) await Datos.estilo.guardar({ [tipo]: id });
        PANTALLAS.personalizar(tipo);
      }));
    },

    /* ---------------- tablón ---------------- */
    async tablon() {
      const l = await Datos.tablon.listar();
      const puedeCrear = Datos.fase !== 'antes' || esStaff();
      const fecha = (iso) => iso ? new Date(iso).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Fecha por anunciar';
      pintar(`${puedeCrear ? '<button class="mbtn mbtn--wide" id="nuevo">＋ Anunciar un evento</button>' : '<p class="hint">Antes de la Alpha solo el staff publica en el tablón.</p>'}
        <div class="feed">${l.map((e) => `<article class="ev ${e.oficial ? 'ev--oficial' : ''}">
            ${e.oficial ? '<span class="ev__tag">Oficial</span>' : ''}
            <h3>${esc(e.titulo)}</h3>
            <p class="ev__meta">${esc(fecha(e.cuando))} · ${esc(e.lugar || '')}</p>
            ${e.texto ? `<p>${esc(e.texto)}</p>` : ''}
            <p class="ev__meta">Organiza ${esc(e.autor || '')} · ${e.total} ${e.total === 1 ? 'asistente' : 'asistentes'}</p>
            <button class="mbtn mbtn--s ${e.voy ? 'mbtn--ghost' : ''}" data-voy="${esc(e.id)}">${e.voy ? 'Apuntado ✓' : 'Me apunto'}</button>
          </article>`).join('') || '<p class="empty">No hay eventos anunciados.</p>'}</div>`, { titulo: 'Tablón' });
      const n = $('#nuevo'); if (n) n.addEventListener('click', () => ir('nuevoEvento'));
      $$('[data-voy]').forEach((b) => b.addEventListener('click', async () => { await Datos.tablon.apuntarme(b.dataset.voy); PANTALLAS.tablon(); }));
    },
    nuevoEvento() {
      pintar(`<form class="form" id="f">
          <label>Título<input name="titulo" required maxlength="60"></label>
          <label>Cuándo<input name="cuando" type="datetime-local"></label>
          <label>Dónde<input name="lugar" required maxlength="60"></label>
          <label>Qué va a pasar<textarea name="texto" rows="3" maxlength="300"></textarea></label>
          ${esStaff() ? '<label class="check"><input type="checkbox" name="oficial"> Evento oficial del servidor</label>' : ''}
          <button class="mbtn">Publicar en el tablón</button></form>`, { titulo: 'Nuevo evento' });
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault(); const f = new FormData(e.target);
        await Datos.tablon.crear({ titulo: f.get('titulo').trim(), cuando: f.get('cuando') ? new Date(f.get('cuando')).toISOString() : null, lugar: f.get('lugar').trim(), texto: f.get('texto').trim(), oficial: f.get('oficial') === 'on' });
        pila.pop(); PANTALLAS.tablon();
      });
    },

    /* ---------------- grupos ---------------- */
    async grupos() {
      const l = await Datos.grupos.listar();
      pintar(`<button class="mbtn mbtn--wide" id="nuevo">＋ Nuevo grupo</button>
        ${l.length ? `<ul class="list">${l.map((g) => `<li><button class="row" data-g="${esc(g.id)}"><span class="av av--grupo" style="--s:40px">${esc(g.nombre[0])}</span><span class="row__main"><b>${esc(g.nombre)}</b><small>${esc(g.ultimo ? g.ultimo.texto : 'Sin mensajes todavía')}</small></span></button></li>`).join('')}</ul>` : '<p class="empty">No estás en ningún grupo.</p>'}`, { titulo: 'Grupos' });
      $('#nuevo').addEventListener('click', () => ir('nuevoGrupo'));
      $$('[data-g]').forEach((b) => b.addEventListener('click', () => ir('grupo', b.dataset.g)));
    },
    async nuevoGrupo() {
      const gente = (await Datos.personajes()).sort((a, b) => a.nombre.localeCompare(b.nombre));
      pintar(`<form class="form" id="f"><label>Nombre del grupo<input name="nombre" required maxlength="40"></label>
          <fieldset class="pick-people"><legend>¿Quién entra?</legend>${gente.map((c) => `<label class="check">${avatar(c, 28)}<input type="checkbox" name="m" value="${esc(c.id)}"> ${esc(c.nombre)}</label>`).join('')}</fieldset>
          <button class="mbtn">Crear grupo</button></form>`, { titulo: 'Nuevo grupo' });
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault(); const f = new FormData(e.target); const m = f.getAll('m');
        if (!m.length) { alert('Elige al menos a una persona.'); return; }
        const g = await Datos.grupos.crear(f.get('nombre').trim(), m);
        pila.pop(); ir('grupo', g.id);
      });
    },
    async grupo(id) {
      const [info, msgs] = await Promise.all([Datos.grupos.info(id), Datos.grupos.mensajes(id)]);
      pintar(`<p class="hint center">${esc(info.gente.map((c) => c.nombre).join(', '))}</p>
        <div class="chat" id="chat">${msgs.map((m) => `<p class="msg ${m.mio ? 'msg--me' : ''}">${m.mio ? '' : `<b class="msg__who">${esc(m.autor && m.autor.nombre)}</b>`}${esc(m.texto)}<small>${hace(m.creado)}</small></p>`).join('') || '<p class="empty">Escribid el primer mensaje.</p>'}</div>
        <form class="composer" id="f"><input name="t" placeholder="Escribe al grupo…" autocomplete="off" maxlength="500" aria-label="Mensaje"><button aria-label="Enviar">➤</button></form>`, { titulo: info.nombre, clase: 'is-chat' });
      const c = $('#chat'); c.scrollTop = c.scrollHeight;
      $('#f').addEventListener('submit', async (e) => { e.preventDefault(); const t = e.target.t.value.trim(); if (!t) return; await Datos.grupos.enviar(id, t); PANTALLAS.grupo(id); });
    },

    /* ---------------- lechuzas ---------------- */
    async lechuzas() {
      const hilos = await Datos.lechuzas.hilos();
      pintar(hilos.length ? `<ul class="list">${hilos.map((h) => `<li><button class="row" data-con="${esc(h.con.id)}">${avatar(h.con)}<span class="row__main"><b>${esc(h.con.nombre)}</b><small>${esc(h.ultimo.texto)}</small></span><span class="row__side">${hace(h.ultimo.creado)}${h.sinLeer ? `<b class="badge">${h.sinLeer}</b>` : ''}</span></button></li>`).join('')}</ul>`
        : '<p class="empty">Ninguna lechuza todavía. Escribe a alguien desde Contactos.</p>', { titulo: 'Lechuzas' });
      $$('[data-con]').forEach((b) => b.addEventListener('click', () => ir('chat', b.dataset.con)));
    },
    async chat(con) {
      const todos = await Datos.personajes(), otro = todos.find((c) => c.id === con) || { nombre: '…' };
      const msgs = await Datos.lechuzas.mensajes(con);
      pintar(`<div class="chat" id="chat">${msgs.map((m) => `<p class="msg ${m.mio ? 'msg--me' : ''}">${esc(m.texto)}<small>${hace(m.creado)}</small></p>`).join('') || '<p class="empty">Enviad la primera lechuza.</p>'}</div>
        <form class="composer" id="f"><input name="t" placeholder="Escribe tu mensaje…" autocomplete="off" maxlength="500" aria-label="Mensaje"><button aria-label="Enviar">➤</button></form>`, { titulo: otro.nombre, clase: 'is-chat' });
      const c = $('#chat'); c.scrollTop = c.scrollHeight;
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault(); const t = e.target.t.value.trim(); if (!t) return;
        await Datos.lechuzas.enviar(con, t); PANTALLAS.chat(con);
      });
    },

    /* ---------------- retratos ---------------- */
    async retratos() {
      const lista = await Datos.retratos.listar();
      pintar(`<button class="mbtn mbtn--wide" id="nuevo">＋ Nuevo retrato</button>
        <div class="feed">${lista.map((r) => `<article class="post">
            <header>${avatar(r.autor, 32)}<b>${esc(r.autor && r.autor.nombre)}</b><small>${hace(r.creado)}</small></header>
            ${r.imagen ? `<img src="${esc(r.imagen)}" alt="" loading="lazy">` : ''}
            <p>${esc(r.texto)}</p>
            <button class="like ${r.meGusta ? 'is-on' : ''}" data-like="${esc(r.id)}" aria-pressed="${r.meGusta}">♥ ${r.total}</button>
          </article>`).join('')}</div>`, { titulo: 'Retratos' });
      $('#nuevo').addEventListener('click', () => ir('publicar'));
      $$('[data-like]').forEach((b) => b.addEventListener('click', async () => { await Datos.retratos.meGusta(b.dataset.like); PANTALLAS.retratos(); }));
    },
    publicar() {
      let foto = null;
      pintar(`<form class="form" id="f">
          <label class="pick">Foto<input type="file" accept="image/*" id="file"><span id="prev" class="pick__box">Elegir una imagen</span></label>
          <label>Texto<textarea name="t" rows="3" maxlength="300" required></textarea></label>
          <button class="mbtn">Publicar</button>
        </form>`, { titulo: 'Nuevo retrato' });
      $('#file').addEventListener('change', async (e) => {
        const f = e.target.files[0]; if (!f) return;
        foto = await comprimir(f); $('#prev').innerHTML = `<img src="${foto}" alt="Vista previa">`;
      });
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault();
        try { await Datos.retratos.publicar({ texto: e.target.t.value.trim(), imagen: foto }); pila.pop(); PANTALLAS.retratos(); }
        catch (x) { alert('No se pudo publicar. ' + (Datos.conectado ? x.message : 'En la demostración caben pocas fotos; borra datos en Ajustes.')); }
      });
    },

    /* ---------------- amortentia ---------------- */
    async amortentia() {
      if (!(await Datos.amortentia.activo())) {
        pintar(`<form class="form" id="f">
            <p class="lead-s">Amortentia te enseña otros personajes que también buscan compañía. Si os gustáis los dos, os llega una lechuza.</p>
            <label>Cuéntales algo de ${esc(yo.nombre)}<textarea name="bio" rows="3" maxlength="200" required>${esc(yo.bio)}</textarea></label>
            <button class="mbtn">Beber la poción</button>
          </form>`, { titulo: 'Amortentia', clase: 'is-love' });
        $('#f').addEventListener('submit', async (e) => { e.preventDefault(); await Datos.amortentia.activar(e.target.bio.value.trim()); yo.bio = e.target.bio.value.trim(); PANTALLAS.amortentia(); });
        return;
      }
      const c = await Datos.amortentia.siguiente();
      pintar(`<div class="love">
          ${c ? `<article class="card-love" id="card">
              <div class="card-love__face" style="--c:${esc(c.color || '#5a2b6b')}">${iniciales(c.nombre)}</div>
              <h3>${esc(c.nombre)}<small>${esc(c.edad || '')}</small></h3>
              <p>${esc(c.bio || 'Prefiere que se lo preguntes en persona.')}</p>
            </article>
            <div class="love__btns"><button class="round" data-v="0" aria-label="Pasar">✕</button><button class="round round--love" data-v="1" aria-label="Me gusta">♥</button></div>`
          : '<p class="empty">No quedan más perfiles por ahora. Vuelve más tarde.</p>'}
          <button class="mbtn mbtn--ghost" id="parejas">Mis parejas</button>
        </div>`, { titulo: 'Amortentia', clase: 'is-love' });
      $('#parejas').addEventListener('click', () => ir('parejas'));
      if (!c) return;
      const card = $('#card');
      async function votar(si) {
        card.classList.add(si ? 'go-right' : 'go-left');
        const r = await Datos.amortentia.votar(c.id, si);
        setTimeout(() => { if (r.match) PANTALLAS.match(c); else PANTALLAS.amortentia(); }, 320);
      }
      $$('[data-v]').forEach((b) => b.addEventListener('click', () => votar(b.dataset.v === '1')));
      // deslizar con el dedo o el ratón
      let x0 = null;
      card.addEventListener('pointerdown', (e) => { x0 = e.clientX; card.setPointerCapture(e.pointerId); });
      card.addEventListener('pointermove', (e) => { if (x0 == null) return; const dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; });
      card.addEventListener('pointerup', (e) => { const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 80) votar(dx > 0); else card.style.transform = ''; });
    },
    match(c) {
      pintar(`<div class="matched"><p class="matched__title">¡Amortentia!</p><div class="matched__faces">${avatar(yo, 64)}${avatar(c, 64)}</div><p>A ${esc(c.nombre)} también le gustas. Os ha llegado una lechuza.</p>
        <button class="mbtn" id="ch">Escribirle</button><button class="mbtn mbtn--ghost" id="seg">Seguir mirando</button></div>`, { titulo: 'Amortentia', clase: 'is-love' });
      $('#ch').addEventListener('click', () => ir('chat', c.id));
      $('#seg').addEventListener('click', () => PANTALLAS.amortentia());
    },
    async parejas() {
      const l = await Datos.amortentia.parejas();
      pintar(l.length ? `<ul class="list">${l.map((c) => `<li><button class="row" data-con="${esc(c.id)}">${avatar(c)}<span class="row__main"><b>${esc(c.nombre)}</b><small>Escribir una lechuza</small></span></button></li>`).join('')}</ul>` : '<p class="empty">Todavía no hay parejas.</p>', { titulo: 'Mis parejas', clase: 'is-love' });
      $$('[data-con]').forEach((b) => b.addEventListener('click', () => ir('chat', b.dataset.con)));
    },

    /* ---------------- contactos ---------------- */
    async contactos() {
      const l = (await Datos.personajes()).sort((a, b) => a.nombre.localeCompare(b.nombre));
      pintar(`<ul class="list">${l.map((c) => `<li><button class="row" data-con="${esc(c.id)}">${avatar(c)}<span class="row__main"><b>${esc(c.nombre)}</b><small>${esc(c.bio || '')}</small></span></button></li>`).join('')}</ul>`, { titulo: 'Contactos' });
      $$('[data-con]').forEach((b) => b.addEventListener('click', () => ir('chat', b.dataset.con)));
    },

    /* ---------------- trámites ---------------- */
    async tramites() {
      const [conv, mias] = await Promise.all([Datos.tramites.convocatorias(), Datos.tramites.mias()]);
      const est = { pendiente: 'Pendiente', aprobada: 'Aprobada', rechazada: 'Rechazada', cambios: 'Cambios' };
      pintar(`<h3 class="sub">Convocatorias</h3>
        <ul class="list">${conv.filter((k) => k.tipo !== 'alpha').map((k) => `<li class="conv ${k.abierta ? 'is-open' : ''}">
            <span class="row__main"><b>${esc(k.titulo)}</b><small>${esc(k.texto || '')}${k.cupo ? ` · ${k.cupo} plazas` : ''}</small></span>
            ${!k.abierta ? '<span class="pill">Cerrada</span>' : ['ficha', 'whitelist'].includes(k.tipo) ? '<a class="mbtn mbtn--s" href="admision.html">Ir</a>' : `<button class="mbtn mbtn--s" data-tipo="${esc(k.tipo)}">Solicitar</button>`}
          </li>`).join('')}
          <li class="conv is-open"><span class="row__main"><b>Alpha</b><small>Se pide desde la carta de la Alpha.</small></span><a class="mbtn mbtn--s" href="alpha.html">Ir</a></li>
          ${yo.estado === 'aprobada' ? '<li class="conv is-open"><span class="row__main"><b>Carta de la ceremonia</b><small>Tu invitación a la Ruptura del Sello.</small></span><a class="mbtn mbtn--s" href="carta.html">Ver</a></li>' : ''}
        </ul>
        <h3 class="sub">Mis solicitudes</h3>
        ${mias.length ? `<ul class="list">${mias.map((s) => `<li class="conv"><span class="row__main"><b>${esc(TITULOS[s.tipo] || s.tipo)}</b><small>${hace(s.creado)}${s.nota ? ' · ' + esc(s.nota) : ''}</small></span><span class="pill pill--${esc(s.estado)}">${est[s.estado] || esc(s.estado)}</span></li>`).join('')}</ul>` : '<p class="empty">No has enviado ninguna.</p>'}`, { titulo: 'Trámites' });
      $$('[data-tipo]').forEach((b) => b.addEventListener('click', () => ir('solicitud', b.dataset.tipo)));
    },
    solicitud(tipo) {
      const campos = FORMULARIOS[tipo] || [];
      pintar(`<form class="form" id="f">${campos.map(([n, l, t, extra]) => `<label>${esc(l)}${t === 'area'
          ? `<textarea name="${n}" rows="4" required ${extra || ''}></textarea>` : `<input name="${n}" type="${t || 'text'}" required ${extra || ''}>`}</label>`).join('')}
        <button class="mbtn">Enviar solicitud</button></form>`, { titulo: TITULOS[tipo] || 'Solicitud' });
      if (tipo === 'ficha') { $('[name=nombre]').value = yo.nombre; $('[name=edad]').value = yo.edad || ''; }
      if (tipo === 'whitelist') $('[name=discord]').value = perfil.usuario || '';
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault();
        await Datos.tramites.enviar(tipo, Object.fromEntries(new FormData(e.target)));
        pila.pop(); PANTALLAS.tramites();
      });
    },

    /* ---------------- ajustes ---------------- */
    ajustes() {
      pintar(`<ul class="list">
          <li class="conv"><span class="row__main"><b>Cuenta</b><small>Discord: ${esc(perfil.usuario)}${perfil.rol === 'staff' ? ' · staff' : ''}</small></span></li>
          <li class="conv"><span class="row__main"><b>Personaje</b><small>${esc(yo.nombre)} · ficha ${esc(yo.estado)}</small></span></li>
          <li class="conv"><span class="row__main"><b>Fase del servidor</b><small>${Datos.fase === 'antes' ? 'Antes de la Alpha: las apps sociales están cerradas' : Datos.fase === 'alpha' ? 'Alpha' : 'Abierto'}</small></span></li>
          <li class="conv"><span class="row__main"><b>Vincular con el juego</b><small>Próximamente: escribe /espejo web en el juego para enlazar este Espejo con el de tu personaje.</small></span><span class="pill">Pronto</span></li>
        </ul>
        ${Datos.conectado ? '' : `<button class="mbtn mbtn--ghost mbtn--wide" id="staffDemo">${esStaff() ? 'Ver como jugador (demo)' : 'Ver como staff (demo)'}</button>`}
        ${Datos.conectado ? '' : '<button class="mbtn mbtn--ghost mbtn--wide" id="reset">Borrar datos de la demostración</button>'}
        <button class="mbtn mbtn--wide" id="out">Cerrar sesión</button>`, { titulo: 'Ajustes' });
      const sd = $('#staffDemo'); if (sd) sd.addEventListener('click', async () => { await Datos.verComoStaff(!esStaff()); perfil = await Datos.sesion(); pila.length = 0; ir('inicio'); });
      const r = $('#reset'); if (r) r.addEventListener('click', async () => { if (confirm('¿Borrar todo lo que has hecho en la demostración?')) { await Datos.borrarTodo(); location.reload(); } });
      $('#out').addEventListener('click', async () => { await Datos.salir(); location.reload(); });
    }
  };

  const TITULOS = { ficha: 'Ficha de personaje', negocio: 'Solicitud de negocio', whitelist: 'Whitelist', alpha: 'Alpha' };
  /* CAMBIA: preguntas de cada solicitud: [nombre, etiqueta, tipo ('area' = texto largo), atributos] */
  const FORMULARIOS = {
    ficha: [['nombre', 'Nombre del personaje'], ['edad', 'Edad', 'number', 'min="11" max="200"'], ['origen', 'De dónde viene'], ['historia', 'Su historia', 'area', 'minlength="80"'], ['rasgos', 'Cómo es (carácter, manías, miedos)', 'area']],
    negocio: [['negocio', 'Nombre del negocio'], ['tipo', 'Qué vende o qué ofrece'], ['descripcion', 'Cómo lo llevarías', 'area'], ['horario', 'Cuándo podrías atenderlo']],
    whitelist: [['discord', 'Usuario de Discord'], ['experiencia', 'Tu experiencia en rol', 'area'], ['motivo', 'Por qué quieres entrar', 'area']]
  };

  async function arrancar() {
    perfil = await Datos.sesion();
    if (!perfil) return ir('entrar');
    yo = await Datos.miPersonaje();
    pila.length = 0;
    if (esStaff()) return ir(yo ? 'inicio' : 'nuevo');
    if (!yo || yo.estado !== 'aprobada') return ir('camino');
    let leida = null; try { leida = localStorage.getItem('2toxic-carta-leida'); } catch (e) { /* nada */ }
    ir(leida === String(yo.id || yo.nombre) ? 'inicio' : 'lechuza');
  }
  arrancar().catch((e) => { screen.innerHTML = `<p class="empty">No se ha podido abrir el Espejo: ${esc(e.message)}</p>`; });
})();
