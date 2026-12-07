/* =========================================================
   Admisión a 2Toxic RP
   Para participar en la Alpha (ya no hay inscripción aparte):
   1. Examen de whitelist          → preguntas sobre la normativa, se corrige solo
   2. Ficha de personaje           → la revisa el staff en Gestión
   3. Espejo activo                → cuando el staff aprueba la ficha
   El examen y la ficha se abren y cierran en Gestión → Convocatorias.
   ========================================================= */
(function () {
  const pasos = document.getElementById('pasos');
  const panel = document.getElementById('panel');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fecha = (iso) => new Date(iso).toLocaleString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  let est = null, perfil = null;

  /* ---------- campos de la ficha ---------- */
  // todos los países del mundo, con su nombre en español (lo da el propio navegador)
  const ISO = 'AF AX AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI CV KH CM CA KY CF TD CL CN CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VE VN VG VI WF EH YE ZM ZW'.split(' ');
  const PAISES = (() => {
    let dn = null; try { dn = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) { dn = null; }
    const l = ISO.map((c) => { try { return dn ? dn.of(c) : null; } catch (e) { return null; } }).filter((n) => n && n.length > 2);
    return [...new Set(l.length > 100 ? l : ['Reino Unido', 'Irlanda', 'España', 'Francia', 'Alemania', 'Italia', 'Portugal', 'Estados Unidos', 'México', 'Argentina', 'Colombia', 'Chile', 'Brasil', 'Japón', 'China', 'India', 'Egipto'])].sort((a, b) => a.localeCompare(b, 'es'));
  })();
  const DESPERTARES = ['A los 18 años, como la mayoría', 'Tardío: su Sello no se rompió a los 18 años', 'Tardío: su magia apareció ya de adulto'];
  const MIN = { familia: 80, fisica: 60, psicologica: 60, objetivos: 40, debilidades: 20 };   // caracteres
  const MIN_PALABRAS = 350;                                                                    // historia
  const IMAGEN_OK = /^https:\/\/([a-z0-9-]+\.)*(google\.com|googleusercontent\.com|imgur\.com|ibb\.co|postimg\.cc|postimages\.org|pinimg\.com|pinterest\.[a-z.]+|artstation\.com|deviantart\.com)(\/|$)/i;
  const DRIVE_OK = /^https:\/\/(drive|docs)\.google\.com\//i;
  const palabras = (s) => (String(s || '').trim().match(/\S+/g) || []).length;
  /* CAMBIA: añade o quita preguntas de la ficha aquí (la casa va aparte, al principio) */
  const CAMPOS = [
    { n: 'nombre', l: 'Nombre y apellidos', t: 'text', max: 50, ayuda: 'Inventado: ni de la saga ni de otra obra, ni con apellidos de la saga.' },
    { n: 'genero', l: 'Género', t: 'chips', op: ['Mujer', 'Hombre', 'No binario', 'Otro'], otro: '¿Cuál?' },
    { n: 'edad', l: 'Edad', t: 'numero', min: 18, max: 120, ayuda: 'La mayoría despierta a los 18 años, pero hay despertares tardíos a cualquier edad adulta. La edad tiene que encajar con su historia.' },
    { n: 'despertar', l: 'Su Despertar', t: 'chips', op: DESPERTARES, ayuda: 'Si tiene más de 18 años, su Despertar es tardío. Lo explica «El Despertar tardío», en El mundo de la Gaceta.' },
    { n: 'nacionalidad', l: 'Nacionalidad (país)', t: 'pais', ayuda: 'Escribe y elige su país. Llegan alumnos de todo el mundo: muchas escuelas mágicas fueron destruidas en la guerra.' },
    { n: 'sangre', l: 'Linaje', t: 'chips', op: ['Sangre limpia', 'Mestiza', 'Nacida de muggles'], ayuda: 'Quien nace de muggles cruzó el Velo al despertar su magia y dejó a su familia al otro lado.' },
    { n: 'velo', l: '¿Qué piensa del Velo?', t: 'chips', op: ['Veladora: el Velo debe ser eterno', 'Puente: hay que volver a convivir con los muggles', 'Neutral', 'Otro'], otro: '¿Qué piensa?', otroMax: 160 },
    { n: 'familia', l: '¿Qué hizo su familia en la Gran Fractura?', t: 'area', filas: 3 },
    { n: 'fisica', l: 'Descripción física', t: 'area', filas: 3, ayuda: 'Lo básico: cómo es, cómo viste, algo que llame la atención.' },
    { n: 'psicologica', l: 'Descripción psicológica', t: 'area', filas: 3, ayuda: 'Cómo es por dentro: carácter, manías, cómo trata a los demás.' },
    { n: 'historia', l: 'Historia', t: 'historia', filas: 14, ayuda: 'Cuenta su vida hasta el día en que le llega la carta: a los 18 años o, si despertó tarde, cuando su magia por fin despertó.' },
    { n: 'historia_enlace', l: 'Enlace a su historia en Google Drive', t: 'drive', ayuda: 'Un documento de Google Docs o Drive. Solo enlaces, nunca archivos.' },
    { n: 'objetivos', l: '¿Qué quiere conseguir?', t: 'area', filas: 3 },
    { n: 'debilidades', l: 'Miedos, defectos y debilidades', t: 'area', filas: 3, ayuda: 'Puedes ponerlos por puntos. Un personaje sin defectos no es creíble.' },
    { n: 'imagen', l: 'Imagen de referencia del personaje (opcional)', t: 'url', ayuda: 'Una imagen que muestre cómo es su personaje. Puede estar hecha con IA. Pegue solo el enlace, nunca el archivo: Google Drive, Imgur o una página parecida (ImgBB, Postimages, Pinterest, ArtStation). Compruebe que se abre sin iniciar sesión.' }
  ];
  /* lo que no se permite: va arriba del todo de la ficha */
  const AVISO_FICHA = `<div class="adm-aviso">
      <p class="adm-aviso__t">Antes de empezar: qué personajes no se permiten</p>
      <ul>
        <li><b>Personajes famosos o conocidos</b>, de la saga o de cualquier otra obra, ni familiares suyos.</li>
        <li><b>Nombres o apellidos de la saga</b> (Potter, Weasley, Malfoy, Black, Lestrange, Dumbledore…).</li>
        <li><b>Habilidades especiales o de nacimiento</b>: metamorfomagia, hablar pársel, videncia o profecías, legeremancia u oclumancia innatas, ser animago desde el principio o ser «el elegido» de nada.</li>
        <li><b>Condiciones sobrenaturales y criaturas</b>: licantropía, vampirismo, sangre de veela, de gigante, de duende o de cualquier otra criatura, ni ser un obscurial o un Quebrado.</li>
        <li><b>Magia antes del Despertar</b>: su personaje nunca ha lanzado un hechizo de verdad, porque el Sello no lo permite. Llega a Hogwarts como cualquier otro alumno.</li>
      </ul>
      <p class="adm-aviso__pie">Si una ficha incumple esto, el staff la rechazará o pedirá cambios. Si dudas, pregunta antes por ticket en el Discord de 2Toxic RP.</p>
      <label class="adm-aviso__ok"><input type="checkbox" name="c1" required> Lo he leído: mi personaje cumple estas normas.</label>
    </div>`;

  async function arrancar() {
    if (Datos.conectado) {
      perfil = await Datos.sesion();
      if (!perfil) {
        pasos.innerHTML = '';
        panel.innerHTML = `<div class="adm-card adm-card--center"><p class="adm-card__lead">Para hacer la whitelist y participar en la Alpha, entra con la cuenta de Discord que usas en el servidor.</p><button class="discord-link discord-link--big" id="go">Entrar con Discord</button><p class="adm-card__nota">Al entrar, 2Toxic guarda tu cuenta de Discord para tu admisión y para darte sus roles en el servidor de Discord.</p></div>`;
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
    if (!est.examen.aprobado) return 'examen';
    return 'ficha';
  }

  function pintarPasos() {
    const e = est;
    const items = [
      { k: 'examen', n: 'Examen de whitelist', ok: e.examen.aprobado, lock: !e.examen.abierto && !e.examen.aprobado, txt: e.examen.aprobado ? 'Aprobado' : !e.examen.abierto ? 'Se abrirá más adelante' : e.examen.esperaHasta ? 'Podrás repetirlo pronto' : 'Pendiente' },
      { k: 'ficha', n: 'Ficha de personaje', ok: e.ficha.estado === 'aprobada', lock: !e.ficha.abierta && e.ficha.estado === 'sin', txt: { sin: e.ficha.abierta ? (e.examen.aprobado ? 'Pendiente' : 'Primero, el examen') : 'Se abrirá más adelante', pendiente: 'En revisión', cambios: 'Te piden cambios', aprobada: 'Aprobada', rechazada: e.ficha.bloqueada ? 'Incompatible' : 'Rechazada' }[e.ficha.estado] },
      { k: 'espejo', n: 'Tu Espejo', ok: e.ficha.estado === 'aprobada', lock: e.ficha.estado !== 'aprobada', txt: e.ficha.estado === 'aprobada' ? 'Activo' : 'Se activa con la ficha aprobada' }
    ];
    pasos.innerHTML = items.map((it, i) => `<li><button class="adm-step ${it.ok ? 'is-ok' : ''} ${it.lock ? 'is-lock' : ''}" data-paso="${it.k}">
      <span class="adm-step__n">${it.ok ? '✓' : it.lock ? '🔒' : i + 1}</span><span class="adm-step__t"><b>${it.n}</b><small>${esc(it.txt)}</small></span></button></li>`).join('');
    pasos.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.paso)));
  }

  function marcar(k) { pasos.querySelectorAll('[data-paso]').forEach((b) => b.classList.toggle('is-on', b.dataset.paso === k)); }

  function abrir(k) {
    marcar(k);
    ({ examen: pExamen, ficha: pFicha, espejo: pEspejo }[k] || pExamen)();
  }

  /* ---------- 1 · Examen ---------- */
  async function pExamen() {
    const e = est.examen;
    const horas = (n) => (Number(n) === 1 ? '1 hora' : `${n} horas`);
    const cuando = (iso) => { const f = new Date(iso), hoy = new Date(); const h = f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); return f.toDateString() === hoy.toDateString() ? `hoy a las ${h}` : `el ${fecha(iso)}`; };
    if (e.aprobado) { panel.innerHTML = `<div class="adm-card"><h2>Examen aprobado</h2><p>Ya conoce la normativa. El siguiente paso es la ficha de su personaje.</p><button class="btn-ink" data-ir="ficha">Ir a la ficha</button></div>`; enlazar(); return; }
    if (!e.abierto && !(perfil && perfil.rol === 'staff')) { panel.innerHTML = cerrado('Examen de whitelist', 'Todavía no está abierto.'); return; }
    if (e.esperaHasta) { panel.innerHTML = `<div class="adm-card"><h2>Muy pronto, su siguiente intento</h2><p>La última vez acertó ${e.ultimo.aciertos} de ${e.ultimo.total} preguntas: le falta muy poco. Aproveche para repasar la normativa con calma; podrá volver a intentarlo ${esc(cuando(e.esperaHasta))}.</p><a class="btn-ink" href="rp.html#normativa">Repasar la normativa</a></div>`; return; }
    const qs = await Datos.admision.preguntas();
    panel.innerHTML = `<form class="adm-card adm-exam" id="f"><h2>Examen de whitelist</h2>
      <p>Es el primer paso para participar en la Alpha. ${qs.length} preguntas tipo test sobre la normativa. <b>Hay que acertarlas todas</b> para pasar a la ficha. Si falla alguna, no se preocupe: podrá repetirlo en ${horas(Datos.examen.esperaHoras)}, tantas veces como necesite.</p>
      ${qs.map((q, i) => `<fieldset class="q"><legend><b>${i + 1}.</b> ${esc(q.pregunta)}</legend>${q.opciones.map((o, j) => `<label><input type="radio" name="q${q.id}" value="${j}" required> <b class="q__l">${'abcd'[j] || j + 1})</b> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
      <p class="form-error" id="err" role="alert"></p>
      <button class="btn-ink">Entregar el examen</button></form>`;
    document.getElementById('f').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target), resp = {};
      const sin = qs.findIndex((q) => fd.get('q' + q.id) == null);
      if (sin >= 0) { document.getElementById('err').textContent = `Le falta contestar la pregunta ${sin + 1}.`; ev.target.querySelectorAll('fieldset.q')[sin].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      // si el servidor barajó las opciones, «orden» dice qué opción original es cada una
      qs.forEach((q) => { const j = Number(fd.get('q' + q.id)); resp[q.id] = Array.isArray(q.orden) ? Number(q.orden[j]) : j; });
      try {
        const r = await Datos.admision.corregir(resp);
        est = await Datos.admision.estado(); pintarPasos(); marcar('examen');
        panel.innerHTML = r.aprobado
          ? `<div class="adm-card"><h2>¡Enhorabuena, ha aprobado!</h2><p>Ha acertado las ${r.total} preguntas. Ya puede preparar la ficha de su personaje${est.ficha.abierta ? '' : ' cuando se abran las fichas'}.</p><button class="btn-ink" data-ir="ficha">Ir a la ficha</button></div>`
          : `<div class="adm-card"><h2>Esta vez no ha podido ser</h2><p>Ha acertado ${r.aciertos} de ${r.total} preguntas. Para pasar a la ficha hacen falta todas, y es normal que alguna se resista la primera vez.</p><p>Le recomendamos repasar la normativa con calma. Podrá volver a intentarlo dentro de ${horas(Datos.examen.esperaHoras)}: le esperamos.</p><a class="btn-ink" href="rp.html#normativa">Repasar la normativa</a></div>`;
        enlazar();
      } catch (x) { document.getElementById('err').textContent = x.message; }
    });
  }

  /* ---------- 3 · Ficha ---------- */
  async function pFicha() {
    const f = est.ficha, staff = perfil && perfil.rol === 'staff';
    if (f.estado === 'aprobada') { panel.innerHTML = `<div class="adm-card"><h2>Ficha aprobada</h2><p>${esc((f.datos || {}).nombre || 'Tu personaje')} ha sido convocado a la Ceremonia de Ruptura del Sello. Te ha llegado una carta.</p><a class="btn-ink" href="carta.html">Abrir la carta</a> <a class="btn-ink" href="espejo.html">Abrir mi Espejo</a></div>`; return; }
    if (f.estado === 'pendiente') {
      const dd = f.datos || {};
      panel.innerHTML = `<div class="adm-card"><h2>Ficha en revisión</h2><p>El staff está leyendo la ficha de ${esc(dd.nombre || '')}${dd.casa_prevista ? ` para <b>${esc(dd.casa_prevista)}</b>` : ''}. Las fichas se revisan por orden de llegada y tu plaza en la casa ya está guardada. Aquí verás la respuesta.</p></div>`;
      return;
    }
    if (f.bloqueada) {
      panel.innerHTML = `<div class="adm-card"><h2>Ficha incompatible</h2><p class="adm-note adm-note--bad">El staff ha calificado tu ficha como <b>incompatible con el servidor</b>${f.nota ? `: <i>${esc(String(f.nota).replace(/[.\s]+$/, ''))}</i>` : ''}.</p><p>No puedes enviar más fichas. Si crees que es un error, habla con el staff por Discord.</p></div>`;
      return;
    }
    if (!f.abierta && !staff) { panel.innerHTML = cerrado('Ficha de personaje', 'Todavía no está abierta.'); return; }
    if (!est.examen.aprobado && !staff) { panel.innerHTML = `<div class="adm-card"><h2>Antes, el examen</h2><p>Para enviar la ficha hay que aprobar el examen de whitelist.</p><button class="btn-ink" data-ir="examen">Ir al examen</button></div>`; enlazar(); return; }
    let casas = [], reserva = null;
    try { [casas, reserva] = await Promise.all([Datos.admision.casas(), Datos.admision.miReserva().catch(() => null)]); } catch (x) { casas = casas || []; }
    const info = (n) => casas.find((c) => c.nombre === n) || {};
    const mia = (n) => !!(reserva && reserva.casa === n);
    const previos = (f.estado === 'cambios' || f.estado === 'rechazada') ? (f.datos || {}) : {};
    // el staff le pide rehacerla en otra casa: la de antes no se puede elegir
    const otraCasa = f.estado === 'cambios' && previos.rehacer_casa ? (previos.casa_asignada || previos.casa_prevista || previos.casa || '') : '';
    const vetada = (n) => !!otraCasa && n === otraCasa && !mia(n);
    const casaPrevia = otraCasa ? (reserva && reserva.casa !== otraCasa ? reserva.casa : '') : (previos.casa || previos.casa_prevista || (Array.isArray(previos.casas) ? previos.casas[0] : '') || (reserva ? reserva.casa : ''));
    const llenaDe = (n) => !!info(n).llena && !mia(n);        // su propia reserva no le cierra la casa
    const llena = (n) => llenaDe(n) || vetada(n);
    const estadoCasa = (n) => mia(n) ? { t: reserva.guardada ? 'Tu plaza guardada' : 'Reservada para ti', k: 'is-mia' } : vetada(n) ? { t: 'Elige otra', k: 'is-llena' } : info(n).llena ? { t: 'Llena ahora', k: 'is-llena' } : { t: 'Con plaza', k: '' };
    const aviso = otraCasa ? `<p class="adm-note adm-note--rehacer"><b>El staff te pide rehacer la ficha en otra casa${otraCasa ? ` (no ${esc(otraCasa)})` : ''}.</b>${f.nota ? ` <i>${esc(String(f.nota).replace(/[.\s]+$/, ''))}.</i>` : ''} Elige una casa con plaza y adapta la historia y la personalidad a lo que busca. Lo demás lo puedes mantener.</p>`
      : f.estado === 'cambios' ? `<p class="adm-note">El staff te pide cambios: <i>${esc(f.nota || 'mira el mensaje en Discord')}</i></p>` : f.estado === 'rechazada' ? `<p class="adm-note adm-note--bad">Tu ficha anterior se rechazó${f.nota ? `: <i>${esc(String(f.nota).replace(/[.\s]+$/, ''))}</i>` : ''}. Puedes enviar otra.</p>` : '';
    panel.innerHTML = `<form class="adm-card adm-form" id="f" novalidate>
      <h2>Ficha de personaje</h2>${aviso}
      ${AVISO_FICHA}
      ${campoCasa(casaPrevia, estadoCasa)}
      ${CAMPOS.map((c) => campo(c, previos[c.n])).join('')}
      <datalist id="paises">${PAISES.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
      <fieldset class="adm-checks">
        <label><input type="checkbox" name="c2" required> He leído la normativa del servidor.</label>
        <label><input type="checkbox" name="c3" required> Tengo 18 años o más.</label>
      </fieldset>
      <p class="form-error" id="err" role="alert"></p>
      <button class="btn-ink">Enviar mi ficha</button></form>`;
    const form = document.getElementById('f');

    // contadores: caracteres en los campos cortos y palabras en la historia
    form.querySelectorAll('textarea').forEach((t) => {
      const c = form.querySelector(`[data-cuenta="${t.name}"]`); if (!c) return;
      const up = () => {
        if (t.name === 'historia') { const n = palabras(t.value); c.textContent = `${n} / mínimo ${MIN_PALABRAS} palabras`; c.classList.toggle('is-ok', n >= MIN_PALABRAS); }
        else { const n = t.value.trim().length; c.textContent = `${n} / mínimo ${MIN[t.name] || 0}`; c.classList.toggle('is-ok', n >= (MIN[t.name] || 0)); }
      };
      t.addEventListener('input', up); up();
    });

    // la casa: si tiene plaza se le reserva mientras escribe; si está llena, hay que escoger otra
    const caja = form.querySelector('#casaLlena');
    const hastaTxt = (iso) => { const f = new Date(iso), h = f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); return f.toDateString() === new Date().toDateString() ? `las ${h}` : `mañana a las ${h}`; };
    function pintarEstados() {
      form.querySelectorAll('.casa-op').forEach((l) => {
        const n = l.querySelector('input').value, e = estadoCasa(n), s = l.querySelector('.casa-op__est');
        s.textContent = e.t; s.className = `casa-op__est ${e.k}`;
        l.classList.toggle('is-on', l.querySelector('input').checked);
      });
    }
    async function reservar(n) {
      try { reserva = await Datos.admision.reservarCasa(n); }
      catch (x) { try { casas = await Datos.admision.casas(); } catch (y) { /* se queda como estaba */ } caja.innerHTML = `<p class="adm-note adm-note--bad">${esc(x.message)}</p>`; pintarEstados(); return pintarCasa(); }
      pintarEstados(); pintarCasa();
    }
    function pintarCasa() {
      const elegida = (form.querySelector('input[name="casa"]:checked') || {}).value;
      pintarEstados();
      if (!elegida) { caja.innerHTML = ''; return; }
      if (!llena(elegida)) {
        if (!mia(elegida)) { caja.innerHTML = '<p class="adm-help">Reservando tu plaza…</p>'; reservar(elegida); return; }
        if (reserva.guardada) {
          caja.innerHTML = `<div class="adm-note adm-reserva"><p>✓ <b>Tu plaza en ${esc(elegida)} sigue guardada</b> mientras haces los cambios que te ha pedido el staff, aunque la casa se llene.</p>
            <p>No caduca: envía la ficha corregida cuando la tengas lista. Si eliges otra casa, perderás esta plaza.</p></div>`;
          return;
        }
        caja.innerHTML = `<div class="adm-note adm-reserva"><p>✓ <b>Plaza reservada en ${esc(elegida)}</b> hasta ${esc(hastaTxt(reserva.hasta))}, para que nadie te la quite mientras escribes.</p>
          <p>Si no envías la ficha antes, la plaza se libera y, si la casa se llena, tendrás que elegir otra. Consejo: escribe la historia antes en un documento y pégala aquí.</p>
          ${reserva.ampliada ? '<p><b>Ya has ampliado tu reserva:</b> solo se puede ampliar una vez.</p>' : '<button type="button" class="btn-ink btn-ink--line" data-renovar>Necesito más tiempo: ampliar 2 horas (solo una vez)</button>'}</div>`;
        const amp = caja.querySelector('[data-renovar]');
        if (amp) amp.addEventListener('click', () => {
          if (!confirm('La reserva solo se puede ampliar UNA vez (2 horas más). ¿Ampliarla ahora?')) return;
          caja.innerHTML = '<p class="adm-help">Ampliando tu reserva…</p>'; reservar(elegida);
        });
        return;
      }
      const libres = casas.filter((c) => !llena(c.nombre)).map((c) => c.nombre);
      caja.innerHTML = `<div class="adm-note adm-llena" role="alert"><p><b>${vetada(elegida) ? `El staff te ha pedido otra casa que no sea ${esc(elegida)}.` : `${esc(elegida)} está llena ahora mismo.`}</b> ${vetada(elegida) ? '' : 'Las casas se equilibran para que todas tengan más o menos los mismos alumnos, así que ahora no admite más fichas. '}Elige una casa con plaza y adapta tu historia:</p>
        <div class="adm-llena__ops">${libres.map((n) => `<button type="button" class="btn-ink btn-ink--line" data-otra="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`;
      caja.querySelectorAll('[data-otra]').forEach((b) => b.addEventListener('click', () => {
        form.querySelector(`input[name="casa"][value="${b.dataset.otra}"]`).checked = true; pintarCasa();
        form.querySelector('.adm-casa').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }));
    }
    form.querySelectorAll('input[name="casa"]').forEach((r) => r.addEventListener('change', () => pintarCasa()));
    form.querySelectorAll('.adm-chips input[type="radio"]').forEach((r) => r.addEventListener('change', () => {
      const g = r.closest('.adm-chips');
      g.querySelectorAll('.adm-chips__ops label').forEach((l) => l.classList.toggle('is-on', l.querySelector('input').checked));
      const otro = g.querySelector('.adm-chips__otro');
      if (otro) { otro.hidden = r.value !== 'Otro'; if (!otro.hidden) otro.querySelector('input').focus(); }
    }));
    pintarCasa();

    // historia larga: solo el enlace de Drive, sin mínimo de palabras
    const drive = form.elements.historia_drive;
    const ponDrive = () => {
      form.querySelector('[data-campo="historia"]').hidden = drive.checked;
      form.querySelector('[data-campo="historia_enlace"]').hidden = !drive.checked;
    };
    drive.checked = !!previos.historia_drive || (!!previos.historia_enlace && !previos.historia);
    drive.addEventListener('change', ponDrive); ponDrive();

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const err = document.getElementById('err'); err.textContent = '';
      const fallo = (msg, el) => { err.textContent = msg; if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (el.focus) el.focus({ preventScroll: true }); } };
      if (!form.elements.c1.checked) return fallo('Lee el aviso del principio y marca que tu personaje lo cumple.', form.querySelector('.adm-aviso'));
      const d = Object.fromEntries(new FormData(form)); ['c1', 'c2', 'c3', 'historia_drive'].forEach((k) => delete d[k]);
      const enDrive = drive.checked;
      if (!d.casa) return fallo('Elige la casa de tu personaje.', form.querySelector('.adm-casa'));
      if (vetada(d.casa)) return fallo(`El staff te ha pedido otra casa que no sea ${d.casa}: elige otra.`, form.querySelector('.adm-casa'));
      if (llena(d.casa)) return fallo(`${d.casa} está llena: elige otra casa con plaza.`, form.querySelector('.adm-casa'));
      for (const c of CAMPOS) {
        const v = String(d[c.n] || '').trim(); d[c.n] = v;
        const el = form.elements[c.n] && (form.elements[c.n].length ? form.elements[c.n][0] : form.elements[c.n]);
        if (c.n === 'historia' && enDrive) { d.historia = ''; continue; }
        if (c.n === 'historia_enlace' && !enDrive) { d.historia_enlace = ''; continue; }
        if (c.n === 'historia_enlace' && !v) return fallo('Has marcado que tu historia está en Google Drive: pega el enlace.', el);
        if (c.n !== 'imagen' && !v) return fallo(`Falta: ${c.l}.`, el);
        if (MIN[c.n] && v.length < MIN[c.n]) return fallo(`«${c.l}» necesita al menos ${MIN[c.n]} caracteres.`, el);
      }
      for (const c of CAMPOS.filter((x) => x.otro)) {
        if (d[c.n] === 'Otro') {
          const cual = String(d[c.n + '_otro'] || '').trim();
          if (!cual) return fallo(`Has elegido «Otro» en «${c.l}»: escribe ${c.n === 'genero' ? 'cuál' : 'qué piensa'}.`, form.elements[c.n + '_otro']);
          d[c.n] = 'Otro: ' + cual;
        }
        delete d[c.n + '_otro'];
      }
      if (!enDrive && palabras(d.historia) < MIN_PALABRAS) return fallo(`La historia necesita al menos ${MIN_PALABRAS} palabras (lleva ${palabras(d.historia)}). Si es muy larga, marca «La tengo en Google Drive».`, form.elements.historia);
      if (enDrive && !DRIVE_OK.test(d.historia_enlace)) return fallo('El enlace de la historia tiene que ser de Google Drive o Google Docs (empieza por https://drive.google.com o https://docs.google.com).', form.elements.historia_enlace);
      if (d.imagen && !IMAGEN_OK.test(d.imagen)) return fallo('La imagen tiene que ser un enlace de Google Drive, Imgur o una página parecida (ImgBB, Postimages, Pinterest, ArtStation).', form.elements.imagen);
      if (!PAISES.includes(d.nacionalidad)) return fallo('Elige su país de la lista (empieza a escribir y selecciónalo).', form.elements.nacionalidad);
      const palabrasNombre = d.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[\s-]+/);
      if (d.nombre.split(/\s+/).length < 2) return fallo('Escribe nombre y apellido.', form.elements.nombre);
      const canon = Datos.apellidosCanon.find((a) => palabrasNombre.includes(a));
      if (canon) return fallo(`«${canon[0].toUpperCase() + canon.slice(1)}» es un apellido de la saga: elige otro.`, form.elements.nombre);
      const anos = Number(d.edad);
      if (!Number.isInteger(anos) || anos < 18 || anos > 120) return fallo('La edad tiene que ser de 18 años o más.', form.elements.edad);
      if (anos > 18 && !/^Tardío/.test(d.despertar)) return fallo('Con más de 18 años, su Despertar tiene que ser tardío: elige uno de los dos tipos.', form.querySelector('[data-grupo="despertar"]'));
      if (anos === 18 && /^Tardío/.test(d.despertar)) return fallo('Con 18 años despierta como la mayoría: elige «A los 18 años» o pon su edad real.', form.querySelector('[data-grupo="despertar"]'));
      if (!['c2', 'c3'].every((k) => form.elements[k].checked)) return fallo('Faltan las casillas del final.', form.querySelector('.adm-checks'));
      d.edad = anos; d.historia_drive = enDrive;
      // un solo envío: el botón se bloquea hasta que responde (evita fichas duplicadas por doble clic)
      const boton = form.querySelector('button:not([type="button"])');
      if (boton.disabled) return;
      boton.disabled = true; const textoBoton = boton.textContent; boton.textContent = 'Enviando tu ficha…';
      try {
        await Datos.admision.enviarFicha(d);
        est = await Datos.admision.estado(); pintarPasos(); abrir('ficha');
        if (window.wandBurst) { const b = document.querySelector('.adm-card').getBoundingClientRect(); window.wandBurst(b.left + b.width / 2, b.top + 40, 70); }
      } catch (x) { err.textContent = x.message; boton.disabled = false; boton.textContent = textoBoton; }
    });
  }
  /* la casa, al principio: una sola, con su estado */
  function campoCasa(valor, estadoCasa) {
    const LEMA = { Gryffindor: 'el Deber', Slytherin: 'los Puentes', Ravenclaw: 'el Silencio', Hufflepuff: 'la Cosecha' };
    return `<fieldset class="adm-casa"><legend>Su casa</legend>
      <p class="adm-help">Elígela antes de escribir: tu personaje tiene que encajar con lo que busca esa casa. Lee <a href="rp.html#casas" target="_blank" rel="noopener">cómo es cada casa hoy</a>. Solo se pueden elegir casas con plaza. Al elegir una, <b>te la guardamos 2 horas</b> mientras escribes la ficha; si necesitas más, la puedes ampliar 2 horas más, una sola vez. Las plazas van por orden de llegada.</p>
      <div class="adm-casa__ops">${['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff'].map((n) => `<label class="casa-op casa-op--${n.toLowerCase()} ${valor === n ? 'is-on' : ''}">
        <input type="radio" name="casa" value="${n}" ${valor === n ? 'checked' : ''}><b>${n}</b><i>${LEMA[n]}</i><span class="casa-op__est ${estadoCasa(n).k}">${estadoCasa(n).t}</span></label>`).join('')}</div>
      <div id="casaLlena"></div></fieldset>`;
  }
  function campo(c, valor) {
    const v = valor == null ? '' : esc(valor), id = 'f-' + c.n;
    const ayuda = c.ayuda ? `<small class="adm-help">${esc(c.ayuda)}</small>` : '';
    if (c.t === 'chips') {
      // «Otro: …» guardado → marca «Otro» y rellena el texto
      const otroTxt = c.otro && /^Otro: /.test(String(valor || '')) ? String(valor).slice(6) : '';
      const sel = otroTxt ? 'Otro' : valor;
      const otro = c.otro ? `<label class="adm-chips__otro" ${sel === 'Otro' ? '' : 'hidden'}>${esc(c.otro)}<input name="${c.n}_otro" maxlength="${c.otroMax || 40}" value="${esc(otroTxt)}" autocomplete="off"></label>` : '';
      return `<fieldset class="adm-chips" data-grupo="${c.n}"><legend>${esc(c.l)}</legend><div class="adm-chips__ops">${c.op.map((o) => `<label class="${o === sel ? 'is-on' : ''}"><input type="radio" name="${c.n}" value="${esc(o)}" ${o === sel ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>${otro}${ayuda}</fieldset>`;
    }
    if (c.t === 'numero') return `<label for="${id}">${esc(c.l)}<input id="${id}" name="${c.n}" type="number" inputmode="numeric" min="${c.min}" max="${c.max}" step="1" value="${v}" required>${ayuda}</label>`;
    if (c.t === 'pais') return `<label for="${id}">${esc(c.l)}<input id="${id}" name="${c.n}" type="text" list="paises" value="${v}" autocomplete="off" placeholder="Empieza a escribir: España, Reino Unido, México…">${ayuda}</label>`;
    if (c.t === 'historia') return `<div class="adm-hist" role="note"><p class="adm-hist__t">Antes de escribir la historia</p><ul>
        <li><b>Termina cuando recibe la carta de invitación a la Ceremonia del Sello en Hogwarts.</b> Ni un día más: lo que pase después se vive rolando en el servidor.</li>
        <li><b>¿Es muy larga?</b> No la resumas: marca «La tengo en Google Drive» y pega solo el enlace. Así no hace falta el mínimo de ${MIN_PALABRAS} palabras.</li></ul></div>
      <label class="adm-drive"><input type="checkbox" name="historia_drive"> Mi historia es larga: la tengo en Google Drive</label>
      <div data-campo="${c.n}"><label for="${id}">${esc(c.l)} <small>(mínimo ${MIN_PALABRAS} palabras)</small><textarea id="${id}" name="${c.n}" rows="${c.filas}" maxlength="20000">${v}</textarea><small class="adm-count" data-cuenta="${c.n}"></small>${ayuda}</label></div>`;
    if (c.t === 'drive') return `<div data-campo="${c.n}" hidden><label for="${id}">${esc(c.l)}<input id="${id}" name="${c.n}" type="url" maxlength="300" value="${v}" autocomplete="off" placeholder="https://docs.google.com/document/d/…">${ayuda}</label>
      <p class="adm-note adm-drive__aviso"><b>Comprueba que el staff puede abrirlo.</b> En Google Drive: <i>Compartir → Acceso general → «Cualquier persona con el enlace»</i>, como Lector. Después ábrelo en una ventana de incógnito: si te pide «Solicitar acceso», nadie más puede verlo y la ficha se rechazará.</p></div>`;
    if (c.t === 'area') return `<label for="${id}">${esc(c.l)}<textarea id="${id}" name="${c.n}" rows="${c.filas}" maxlength="1500">${v}</textarea><small class="adm-count" data-cuenta="${c.n}"></small>${ayuda}</label>`;
    return `<label for="${id}">${esc(c.l)}<input id="${id}" name="${c.n}" type="${c.t === 'url' ? 'url' : 'text'}" maxlength="${c.max || 300}" value="${v}" autocomplete="off" ${c.t === 'url' ? 'placeholder="https://…"' : ''}>${ayuda}</label>`;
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
