/* =========================================================
   Admisión a 2Toxic RP
   1. Alpha (inscripción)          → alpha.html
   2. Examen de whitelist          → preguntas sobre la normativa, se corrige solo
   3. Ficha de personaje           → la revisa el staff en Gestión
   4. Espejo activo                → cuando el staff aprueba la ficha
   El examen y la ficha se abren y cierran en Gestión → Convocatorias.
   ========================================================= */
(function () {
  const pasos = document.getElementById('pasos');
  const panel = document.getElementById('panel');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fecha = (iso) => new Date(iso).toLocaleString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  let est = null, perfil = null;

  /* ---------- campos de la ficha ---------- */
  const NACIONALIDADES = ['Inglesa', 'Escocesa', 'Galesa', 'Irlandesa', 'Española', 'Francesa', 'Alemana', 'Italiana', 'Portuguesa', 'Rumana', 'Búlgara', 'Rusa', 'Griega', 'Egipcia', 'India', 'China', 'Japonesa', 'Estadounidense', 'Mexicana', 'Argentina', 'Brasileña', 'Colombiana', 'Chilena'];
  const MIN = { familia: 80, fisica: 150, psicologica: 150, historia: 1000, objetivos: 60, debilidades: 60 };
  /* CAMBIA: añade o quita preguntas de la ficha aquí */
  const CAMPOS = [
    { n: 'nombre', l: 'Nombre y apellidos', t: 'text', max: 50, ayuda: 'No se permiten apellidos de personajes conocidos de la saga.' },
    { n: 'genero', l: 'Género', t: 'select', op: ['Mujer', 'Hombre', 'No binario', 'Otro'] },
    { n: 'nacionalidad', l: 'Nacionalidad', t: 'lista', op: NACIONALIDADES, ayuda: 'Llegan alumnos de todo el mundo: muchas escuelas mágicas fueron destruidas en la guerra.' },
    { n: 'sangre', l: 'Linaje', t: 'select', op: ['Sangre limpia', 'Mestiza', 'Nacida de muggles'], ayuda: 'Quien nace de muggles cruzó el Velo al cumplir 18 y dejó a su familia al otro lado.' },
    { n: 'velo', l: '¿Qué piensa del Velo?', t: 'select', op: ['Veladora: el Velo debe ser eterno', 'Puente: hay que volver a convivir con los muggles', 'Neutral', 'Lo guarda en secreto'] },
    { n: 'familia', l: '¿Qué hizo su familia en la Gran Fractura?', t: 'area', filas: 3 },
    { n: 'fisica', l: 'Descripción física', t: 'area', filas: 4 },
    { n: 'psicologica', l: 'Descripción psicológica', t: 'area', filas: 4 },
    { n: 'historia', l: 'Historia', t: 'area', filas: 12, ayuda: 'Cuenta su vida desde que era pequeño y vivía con el Sello que bloqueaba su magia, hasta el día en que le llega la carta para la ceremonia en la que se rompe el Sello. Termina ahí: no elijas casa ni decidas nada de lo que pasa después.' },
    { n: 'objetivos', l: '¿Qué quiere conseguir?', t: 'area', filas: 3 },
    { n: 'debilidades', l: 'Miedos, defectos y debilidades', t: 'area', filas: 3, ayuda: 'Un personaje sin defectos no es creíble.' },
    { n: 'imagen', l: 'Imagen de referencia (opcional)', t: 'url', ayuda: 'Enlace a una imagen de cómo es tu personaje.' },
    { n: 'casas', l: 'Casas, por orden de preferencia', t: 'casas', ayuda: 'La casa se decide en la ceremonia: se tiene en cuenta tu orden y el sitio que quede en cada una.' }
  ];

  async function arrancar() {
    if (Datos.conectado) {
      perfil = await Datos.sesion();
      if (!perfil) {
        pasos.innerHTML = '';
        panel.innerHTML = `<div class="adm-card adm-card--center"><p class="adm-card__lead">Para ver tu admisión entra con la cuenta de Discord que usas en el servidor.</p><button class="discord-link discord-link--big" id="go">Entrar con Discord</button></div>`;
        document.getElementById('go').addEventListener('click', () => Datos.entrar());
        return;
      }
    } else {
      perfil = await Datos.sesion() || await Datos.entrar();
    }
    est = await Datos.admision.estado();
    pintarPasos();
    const sel = new URLSearchParams(location.search).get('paso');
    abrir(sel || siguientePaso());
  }

  function siguientePaso() {
    if (!est.alpha.apuntado) return 'alpha';
    if (!est.examen.aprobado) return 'examen';
    return 'ficha';
  }

  function pintarPasos() {
    const e = est;
    const items = [
      { k: 'alpha', n: 'Alpha', ok: e.alpha.apuntado, txt: e.alpha.apuntado ? (e.alpha.tanda ? `Dentro · tanda ${e.alpha.tanda}` : 'Apuntado · esperando tanda') : 'Pide tu plaza' },
      { k: 'examen', n: 'Examen de whitelist', ok: e.examen.aprobado, lock: !e.examen.abierto && !e.examen.aprobado, txt: e.examen.aprobado ? 'Aprobado' : !e.examen.abierto ? 'Se abrirá más adelante' : e.examen.esperaHasta ? 'Podrás repetirlo pronto' : 'Pendiente' },
      { k: 'ficha', n: 'Ficha de personaje', ok: e.ficha.estado === 'aprobada', lock: !e.ficha.abierta && e.ficha.estado === 'sin', txt: { sin: e.ficha.abierta ? (e.examen.aprobado ? 'Pendiente' : 'Primero, el examen') : 'Se abrirá más adelante', pendiente: 'En revisión', cambios: 'Te piden cambios', aprobada: 'Aprobada', rechazada: 'Rechazada' }[e.ficha.estado] },
      { k: 'espejo', n: 'Tu Espejo', ok: e.ficha.estado === 'aprobada', lock: e.ficha.estado !== 'aprobada', txt: e.ficha.estado === 'aprobada' ? 'Activo' : 'Se activa con la ficha aprobada' }
    ];
    pasos.innerHTML = items.map((it, i) => `<li><button class="adm-step ${it.ok ? 'is-ok' : ''} ${it.lock ? 'is-lock' : ''}" data-paso="${it.k}">
      <span class="adm-step__n">${it.ok ? '✓' : it.lock ? '🔒' : i + 1}</span><span class="adm-step__t"><b>${it.n}</b><small>${esc(it.txt)}</small></span></button></li>`).join('');
    pasos.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.paso)));
  }

  function marcar(k) { pasos.querySelectorAll('[data-paso]').forEach((b) => b.classList.toggle('is-on', b.dataset.paso === k)); }

  function abrir(k) {
    marcar(k);
    ({ alpha: pAlpha, examen: pExamen, ficha: pFicha, espejo: pEspejo }[k] || pAlpha)();
  }

  /* ---------- 1 · Alpha ---------- */
  function pAlpha() {
    panel.innerHTML = est.alpha.apuntado
      ? `<div class="adm-card"><h2>Ya estás en la Alpha</h2><p>${est.alpha.tanda ? `Entraste en la tanda ${est.alpha.tanda}: ya puedes jugar.` : 'Te avisaremos por Discord cuando te toque tanda. Mientras, comparte tu enlace para sumar papeletas.'}</p><a class="btn-ink" href="alpha.html">Ver mi enlace de invitación</a></div>`
      : `<div class="adm-card"><h2>Primero, la Alpha</h2><p>Pide tu plaza conectando tu Discord. Las plazas se abren por tandas.</p><a class="btn-ink" href="alpha.html">Pedir mi plaza</a></div>`;
  }

  /* ---------- 2 · Examen ---------- */
  async function pExamen() {
    const e = est.examen;
    if (e.aprobado) { panel.innerHTML = `<div class="adm-card"><h2>Examen aprobado</h2><p>Ya conoces la normativa. El siguiente paso es tu ficha de personaje.</p><button class="btn-ink" data-ir="ficha">Ir a la ficha</button></div>`; enlazar(); return; }
    if (!e.abierto && !(perfil && perfil.rol === 'staff')) { panel.innerHTML = cerrado('Examen de whitelist', 'Unas preguntas sobre la normativa del servidor. Se corrige solo y hace falta aprobarlo para enviar la ficha de personaje.'); return; }
    if (e.esperaHasta) { panel.innerHTML = `<div class="adm-card"><h2>Casi</h2><p>Sacaste ${e.ultimo.aciertos} de ${e.ultimo.total}. Repasa la normativa en la Gaceta y vuelve a intentarlo el ${esc(fecha(e.esperaHasta))}.</p><a class="btn-ink" href="rp.html#normativa">Leer la normativa</a></div>`; return; }
    const qs = await Datos.admision.preguntas();
    panel.innerHTML = `<form class="adm-card adm-exam" id="f"><h2>Examen de whitelist</h2>
      <p>${qs.length} preguntas sobre la normativa. Hace falta acertar el ${Datos.examen.aprobado} %. Si no lo apruebas, podrás repetirlo en ${Datos.examen.esperaHoras} horas.</p>
      ${qs.map((q, i) => `<fieldset class="q"><legend><b>${i + 1}.</b> ${esc(q.pregunta)}</legend>${q.opciones.map((o, j) => `<label><input type="radio" name="q${q.id}" value="${j}" required> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
      <p class="form-error" id="err" role="alert"></p>
      <button class="btn-ink">Entregar el examen</button></form>`;
    document.getElementById('f').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target), resp = {};
      qs.forEach((q) => { resp[q.id] = Number(fd.get('q' + q.id)); });
      try {
        const r = await Datos.admision.corregir(resp);
        est = await Datos.admision.estado(); pintarPasos(); marcar('examen');
        panel.innerHTML = r.aprobado
          ? `<div class="adm-card"><h2>¡Aprobado!</h2><p>${r.aciertos} de ${r.total}. Ya puedes preparar tu ficha de personaje${est.ficha.abierta ? '' : ' cuando se abran las fichas'}.</p><button class="btn-ink" data-ir="ficha">Ir a la ficha</button></div>`
          : `<div class="adm-card"><h2>No ha sido esta vez</h2><p>${r.aciertos} de ${r.total}. Repasa la normativa y vuelve dentro de ${Datos.examen.esperaHoras} horas.</p><a class="btn-ink" href="rp.html#normativa">Leer la normativa</a></div>`;
        enlazar();
      } catch (x) { document.getElementById('err').textContent = x.message; }
    });
  }

  /* ---------- 3 · Ficha ---------- */
  function pFicha() {
    const f = est.ficha, staff = perfil && perfil.rol === 'staff';
    if (f.estado === 'aprobada') { panel.innerHTML = `<div class="adm-card"><h2>Ficha aprobada</h2><p>${esc((f.datos || {}).nombre || 'Tu personaje')} ha sido convocado a la Ceremonia de Ruptura del Sello. Te ha llegado una carta.</p><a class="btn-ink" href="carta.html">Abrir la carta</a> <a class="btn-ink" href="espejo.html">Abrir mi Espejo</a></div>`; return; }
    if (f.estado === 'pendiente') { panel.innerHTML = `<div class="adm-card"><h2>Ficha en revisión</h2><p>El staff está leyendo la ficha de ${esc((f.datos || {}).nombre || '')}. Te avisaremos por Discord.</p></div>`; return; }
    if (!f.abierta && !staff) { panel.innerHTML = cerrado('Ficha de personaje', 'Nombre y apellidos, 18 años, nacionalidad, linaje, género, su postura ante el Velo, descripción física y psicológica, objetivos, debilidades, historia y las cuatro casas por orden de preferencia. La revisa el staff.'); return; }
    if (!est.examen.aprobado && !staff) { panel.innerHTML = `<div class="adm-card"><h2>Antes, el examen</h2><p>Para enviar la ficha hay que aprobar el examen de whitelist.</p><button class="btn-ink" data-ir="examen">Ir al examen</button></div>`; enlazar(); return; }
    const previos = (f.estado === 'cambios' || f.estado === 'rechazada') ? (f.datos || {}) : {};
    const aviso = f.estado === 'cambios' ? `<p class="adm-note">El staff te pide cambios: <i>${esc(f.nota || 'mira el mensaje en Discord')}</i></p>` : f.estado === 'rechazada' ? `<p class="adm-note adm-note--bad">Tu ficha anterior se rechazó${f.nota ? `: <i>${esc(f.nota)}</i>` : ''}. Puedes enviar otra.</p>` : '';
    panel.innerHTML = `<form class="adm-card adm-form" id="f" novalidate>
      <h2>Ficha de personaje</h2>${aviso}
      <p class="adm-age">Edad: <b>18 años</b>. El Sello se rompe a los 18, así que todos los alumnos llegan con esa edad.</p>
      ${CAMPOS.map((c) => campo(c, previos[c.n])).join('')}
      <datalist id="nac">${NACIONALIDADES.map((n) => `<option value="${n}">`).join('')}</datalist>
      <fieldset class="adm-checks">
        <label><input type="checkbox" name="c1" required> Mi personaje no es un personaje de la saga ni familiar de uno.</label>
        <label><input type="checkbox" name="c2" required> He leído la normativa del servidor.</label>
        <label><input type="checkbox" name="c3" required> Tengo 18 años o más.</label>
      </fieldset>
      <p class="form-error" id="err" role="alert"></p>
      <button class="btn-ink">Enviar mi ficha</button></form>`;
    const form = document.getElementById('f');
    form.querySelectorAll('textarea').forEach((t) => { const c = form.querySelector(`[data-cuenta="${t.name}"]`); const up = () => { c.textContent = `${t.value.trim().length} / mínimo ${MIN[t.name] || 0}`; c.classList.toggle('is-ok', t.value.trim().length >= (MIN[t.name] || 0)); }; t.addEventListener('input', up); up(); });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const err = document.getElementById('err'); err.textContent = '';
      const d = Object.fromEntries(new FormData(form)); ['c1', 'c2', 'c3'].forEach((k) => delete d[k]);
      d.casas = [0, 1, 2, 3].map((i) => d['casa' + i]); [0, 1, 2, 3].forEach((i) => delete d['casa' + i]);
      for (const c of CAMPOS) {
        if (c.t === 'casas') { if (d.casas.some((x) => !x) || new Set(d.casas).size !== 4) { err.textContent = 'Ordena las cuatro casas, sin repetir ninguna.'; return; } continue; }
        const v = String(d[c.n] || '').trim(); d[c.n] = v;
        if (c.n !== 'imagen' && !v) { err.textContent = `Falta: ${c.l}.`; form.elements[c.n].focus(); return; }
        if (MIN[c.n] && v.length < MIN[c.n]) { err.textContent = `«${c.l}» necesita al menos ${MIN[c.n]} caracteres.`; form.elements[c.n].focus(); return; }
      }
      const palabras = d.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[\s-]+/);
      if (d.nombre.split(/\s+/).length < 2) { err.textContent = 'Escribe nombre y apellido.'; return; }
      const canon = Datos.apellidosCanon.find((a) => palabras.includes(a));
      if (canon) { err.textContent = `«${canon[0].toUpperCase() + canon.slice(1)}» es un apellido de la saga: elige otro.`; return; }
      const textoLibre = ['historia', 'familia', 'objetivos', 'psicologica'].map((k) => d[k]).join(' ').toLowerCase();
      const casaEnTexto = Datos.casasNombres.find((n) => textoLibre.includes(n.toLowerCase()));
      if (casaEnTexto) { err.textContent = `No menciones casas en la ficha (aparece «${casaEnTexto}»): la casa se decide en la ceremonia.`; form.elements.historia.focus(); return; }
      if (d.imagen && !/^https?:\/\//i.test(d.imagen)) { err.textContent = 'La imagen tiene que ser un enlace que empiece por http.'; return; }
      if (!['c1', 'c2', 'c3'].every((k) => form.elements[k].checked)) { err.textContent = 'Faltan las casillas del final.'; return; }
      d.edad = 18;
      try {
        await Datos.admision.enviarFicha(d);
        est = await Datos.admision.estado(); pintarPasos(); abrir('ficha');
        if (window.wandBurst) { const b = document.querySelector('.adm-card').getBoundingClientRect(); window.wandBurst(b.left + b.width / 2, b.top + 40, 70); }
      } catch (x) { err.textContent = x.message; }
    });
  }
  function campoCasas(c, valor) {
    const elegidas = Array.isArray(valor) ? valor : [];
    return `<fieldset class="adm-casas"><legend>${esc(c.l)}</legend>${[0, 1, 2, 3].map((i) => `<label><span>${i + 1}.ª</span><select name="casa${i}" required><option value="">Elige…</option>${Datos.casasNombres.map((n) => `<option ${elegidas[i] === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}<small class="adm-help">${esc(c.ayuda)}</small></fieldset>`;
  }
  function campo(c, valor) {
    if (c.t === 'casas') return campoCasas(c, valor);
    const v = valor == null ? '' : esc(valor), id = 'f-' + c.n;
    const ayuda = c.ayuda ? `<small class="adm-help">${esc(c.ayuda)}</small>` : '';
    if (c.t === 'select') return `<label for="${id}">${esc(c.l)}<select id="${id}" name="${c.n}" required><option value="">Elige…</option>${c.op.map((o) => `<option ${o === valor ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${ayuda}</label>`;
    if (c.t === 'area') return `<label for="${id}">${esc(c.l)}<textarea id="${id}" name="${c.n}" rows="${c.filas}" maxlength="${c.n === 'historia' ? 8000 : 1500}">${v}</textarea><small class="adm-count" data-cuenta="${c.n}"></small>${ayuda}</label>`;
    return `<label for="${id}">${esc(c.l)}<input id="${id}" name="${c.n}" type="${c.t === 'url' ? 'url' : 'text'}" ${c.t === 'lista' ? 'list="nac"' : ''} maxlength="${c.max || 200}" value="${v}" autocomplete="off">${ayuda}</label>`;
  }

  /* ---------- 4 · Espejo ---------- */
  function pEspejo() {
    panel.innerHTML = est.ficha.estado === 'aprobada'
      ? `<div class="adm-card"><h2>Tu Espejo está activo</h2><p>Lechuzas, retratos, tablón y todo lo demás, unido a tu personaje.</p><a class="btn-ink" href="espejo.html">Abrir mi Espejo</a> <a class="btn-ink" href="carta.html">Ver mi carta</a></div>`
      : `<div class="adm-card"><h2>Tu Espejo te espera</h2><p>El Espejo de Comunicación se activa cuando el staff aprueba tu ficha de personaje.</p></div>`;
  }

  function cerrado(titulo, que) {
    return `<div class="adm-card adm-card--closed"><span class="adm-lock">🔒</span><h2>${esc(titulo)}</h2><p>${esc(que)}</p><p class="adm-soon">Se abrirá más adelante. Lo anunciaremos en el Discord.</p></div>`;
  }
  function enlazar() { panel.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.ir))); }

  arrancar().catch((x) => { panel.innerHTML = `<div class="adm-card"><p>No se ha podido cargar tu admisión: ${esc(x.message)}</p></div>`; });
})();
