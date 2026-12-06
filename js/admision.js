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
  const DESPERTARES = ['A los 18 años, como la mayoría', 'Tardío: su Sello no se rompió a los 18 años', 'Tardío: su magia apareció ya de adulto'];
  const MIN = { familia: 80, fisica: 150, psicologica: 150, historia: 1000, objetivos: 60, debilidades: 60 };
  /* CAMBIA: añade o quita preguntas de la ficha aquí */
  const CAMPOS = [
    { n: 'nombre', l: 'Nombre y apellidos', t: 'text', max: 50, ayuda: 'No se permiten apellidos de personajes conocidos de la saga.' },
    { n: 'genero', l: 'Género', t: 'select', op: ['Mujer', 'Hombre', 'No binario', 'Otro'] },
    { n: 'edad', l: 'Edad', t: 'numero', min: 18, max: 120, ayuda: 'La mayoría despierta a los 18 años, pero hay despertares tardíos a cualquier edad adulta. La edad tiene que encajar con su historia.' },
    { n: 'despertar', l: 'Su Despertar', t: 'select', op: DESPERTARES, ayuda: 'Si tiene más de 18 años, su Despertar es tardío. Lo explica «El Despertar tardío», en El mundo de la Gaceta.' },
    { n: 'nacionalidad', l: 'Nacionalidad', t: 'lista', op: NACIONALIDADES, ayuda: 'Llegan alumnos de todo el mundo: muchas escuelas mágicas fueron destruidas en la guerra.' },
    { n: 'sangre', l: 'Linaje', t: 'select', op: ['Sangre limpia', 'Mestiza', 'Nacida de muggles'], ayuda: 'Quien nace de muggles cruzó el Velo al despertar su magia y dejó a su familia al otro lado.' },
    { n: 'velo', l: '¿Qué piensa del Velo?', t: 'select', op: ['Veladora: el Velo debe ser eterno', 'Puente: hay que volver a convivir con los muggles', 'Neutral', 'Lo guarda en secreto'] },
    { n: 'familia', l: '¿Qué hizo su familia en la Gran Fractura?', t: 'area', filas: 3 },
    { n: 'fisica', l: 'Descripción física', t: 'area', filas: 4 },
    { n: 'psicologica', l: 'Descripción psicológica', t: 'area', filas: 4 },
    { n: 'historia', l: 'Historia', t: 'area', filas: 12, ayuda: 'Cuenta su vida hasta el día en que le llega la carta para la ceremonia en la que se rompe el Sello: a los 18 años o, si despertó tarde, cuando su magia por fin despertó. Termina ahí: no elijas casa ni decidas nada de lo que pasa después.' },
    { n: 'objetivos', l: '¿Qué quiere conseguir?', t: 'area', filas: 3 },
    { n: 'debilidades', l: 'Miedos, defectos y debilidades', t: 'area', filas: 3, ayuda: 'Un personaje sin defectos no es creíble.' },
    { n: 'imagen', l: 'Imagen de referencia (opcional)', t: 'url', ayuda: 'Enlace a una imagen de cómo es tu personaje.' },
    { n: 'casas', l: 'Casas, por orden de preferencia', t: 'casas', ayuda: 'La casa se decide en la ceremonia: se tiene en cuenta tu orden y que las cuatro casas tengan más o menos los mismos alumnos.' }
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
      <p>${qs.length} preguntas tipo test sobre la normativa. <b>Hay que acertarlas todas</b> para pasar a la ficha. Si fallas alguna, podrás repetirlo en ${Datos.examen.esperaHoras} horas.</p>
      ${qs.map((q, i) => `<fieldset class="q"><legend><b>${i + 1}.</b> ${esc(q.pregunta)}</legend>${q.opciones.map((o, j) => `<label><input type="radio" name="q${q.id}" value="${j}" required> <b class="q__l">${'abcd'[j] || j + 1})</b> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
      <p class="form-error" id="err" role="alert"></p>
      <button class="btn-ink">Entregar el examen</button></form>`;
    document.getElementById('f').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target), resp = {};
      const sin = qs.findIndex((q) => fd.get('q' + q.id) == null);
      if (sin >= 0) { document.getElementById('err').textContent = `Te falta contestar la pregunta ${sin + 1}.`; ev.target.querySelectorAll('fieldset.q')[sin].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      qs.forEach((q) => { resp[q.id] = Number(fd.get('q' + q.id)); });
      try {
        const r = await Datos.admision.corregir(resp);
        est = await Datos.admision.estado(); pintarPasos(); marcar('examen');
        panel.innerHTML = r.aprobado
          ? `<div class="adm-card"><h2>¡Aprobado!</h2><p>${r.aciertos} de ${r.total}. Ya puedes preparar tu ficha de personaje${est.ficha.abierta ? '' : ' cuando se abran las fichas'}.</p><button class="btn-ink" data-ir="ficha">Ir a la ficha</button></div>`
          : `<div class="adm-card"><h2>No ha sido esta vez</h2><p>${r.aciertos} de ${r.total}: hay que acertarlas todas. Repasa la normativa y vuelve dentro de ${Datos.examen.esperaHoras} horas.</p><a class="btn-ink" href="rp.html#normativa">Leer la normativa</a></div>`;
        enlazar();
      } catch (x) { document.getElementById('err').textContent = x.message; }
    });
  }

  /* ---------- 3 · Ficha ---------- */
  async function pFicha() {
    const f = est.ficha, staff = perfil && perfil.rol === 'staff';
    let casas = [];
    try { casas = await Datos.admision.casas(); } catch (x) { casas = []; }
    const llena = (n) => !!(casas.find((c) => c.nombre === n) || {}).llena;
    if (f.estado === 'aprobada') { panel.innerHTML = `<div class="adm-card"><h2>Ficha aprobada</h2><p>${esc((f.datos || {}).nombre || 'Tu personaje')} ha sido convocado a la Ceremonia de Ruptura del Sello. Te ha llegado una carta.</p><a class="btn-ink" href="carta.html">Abrir la carta</a> <a class="btn-ink" href="espejo.html">Abrir mi Espejo</a></div>`; return; }
    if (f.estado === 'pendiente') {
      const dd = f.datos || {};
      panel.innerHTML = dd.en_espera
        ? `<div class="adm-card"><h2>Ficha en espera de plaza</h2><p>La ficha de ${esc(dd.nombre || '')} espera plaza en <b>${esc(dd.casa_prevista)}</b>, que ahora mismo está llena. El staff la revisará en cuanto haya hueco. Te avisaremos por Discord.</p></div>`
        : `<div class="adm-card"><h2>Ficha en revisión</h2><p>El staff está leyendo la ficha de ${esc(dd.nombre || '')}. Te avisaremos por Discord.</p></div>`;
      return;
    }
    if (!f.abierta && !staff) { panel.innerHTML = cerrado('Ficha de personaje', 'Nombre y apellidos, edad (18 años o más; se admiten despertares tardíos), nacionalidad, linaje, género, su postura ante el Velo, descripción física y psicológica, objetivos, debilidades, historia y las cuatro casas por orden de preferencia. La revisa el staff.'); return; }
    if (!est.examen.aprobado && !staff) { panel.innerHTML = `<div class="adm-card"><h2>Antes, el examen</h2><p>Para enviar la ficha hay que aprobar el examen de whitelist.</p><button class="btn-ink" data-ir="examen">Ir al examen</button></div>`; enlazar(); return; }
    const previos = (f.estado === 'cambios' || f.estado === 'rechazada') ? (f.datos || {}) : {};
    const aviso = f.estado === 'cambios' ? `<p class="adm-note">El staff te pide cambios: <i>${esc(f.nota || 'mira el mensaje en Discord')}</i></p>` : f.estado === 'rechazada' ? `<p class="adm-note adm-note--bad">Tu ficha anterior se rechazó${f.nota ? `: <i>${esc(f.nota)}</i>` : ''}. Puedes enviar otra.</p>` : '';
    panel.innerHTML = `<form class="adm-card adm-form" id="f" novalidate>
      <h2>Ficha de personaje</h2>${aviso}
      ${CAMPOS.map((c) => campo(c, previos[c.n], casas)).join('')}
      <datalist id="nac">${NACIONALIDADES.map((n) => `<option value="${n}">`).join('')}</datalist>
      <fieldset class="adm-checks">
        <label><input type="checkbox" name="c1" required> Mi personaje no es un personaje de la saga ni familiar de uno.</label>
        <label><input type="checkbox" name="c2" required> He leído la normativa del servidor.</label>
        <label><input type="checkbox" name="c3" required> Tengo 18 años o más.</label>
      </fieldset>
      <div id="casaLlena"></div>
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
      const anos = Number(d.edad);
      if (!Number.isInteger(anos) || anos < 18 || anos > 120) { err.textContent = 'La edad tiene que ser de 18 años o más.'; form.elements.edad.focus(); return; }
      if (anos > 18 && !/^Tardío/.test(d.despertar)) { err.textContent = 'Con más de 18 años, su Despertar tiene que ser tardío: elige uno de los dos tipos.'; form.elements.despertar.focus(); return; }
      if (anos === 18 && /^Tardío/.test(d.despertar)) { err.textContent = 'Con 18 años despierta como la mayoría: elige «A los 18 años» o pon su edad real.'; form.elements.despertar.focus(); return; }
      d.edad = anos;
      // su primera casa está llena: que elija qué hacer antes de enviar
      if (llena(d.casas[0]) && !decision) { preguntarCasa(d); return; }
      if (decision === 'esperar') d.esperar = true;
      await enviar(d);
    });
    let decision = null;
    function preguntarCasa(d) {
      const caja = document.getElementById('casaLlena');
      const otra = Datos.casaSugerida(d.casas, casas).casa;
      caja.innerHTML = `<div class="adm-note adm-llena" role="alert"><p><b>${esc(d.casas[0])} está llena ahora mismo.</b> Las casas se equilibran para que todas tengan más o menos los mismos alumnos. ¿Qué prefieres?</p>
        <div class="adm-llena__ops">
          <button type="button" class="btn-ink" data-dec="esperar">Esperar plaza en ${esc(d.casas[0])}</button>
          <button type="button" class="btn-ink btn-ink--line" data-dec="enviar">Enviarla igualmente: me tocaría ${esc(otra)}</button>
          <button type="button" class="btn-ink btn-ink--line" data-dec="cambiar">Cambiar el orden y adaptar mi ficha</button>
        </div>
        <small class="adm-help">Si esperas, tu ficha queda guardada y el staff la revisa cuando haya hueco en ${esc(d.casas[0])}. Si te tocaría otra casa, asegúrate de que tu personaje tiene sentido en ella.</small></div>`;
      caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
      caja.querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.dec === 'cambiar') { caja.innerHTML = ''; form.querySelector('.adm-casas').scrollIntoView({ behavior: 'smooth', block: 'center' }); form.querySelector('[name="casa0"]').focus({ preventScroll: true }); return; }
        decision = b.dataset.dec; form.requestSubmit();
      }));
    }
    async function enviar(d) {
      const err = document.getElementById('err');
      try {
        await Datos.admision.enviarFicha(d);
        est = await Datos.admision.estado(); pintarPasos(); abrir('ficha');
        if (window.wandBurst) { const b = document.querySelector('.adm-card').getBoundingClientRect(); window.wandBurst(b.left + b.width / 2, b.top + 40, 70); }
      } catch (x) { decision = null; err.textContent = x.message; }
    }
    // si cambia el orden de las casas, la decisión anterior ya no vale
    form.querySelectorAll('.adm-casas select').forEach((s) => s.addEventListener('change', () => { decision = null; document.getElementById('casaLlena').innerHTML = ''; }));
  }
  function campoCasas(c, valor, casas) {
    const elegidas = Array.isArray(valor) ? valor : [];
    const estado = (casas || []).length ? `<p class="adm-casas__estado">${casas.map((k) => `<span class="${k.llena ? 'is-llena' : ''}">${esc(k.nombre)} · ${k.llena ? 'llena ahora' : 'con plaza'}</span>`).join('')}</p>` : '';
    return `<fieldset class="adm-casas"><legend>${esc(c.l)}</legend>${estado}${[0, 1, 2, 3].map((i) => `<label><span>${i + 1}.ª</span><select name="casa${i}" required><option value="">Elige…</option>${Datos.casasNombres.map((n) => `<option ${elegidas[i] === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}<small class="adm-help">${esc(c.ayuda)}</small></fieldset>`;
  }
  function campo(c, valor, casas) {
    if (c.t === 'casas') return campoCasas(c, valor, casas);
    if (c.t === 'numero') { const id = 'f-' + c.n; return `<label for="${id}">${esc(c.l)}<input id="${id}" name="${c.n}" type="number" inputmode="numeric" min="${c.min}" max="${c.max}" step="1" value="${valor == null ? '' : esc(valor)}" required>${c.ayuda ? `<small class="adm-help">${esc(c.ayuda)}</small>` : ''}</label>`; }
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
