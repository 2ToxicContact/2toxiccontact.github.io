/* =========================================================
   Inscripción en la Alpha + enlaces de invitación
   ---------------------------------------------------------
   Para apuntarse hay que CONECTAR DISCORD: así la inscripción
   lleva el ID de Discord de verdad, que es el que usa la
   whitelist del juego y el que recibe los roles del servidor.
   Cada persona apuntada tiene un enlace: alpha.html?ref=CÓDIGO
   Quien se apunta con ese enlace suma una papeleta a quien invitó.
   Los datos van por js/datos.js (demostración o Supabase).
   ========================================================= */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s) => document.querySelector(s);
  const letter = $('#letter'), form = $('#apply'), err = $('#formError');
  const linkBtn = $('#linkDiscord'), userIn = $('#discordUser'), who = $('#whoName');
  const clean = (s) => String(s || '').trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9._]/g, '').slice(0, 32);
  const ref = clean(new URLSearchParams(location.search).get('ref'));
  let firmante = null; // nombre de Discord conectado

  $('#letterDate').textContent = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#testNote').hidden = Datos.conectado;

  /* ---------- quién te invita ---------- */
  (async () => {
    if (!ref) return;
    const nombre = await Datos.alpha.invitador(ref).catch(() => null);
    if (!nombre) return;
    $('#invitedBy b').textContent = nombre;
    $('#invitedBy').classList.add('is-on');
    $('#refLine').hidden = false;
    $('#refName').textContent = nombre;
  })();

  /* ---------- Discord conectado ---------- */
  function mostrarFirmante(nombre) {
    firmante = nombre;
    linkBtn.hidden = true; userIn.hidden = true;
    who.hidden = false; who.textContent = nombre;
  }
  linkBtn.addEventListener('click', async () => {
    err.textContent = '';
    if (Datos.conectado) { linkBtn.disabled = true; await Datos.entrar(); return; } // vuelve aquí desde Discord
    // demostración: se simula la conexión escribiendo un nombre
    linkBtn.hidden = true; userIn.hidden = false; userIn.focus();
  });

  async function arrancar() {
    if (Datos.conectado) {
      const p = await Datos.sesion();
      if (p) mostrarFirmante(p.usuario || 'tu cuenta de Discord');
    }
    const mia = await Datos.alpha.mia().catch(() => null);
    if (mia) mostrarHecho(mia, true);
    else if (await Datos.alpha.bloqueada().catch(() => false)) mostrarBloqueada();
    letter.classList.remove('is-cargando');
    $('#otherUser').hidden = Datos.conectado;   // una cuenta de Discord = una plaza
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    let nombre = firmante;
    if (!nombre && !Datos.conectado) nombre = clean(userIn.value);
    if (!nombre) { err.textContent = 'Primero conecte su Discord.'; (userIn.hidden ? linkBtn : userIn).focus(); return; }
    if (!$('#consent').checked) { err.textContent = 'Falta marcar la casilla del final.'; return; }
    try {
      const r = await Datos.alpha.apuntar({ discord: nombre, invitado_por: ref });
      const mia = await Datos.alpha.mia() || { codigo: r.codigo, discord: nombre, papeletas: 1 };
      mostrarHecho(mia, false);
    } catch (x) {
      if (/ALPHA_BLOQUEADA/.test(x.message)) { mostrarBloqueada(); return; }
      err.textContent = /duplicate|unique/i.test(x.message) ? 'Ya estaba apuntado con esta cuenta.' : 'No se ha podido guardar: ' + x.message;
    }
  });

  /* cuenta bloqueada por el staff (denegada, o inscripción traspasada a otra cuenta) */
  function mostrarBloqueada() {
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    err.innerHTML = '<b>Esta cuenta de Discord no puede inscribirse en la Alpha.</b> Si se apuntó con otra cuenta por error, el staff ya pudo pasar su inscripción a la cuenta buena: entre con ella. Si cree que es un error, abra un ticket en nuestro Discord.';
    err.classList.add('is-bloqueada');
  }

  /* ya invitado: qué le toca ahora (examen de whitelist y ficha) */
  async function pintarSiguientes(mia) {
    $('#doneLine').innerHTML = `<b>¡Ha sido invitado a la Alpha!</b> Entra en la tanda ${Number(mia.tanda)} con la cuenta <b>${esc(mia.discord)}</b>. Ya tiene el rol de Alpha en Discord. Para entrar al servidor tiene que aprobar el examen de whitelist y que el staff apruebe su ficha de personaje.`;
    $('#doneLine').classList.add('alpha-invitado');
    let e = null;
    try { e = await Datos.admision.estado(); } catch (x) { e = null; }
    const paso = (t, d, enlace, txt) => `<li><b>${t}</b><span>${d}</span>${enlace ? `<a class="btn-ink btn-ink--s" href="${enlace}">${txt}</a>` : ''}</li>`;
    let examen, ficha;
    if (!e) {
      examen = paso('Examen de whitelist', 'Consulte su estado en la página de admisión.', 'admision.html', 'Ver mi admisión');
      ficha = '';
    } else {
      examen = e.examen.aprobado ? paso('Examen de whitelist', 'Aprobado.', '', '')
        : e.examen.abierto ? paso('Examen de whitelist', 'Ya está abierto. Son preguntas sobre la normativa.', 'admision.html#examen', 'Hacer el examen')
        : paso('Examen de whitelist', 'Por ahora está cerrado. Le avisaremos en Discord cuando se abra.', '', '');
      const fe = e.ficha.estado;
      ficha = fe === 'aprobada' ? paso('Ficha de personaje', 'Aprobada. Ya puede abrir su carta y su Espejo.', 'carta.html', 'Abrir mi carta')
        : fe === 'pendiente' ? paso('Ficha de personaje', 'Enviada: el staff la está revisando.', '', '')
        : fe === 'cambios' ? paso('Ficha de personaje', 'El staff le pide cambios.', 'admision.html#ficha', 'Corregir mi ficha')
        : !e.examen.aprobado ? paso('Ficha de personaje', 'Se abre después de aprobar el examen.', '', '')
        : e.ficha.abierta ? paso('Ficha de personaje', 'Ya puede escribirla.', 'admision.html#ficha', 'Escribir mi ficha')
        : paso('Ficha de personaje', 'Por ahora está cerrada. Le avisaremos en Discord cuando se abra.', '', '');
    }
    $('#doneNext').innerHTML = `<p class="alpha-next__t">Sus siguientes pasos</p><ol class="alpha-next">${examen}${ficha}</ol>`;
  }

  function mostrarHecho(mia, instantaneo) {
    const link = `${location.origin}${location.pathname}?ref=${encodeURIComponent(mia.codigo)}`;
    $('#myLink').value = link;
    $('#doneUser').textContent = mia.discord;
    $('#doneTickets').textContent = mia.papeletas || 1;
    if (mia.tanda) pintarSiguientes(mia);
    const msg = `Me he apuntado a la Alpha de 2Toxic RP. Si te apuntas con mi enlace, me ayudas a entrar: ${link}`;
    $('#shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    if (instantaneo) { letter.classList.add('is-sealed', 'no-anim'); return; }
    letter.classList.add('is-sealed');
    setTimeout(() => {
      letter.classList.add('is-hit');
      const s = $('.seal').getBoundingClientRect();
      if (window.wandBurst) window.wandBurst(s.left + s.width / 2, s.top + s.height / 2, 70);
    }, 330);
  }

  $('#copyLink').addEventListener('click', async () => {
    const input = $('#myLink'), btn = $('#copyLink');
    try { await navigator.clipboard.writeText(input.value); } catch (e) { input.select(); document.execCommand('copy'); }
    btn.textContent = 'Copiado';
    setTimeout(() => { btn.textContent = 'Copiar'; }, 1600);
  });

  $('#otherUser').addEventListener('click', async () => {
    await Datos.alpha.olvidar();
    location.reload();
  });

  /* ---------- consulta de papeletas ---------- */
  $('#tickets form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const out = $('#tickets output');
    let cod = String($('#tickets input').value || '').trim();
    const m = cod.match(/[?&]ref=([^&#]+)/); if (m) cod = decodeURIComponent(m[1]);
    cod = clean(cod);
    if (!cod) return;
    const n = await Datos.alpha.papeletas(cod).catch(() => 0);
    out.textContent = n ? `Ese enlace lleva ${n} papeleta${n === 1 ? '' : 's'}.` : 'No hay ninguna inscripción con ese enlace.';
  });

  arrancar().catch((x) => { err.textContent = 'No se ha podido comprobar su inscripción: ' + x.message; }).finally(() => letter.classList.remove('is-cargando'));
})();
