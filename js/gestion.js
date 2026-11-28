/* =========================================================
   Panel de gestión del staff
   - Alpha: lista por papeletas y marcar la siguiente tanda.
   - Solicitudes: fichas de personaje (con casa sugerida),
     aprobar / pedir cambios / rechazar, exportar a PDF,
     copia de seguridad y borrar las ya resueltas.
   - Exámenes: resultados del examen de whitelist.
   - Convocatorias y casas: abrir y cerrar procesos, plazas por casa.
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
    ['casas', 'Casas (por preferencia)'], ['casa_asignada', 'Casa asignada'], ['familia', 'Su familia en la Gran Fractura'], ['fisica', 'Descripción física'], ['psicologica', 'Descripción psicológica'],
    ['historia', 'Historia'], ['objetivos', 'Qué quiere conseguir'], ['debilidades', 'Miedos y debilidades'], ['imagen', 'Imagen de referencia']];
  let tab = 'alpha';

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
      <nav class="admin__tabs" role="tablist">${[['alpha', 'Alpha'], ['solicitudes', 'Fichas y solicitudes'], ['examenes', 'Exámenes'], ['convocatorias', 'Convocatorias y casas']]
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
      el.innerHTML = `<div class="howto"><b>Cómo se aprueba la Alpha</b><ol>
          <li>La lista está ordenada por papeletas: 1 por apuntarse + 1 por cada amigo que se apuntó con su enlace.</li>
          <li>Revisa los primeros: si ves multicuentas o invitaciones raras, no los metas en la tanda.</li>
          <li>Escribe cuántas personas entran y pulsa «Marcar tanda». En menos de un minuto <code>uv-web</code> les da la whitelist del juego y el rol de Alpha en Discord.</li>
        </ol></div>
        <div class="filters"><span class="filters__count">${l.length} apuntados · ${espera.length} esperando · tandas hechas: ${ultima}</span>
          <label>Siguiente tanda <input id="n" type="number" min="1" value="${Math.min(10, espera.length) || 1}"> personas</label>
          <button class="btn" id="tanda" ${espera.length ? '' : 'disabled'}>Marcar tanda ${ultima + 1}</button>
          <button class="btn btn--line" id="copiar">Copiar última tanda</button></div>
        <table class="tbl"><thead><tr><th>#</th><th>Discord</th><th>Invitado por</th><th>Papeletas</th><th>Tanda</th><th>Fecha</th></tr></thead>
        <tbody>${l.map((x, i) => `<tr class="${x.tanda ? 'is-in' : ''}"><td>${i + 1}</td><td>${esc(x.discord)}</td><td>${esc(nombrePorCodigo[x.invitado_por] || x.invitado_por || '—')}</td><td><b>${x.papeletas}</b></td><td>${x.tanda ? 'Tanda ' + x.tanda : 'Esperando'}</td><td>${fecha(x.creado)}</td></tr>`).join('') || '<tr><td colspan="6">Todavía no se ha apuntado nadie.</td></tr>'}</tbody></table>`;
      el.querySelector('#tanda').addEventListener('click', async () => {
        const n = Math.max(1, +el.querySelector('#n').value || 1);
        if (!confirm(`¿Meter a ${Math.min(n, espera.length)} persona(s) en la tanda ${ultima + 1}? Recibirán la whitelist y el rol de Alpha.`)) return;
        await Datos.alpha.marcarTanda(espera.slice(0, n).map((x) => x.codigo), ultima + 1);
        pintar();
      });
      el.querySelector('#copiar').addEventListener('click', async (e) => {
        const txt = l.filter((x) => x.tanda === ultima).map((x) => x.discord).join('\n');
        try { await navigator.clipboard.writeText(txt); e.target.textContent = 'Copiada'; } catch (x) { prompt('Copia la lista:', txt); }
      });
    },

    /* ---------------- Fichas y solicitudes ---------------- */
    async solicitudes(el) {
      const [todas, casas] = await Promise.all([Datos.gestion.solicitudes(), Datos.gestion.casas()]);
      let tipo = '', estado = 'pendiente';
      const filtradas = () => todas.filter((s) => (!tipo || s.tipo === tipo) && (!estado || s.estado === estado));
      function lista() {
        const l = filtradas();
        el.querySelector('#lista').innerHTML = l.length ? l.map((s) => {
          const ficha = s.tipo === 'ficha';
          const sug = ficha && s.datos && s.datos.casas ? Datos.casaSugerida(s.datos.casas, casas) : null;
          const abierta = s.estado === 'pendiente';
          return `<article class="req">
            <header><span class="tag-s">${esc(TIPOS[s.tipo] || s.tipo)}</span><b>${esc((s.datos && s.datos.nombre) || s.personaje || s.perfil)}</b><small>${esc(s.perfil)} · ${fecha(s.creado)}</small><span class="pill pill--${esc(s.estado)}">${ESTADOS[s.estado] || esc(s.estado)}</span>
              <button class="linkbtn" data-pdf="${esc(s.id)}">PDF</button></header>
            <details ${abierta ? 'open' : ''}><summary>Ver la ${ficha ? 'ficha completa' : 'solicitud'}</summary>
              <dl>${filas(s.datos).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></details>
            ${abierta ? `<div class="req__act">
              ${sug ? `<label class="casa-pick">Casa <select data-casa="${esc(s.id)}">${Datos.casasNombres.map((n) => `<option ${n === sug.casa ? 'selected' : ''}>${n}</option>`).join('')}</select><small>${esc(sug.motivo)}</small></label>` : ''}
              <input placeholder="Nota para el jugador (obligatoria si pides cambios o rechazas)" data-nota="${esc(s.id)}">
              <button class="btn" data-res="aprobada" data-id="${esc(s.id)}">Aprobar</button>
              ${ficha ? `<button class="btn btn--line" data-res="cambios" data-id="${esc(s.id)}">Pedir cambios</button>` : ''}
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
        <h2 class="admin__h2">Casas</h2>
        <p class="admin__help">Al aprobar una ficha se sugiere la primera casa de la lista del jugador que tenga sitio; si todas están llenas, la que tenga más hueco. Siempre puedes cambiarla antes de aprobar.</p>
        <div class="casas">${casas.map((c) => {
          const pct = c.cupo ? Math.min(100, Math.round(c.ocupadas / c.cupo * 100)) : 0;
          return `<form class="casa casa--${esc(c.nombre.toLowerCase())}" data-casa="${esc(c.nombre)}"><b>${esc(c.nombre)}</b>
            <div class="casa__bar"><i style="width:${pct}%"></i></div><small>${c.ocupadas} de ${c.cupo || '∞'} plazas</small>
            <label>Plazas <input name="cupo" type="number" min="0" value="${c.cupo || ''}"></label><button class="btn btn--line">Guardar</button></form>`;
        }).join('')}</div>`;
      el.querySelectorAll('.conv-card').forEach((f) => f.addEventListener('submit', async (e) => {
        e.preventDefault(); const d = new FormData(f);
        await Datos.gestion.guardarConvocatoria(f.dataset.id, { titulo: d.get('titulo'), texto: d.get('texto'), abierta: d.get('abierta') === 'on', cupo: d.get('cupo') ? +d.get('cupo') : null });
        pintar();
      }));
      el.querySelectorAll('.casa').forEach((f) => f.addEventListener('submit', async (e) => {
        e.preventDefault(); await Datos.gestion.guardarCupo(f.dataset.casa, +new FormData(f).get('cupo') || 0); pintar();
      }));
    }
  };

  arrancar().catch((e) => { root.innerHTML = `<p class="admin__empty">No se ha podido abrir el panel: ${esc(e.message)}</p>`; });
})();
