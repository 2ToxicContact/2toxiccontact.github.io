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
  const fotoOk = (f) => typeof f === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(f);
  const avatar = (c, size = 40) => `<span class="av ${c && fotoOk(c.foto) ? 'av--foto' : ''}" style="--c:${esc((c && c.color) || '#1e1810')};--s:${size}px">${c && fotoOk(c.foto) ? `<img src="${c.foto}" alt="">` : iniciales(c && c.nombre)}</span>`;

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
  const VISTA = '2toxic-vista-jugador';
  const vistaJugador = () => { try { return sessionStorage.getItem(VISTA) === '1'; } catch (e) { return false; } };
  const soyStaff = () => !!(perfil && perfil.rol === 'staff');      // el rol de verdad
  const esStaff = () => soyStaff() && !vistaJugador();               // lo que ve ahora mismo
  const abierta = (a) => !a.social || Datos.fase !== 'antes' || esStaff();
  const cos = (id) => COSMETICOS.find((c) => c.id === id) || {};

  /* ---------- medallas de las insignias ----------
     Cinta de dos colores, aro de metal grabado, esmalte y emblema propio.
     Los degradados se definen una sola vez en la página. */
  if (!document.getElementById('medallasDefs')) {
    document.body.insertAdjacentHTML('beforeend', `<svg id="medallasDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <linearGradient id="mm-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#e2b24c"/><stop offset=".7" stop-color="#9a6a17"/><stop offset="1" stop-color="#f0cf7c"/></linearGradient>
      <linearGradient id="mm-plata" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c3cad1"/><stop offset=".75" stop-color="#6f7881"/><stop offset="1" stop-color="#dfe4e8"/></linearGradient>
      <linearGradient id="mm-bronce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9b0"/><stop offset=".4" stop-color="#c47f45"/><stop offset=".75" stop-color="#6e3d17"/><stop offset="1" stop-color="#e0a774"/></linearGradient>
      <radialGradient id="mm-brillo" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>
    </defs></svg>`);
  }
  const MEDALLAS = {
    'i-alpha':    { metal: 'plata',  cinta: ['#84f54d', '#16210f'], esmalte: '#1d5a26', icono: '<circle cx="17.2" cy="31.3" r="2.9" fill="none" stroke="#eaffdc" stroke-width="1.6"/><path d="M19.3 33.4l6.2 6.2M23.4 37.5l-1.8 1.8M25.5 39.6l-1.8 1.8" fill="none" stroke="#eaffdc" stroke-width="1.6" stroke-linecap="round"/>' },
    'i-fundador': { metal: 'oro',    cinta: ['#7d1a28', '#e2b24c'], esmalte: '#5b1520', icono: '<path d="M13.6 38.6h12.8l1.1-7.6-4.3 3.1-3.2-5.4-3.2 5.4-4.3-3.1z" fill="#ffe7a3" stroke="#8a5d12" stroke-width=".6" stroke-linejoin="round"/><circle cx="20" cy="27.6" r="1" fill="#ffe7a3"/><circle cx="12.6" cy="30.4" r=".8" fill="#ffe7a3"/><circle cx="27.4" cy="30.4" r=".8" fill="#ffe7a3"/>' },
    'i-cromos':   { metal: 'oro',    cinta: ['#2a6fd1', '#f1f4fb'], esmalte: '#1b3f7a', icono: '<rect x="13.4" y="28.8" width="7.2" height="9.8" rx="1.2" transform="rotate(-14 17 33.7)" fill="#cfe2ff" stroke="#0e2448" stroke-width=".6"/><rect x="18.6" y="29.2" width="7.2" height="9.8" rx="1.2" transform="rotate(9 22.2 34.1)" fill="#fff" stroke="#0e2448" stroke-width=".6"/><path d="M22.2 31.6l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="#e2b24c"/>' },
    'i-duelo':    { metal: 'bronce', cinta: ['#b3202f', '#1a0a0d'], esmalte: '#6e1520', icono: '<path d="M13.8 40.2l12.4-12.4M13.8 27.8l12.4 12.4" stroke="#ffe0c4" stroke-width="1.7" stroke-linecap="round"/><circle cx="26.6" cy="27.4" r="1.4" fill="#fff3c4"/><circle cx="13.4" cy="27.4" r="1.4" fill="#fff3c4"/><path d="M28.6 25.6l1-1M29.4 27.6h1.3M11.4 25.6l-1-1M10.6 27.6H9.3" stroke="#fff3c4" stroke-width=".8" stroke-linecap="round"/>' }
  };
  function medalla(id, clase = '') {
    const m = MEDALLAS[id] || { metal: 'plata', cinta: ['#888', '#444'], esmalte: '#333', icono: `<text x="20" y="37.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${esc((cos(id).nombre || '?')[0])}</text>` };
    const [c1, c2] = m.cinta;
    return `<svg class="medalla ${clase}" viewBox="0 0 40 50" role="img" aria-label="${esc(cos(id).nombre || 'Insignia')}"><title>${esc(cos(id).nombre || '')}</title>
      <path d="M11 0h8.6l3.6 20.5h-7.6z" fill="${c1}"/><path d="M13.6 0h2.2l3.4 20.5h-2.2z" fill="${c2}" opacity=".85"/>
      <path d="M29 0h-8.6l-3.6 20.5h7.6z" fill="${c2}"/><path d="M26.4 0h-2.2l-3.4 20.5h2.2z" fill="${c1}" opacity=".85"/>
      <rect x="15.2" y="18.6" width="9.6" height="3.6" rx="1.2" fill="url(#mm-${m.metal})"/>
      <circle cx="20" cy="34" r="13.6" fill="url(#mm-${m.metal})"/>
      <circle cx="20" cy="34" r="12.2" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".5" stroke-dasharray=".8 1.1"/>
      <circle cx="20" cy="34" r="10.6" fill="${m.esmalte}" stroke="rgba(0,0,0,.45)" stroke-width=".7"/>
      ${m.icono}
      <circle cx="20" cy="34" r="13.6" fill="url(#mm-brillo)"/>
    </svg>`;
  }
  const ORIGEN = { gratis: 'Gratis', juego: 'Se consigue jugando', apoyo: 'Apoyo al servidor', evento: 'Evento' };
  function tarjeta(c, e, grande) {
    const ins = (e.insignias || []).map((i) => medalla(i, 'medalla--s')).join('');
    return `<div class="pcard pcard--${esc(e.fondo)} ${grande ? 'pcard--big' : ''}">
      <span class="pav pav--${esc(e.marco)} ${c && fotoOk(c.foto) ? 'pav--foto' : ''}" style="--c:${esc((c && c.color) || '#1e1810')}">${c && fotoOk(c.foto) ? `<img src="${c.foto}" alt="">` : iniciales(c && c.nombre)}</span>
      <span class="pcard__txt"><b class="pname pname--${esc(e.color)}">${esc(c && c.nombre)}</b><small>${esc(cos(e.titulo).nombre || '')}</small>${ins ? `<span class="pins">${ins}</span>` : ''}</span>
    </div>`;
  }
  const pila = [];

  function pintar(html, { titulo, atras = true, clase = '' } = {}) {
    screen.className = 'screen ' + clase;
    screen.innerHTML = (titulo ? `<header class="mbar">${atras ? '<button class="mbar__back" data-back aria-label="Volver">‹</button>' : '<span></span>'}<h2>${esc(titulo)}</h2><span></span></header>` : '') + `<div class="view">${html}</div>`;
    const b = screen.querySelector('[data-back]'); if (b) b.addEventListener('click', atrasPantalla);
  }
  function tostada(txt) {
    const t = document.createElement('div'); t.className = 'mtoast'; t.setAttribute('role', 'alert'); t.textContent = txt;
    screen.parentElement.appendChild(t); setTimeout(() => t.remove(), 4200);
  }
  let ocupado = false;
  async function correr(nombre, params) {
    if (ocupado) return;
    ocupado = true; screen.classList.add('is-busy');
    try { await PANTALLAS[nombre](params); }
    catch (e) { tostada('No se ha podido abrir: ' + (e && e.message ? e.message : 'error desconocido')); if (pila.length > 1) pila.pop(); }
    finally { ocupado = false; screen.classList.remove('is-busy'); }
  }
  function ir(nombre, params) { if (ocupado) return; pila.push([nombre, params]); correr(nombre, params); }
  function atrasPantalla() { if (ocupado) return; pila.pop(); const [n, p] = pila[pila.length - 1] || ['inicio']; correr(n, p); }
  addEventListener('unhandledrejection', (e) => { if (screen.isConnected) tostada('Algo ha fallado: ' + ((e.reason && e.reason.message) || 'inténtelo de nuevo')); });
  const $ = (s) => screen.querySelector(s);
  const $$ = (s) => [...screen.querySelectorAll(s)];

  /* reduce una foto a 900 px y la pasa a JPEG para que no pese */
  function comprimir(file, max = 900, calidad = .8, cuadrada = false) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const cv = document.createElement('canvas'), g = cv.getContext('2d');
        if (cuadrada) {                       // foto de perfil: recorte cuadrado centrado
          const lado = Math.min(img.width, img.height);
          cv.width = cv.height = Math.min(max, lado);
          g.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, cv.width, cv.height);
        } else {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          cv.width = img.width * k; cv.height = img.height * k;
          g.drawImage(img, 0, 0, cv.width, cv.height);
        }
        URL.revokeObjectURL(url);
        res(cv.toDataURL('image/jpeg', calidad));
      };
      img.onerror = rej; img.src = url;
    });
  }

  /* visor de historias: barras de progreso, 5 s por foto, toque a izquierda o derecha */
  function verHistorias(grupos, gi) {
    let g = gi, i = 0, t = null;
    const capa = document.createElement('div'); capa.className = 'hvisor'; screen.parentElement.appendChild(capa);
    const cerrar = () => { clearTimeout(t); capa.remove(); };
    function mostrar() {
      clearTimeout(t);
      const grupo = grupos[g]; if (!grupo) return cerrar();
      const h = grupo.items[i]; if (!h) { g++; i = 0; return mostrar(); }
      capa.innerHTML = `<div class="hvisor__barras">${grupo.items.map((_, k) => `<span class="${k < i ? 'is-vista' : k === i ? 'is-ahora' : ''}"><i></i></span>`).join('')}</div>
        <header class="hvisor__cab">${avatar(grupo.autor, 32)}<b>${esc(grupo.mia ? 'Usted' : (grupo.autor && grupo.autor.nombre) || '')}</b><small>${hace(h.creado)}</small>
          ${grupo.mia ? '<button class="hvisor__borrar" data-borrar>Borrar</button>' : ''}<button class="hvisor__x" aria-label="Cerrar">✕</button></header>
        ${fotoOk(h.imagen) ? `<img class="hvisor__img" src="${h.imagen}" alt="">` : ''}
        ${h.texto ? `<p class="hvisor__txt">${esc(h.texto)}</p>` : ''}
        <button class="hvisor__zona hvisor__zona--atras" aria-label="Anterior"></button><button class="hvisor__zona hvisor__zona--sig" aria-label="Siguiente"></button>`;
      capa.querySelector('.hvisor__x').addEventListener('click', cerrar);
      capa.querySelector('.hvisor__zona--sig').addEventListener('click', () => { i++; mostrar(); });
      capa.querySelector('.hvisor__zona--atras').addEventListener('click', () => { if (i > 0) i--; else if (g > 0) { g--; i = 0; } mostrar(); });
      const b = capa.querySelector('[data-borrar]');
      if (b) b.addEventListener('click', async () => { clearTimeout(t); if (!confirm('¿Borrar esta historia?')) return mostrar(); await Datos.historias.borrar(h.id); cerrar(); PANTALLAS.retratos(); });
      t = setTimeout(() => { i++; mostrar(); }, 5000);
    }
    mostrar();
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
          ${Datos.conectado ? (soyStaff() ? '<button class="mbtn mbtn--ghost mbtn--wide" id="vista">Volver a la vista de staff</button>' : '') : '<button class="mbtn mbtn--ghost mbtn--wide" id="staffDemo">Ver como staff (demo)</button>'}
          <button class="mbtn mbtn--ghost mbtn--wide" id="out">Cerrar sesión</button>
        </div>`, { clase: 'is-welcome' });
      const sd = $('#staffDemo'); if (sd) sd.addEventListener('click', async () => { await Datos.verComoStaff(true); arrancar(); });
      const vb = $('#vista'); if (vb) vb.addEventListener('click', () => { try { sessionStorage.setItem(VISTA, '0'); } catch (e) { /* nada */ } arrancar(); });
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
          ${soyStaff() ? `<p class="home__vista">${vistaJugador() ? 'Vista de jugador' : 'Vista de staff'} · se cambia en Ajustes</p>` : ''}
          ${Datos.fase === 'antes' ? '<p class="home__note">Antes de la Alpha: algunas apps abren con el servidor</p>' : ''}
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
        <label class="mbtn mbtn--ghost mbtn--wide mfoto">${fotoOk(yo.foto) ? 'Cambiar foto' : 'Poner foto de perfil'}<input type="file" accept="image/*" id="foto" hidden></label>
        ${fotoOk(yo.foto) ? '<button class="linkbtn mfoto__quitar" id="sinFoto">Quitar la foto</button>' : ''}
        <button class="minfo" id="info">
          <span class="minfo__k">Info</span>
          <span class="minfo__t">${esc(yo.bio || 'Toque para escribir su info')}</span>
          ${yo.bio_fecha ? `<small>${hace(yo.bio_fecha)}</small>` : ''}
          <span class="minfo__lapiz" aria-hidden="true">✎</span>
        </button>
        <button class="mbtn mbtn--wide" id="pz">Personalizar marco, fondo e insignias</button>
        <p class="hint hint--ic">Su foto y su info son de su personaje (IC). Nada de contenido OOC.</p>`, { titulo: 'Perfil' });
      $('#pz').addEventListener('click', () => ir('personalizar', 'marco'));
      $('#info').addEventListener('click', () => ir('bio'));
      $('#foto').addEventListener('change', async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { const foto = await comprimir(f, 320, .82, true); await Datos.guardarPerfil({ foto }); yo.foto = foto; PANTALLAS.perfil(); }
        catch (x) { tostada('No se ha podido guardar la foto: ' + x.message); }
      });
      const q = $('#sinFoto'); if (q) q.addEventListener('click', async () => { await Datos.guardarPerfil({ foto: null }); yo.foto = null; PANTALLAS.perfil(); });
    },
    bio() {
      const RAPIDAS = ['Disponible', 'En clase', 'En la biblioteca', 'En el Gran Comedor', 'En Hogsmeade', 'Trabajando', 'Ocupado', 'Solo urgencias', 'Durmiendo'];
      pintar(`<form class="form" id="f">
          <label>Info de su personaje<textarea name="bio" rows="3" maxlength="139" placeholder="Qué está haciendo o qué quiere que sepan">${esc(yo.bio)}</textarea></label>
          <p class="minfo__cuenta"><span id="cuenta">${(yo.bio || '').length}</span> / 139</p>
          <p class="sub">Frases rápidas</p>
          <div class="chips">${RAPIDAS.map((r) => `<button type="button" class="chip" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>
          <p class="hint hint--ic">Es IC: la verán los demás personajes en su perfil y en sus contactos.</p>
          <button class="mbtn">Guardar</button>
        </form>`, { titulo: 'Info' });
      const ta = $('[name=bio]'), cuenta = $('#cuenta');
      ta.addEventListener('input', () => { cuenta.textContent = ta.value.length; });
      $$('[data-r]').forEach((b) => b.addEventListener('click', () => { ta.value = b.dataset.r; cuenta.textContent = ta.value.length; }));
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault(); const t = ta.value.trim().slice(0, 139), f = new Date().toISOString();
        await Datos.guardarPerfil({ bio: t, bio_fecha: f }); yo.bio = t; yo.bio_fecha = f; pila.pop(); PANTALLAS.perfil();
      });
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
            ${tipo === 'insignia' ? `<span class="cos__medalla">${medalla(c.id, 'medalla--m')}</span>` : `<span class="cos__prev cos__prev--${esc(tipo)} ${esc(c.id)}">${tipo === 'color' ? 'Aa' : tipo === 'titulo' ? '«»' : ''}</span>`}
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
      const [lista, hist] = await Promise.all([Datos.retratos.listar(), Datos.historias.listar().catch(() => [])]);
      const porAutor = [];
      hist.forEach((h) => { const g = porAutor.find((x) => x.id === h.personaje_id); if (g) g.items.push(h); else porAutor.push({ id: h.personaje_id, autor: h.autor, mia: h.mia, items: [h] }); });
      porAutor.sort((a, b) => (b.mia - a.mia));
      const mias = porAutor.find((g) => g.mia);
      pintar(`<div class="historias" aria-label="Historias">
          <button class="hist hist--nueva" id="nuevaHist">${avatar(yo, 56)}<i aria-hidden="true">＋</i><span>Su historia</span></button>
          ${porAutor.map((g, i) => `<button class="hist ${g.mia ? 'is-mia' : ''}" data-hist="${i}">${avatar(g.autor, 56)}<span>${esc(g.mia ? 'Usted' : ((g.autor && g.autor.nombre) || '').split(' ')[0])}</span></button>`).join('')}
        </div>
        <button class="mbtn mbtn--wide" id="nuevo">＋ Nuevo retrato</button>
        <div class="feed">${lista.map((r) => `<article class="post">
            <header>${avatar(r.autor, 32)}<b>${esc(r.autor && r.autor.nombre)}</b><small>${hace(r.creado)}</small></header>
            ${r.imagen ? `<img src="${esc(r.imagen)}" alt="" loading="lazy">` : ''}
            <p>${esc(r.texto)}</p>
            <button class="like ${r.meGusta ? 'is-on' : ''}" data-like="${esc(r.id)}" aria-pressed="${r.meGusta}">♥ ${r.total}</button>
          </article>`).join('')}</div>`, { titulo: 'Retratos' });
      $('#nuevo').addEventListener('click', () => ir('publicar'));
      $$('[data-like]').forEach((b) => b.addEventListener('click', async () => { await Datos.retratos.meGusta(b.dataset.like); PANTALLAS.retratos(); }));
      $('#nuevaHist').addEventListener('click', () => ir('nuevaHistoria'));
      $$('[data-hist]').forEach((b) => b.addEventListener('click', () => verHistorias(porAutor, +b.dataset.hist)));
    },
    nuevaHistoria() {
      let foto = null;
      pintar(`<form class="form" id="f">
          <label class="pick pick--alta">Foto<input type="file" accept="image/*" id="file"><span id="prev" class="pick__box">Elegir una imagen</span></label>
          <label>Texto (opcional)<input name="t" maxlength="120" autocomplete="off"></label>
          <p class="hint">Desaparece a las 24 horas.</p>
          <p class="hint hint--ic">Es IC: lo que publique es de su personaje. El contenido OOC se sanciona.</p>
          <button class="mbtn">Compartir historia</button>
        </form>`, { titulo: 'Nueva historia' });
      $('#file').addEventListener('change', async (e) => {
        const f = e.target.files[0]; if (!f) return;
        foto = await comprimir(f, 720, .75); $('#prev').innerHTML = `<img src="${foto}" alt="Vista previa">`;
      });
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!foto) { tostada('Elija una foto para su historia.'); return; }
        try { await Datos.historias.publicar({ imagen: foto, texto: e.target.t.value.trim() }); pila.pop(); PANTALLAS.retratos(); }
        catch (x) { tostada('No se ha podido publicar: ' + x.message); }
      });
    },
    publicar() {
      let foto = null;
      pintar(`<form class="form" id="f">
          <label class="pick">Foto<input type="file" accept="image/*" id="file"><span id="prev" class="pick__box">Elegir una imagen</span></label>
          <label>Texto<textarea name="t" rows="3" maxlength="300" required></textarea></label>
          <p class="hint hint--ic">Todo lo que publique es IC, de su personaje. El contenido OOC se sanciona.</p>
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
        ${Datos.conectado ? (soyStaff() ? `<button class="mbtn mbtn--ghost mbtn--wide" id="vista">${vistaJugador() ? 'Volver a la vista de staff' : 'Ver como jugador'}</button>` : '') : `<button class="mbtn mbtn--ghost mbtn--wide" id="staffDemo">${esStaff() ? 'Ver como jugador (demo)' : 'Ver como staff (demo)'}</button>`}
        <p class="hint hint--ic">El Espejo es siempre IC: todo lo que publique o escriba aquí es de su personaje. El contenido OOC está prohibido y se sanciona.</p>
        ${Datos.conectado ? '' : '<button class="mbtn mbtn--ghost mbtn--wide" id="reset">Borrar datos de la demostración</button>'}
        <button class="mbtn mbtn--wide" id="out">Cerrar sesión</button>`, { titulo: 'Ajustes' });
      const sd = $('#staffDemo'); if (sd) sd.addEventListener('click', async () => { await Datos.verComoStaff(!esStaff()); perfil = await Datos.sesion(); pila.length = 0; ir('inicio'); });
      const vb = $('#vista'); if (vb) vb.addEventListener('click', () => { try { sessionStorage.setItem(VISTA, vistaJugador() ? '0' : '1'); } catch (e) { /* nada */ } arrancar(); });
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
    if (soyStaff() && yo && yo.estado !== 'aprobada') return ir('camino');
    if (!yo || yo.estado !== 'aprobada') return ir('camino');
    let leida = null; try { leida = localStorage.getItem('2toxic-carta-leida'); } catch (e) { /* nada */ }
    ir(leida === String(yo.id || yo.nombre) ? 'inicio' : 'lechuza');
  }
  arrancar().catch((e) => { screen.innerHTML = `<p class="empty">No se ha podido abrir el Espejo: ${esc(e.message)}</p>`; });
})();
