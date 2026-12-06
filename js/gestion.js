/* =========================================================
   Panel de gestión del staff
   - Alpha: lista por papeletas y marcar la siguiente tanda.
   - Solicitudes: fichas de personaje (con casa sugerida),
     aprobar / pedir cambios / rechazar, exportar a PDF,
     copia de seguridad y borrar las ya resueltas.
   - Exámenes: resultados del examen de whitelist.
   - Convocatorias y casas: abrir y cerrar procesos y ver el equilibrio de las casas.
   ========================================================= */
(function () {
  const root = document.getElementById('admin');
  const who = document.getElementById('adminUser');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const TIPOS = { alpha: 'Alpha', ficha: 'Ficha de personaje', whitelist: 'Examen de whitelist', negocio: 'Negocio' };
  const ESTADOS = { pendiente: 'Pendiente', cambios: 'Cambios pedidos', aprobada: 'Aprobada', rechazada: 'Rechazada' };
  /* nombres bonitos para los campos de la ficha (en este orden) */
  const CAMPOS_FICHA = [['nombre', 'Nombre y apellidos'], ['edad', 'Edad'], ['genero', 'Género'], ['nacionalidad', 'Nacionalidad'], ['sangre', 'Linaje'], ['velo', 'Ante el Velo'],
    ['casa', 'Casa elegida'], ['casa_prevista', 'Casa prevista'], ['casas', 'Casas (por preferencia)'], ['casa_asignada', 'Casa asignada'], ['despertar', 'Su Despertar'], ['familia', 'Su familia en la Gran Fractura'], ['fisica', 'Descripción física'], ['psicologica', 'Descripción psicológica'],
    ['historia', 'Historia'], ['historia_enlace', 'Historia completa (Drive)'], ['objetivos', 'Qué quiere conseguir'], ['debilidades', 'Miedos y debilidades'], ['imagen', 'Imagen de referencia']];
  let tab = 'alpha';
  let aviso = '';   // mensaje que se enseña una vez tras una acción (Cuentas Alpha)

  async function arrancar() {
    const perfil = await Datos.sesion();
    if (!perfil) {
      root.innerHTML = `<div class="admin__gate"><p>Entra con tu Discord para gestionar el servidor.</p><button class="btn" id="go">Entrar con Discord</button>
        ${Datos.conectado ? '' : '<p class="admin__demo">Modo demostración: entrarás como staff de prueba y los cambios se quedan en tu navegador.</p>'}</div>`;
      document.getElementById('go').addEventListener('click', async () => { if (await Datos.entrar({ staff: true })) arrancar(); });
      return;
    }
    who.innerHTML = `${esc(perfil.usuario)} · ${perfil.rol === 'staff' ? 'staff' : 'jugador'} <button class="linkbtn" id="out">Salir</button>`;
    document.getElementById('out').addEventListener('click', async () => { await Datos.salir(); location.reload(); });
    if (perfil.rol !== 'staff') { root.innerHTML = '<div class="admin__gate"><p>Esta zona es solo para el staff.</p></div>'; return; }
    pintar();
  }

  async function pintar() {
    root.innerHTML = `${Datos.conectado ? '' : '<p class="admin__demo">Modo demostración: datos de ejemplo guardados solo en este navegador.</p>'}
      <nav class="admin__tabs" role="tablist">${[['alpha', 'Alpha'], ['cuentas', 'Cuentas Alpha'], ['solicitudes', 'Fichas y solicitudes'], ['examenes', 'Exámenes'], ['convocatorias', 'Convocatorias y casas']]
        .map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}">${n}</button>`).join('')}</nav>
      <section id="panel"></section>`;
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; pintar(); }));
    await VISTAS[tab](document.getElementById('panel'));
  }

  /* ---------- exportar a PDF: abre una página lista para imprimir o guardar como PDF ---------- */
  function exportarPDF(solicitudes, titulo) {
    const w = window.open('', '_blank');
    if (!w) { alert('El navegador ha bloqueado la ventana. Permite las ventanas emergentes para esta web.'); return; }
    const bloque = (s) => `<article><header><h2>${esc(s.datos && s.datos.nombre || s.personaje || s.perfil)}</h2>
      <p>${esc(TIPOS[s.tipo] || s.tipo)} · Discord: ${esc(s.perfil)} · ${esc(new Date(s.creado).toLocaleString('es-ES'))} · Estado: ${esc(ESTADOS[s.estado] || s.estado)}${s.nota ? ' · Nota: ' + esc(s.nota) : ''}</p></header>
      ${filas(s.datos).map(([l, v]) => `<section><h3>${esc(l)}</h3><p>${esc(v)}</p></section>`).join('')}</article>`;
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
      body{font:12pt/1.5 Georgia,serif;color:#1e1810;margin:2cm} h1{font-size:20pt;border-bottom:3px double #1e1810;padding-bottom:6px}
      article{break-after:page;margin-bottom:2cm} article:last-child{break-after:auto} h2{font-size:18pt;margin:0} header p{font-size:10pt;color:#555;margin:4px 0 14px}
      h3{font-size:11pt;margin:12px 0 2px;text-transform:uppercase;letter-spacing:.05em;color:#7d1a28} section p{margin:0;white-space:pre-wrap}
      @media screen{body{max-width:800px;margin:2rem auto}}</style></head><body><h1>${esc(titulo)}</h1>${solicitudes.map(bloque).join('')}
      <script>setTimeout(function(){window.print()},300)<\/script></body></html>`);
    w.document.close();
  }
  function exportarExamenesPDF(l) {
    const w = window.open('', '_blank');
    if (!w) { alert('El navegador ha bloqueado la ventana. Permite las ventanas emergentes para esta web.'); return; }
    const titulo = `Exámenes de whitelist · ${new Date().toLocaleDateString('es-ES')}`;
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
      body{font:11pt/1.4 Georgia,serif;color:#1e1810;margin:2cm} h1{font-size:20pt;border-bottom:3px double #1e1810;padding-bottom:6px}
      table{width:100%;border-collapse:collapse} th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #ccc} th{font-size:9pt;text-transform:uppercase;letter-spacing:.05em;color:#7d1a28}
      .ok{font-weight:bold} @media screen{body{max-width:800px;margin:2rem auto}}</style></head><body><h1>${esc(titulo)}</h1>
      <p>${l.length} intentos · ${l.filter((x) => x.aprobado).length} aprobados</p>
      <table><thead><tr><th>Discord</th><th>Aciertos</th><th>Resultado</th><th>Fecha</th></tr></thead><tbody>
      ${l.map((x) => `<tr><td>${esc(x.perfil)}</td><td>${x.aciertos} / ${x.total}</td><td class="${x.aprobado ? 'ok' : ''}">${x.aprobado ? 'Aprobado' : 'Suspendido'}</td><td>${esc(new Date(x.creado).toLocaleString('es-ES'))}</td></tr>`).join('')}
      </tbody></table><script>setTimeout(function(){window.print()},300)<\/script></body></html>`);
    w.document.close();
  }
  function filas(datos) {
    const d = datos || {}, usados = new Set();
    const out = [];
    CAMPOS_FICHA.forEach(([k, l]) => { if (d[k] != null && d[k] !== '') { usados.add(k); out.push([l, Array.isArray(d[k]) ? d[k].map((x, i) => `${i + 1}. ${x}`).join('   ') : d[k]]); } });
    Object.entries(d).forEach(([k, v]) => { if (!usados.has(k) && v !== '' && v != null) out.push([k, Array.isArray(v) ? v.join(', ') : v]); });
    return out;
  }
  function descargar(nombre, texto) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
    a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  }

  const VISTAS = {
    /* ---------------- Alpha ---------------- */
    async alpha(el) {
      const l = (await Datos.alpha.lista()).sort((a, b) => b.papeletas - a.papeletas || a.creado.localeCompare(b.creado));
      const nombrePorCodigo = Object.fromEntries(l.map((x) => [x.codigo, x.discord]));
      const ultima = Math.max(0, ...l.map((x) => x.tanda || 0));
      const espera = l.filter((x) => !x.tanda);
      const fuera = new Set();            // excluidos a mano (multicuentas, invitaciones raras)
      let resultado = null;               // códigos elegidos en el último sorteo
      const bombo = () => espera.filter((x) => !fuera.has(x.codigo));
      const totalPapeletas = () => bombo().reduce((n, x) => n + (x.papeletas || 1), 0);

      /* Sorteo ponderado sin repetición: cada papeleta es una entrada en el bombo.
         Método de Efraimidis-Spirakis (clave = azar^(1/papeletas)) con azar criptográfico. */
      function sortear(n) {
        const azar = new Uint32Array(1);
        return bombo().map((x) => {
          crypto.getRandomValues(azar);
          const u = (azar[0] + 1) / 4294967297;
          return { x, k: Math.pow(u, 1 / Math.max(1, x.papeletas || 1)) };
        }).sort((a, b) => b.k - a.k).slice(0, n).map((o) => o.x);
      }

      el.innerHTML = `<div class="howto"><b>Cómo funciona la Alpha</b><ol>
          <li>Cada persona apuntada tiene <b>1 papeleta</b>, más <b>1 por cada amigo</b> que se apuntó con su enlace. Más papeletas = más probabilidad, nunca plaza segura.</li>
          <li>Si ve multicuentas o invitaciones raras, márquelas en «Excluir»: no entran en el bombo.</li>
          <li>Elija cuántas invitaciones quiere enviar y pulse <b>Sortear</b>. Verá quién sale antes de confirmar; puede repetir el sorteo.</li>
          <li>Al pulsar <b>Enviar invitaciones</b>, entran en la tanda: en menos de un minuto reciben el rol de Alpha en Discord y en la web les aparece «¡Ha sido invitado!». <b>No reciben la whitelist del juego</b>: esa llega solo al aprobarse su ficha de personaje.</li>
        </ol></div>
        <div class="sorteo">
          <div class="sorteo__fila">
            <label>Invitaciones a enviar <input id="n" type="number" min="1" max="${espera.length || 1}" value="${Math.min(10, espera.length) || 1}"></label>
            <button class="btn" id="sortear" ${espera.length ? '' : 'disabled'}>Sortear</button>
            <span class="filters__count" id="bomboInfo"></span>
          </div>
          <div id="resultado"></div>
        </div>
        <div class="filters"><span class="filters__count">${l.length} apuntados · ${espera.length} esperando · tandas hechas: ${ultima}</span>
          <button class="btn btn--line" id="copiar" ${ultima ? '' : 'disabled'}>Copiar última tanda</button></div>
        <table class="tbl"><thead><tr><th>#</th><th>Discord</th><th>Invitado por</th><th>Papeletas</th><th>Probabilidad por extracción</th><th>Estado</th><th>Excluir</th><th>Fecha</th></tr></thead>
        <tbody id="filas"></tbody></table>`;

      const filas = el.querySelector('#filas'), info = el.querySelector('#bomboInfo'), res = el.querySelector('#resultado');
      function pintarFilas() {
        const total = totalPapeletas();
        info.textContent = `En el bombo: ${bombo().length} personas · ${total} papeletas`;
        filas.innerHTML = l.map((x, i) => {
          const dentro = !x.tanda && !fuera.has(x.codigo);
          const prob = dentro && total ? ((x.papeletas || 1) / total * 100).toFixed(1) + ' %' : '—';
          const estado = x.tanda ? `Invitado · tanda ${x.tanda}` : resultado && resultado.includes(x.codigo) ? '<b>Sale en el sorteo</b>' : fuera.has(x.codigo) ? 'Excluido' : 'Esperando';
          return `<tr class="${x.tanda ? 'is-in' : ''} ${resultado && resultado.includes(x.codigo) ? 'is-pick' : ''} ${fuera.has(x.codigo) ? 'is-out' : ''}">
            <td>${i + 1}</td><td>${esc(x.discord)}</td><td>${esc(nombrePorCodigo[x.invitado_por] || x.invitado_por || '—')}</td><td><b>${x.papeletas}</b></td><td>${prob}</td><td>${estado}</td>
            <td>${x.tanda ? '' : `<input type="checkbox" data-fuera="${esc(x.codigo)}" ${fuera.has(x.codigo) ? 'checked' : ''} aria-label="Excluir a ${esc(x.discord)} del sorteo">`}</td><td>${fecha(x.creado)}</td></tr>`;
        }).join('') || '<tr><td colspan="8">Todavía no se ha apuntado nadie.</td></tr>';
        filas.querySelectorAll('[data-fuera]').forEach((c) => c.addEventListener('change', () => {
          if (c.checked) fuera.add(c.dataset.fuera); else fuera.delete(c.dataset.fuera);
          resultado = null; res.innerHTML = ''; pintarFilas();
        }));
      }
      pintarFilas();

      el.querySelector('#sortear').addEventListener('click', () => {
        const n = Math.max(1, Math.min(+el.querySelector('#n').value || 1, bombo().length));
        if (!bombo().length) { res.innerHTML = '<p class="admin__help">No queda nadie en el bombo.</p>'; return; }
        const elegidos = sortear(n);
        resultado = elegidos.map((x) => x.codigo);
        res.innerHTML = `<div class="sorteo__res"><p><b>Resultado del sorteo</b> · ${elegidos.length} de ${bombo().length} personas (${totalPapeletas()} papeletas en el bombo)</p>
          <ol>${elegidos.map((x) => `<li>${esc(x.discord)} <small>${x.papeletas} papeleta(s)</small></li>`).join('')}</ol>
          <div class="sorteo__fila"><button class="btn" id="enviar">Enviar invitaciones · tanda ${ultima + 1}</button><button class="btn btn--line" id="repetir">Repetir sorteo</button></div></div>`;
        pintarFilas();
        res.querySelector('#repetir').addEventListener('click', () => el.querySelector('#sortear').click());
        res.querySelector('#enviar').addEventListener('click', async (e) => {
          if (!confirm(`¿Enviar ${elegidos.length} invitación(es) en la tanda ${ultima + 1}?\n\nRecibirán el rol de Alpha en Discord (la whitelist del juego llega solo con la ficha aprobada). No se puede deshacer desde aquí.`)) return;
          e.target.disabled = true;
          try { await Datos.alpha.marcarTanda(resultado, ultima + 1); pintar(); }
          catch (x) { e.target.disabled = false; alert('No se han podido enviar: ' + x.message); }
        });
      });
      el.querySelector('#copiar').addEventListener('click', async (e) => {
        const txt = l.filter((x) => x.tanda === ultima).map((x) => x.discord).join('\n');
        try { await navigator.clipboard.writeText(txt); e.target.textContent = 'Copiada'; } catch (x) { prompt('Copie la lista:', txt); }
      });
    },

    /* ---------------- Cuentas de la Alpha: buscar, reiniciar, denegar, traspasar ---------------- */
    async cuentas(el) {
      const [l, bloqueos, registro] = await Promise.all([Datos.alpha.lista(), Datos.alpha.bloqueos(), Datos.alpha.registro()]);
      l.sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
      const nombrePorCodigo = Object.fromEntries(l.map((x) => [x.codigo, x.discord]));
      const ACC = { reiniciar: 'Reiniciada', denegar: 'Denegada y bloqueada', traspasar: 'Traspasada', desbloquear: 'Desbloqueada' };
      let q = '';

      el.innerHTML = `<div class="howto"><b>Cuentas de la Alpha</b><ol>
          <li><b>Traspasar</b> (se apuntó con la cuenta equivocada): la persona entra primero en 2toxic.com con la cuenta buena. Usted busca esa cuenta y la inscripción pasa a ella con su código, sus papeletas y su tanda. La cuenta antigua queda <b>bloqueada</b>, así no hay dos plazas. La cuenta nueva tiene que estar en el servidor de Discord.</li>
          <li><b>Reiniciar</b>: borra la inscripción y le quita los roles. Puede volver a apuntarse con la misma cuenta y conserva su enlace de invitación.</li>
          <li><b>Denegar</b>: borra la inscripción, le quita los roles y <b>bloquea</b> esa cuenta para que no pueda volver a apuntarse (multicuentas, trampas con invitaciones…).</li>
          <li>Abajo están las <b>cuentas bloqueadas</b> (se pueden desbloquear) y el <b>historial</b> de todo lo que se ha hecho y quién lo hizo.</li>
        </ol></div>
        ${aviso ? `<p class="cuentas__aviso" role="status">${esc(aviso)}</p>` : ''}
        <div class="filters"><input id="q" type="search" class="cuentas__buscar" placeholder="Buscar por nombre, ID de Discord o código" aria-label="Buscar inscripción"><span class="filters__count" id="cuenta"></span></div>
        <div id="accion"></div>
        <table class="tbl"><thead><tr><th>Discord</th><th>ID de Discord</th><th>Código</th><th>Invitado por</th><th>Papeletas</th><th>Estado</th><th>Fecha</th><th>Acciones</th></tr></thead>
        <tbody id="filas"></tbody></table>
        <h3 class="cuentas__h">Cuentas bloqueadas <small>${bloqueos.length}</small></h3>
        <table class="tbl"><thead><tr><th>Cuenta</th><th>ID de Discord</th><th>Motivo</th><th>Por</th><th>Fecha</th><th></th></tr></thead><tbody>
          ${bloqueos.map((b) => `<tr><td>${esc(b.usuario || '—')}</td><td><code>${esc(b.discord_id)}</code></td><td>${esc(b.motivo || '—')}</td><td>${esc(b.por || '—')}</td><td>${fecha(b.creado)}</td>
            <td><button class="btn btn--line btn--sm" data-desbloquear="${esc(b.discord_id)}">Desbloquear</button></td></tr>`).join('') || '<tr><td colspan="6">No hay cuentas bloqueadas.</td></tr>'}
        </tbody></table>
        <h3 class="cuentas__h">Historial</h3>
        <table class="tbl"><thead><tr><th>Fecha</th><th>Acción</th><th>Cuenta</th><th>Detalle</th><th>Por</th></tr></thead><tbody>
          ${registro.map((r) => `<tr><td>${fecha(r.creado)}</td><td>${esc(ACC[r.accion] || r.accion)}</td><td>${esc(r.usuario || '—')} <small><code>${esc(r.discord_id || '')}</code></small></td><td>${esc(r.detalle || '—')}</td><td>${esc(r.por || '—')}</td></tr>`).join('') || '<tr><td colspan="5">Todavía no se ha hecho nada.</td></tr>'}
        </tbody></table>`;
      aviso = '';

      const filas = el.querySelector('#filas'), panel = el.querySelector('#accion'), cuenta = el.querySelector('#cuenta');
      const coincide = (x) => !q || [x.discord, x.discord_id, x.codigo].some((v) => String(v || '').toLowerCase().includes(q));
      function pintarFilas() {
        const todas = l.filter(coincide), vista = todas.slice(0, 100);
        cuenta.textContent = `${todas.length} de ${l.length} inscripciones${todas.length > 100 ? ' · se muestran las 100 más recientes: afine la búsqueda' : ''}`;
        filas.innerHTML = vista.map((x) => `<tr class="${x.tanda ? 'is-in' : ''}"><td>${esc(x.discord)}</td><td><code>${esc(x.discord_id || '—')}</code></td><td><code>${esc(x.codigo)}</code></td>
          <td>${esc(nombrePorCodigo[x.invitado_por] || x.invitado_por || '—')}</td><td>${x.papeletas || 1}</td><td>${x.tanda ? `Invitado · tanda ${x.tanda}` : 'Esperando'}</td><td>${fecha(x.creado)}</td>
          <td class="cuentas__acc"><button class="btn btn--line btn--sm" data-acc="traspasar" data-cod="${esc(x.codigo)}">Traspasar</button><button class="btn btn--line btn--sm" data-acc="reiniciar" data-cod="${esc(x.codigo)}">Reiniciar</button><button class="btn btn--danger btn--sm" data-acc="denegar" data-cod="${esc(x.codigo)}">Denegar</button></td></tr>`).join('')
          || `<tr><td colspan="8">${l.length ? 'Ninguna inscripción coincide con la búsqueda.' : 'Todavía no se ha apuntado nadie.'}</td></tr>`;
      }
      pintarFilas();
      el.querySelector('#q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); pintarFilas(); });

      async function hacer(boton, fn, okTexto) {
        boton.disabled = true;
        const errEl = panel.querySelector('.cuentas__err');
        try { await fn(); aviso = okTexto; pintar(); }
        catch (x) { boton.disabled = false; if (errEl) errEl.textContent = String(x.message || x).replace(/^ALPHA_BLOQUEADA:\s*/, ''); }
      }

      function abrir(acc, cod) {
        const x = l.find((y) => y.codigo === cod); if (!x) return;
        const quien = `<b>${esc(x.discord)}</b> <small>(ID <code>${esc(x.discord_id || '—')}</code> · código <code>${esc(x.codigo)}</code> · ${x.papeletas || 1} papeleta(s)${x.tanda ? ` · tanda ${x.tanda}` : ''})</small>`;
        const cerrar = '<button class="btn btn--line" data-cerrar>Cancelar</button>';
        if (acc === 'traspasar') {
          panel.innerHTML = `<div class="cuentas__panel"><p class="cuentas__t">Traspasar la inscripción de ${quien}</p>
            <p class="admin__help">Pídale que entre antes en 2toxic.com con la cuenta buena. Escriba su <b>ID de Discord</b> (o su nombre exacto) y pulse Buscar.</p>
            <div class="sorteo__fila"><input id="nueva" placeholder="ID de Discord o nombre de la cuenta nueva" aria-label="Cuenta nueva"><button class="btn btn--line" id="buscar">Buscar</button></div>
            <div id="encontradas"></div>
            <label class="cuentas__motivo">Motivo (opcional) <input id="motivo" maxlength="200" placeholder="Ej.: se apuntó con su cuenta secundaria por error"></label>
            <p class="cuentas__err" role="alert"></p><div class="sorteo__fila">${cerrar}</div></div>`;
          const enc = panel.querySelector('#encontradas');
          const buscar = async () => {
            const v = panel.querySelector('#nueva').value.trim(); if (!v) return;
            enc.innerHTML = '<p class="admin__help">Buscando…</p>';
            let r = [];
            try { r = await Datos.alpha.buscarCuenta(v); } catch (e) { enc.innerHTML = `<p class="cuentas__err">${esc(e.message)}</p>`; return; }
            if (!r.length) { enc.innerHTML = '<p class="cuentas__err">No hay ninguna cuenta así en la web. Pídale que entre en 2toxic.com con esa cuenta de Discord y vuelva a buscar.</p>'; return; }
            enc.innerHTML = `<ul class="cuentas__lista">${r.map((c) => {
              const motivoNo = c.discord_id === x.discord_id ? 'Es la misma cuenta' : c.apuntada ? 'Ya está apuntada: reinicie o deniegue antes esa inscripción' : c.bloqueada ? 'Está bloqueada: desbloquéela antes si es la buena' : '';
              return `<li><b>${esc(c.usuario || '—')}</b> <code>${esc(c.discord_id)}</code> ${motivoNo ? `<span class="cuentas__no">${esc(motivoNo)}</span>` : `<button class="btn" data-a="${esc(c.discord_id)}">Traspasar a esta cuenta</button>`}</li>`;
            }).join('')}</ul>`;
            enc.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
              if (!confirm(`¿Traspasar la inscripción de ${x.discord} a la cuenta ${b.dataset.a}?\n\nConserva el código, las papeletas y la tanda. La cuenta antigua quedará bloqueada y perderá los roles de la Alpha.`)) return;
              hacer(b, () => Datos.alpha.traspasar(x.codigo, b.dataset.a, panel.querySelector('#motivo').value.trim()), `Inscripción de ${x.discord} traspasada. Los roles se actualizan en Discord en un minuto.`);
            }));
          };
          panel.querySelector('#buscar').addEventListener('click', buscar);
          panel.querySelector('#nueva').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); buscar(); } });
        } else {
          const denegar = acc === 'denegar';
          panel.innerHTML = `<div class="cuentas__panel ${denegar ? 'is-peligro' : ''}"><p class="cuentas__t">${denegar ? 'Denegar y bloquear' : 'Reiniciar'} la inscripción de ${quien}</p>
            <p class="admin__help">${denegar ? 'Se borra la inscripción, pierde los roles de la Alpha y <b>esa cuenta no podrá volver a apuntarse</b> (se puede desbloquear después).' : 'Se borra la inscripción y pierde los roles de la Alpha. <b>Puede volver a apuntarse</b> con la misma cuenta y conserva su enlace de invitación.'}${x.tanda ? ' <b>Ya estaba invitado</b>: perderá su plaza.' : ''}</p>
            <label class="cuentas__motivo">Motivo ${denegar ? '(obligatorio)' : '(opcional)'} <input id="motivo" maxlength="200" placeholder="${denegar ? 'Ej.: multicuenta de …' : 'Ej.: lo pidió por ticket'}"></label>
            <p class="cuentas__err" role="alert"></p>
            <div class="sorteo__fila"><button class="btn ${denegar ? 'btn--danger' : ''}" id="confirmar">${denegar ? 'Denegar y bloquear' : 'Reiniciar inscripción'}</button>${cerrar}</div></div>`;
          panel.querySelector('#confirmar').addEventListener('click', (e) => {
            const motivo = panel.querySelector('#motivo').value.trim();
            if (denegar && !motivo) { panel.querySelector('.cuentas__err').textContent = 'Escriba el motivo: quedará en el historial.'; return; }
            hacer(e.target, () => (denegar ? Datos.alpha.denegar(x.codigo, motivo) : Datos.alpha.reiniciar(x.codigo, motivo)),
              denegar ? `${x.discord}: inscripción denegada y cuenta bloqueada.` : `${x.discord}: inscripción reiniciada. Ya puede volver a apuntarse.`);
          });
        }
        panel.querySelector('[data-cerrar]').addEventListener('click', () => { panel.innerHTML = ''; });
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const foco = panel.querySelector('input'); if (foco) foco.focus({ preventScroll: true });
      }
      filas.addEventListener('click', (e) => { const b = e.target.closest('[data-acc]'); if (b) abrir(b.dataset.acc, b.dataset.cod); });
      el.querySelectorAll('[data-desbloquear]').forEach((b) => b.addEventListener('click', () => {
        if (!confirm(`¿Desbloquear la cuenta ${b.dataset.desbloquear}? Podrá volver a apuntarse a la Alpha.`)) return;
        b.disabled = true;
        Datos.alpha.desbloquear(b.dataset.desbloquear).then(() => { aviso = 'Cuenta desbloqueada.'; pintar(); }).catch((x) => { b.disabled = false; alert(x.message); });
      }));
    },

    /* ---------------- Fichas y solicitudes ---------------- */
    async solicitudes(el) {
      const [todas, casas] = await Promise.all([Datos.gestion.solicitudes(), Datos.gestion.casas()]);
      let tipo = '', estado = 'pendiente';
      const filtradas = () => todas.filter((s) => (!tipo || s.tipo === tipo) && (!estado || s.estado === estado));
      // la casa que le toca: la que eligió (tenía plaza y quedó guardada al enviar)
      function sugerencia(d, casas) {
        if (d.casa) return { casa: d.casa, motivo: 'La casa que eligió (tenía plaza al enviar la ficha)' };
        if (d.casa_prevista) return { casa: d.casa_prevista, motivo: d.casa_prevista === (d.casas || [])[0] ? 'Su primera opción (prevista al enviar la ficha)' : `Prevista al enviar: su ${(d.casas || []).indexOf(d.casa_prevista) + 1}.ª opción, las anteriores estaban llenas` };
        return Datos.casaSugerida(d.casas || [d.casa], casas);
      }
      // orden de llegada: las pendientes, de la más antigua a la más nueva (el puesto en la cola)
      const cola = todas.filter((s) => s.tipo === 'ficha' && s.estado === 'pendiente').sort((a, b) => String(a.creado).localeCompare(String(b.creado))).map((s) => s.id);
      function lista() {
        const l = filtradas().sort((a, b) => estado === 'pendiente' ? String(a.creado).localeCompare(String(b.creado)) : String(b.creado).localeCompare(String(a.creado)));
        el.querySelector('#lista').innerHTML = l.length ? l.map((s) => {
          const ficha = s.tipo === 'ficha';
          const puesto = cola.indexOf(s.id) + 1;
          const sug = ficha && s.datos && (s.datos.casa || s.datos.casas) ? sugerencia(s.datos, casas) : null;
          const abierta = s.estado === 'pendiente';
          return `<article class="req">
            <header><span class="tag-s">${esc(TIPOS[s.tipo] || s.tipo)}</span><b>${esc((s.datos && s.datos.nombre) || s.personaje || s.perfil)}</b><small>${esc(s.perfil)} · ${fecha(s.creado)}${puesto ? ` · <b>n.º ${puesto} en la cola</b>` : ''}</small><span class="pill pill--${esc(s.estado)}">${ESTADOS[s.estado] || esc(s.estado)}</span>
              <button class="linkbtn" data-pdf="${esc(s.id)}">PDF</button></header>
            <details ${abierta ? 'open' : ''}><summary>Ver la ${ficha ? 'ficha completa' : 'solicitud'}</summary>
              <dl>${filas(s.datos).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${/^https:\/\//.test(String(v)) ? `<a href="${esc(v)}" target="_blank" rel="noopener noreferrer">${esc(v)}</a>` : esc(v)}</dd></div>`).join('')}</dl></details>
            ${abierta ? `<div class="req__act">
              ${sug ? `<label class="casa-pick ${sug.espera ? 'is-espera' : ''}">Casa <select data-casa="${esc(s.id)}">${Datos.casasNombres.map((n) => `<option ${n === sug.casa ? 'selected' : ''}>${n}${(casas.find((c) => c.nombre === n) || {}).llena ? ' · llena' : ''}</option>`).join('')}</select><small>${esc(sug.motivo)}</small></label>` : ''}
              <input placeholder="Nota para el jugador (obligatoria si pides cambios o rechazas)" data-nota="${esc(s.id)}">
              <button class="btn" data-res="aprobada" data-id="${esc(s.id)}">Aprobar</button>
              ${ficha ? `<button class="btn btn--line" data-res="cambios" data-id="${esc(s.id)}">Pedir cambios</button>
              <button class="btn btn--line" data-rehacer="${esc(s.id)}" title="La ficha vuelve al jugador, su plaza queda libre y tendrá que elegir otra casa con plaza">Rehacer en otra casa</button>` : ''}
              <button class="btn btn--line" data-res="rechazada" data-id="${esc(s.id)}">Rechazar</button></div>`
            : (s.nota ? `<p class="req__nota">Nota: ${esc(s.nota)}</p>` : '')}
          </article>`;
        }).join('') : '<p class="admin__empty">No hay solicitudes con estos filtros.</p>';
        el.querySelectorAll('[data-res]').forEach((b) => b.addEventListener('click', async () => {
          const id = b.dataset.id, res = b.dataset.res, nota = el.querySelector(`[data-nota="${id}"]`).value.trim();
          if (res !== 'aprobada' && !nota) { alert('Escribe una nota para que el jugador sepa qué cambiar o por qué se rechaza.'); return; }
          const sel = el.querySelector(`[data-casa="${id}"]`);
          await Datos.gestion.resolver(id, res, nota, sel && res === 'aprobada' ? { casa: sel.value } : null);
          pintar();
        }));
        el.querySelectorAll('[data-rehacer]').forEach((b) => b.addEventListener('click', async () => {
          const id = b.dataset.rehacer, s = todas.find((x) => x.id === id), d = s.datos || {};
          const casa = d.casa_prevista || d.casa || 'su casa';
          if (!confirm(`¿Devolver la ficha de ${d.nombre || s.perfil} para que la rehaga en otra casa?\n\nSu plaza en ${casa} queda libre y tendrá que elegir otra casa con plaza. Lo que ya escribió se le queda rellenado.`)) return;
          const nota = el.querySelector(`[data-nota="${id}"]`).value.trim();
          await Datos.gestion.resolver(id, 'cambios', nota || `Hay demasiados alumnos en ${casa}: rehaz la ficha en otra casa`, { rehacer: true });
          pintar();
        }));
        el.querySelectorAll('[data-pdf]').forEach((b) => b.addEventListener('click', () => { const s = todas.find((x) => x.id === b.dataset.pdf); exportarPDF([s], `${TIPOS[s.tipo] || s.tipo} · ${(s.datos && s.datos.nombre) || s.perfil}`); }));
      }
      el.innerHTML = `<div class="filters">
          <label>Tipo <select id="ft"><option value="">Todos</option>${['ficha', 'negocio'].map((k) => `<option value="${k}">${TIPOS[k]}</option>`).join('')}</select></label>
          <label>Estado <select id="fe"><option value="pendiente">Pendientes</option><option value="cambios">Cambios pedidos</option><option value="aprobada">Aprobadas</option><option value="rechazada">Rechazadas</option><option value="">Todas</option></select></label>
          <span class="filters__count">${todas.filter((s) => s.estado === 'pendiente').length} pendientes</span>
        </div>
        <div class="filters filters--tools">
          <button class="btn btn--line" id="pdfTodo">Exportar lo filtrado a PDF</button>
          <button class="btn btn--line" id="json">Descargar copia (.json)</button>
          <button class="btn btn--line btn--danger" id="borrar">Borrar las resueltas…</button>
        </div>
        <div id="lista"></div>`;
      el.querySelector('#ft').addEventListener('change', (e) => { tipo = e.target.value; lista(); });
      el.querySelector('#fe').addEventListener('change', (e) => { estado = e.target.value; lista(); });
      el.querySelector('#pdfTodo').addEventListener('click', () => { const l = filtradas(); if (!l.length) { alert('No hay nada que exportar con estos filtros.'); return; } exportarPDF(l, `Solicitudes · ${new Date().toLocaleDateString('es-ES')}`); });
      el.querySelector('#json').addEventListener('click', () => descargar(`2toxic-solicitudes-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(todas, null, 2)));
      el.querySelector('#borrar').addEventListener('click', async () => {
        const resueltas = todas.filter((s) => s.estado === 'aprobada' || s.estado === 'rechazada');
        if (!resueltas.length) { alert('No hay solicitudes resueltas.'); return; }
        if (!confirm(`Se van a BORRAR para siempre ${resueltas.length} solicitudes resueltas (aprobadas y rechazadas).\n\nAntes, exporta a PDF o descarga la copia.\nLos personajes aprobados NO se borran: su ficha sigue guardada en el personaje.\n\n¿Seguro?`)) return;
        await Datos.gestion.borrar(resueltas.map((s) => s.id));
        pintar();
      });
      lista();
    },

    /* ---------------- Exámenes ---------------- */
    async examenes(el) {
      const l = await Datos.gestion.examenes();
      const aprob = l.filter((x) => x.aprobado).length;
      el.innerHTML = `<p class="admin__help">Resultados del examen de whitelist. Se corrige solo: hace falta un ${Datos.examen.aprobado} % y, si se suspende, se puede repetir a las ${Datos.examen.esperaHoras} h.
          ${Datos.conectado ? 'Las preguntas se editan en Supabase → Table Editor → <code>examen_preguntas</code>.' : 'Las preguntas de ejemplo están en <code>EXAMEN</code> (js/datos.js).'}</p>
        <div class="filters"><span class="filters__count">${l.length} intentos · ${aprob} aprobados</span>
          <button class="btn btn--line" id="pdf">Exportar a PDF</button>
          <button class="btn btn--line" id="json">Descargar copia (.json)</button>
          <button class="btn btn--danger" id="borrarEx" ${l.length ? '' : 'disabled'}>Borrar intentos…</button></div>
        <p class="admin__help">Borrar intentos no quita el aprobado a nadie: queda guardado en su perfil. Exporta antes a PDF si quieres conservarlos.</p>
        <table class="tbl"><thead><tr><th>Discord</th><th>Aciertos</th><th>Resultado</th><th>Fecha</th></tr></thead>
        <tbody>${l.map((x) => `<tr class="${x.aprobado ? 'is-in' : ''}"><td>${esc(x.perfil)}</td><td>${x.aciertos} / ${x.total}</td><td>${x.aprobado ? 'Aprobado' : 'Suspendido'}</td><td>${fecha(x.creado)}</td></tr>`).join('') || '<tr><td colspan="4">Todavía no hay exámenes.</td></tr>'}</tbody></table>`;
      el.querySelector('#json').addEventListener('click', () => descargar(`2toxic-examenes-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(l, null, 2)));
      el.querySelector('#pdf').addEventListener('click', () => exportarExamenesPDF(l));
      el.querySelector('#borrarEx').addEventListener('click', async () => {
        if (!confirm(`Vas a borrar ${l.length} intentos de examen de la base de datos. No se puede deshacer.\n\n¿Los has exportado antes a PDF?`)) return;
        await Datos.gestion.borrarExamenes(l.map((x) => x.id).filter(Boolean));
        pintar();
      });
    },

    /* ---------------- Convocatorias y casas ---------------- */
    async convocatorias(el) {
      const [l, casas] = await Promise.all([Datos.gestion.convocatorias(), Datos.gestion.casas()]);
      el.innerHTML = `<p class="admin__help">Abre o cierra cada proceso. Orden para los jugadores: Alpha → Examen de whitelist → Ficha de personaje → Espejo activo (al aprobar la ficha).</p>
        <div class="convs">${l.map((k) => `<form class="conv-card ${k.abierta ? 'is-open' : ''}" data-id="${esc(k.id)}">
          <header><span class="tag-s">${esc(TIPOS[k.tipo] || k.tipo)}</span>
            <label class="switch"><input type="checkbox" name="abierta" ${k.abierta ? 'checked' : ''}><span></span>${k.abierta ? 'Abierta' : 'Cerrada'}</label></header>
          <label>Título<input name="titulo" value="${esc(k.titulo)}"></label>
          <label>Texto para los jugadores<textarea name="texto" rows="2">${esc(k.texto)}</textarea></label>
          <label>Plazas (vacío = sin límite)<input name="cupo" type="number" min="1" value="${k.cupo == null ? '' : esc(k.cupo)}"></label>
          <button class="btn">Guardar</button>
        </form>`).join('')}</div>
        <h2 class="admin__h2">Casas · equilibrio automático</h2>
        <p class="admin__help">Ya no hay plazas fijas: las casas se equilibran solas. Una casa está <b>llena</b> cuando tiene ${casas[0] ? casas[0].margen : 3} alumnos más que la más vacía (cuentan las fichas aprobadas, las que están en revisión y las plazas reservadas mientras alguien escribe su ficha, 48 horas). Al enviar la ficha, a cada jugador le toca la primera casa de su orden que no esté llena; si su primera opción lo está, puede esperar plaza en ella o aceptar otra. Al aprobar, la casa que le toca sale ya elegida, y siempre puedes cambiarla.</p>
        <div class="casas">${casas.map((c) => {
          const max = Math.max(1, ...casas.map((x) => x.total));
          return `<div class="casa casa--${esc(c.nombre.toLowerCase())} ${c.llena ? 'is-llena' : ''}"><b>${esc(c.nombre)}</b> <span class="casa__estado">${c.llena ? 'Llena ahora' : 'Con plaza'}</span>
            <div class="casa__bar"><i style="width:${Math.round(c.total / max * 100)}%"></i></div>
            <small>${c.aprobadas} aprobados · ${c.en_revision} en revisión${c.reservadas ? ` · ${c.reservadas} con plaza reservada` : ''}</small></div>`;
        }).join('')}</div>
        <form class="casas-margen" id="margen"><label>Margen de equilibrio <input name="m" type="number" min="1" max="50" value="${casas[0] ? casas[0].margen : 3}"></label>
          <button class="btn btn--line">Guardar</button><small class="admin__help">Cuántos alumnos más que la casa más vacía puede tener una casa antes de cerrarse. Con muchos alumnos sube solo (10 % de la media).</small></form>`;
      el.querySelectorAll('.conv-card').forEach((f) => f.addEventListener('submit', async (e) => {
        e.preventDefault(); const d = new FormData(f);
        await Datos.gestion.guardarConvocatoria(f.dataset.id, { titulo: d.get('titulo'), texto: d.get('texto'), abierta: d.get('abierta') === 'on', cupo: d.get('cupo') ? +d.get('cupo') : null });
        pintar();
      }));
      el.querySelector('#margen').addEventListener('submit', async (e) => {
        e.preventDefault(); await Datos.gestion.guardarMargen(+new FormData(e.target).get('m') || 3); pintar();
      });
    }
  };

  arrancar().catch((e) => { root.innerHTML = `<p class="admin__empty">No se ha podido abrir el panel: ${esc(e.message)}</p>`; });
})();
