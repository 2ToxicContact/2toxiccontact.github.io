/* =========================================================
   Panel de gestión del staff
   - Panel: abrir y cerrar cada proceso (examen, fichas, negocios,
     empleos), sus textos, la fase del Espejo y un resumen.
   - La inscripción en la Alpha se quitó (07/12): se entra con whitelist +
     ficha. Las funciones alpha() y cuentas() quedan sin pestaña.
   - Exámenes: resultados del examen de whitelist.
   - Fichas: por orden de llegada, con su casa; aprobar, pedir cambios,
     rehacer en otra casa o rechazar; PDF y copias. Se leen por bloques
     (datos, descripciones, historia) para corregir con calma.
   - Archivo de fichas: copia de cada ficha enviada (todas las versiones)
     y notas del máster en las aprobadas (actualizacion-18.sql).
   - Negocios y empleos: el resto de solicitudes del Espejo.
   - Casas: equilibrio automático y su margen.
   ========================================================= */
(function () {
  const root = document.getElementById('admin');
  const who = document.getElementById('adminUser');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const TIPOS = { alpha: 'Alpha', ficha: 'Ficha de personaje', whitelist: 'Examen de whitelist', negocio: 'Negocio', empleo: 'Empleo' };
  const PROCESOS = { alpha: 'Alpha', whitelist: 'Examen de whitelist', ficha: 'Fichas de personaje', negocio: 'Negocios', empleo: 'Empleos' };
  const ORDEN = ['whitelist', 'ficha', 'negocio', 'empleo'];   // la Alpha ya no tiene inscripción: se entra con whitelist + ficha
  const ESTADOS = { pendiente: 'Pendiente', cambios: 'Cambios pedidos', aprobada: 'Aprobada', rechazada: 'Rechazada', incompatible: 'Incompatible' };
  // ficha incompatible (troll): rechazada y esa persona ya no puede enviar más
  const estadoDe = (s) => (s.incompatible || (s.datos && s.datos.incompatible)) && s.estado === 'rechazada' ? 'incompatible' : s.estado;
  /* nombres bonitos para los campos de la ficha (en este orden) */
  const CAMPOS_FICHA = [['nombre', 'Nombre y apellidos'], ['edad', 'Edad'], ['genero', 'Género'], ['nacionalidad', 'Nacionalidad'], ['sangre', 'Linaje'], ['velo', 'Ante el Velo'],
    ['casa', 'Casa elegida'], ['casa_prevista', 'Casa prevista'], ['casas', 'Casas (por preferencia)'], ['casa_asignada', 'Casa asignada'], ['despertar', 'Su Despertar'], ['familia', 'Su familia en la Gran Fractura'], ['fisica', 'Descripción física'], ['psicologica', 'Descripción psicológica'],
    ['historia', 'Historia'], ['historia_drive', 'Historia en Google Drive'], ['historia_enlace', 'Enlace a la historia (Drive)'], ['objetivos', 'Qué quiere conseguir'], ['debilidades', 'Miedos y debilidades'], ['imagen', 'Imagen de referencia']];
  let tab = 'panel';
  let aviso = '';   // mensaje que se enseña una vez tras una acción (Cuentas Alpha)
  let archivoAbrir = null;   // {clave, nombre}: abrir a esta persona al entrar en el Archivo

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
      <nav class="admin__tabs" role="tablist">${[['panel', 'Panel'], ['examenes', 'Exámenes'], ['fichas', 'Fichas'], ['archivo', 'Archivo de fichas'], ['solicitudes', 'Negocios y empleos'], ['casas', 'Casas']]
        .map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}">${n}</button>`).join('')}</nav>
      <section id="panel"></section>`;
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; pintar(); }));
    await VISTAS[tab](document.getElementById('panel'));
  }
  function irA(t) { tab = t; pintar(); window.scrollTo(0, 0);
  }

  /* ---------- exportar a PDF: abre una página lista para imprimir o guardar como PDF ---------- */
  function exportarPDF(solicitudes, titulo, notas) {
    const w = window.open('', '_blank');
    if (!w) { alert('El navegador ha bloqueado la ventana. Permite las ventanas emergentes para esta web.'); return; }
    const bloque = (s) => `<article><header><h2>${esc(s.datos && s.datos.nombre || s.personaje || s.perfil)}</h2>
      <p>${esc(TIPOS[s.tipo] || s.tipo)} · Discord: ${esc(s.perfil)} · ${esc(new Date(s.creado).toLocaleString('es-ES'))} · Estado: ${esc(ESTADOS[s.estado] || s.estado)}${s.nota ? ' · Nota: ' + esc(s.nota) : ''}</p></header>
      ${filas(s.datos).map(([l, v]) => `<section><h3>${esc(l)}</h3><p>${esc(v)}</p></section>`).join('')}
      ${notas && notas.length ? `<section><h3>Notas del máster</h3>${notas.map((n) => `<p><b>${esc(NOTA_TIPOS[n.tipo] || n.tipo)}</b> · ${esc(n.autor || '')} · ${esc(new Date(n.creado).toLocaleDateString('es-ES'))}<br>${esc(n.texto)}</p>`).join('')}</section>` : ''}</article>`;
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
      body{font:12pt/1.5 Georgia,serif;color:#1e1810;margin:2cm} h1{font-size:20pt;border-bottom:3px double #1e1810;padding-bottom:6px}
      article{break-after:page;margin-bottom:2cm} article:last-child{break-after:auto} h2{font-size:18pt;margin:0} header p{font-size:10pt;color:#555;margin:4px 0 14px}
      h3{font-size:11pt;margin:12px 0 2px;text-transform:uppercase;letter-spacing:.05em;color:#7d1a28} section p{margin:0;white-space:pre-wrap}
      @media screen{body{max-width:800px;margin:2rem auto}}</style></head><body><h1>${esc(titulo)}</h1>${solicitudes.map(bloque).join('')}
      <script>setTimeout(function(){window.print()},300)<\/script></body></html>`);
    w.document.close();
  }
  /* En qué falla la gente en el examen. Solo lee: no cambia nada a nadie.
     Usa las respuestas guardadas en cada intento y las preguntas actuales
     (las preguntas solo llegan aquí porque quien mira es staff). */
  function pintarFallos(caja, l, qs) {
    const porId = new Map(qs.map((q) => [String(q.id), q]));
    const opc = (q, i) => (i == null ? '(sin contestar)' : (q.opciones || [])[i] ?? `opción ${i + 1}`);
    const fallosDe = (x) => Object.entries(x.respuestas || {})
      .map(([id, v]) => ({ q: porId.get(String(id)), v: /^\d+$/.test(String(v)) ? Number(v) : null }))
      .filter((f) => f.q && f.v !== f.q.correcta);
    const susp = l.filter((x) => !x.aprobado && fallosDe(x).length);
    if (!qs.length || !susp.length) {
      caja.innerHTML = `<h2 class="admin__h2">En qué se falla</h2><p class="admin__help">${qs.length ? 'Todavía no hay suspensos con las preguntas actuales.' : 'No se han podido cargar las preguntas del examen.'}</p>`;
      return;
    }
    // ranking de preguntas
    const rk = new Map();
    susp.forEach((x) => fallosDe(x).forEach(({ q, v }) => {
      const r = rk.get(q.id) || { q, n: 0, malas: new Map() };
      r.n++; r.malas.set(v, (r.malas.get(v) || 0) + 1); rk.set(q.id, r);
    }));
    const ranking = [...rk.values()].sort((a, b) => b.n - a.n);
    const max = ranking[0].n;
    // por persona (último intento primero)
    const gente = new Map();
    susp.forEach((x) => { const k = x.perfil || '(sin nombre)'; (gente.get(k) || gente.set(k, []).get(k)).push(x); });
    const personas = [...gente.entries()].map(([nombre, ints]) => ({ nombre, ints: ints.sort((a, b) => b.creado.localeCompare(a.creado)), aprobo: ints.some((x) => x.examen_ok) }))
      .sort((a, b) => (a.aprobo - b.aprobo) || a.nombre.localeCompare(b.nombre, 'es'));
    const siguen = personas.filter((p) => !p.aprobo).length;
    caja.innerHTML = `<h2 class="admin__h2">En qué se falla</h2>
      <p class="admin__help">Solo lectura: mirar esto no cambia nada a nadie. Cuenta los fallos de los ${susp.length} intentos suspendidos con las preguntas actuales${l.some((x) => !x.aprobado && !fallosDe(x).length) ? ' (los intentos con preguntas antiguas no salen)' : ''}. Las preguntas y respuestas solo se ven aquí: no las compartas.</p>
      <table class="tbl fallos"><thead><tr><th>Pregunta</th><th>Fallos</th><th>Lo que más contestan mal</th><th>La buena</th></tr></thead><tbody>
      ${ranking.map((r) => { const [mala, nm] = [...r.malas.entries()].sort((a, b) => b[1] - a[1])[0];
        return `<tr><td>${esc(r.q.pregunta)}${r.q.activa === false ? ' <small>(ya no se usa)</small>' : ''}</td><td class="fallos__n"><b>${r.n}</b><i style="width:${Math.round(r.n / max * 100)}%"></i></td><td>${esc(opc(r.q, mala))} <small>(${nm})</small></td><td class="fallos__ok">${esc(opc(r.q, r.q.correcta))}</td></tr>`; }).join('')}
      </tbody></table>
      <h2 class="admin__h2">Quién falla qué</h2>
      <div class="filters"><span class="filters__count">${siguen} siguen suspensos${personas.length > siguen ? ` · ${personas.length - siguen} ${personas.length - siguen === 1 ? 'ya aprobó' : 'ya aprobaron'} después` : ''}</span>
        ${personas.length > siguen ? '<label class="fallos__ver"><input type="checkbox" id="verAprob"> Ver también a quien ya aprobó</label>' : ''}</div>
      <div class="fallos__gente">${personas.map((p) => `<details class="fallo" ${p.aprobo ? 'data-aprobo hidden' : ''}>
        <summary><b>${esc(p.nombre)}</b> · ${p.aprobo ? 'ya aprobó' : 'sigue suspenso'} · último intento ${p.ints[0].aciertos}/${p.ints[0].total} · ${p.ints.length} ${p.ints.length === 1 ? 'intento suspendido' : 'intentos suspendidos'}</summary>
        ${p.ints.map((x) => `<div class="fallo__int"><p class="fallo__fecha">${fecha(x.creado)} · ${x.aciertos}/${x.total}</p><ul>
          ${fallosDe(x).map(({ q, v }) => `<li><b>${esc(q.pregunta)}</b><br><span class="fallo__mal">Contestó: ${esc(opc(q, v))}</span><br><span class="fallos__ok">La buena: ${esc(opc(q, q.correcta))}</span></li>`).join('')}
        </ul></div>`).join('')}</details>`).join('')}</div>`;
    const ver = caja.querySelector('#verAprob');
    if (ver) ver.addEventListener('change', () => caja.querySelectorAll('[data-aprobo]').forEach((d) => { d.hidden = !ver.checked; }));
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
  /* ---------- Ficha legible: datos cortos arriba, textos largos en bloques ---------- */
  const NOTA_TIPOS = { general: 'General', trama: 'Trama', relaciones: 'Relaciones', aviso: 'Aviso' };
  const CORTOS = [['genero', 'Género'], ['edad', 'Edad'], ['nacionalidad', 'Nacionalidad'], ['sangre', 'Linaje'], ['despertar', 'Su Despertar'], ['velo', 'Ante el Velo']];
  const LARGOS = [['familia', 'Su familia en la Gran Fractura'], ['fisica', 'Descripción física'], ['psicologica', 'Descripción psicológica'], ['historia', 'Historia'], ['objetivos', 'Qué quiere conseguir'], ['debilidades', 'Miedos, defectos y debilidades']];
  const OCULTOS = new Set(['nombre', 'casa', 'casa_prevista', 'casa_asignada', 'casas', 'en_espera', 'rehacer_casa', 'historia_drive', 'historia_enlace', 'imagen']);
  const palabras = (t) => (String(t || '').trim().match(/\S+/g) || []).length;
  const enlace = (u) => /^https:\/\//.test(String(u || ''));
  function avisosFicha(d) {
    const out = [], n = String(d.nombre || '').toLowerCase();
    const canon = (Datos.apellidosCanon || []).filter((a) => new RegExp(`(^|[\\s-])${a}($|[\\s-])`).test(n));
    if (canon.length) out.push(`Apellido de la saga en el nombre: ${canon.join(', ')}`);
    if (Number(d.edad) > 18 && d.despertar && !/^Tard/.test(d.despertar)) out.push('Tiene más de 18 años y su Despertar no es tardío');
    if (!d.historia_drive && d.historia != null && palabras(d.historia) < 350) out.push(`Historia corta: ${palabras(d.historia)} palabras`);
    return out;
  }
  function vistaFicha(datos) {
    const d = datos || {};
    const casa = d.casa_asignada || d.casa_prevista || d.casa || '';
    const prefs = Array.isArray(d.casas) && d.casas.length ? d.casas : null;
    const cortos = CORTOS.filter(([k]) => d[k] != null && d[k] !== '');
    const txt = (v) => esc(Array.isArray(v) ? v.join(', ') : v);
    const bloque = ([k, l]) => {
      if (k === 'historia' && d.historia_drive) return `<section class="fx__sec fx__sec--historia"><h4>${l} <small>en Google Drive</small></h4>
        ${enlace(d.historia_enlace) ? `<p><a class="btn btn--line fx__drive" href="${esc(d.historia_enlace)}" target="_blank" rel="noopener noreferrer">Abrir la historia en Google Drive ↗</a></p>` : '<p class="fx__vacio">No ha pegado el enlace.</p>'}</section>`;
      if (d[k] == null || d[k] === '') return '';
      return `<section class="fx__sec ${k === 'historia' ? 'fx__sec--historia' : ''}"><h4>${l}${k === 'historia' ? ` <small>${palabras(d[k])} palabras</small>` : ''}</h4><div class="fx__texto">${txt(d[k])}</div></section>`;
    };
    const extras = Object.entries(d).filter(([k, v]) => !OCULTOS.has(k) && !CORTOS.some(([c]) => c === k) && !LARGOS.some(([c]) => c === k) && v !== '' && v != null && v !== false);
    const av = avisosFicha(d);
    return `<div class="fx">
      ${av.length ? `<ul class="fx__avisos">${av.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
      <div class="fx__datos">
        ${casa ? `<div class="fx__dato fx__dato--casa casa--${esc(casa.toLowerCase())}"><span>Casa</span><b>${esc(casa)}</b>${d.casa_asignada && d.casa_prevista && d.casa_asignada !== d.casa_prevista ? `<small>eligió ${esc(d.casa_prevista)}</small>` : ''}</div>` : ''}
        ${cortos.map(([k, l]) => `<div class="fx__dato ${['velo', 'despertar'].includes(k) ? 'fx__dato--ancho' : ''}"><span>${l}</span><b>${txt(d[k])}</b></div>`).join('')}
        ${prefs ? `<div class="fx__dato fx__dato--ancho"><span>Casas por preferencia</span><b>${prefs.map((x, i) => `${i + 1}. ${esc(x)}`).join(' · ')}</b></div>` : ''}
      </div>
      ${enlace(d.imagen) ? `<p class="fx__img"><a class="btn btn--line" href="${esc(d.imagen)}" target="_blank" rel="noopener noreferrer">Ver la imagen de referencia ↗</a></p>` : ''}
      <div class="fx__par">${LARGOS.slice(0, 3).map(bloque).join('')}</div>
      ${bloque(LARGOS[3])}
      <div class="fx__par">${LARGOS.slice(4).map(bloque).join('')}</div>
      ${extras.length ? `<dl class="fx__extra">${extras.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${enlace(v) ? `<a href="${esc(v)}" target="_blank" rel="noopener noreferrer">${esc(v)}</a>` : txt(v === true ? 'Sí' : v)}</dd></div>`).join('')}</dl>` : ''}
    </div>`;
  }
  function filas(datos) {
    const d = datos || {}, usados = new Set();
    const out = [];
    CAMPOS_FICHA.forEach(([k, l]) => { if (d[k] != null && d[k] !== '' && d[k] !== false) { usados.add(k); out.push([l, d[k] === true ? 'Sí' : Array.isArray(d[k]) ? d[k].map((x, i) => `${i + 1}. ${x}`).join('   ') : d[k]]); } });
    Object.entries(d).forEach(([k, v]) => { if (!usados.has(k) && v !== '' && v != null && v !== false && !['en_espera', 'rehacer_casa'].includes(k)) out.push([k, v === true ? 'Sí' : Array.isArray(v) ? v.join(', ') : v]); });
    return out;
  }
  function descargar(nombre, texto) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
    a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  }

  const VISTAS = {
    /* ---------------- Panel: abrir y cerrar cada proceso ---------------- */
    async panel(el) {
      const mascotaTodos = await Datos.mascota.abierta().catch(() => false);
      const [conv, alpha, exs, sols, casas] = await Promise.all([
        Datos.gestion.convocatorias(), Datos.alpha.lista().catch(() => []), Datos.gestion.examenes().catch(() => []),
        Datos.gestion.solicitudes().catch(() => []), Datos.gestion.casas().catch(() => [])]);
      const cuenta = (tipo, estado) => sols.filter((s) => s.tipo === tipo && (!estado || s.estado === estado)).length;
      const DATOS = {
        alpha: { ir: 'alpha', txt: `${alpha.length} apuntados · ${alpha.filter((x) => x.tanda).length} invitados en tandas`, ayuda: 'Si está abierta, la gente puede apuntarse a la Alpha desde la web.' },
        whitelist: { ir: 'examenes', txt: `${exs.length} intentos · ${exs.filter((x) => x.aprobado).length} aprobados`, ayuda: `Si está abierto, cualquiera que entre con su Discord puede hacer el examen. Hace falta el ${Datos.examen.aprobado} % y se repite a la ${Datos.examen.esperaHoras} h. Aprobar da el rol Whitelist.` },
        ficha: { ir: 'fichas', txt: `${cuenta('ficha', 'pendiente')} en la cola · ${cuenta('ficha', 'cambios')} con cambios pedidos · ${cuenta('ficha', 'aprobada')} aprobadas`, ayuda: 'Si está abierta, quien aprobó el examen puede enviar su ficha. Aprobarla da el rol Alumn@, el de su casa y activa su Espejo.' },
        negocio: { ir: 'solicitudes', txt: `${cuenta('negocio', 'pendiente')} pendientes · ${cuenta('negocio', 'aprobada')} aprobados`, ayuda: 'Si está abierta, los alumnos pueden pedir un local desde Trámites, en el Espejo.' },
        empleo: { ir: 'solicitudes', txt: `${cuenta('empleo', 'pendiente')} pendientes · ${cuenta('empleo', 'aprobada')} aprobados`, ayuda: 'Si está abierta, los alumnos pueden pedir trabajo (tiendas, castillo, ministerio…) desde Trámites, en el Espejo.' }
      };
      const lista = conv.filter((k) => ORDEN.includes(k.tipo)).sort((a, b) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo));
      const llenas = casas.filter((c) => c.llena).map((c) => c.nombre);
      el.innerHTML = `<p class="admin__help">Abre o cierra cada proceso con su interruptor: el cambio es inmediato. Para entrar en la Alpha: <b>Examen de whitelist → Ficha de personaje → Espejo activo</b>.</p>
        <div class="convs">${lista.map((k) => { const x = DATOS[k.tipo] || { txt: '', ayuda: '' }; return `<form class="conv-card ${k.abierta ? 'is-open' : ''}" data-id="${esc(k.id)}" data-tipo="${esc(k.tipo)}">
          <header><b class="conv-card__t">${esc(PROCESOS[k.tipo] || k.tipo)}</b>
            <label class="switch"><input type="checkbox" name="abierta" data-switch ${k.abierta ? 'checked' : ''}><span></span>${k.abierta ? 'Abierta' : 'Cerrada'}</label></header>
          <p class="conv-card__num">${esc(x.txt)}</p>
          <p class="admin__help">${esc(x.ayuda)}</p>
          <details><summary>Textos para los jugadores</summary>
            <label>Título<input name="titulo" value="${esc(k.titulo)}"></label>
            <label>Texto<textarea name="texto" rows="2">${esc(k.texto)}</textarea></label>
            ${['negocio', 'empleo'].includes(k.tipo) ? `<label>Plazas (vacío = sin límite)<input name="cupo" type="number" min="1" value="${k.cupo == null ? '' : esc(k.cupo)}"></label>` : ''}
            <button class="btn btn--line">Guardar textos</button></details>
          ${x.ir ? `<button type="button" class="btn" data-ir="${x.ir}">Gestionar →</button>` : ''}
        </form>`; }).join('')}
          <div class="conv-card">
            <header><b class="conv-card__t">Fase del Espejo</b></header>
            <p class="admin__help">Decide si los alumnos pueden usar Grupos y Amortentia. Futuros alumnos, Lechuzas y Contactos están siempre abiertos. Retratos llegará muy pronto; el Tablón y la Gaceta, cuando salga el juego.</p>
            <label class="fase">Fase <select id="fase">${[['antes', 'Antes de la Alpha: apps sociales cerradas'], ['alpha', 'Alpha: apps abiertas'], ['abierto', 'Servidor abierto: apps abiertas']].map(([v, n]) => `<option value="${v}" ${Datos.fase === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
            <button type="button" class="btn btn--line" id="guardarFase">Guardar fase</button>
          </div>
          <div class="conv-card ${mascotaTodos ? 'is-open' : ''}">
            <header><b class="conv-card__t">Mascota del Espejo</b>
              <label class="switch"><input type="checkbox" id="mascotaSw" ${mascotaTodos ? 'checked' : ''}><span></span>${mascotaTodos ? 'Para todos' : 'Solo staff'}</label></header>
            <p class="admin__help">La app tipo Tamagotchi. Ahora ${mascotaTodos ? 'la pueden usar todos los alumnos' : 'solo la ve el staff, para probarla; los alumnos ven «Llegará muy pronto»'}. Cuidarla cada día da 1 galeón (como mucho, uno al día).</p>
          </div>
          <div class="conv-card">
            <header><b class="conv-card__t">Casas</b></header>
            <p class="conv-card__num">${casas.map((c) => `${esc(c.nombre)} ${c.total}`).join(' · ')}</p>
            <p class="admin__help">${llenas.length ? `Ahora no admiten fichas nuevas: <b>${esc(llenas.join(', '))}</b>.` : 'Todas las casas tienen plaza.'} Margen: ${casas[0] ? casas[0].margen : '—'} alumnos.</p>
            <button type="button" class="btn" data-ir="casas">Ver las casas →</button>
          </div>
        </div>`;
      el.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => irA(b.dataset.ir)));
      el.querySelectorAll('[data-switch]').forEach((sw) => sw.addEventListener('change', async () => {
        const f = sw.closest('form'), nombre = PROCESOS[f.dataset.tipo] || f.dataset.tipo;
        if (!confirm(sw.checked ? `¿ABRIR «${nombre}»? Los jugadores podrán usarlo desde ahora mismo.` : `¿CERRAR «${nombre}»? Nadie más podrá usarlo hasta que lo vuelvas a abrir.`)) { sw.checked = !sw.checked; return; }
        try { await Datos.gestion.guardarConvocatoria(f.dataset.id, { abierta: sw.checked }); } catch (x) { alert('No se ha podido cambiar: ' + x.message); }
        pintar();
      }));
      el.querySelectorAll('.conv-card[data-id]').forEach((f) => f.addEventListener('submit', async (e) => {
        e.preventDefault(); const d = new FormData(f), cambios = { titulo: d.get('titulo'), texto: d.get('texto') };
        if (d.has('cupo')) cambios.cupo = d.get('cupo') ? +d.get('cupo') : null;
        await Datos.gestion.guardarConvocatoria(f.dataset.id, cambios); pintar();
      }));
      el.querySelector('#mascotaSw').addEventListener('change', async (ev) => {
        const si = ev.target.checked;
        if (!confirm(si ? '¿Abrir la Mascota a todos los alumnos?' : '¿Dejar la Mascota solo para el staff?')) { ev.target.checked = !si; return; }
        try { await Datos.gestion.guardarMascota(si); } catch (x) { alert('No se ha podido cambiar: ' + x.message); }
        pintar();
      });
      el.querySelector('#guardarFase').addEventListener('click', async () => {
        const v = el.querySelector('#fase').value;
        if (!confirm(`¿Cambiar la fase del Espejo a «${el.querySelector('#fase').selectedOptions[0].textContent}»?`)) return;
        try { await Datos.gestion.guardarFase(v); Datos.fase = v; alert('Fase guardada.'); } catch (x) { alert('No se ha podido guardar: ' + x.message); }
        pintar();
      });
    },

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
    fichas(el) { return VISTAS.solicitudes(el, true); },
    async solicitudes(el, soloFichas) {
      const [todasBase, casas] = await Promise.all([Datos.gestion.solicitudes(), Datos.gestion.casas()]);
      const todas = todasBase.filter((s) => soloFichas ? s.tipo === 'ficha' : s.tipo !== 'ficha');
      let tipo = '', estado = 'pendiente';
      const filtradas = () => todas.filter((s) => (!tipo || s.tipo === tipo) && (!estado || (estado === 'incompatible' ? estadoDe(s) === 'incompatible' : s.estado === estado)));
      // la casa que le toca: la que eligió (tenía plaza y quedó guardada al enviar)
      function sugerencia(d, casas) {
        if (d.casa) return { casa: d.casa, motivo: 'La casa que eligió (tenía plaza al enviar la ficha)' };
        if (d.casa_prevista) return { casa: d.casa_prevista, motivo: d.casa_prevista === (d.casas || [])[0] ? 'Su primera opción (prevista al enviar la ficha)' : `Prevista al enviar: su ${(d.casas || []).indexOf(d.casa_prevista) + 1}.ª opción, las anteriores estaban llenas` };
        return Datos.casaSugerida(d.casas || [d.casa], casas);
      }
      // orden de llegada: las pendientes, de la más antigua a la más nueva (el puesto en la cola)
      const cola = todas.filter((s) => s.tipo === 'ficha' && s.estado === 'pendiente').sort((a, b) => String(a.creado).localeCompare(String(b.creado))).map((s) => s.id);
      // envíos anteriores de la misma persona (para saber qué se le pidió antes)
      const clave = (s) => s.perfil_id || s.perfil;
      function tarjetaFicha(s, puesto, sug, abierta) {
        const d = s.datos || {};
        const antes = todas.filter((x) => x.tipo === 'ficha' && clave(x) === clave(s) && String(x.creado) < String(s.creado)).sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
        const pedido = antes.find((x) => x.nota);
        return `<article class="req req--ficha ${abierta ? 'is-abierta' : ''}">
          <header class="fxh">
            ${puesto ? `<span class="fxh__n" title="Puesto en la cola">${puesto}</span>` : ''}
            <div class="fxh__main"><h3>${esc(d.nombre || s.personaje || s.perfil)}</h3>
              <small>Discord: <b>${esc(s.perfil)}</b> · enviada ${fecha(s.creado)}${antes.length ? ` · <b>${antes.length + 1}.º envío</b>` : ''}</small></div>
            <span class="pill pill--${esc(estadoDe(s))}">${ESTADOS[estadoDe(s)] || esc(s.estado)}</span>
            <button class="linkbtn" data-pdf="${esc(s.id)}">PDF</button>
          </header>
          ${abierta && pedido ? `<p class="fx__antes"><b>En el envío anterior se le pidió:</b> ${esc(pedido.nota)}</p>` : ''}
          <details ${abierta ? 'open' : ''}><summary>${abierta ? 'Ficha completa' : 'Ver la ficha completa'}</summary>${vistaFicha(d)}</details>
          ${abierta ? `<div class="fxa">
            ${sug ? `<label class="casa-pick ${sug.espera ? 'is-espera' : ''}">Casa <select data-casa="${esc(s.id)}">${Datos.casasNombres.map((n) => `<option value="${n}" ${n === sug.casa ? 'selected' : ''}>${n}${(casas.find((c) => c.nombre === n) || {}).llena ? ' · llena' : ''}</option>`).join('')}</select><small>${esc(sug.motivo)}</small></label>` : ''}
            <label class="fxa__nota">Nota para el jugador <small>(obligatoria si pides cambios o rechazas: la verá solo en la web. Si apruebas, es su enhorabuena: <b>se publica en Discord</b>)</small>
              <textarea rows="3" data-nota="${esc(s.id)}" placeholder="Qué tiene que cambiar, por qué se rechaza o, si la apruebas, su enhorabuena"></textarea></label>
            <div class="fxa__btns">
              <button class="btn" data-res="aprobada" data-id="${esc(s.id)}">Aprobar</button>
              <button class="btn btn--line" data-res="cambios" data-id="${esc(s.id)}" title="Cambios pequeños: se le guarda su plaza en la casa hasta que la reenvíe">Pedir cambios</button>
              <button class="btn btn--line" data-rehacer="${esc(s.id)}" title="La ficha vuelve al jugador, su plaza queda libre y tendrá que elegir otra casa con plaza">Rehacer en otra casa</button>
              <button class="btn btn--line btn--danger" data-res="rechazada" data-id="${esc(s.id)}">Rechazar</button>
              <button class="btn btn--line btn--danger" data-incompatible="${esc(s.id)}" title="Ficha troll: se rechaza y esa persona ya no podrá enviar más fichas">Incompatible</button>
            </div></div>`
          : `<div class="req__nota fxa__notaed" data-notabox="${esc(s.id)}"><span>${s.nota ? `Nota al jugador: ${esc(s.nota)}` : 'Sin nota al jugador.'}</span> <button class="linkbtn" data-editnota="${esc(s.id)}">Editar nota</button></div>
            ${estadoDe(s) === 'incompatible' ? `<p class="fxa__incomp">⛔ <b>Incompatible:</b> esta persona no puede enviar más fichas. <button class="linkbtn" data-desmarcar="${esc(s.id)}">Quitar «incompatible»</button></p>` : ''}
            ${s.estado === 'aprobada' ? `<p class="fxa__ir"><button class="linkbtn" data-notas="${esc(s.id)}">Notas del máster de este personaje →</button></p>` : ''}`}
        </article>`;
      }
      function lista() {
        const l = filtradas().sort((a, b) => estado === 'pendiente' ? String(a.creado).localeCompare(String(b.creado)) : String(b.creado).localeCompare(String(a.creado)));
        // las ya resueltas llegan sin el texto de la ficha: se pide ahora, solo las que se van a ver
        if (l.some((s) => s.datosParcial)) {
          const pedidas = estado + '|' + tipo;
          el.querySelector('#lista').innerHTML = '<p class="empty">Cargando…</p>';
          Datos.gestion.completar(l).then(() => { if (pedidas === estado + '|' + tipo) lista(); },
            (x) => { el.querySelector('#lista').innerHTML = `<p class="empty">No se han podido cargar: ${esc(x.message)}</p>`; });
          return;
        }
        el.querySelector('#lista').innerHTML = l.length ? l.map((s) => {
          const ficha = s.tipo === 'ficha';
          const puesto = cola.indexOf(s.id) + 1;
          const sug = ficha && s.datos && (s.datos.casa || s.datos.casas) ? sugerencia(s.datos, casas) : null;
          const abierta = s.estado === 'pendiente';
          if (ficha) return tarjetaFicha(s, puesto, sug, abierta);
          return `<article class="req">
            <header><span class="tag-s">${esc(TIPOS[s.tipo] || s.tipo)}</span><b>${esc((s.datos && s.datos.nombre) || s.personaje || s.perfil)}</b><small>${esc(s.perfil)} · ${fecha(s.creado)}${puesto ? ` · <b>n.º ${puesto} en la cola</b>` : ''}</small><span class="pill pill--${esc(s.estado)}">${ESTADOS[s.estado] || esc(s.estado)}</span>
              <button class="linkbtn" data-pdf="${esc(s.id)}">PDF</button></header>
            <details ${abierta ? 'open' : ''}><summary>Ver la ${ficha ? 'ficha completa' : 'solicitud'}</summary>
              <dl>${filas(s.datos).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${/^https:\/\//.test(String(v)) ? `<a href="${esc(v)}" target="_blank" rel="noopener noreferrer">${esc(v)}</a>` : esc(v)}</dd></div>`).join('')}</dl></details>
            ${abierta ? `<div class="req__act">
              ${sug ? `<label class="casa-pick ${sug.espera ? 'is-espera' : ''}">Casa <select data-casa="${esc(s.id)}">${Datos.casasNombres.map((n) => `<option value="${n}" ${n === sug.casa ? 'selected' : ''}>${n}${(casas.find((c) => c.nombre === n) || {}).llena ? ' · llena' : ''}</option>`).join('')}</select><small>${esc(sug.motivo)}</small></label>` : ''}
              <input placeholder="Nota para el jugador (obligatoria si pides cambios o rechazas)" data-nota="${esc(s.id)}">
              <button class="btn" data-res="aprobada" data-id="${esc(s.id)}">Aprobar</button>
              ${ficha ? `<button class="btn btn--line" data-res="cambios" data-id="${esc(s.id)}">Pedir cambios</button>
              <button class="btn btn--line" data-rehacer="${esc(s.id)}" title="La ficha vuelve al jugador, su plaza queda libre y tendrá que elegir otra casa con plaza">Rehacer en otra casa</button>` : ''}
              <button class="btn btn--line" data-res="rechazada" data-id="${esc(s.id)}">Rechazar</button></div>`
            : (s.nota ? `<p class="req__nota">Nota: ${esc(s.nota)}</p>` : '')}
          </article>`;
        }).join('') : '<p class="admin__empty">No hay solicitudes con estos filtros.</p>';
        el.querySelectorAll('[data-editnota]').forEach((b) => b.addEventListener('click', () => {
          const s = todas.find((x) => x.id === b.dataset.editnota), caja = el.querySelector(`[data-notabox="${CSS.escape(s.id)}"]`);
          caja.innerHTML = `<label class="fxa__nota">Nota al jugador <small>(${s.estado === 'aprobada' ? 'su enhorabuena ya salió en Discord: cambiarla aquí no la vuelve a publicar' : 'la verá en su admisión'})</small>
            <textarea rows="3">${esc(s.nota || '')}</textarea></label>
            <div class="fxa__btns"><button class="btn" data-g>Guardar nota</button><button class="btn btn--line" data-c>Cancelar</button></div>`;
          caja.querySelector('[data-c]').addEventListener('click', () => lista());
          caja.querySelector('[data-g]').addEventListener('click', async (e) => {
            const nota = caja.querySelector('textarea').value.trim();
            if (s.estado !== 'aprobada' && !nota) { alert('Con cambios pedidos o rechazada, la nota no puede quedar vacía: el jugador necesita saber qué hacer.'); return; }
            e.target.disabled = true;
            try { await Datos.gestion.editarNota(s.id, nota); s.nota = nota; lista(); } catch (x) { e.target.disabled = false; alert(x.message); }
          });
        }));
        el.querySelectorAll('[data-notas]').forEach((b) => b.addEventListener('click', () => {
          const s = todas.find((x) => x.id === b.dataset.notas);
          archivoAbrir = { clave: s.perfil_id || s.perfil, nombre: (s.datos && s.datos.nombre) || s.perfil }; irA('archivo');
        }));
        el.querySelectorAll('[data-res]').forEach((b) => b.addEventListener('click', async () => {
          const id = b.dataset.id, res = b.dataset.res, nota = el.querySelector(`[data-nota="${id}"]`).value.trim();
          if (res !== 'aprobada' && !nota) { alert('Escribe una nota para que el jugador sepa qué cambiar o por qué se rechaza.'); return; }
          const sel = el.querySelector(`[data-casa="${id}"]`);
          await Datos.gestion.resolver(id, res, nota, sel && res === 'aprobada' ? { casa: sel.value } : null);
          pintar();
        }));
        el.querySelectorAll('[data-incompatible]').forEach((b) => b.addEventListener('click', async () => {
          const id = b.dataset.incompatible, s = todas.find((x) => x.id === id), nota = el.querySelector(`[data-nota="${id}"]`).value.trim();
          if (!nota) { alert('Escribe en la nota por qué la ficha es incompatible: el jugador la verá en la web.'); return; }
          if (!confirm(`¿Marcar la ficha de ${(s.datos && s.datos.nombre) || s.perfil} como INCOMPATIBLE?\n\nSe rechaza y ${s.perfil} ya no podrá enviar más fichas. En Discord se le avisa de que es incompatible.\nSe puede deshacer después con «Quitar incompatible».`)) return;
          b.disabled = true;
          try { await Datos.gestion.resolver(id, 'rechazada', nota, { incompatible: true }); pintar(); } catch (x) { b.disabled = false; alert(x.message); }
        }));
        el.querySelectorAll('[data-desmarcar]').forEach((b) => b.addEventListener('click', async () => {
          const s = todas.find((x) => x.id === b.dataset.desmarcar);
          if (!confirm(`¿Quitar «incompatible» a ${s.perfil}?\n\nLa ficha sigue rechazada, pero podrá volver a enviar otra. No se avisa en Discord.`)) return;
          b.disabled = true;
          try { await Datos.gestion.marcarIncompatible(s.id, false); pintar(); } catch (x) { b.disabled = false; alert(x.message); }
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
      el.innerHTML = `${soloFichas ? `<p class="admin__help">Las fichas salen <b>por orden de llegada</b> (n.º 1 = la más antigua): revísalas en ese orden. Cada una ya tiene su plaza guardada en la casa que eligió.
          <b>Aprobar</b> crea el personaje, le da el rol Alumn@ y el de su casa y activa su Espejo; tu nota sale en Discord como su enhorabuena. <b>Pedir cambios</b> (cambios pequeños) se la devuelve con tu nota y <b>le guarda su plaza en la casa</b>, aunque se llene, hasta que la reenvíe.
          <b>Rehacer en otra casa</b> se la devuelve, libera su plaza y le obliga a elegir otra casa con plaza. <b>Rechazar</b> la cierra (puede enviar otra). <b>Incompatible</b> (fichas troll) la rechaza y esa persona <b>ya no puede enviar más fichas</b>; se puede deshacer.
          Las fichas no se borran: todas quedan en el <b>Archivo de fichas</b>.</p>`
          : '<p class="admin__help">Solicitudes de negocios y empleos que los alumnos envían desde Trámites, en el Espejo.</p>'}
        <div class="filters">
          ${soloFichas ? '' : `<label>Tipo <select id="ft"><option value="">Todos</option>${['negocio', 'empleo'].map((k) => `<option value="${k}">${TIPOS[k]}</option>`).join('')}</select></label>`}
          <label>Estado <select id="fe"><option value="pendiente">Pendientes</option><option value="cambios">Cambios pedidos</option><option value="aprobada">Aprobadas</option><option value="rechazada">Rechazadas</option>${soloFichas ? '<option value="incompatible">Incompatibles</option>' : ''}<option value="">Todas</option></select></label>
          <span class="filters__count">${todas.filter((s) => s.estado === 'pendiente').length} pendientes</span>
        </div>
        <div class="filters filters--tools">
          <button class="btn btn--line" id="pdfTodo">Exportar lo filtrado a PDF</button>
          <button class="btn btn--line" id="json">Descargar copia (.json)</button>
          ${soloFichas ? '' : '<button class="btn btn--line btn--danger" id="borrar">Borrar las resueltas…</button>'}
        </div>
        <div id="lista"></div>`;
      const ft = el.querySelector('#ft'); if (ft) ft.addEventListener('change', (e) => { tipo = e.target.value; lista(); });
      el.querySelector('#fe').addEventListener('change', (e) => { estado = e.target.value; lista(); });
      el.querySelector('#pdfTodo').addEventListener('click', async () => { const l = filtradas(); if (!l.length) { alert('No hay nada que exportar con estos filtros.'); return; } try { await Datos.gestion.completar(l); } catch (x) { alert('No se ha podido cargar todo: ' + x.message); return; } exportarPDF(l, `${soloFichas ? 'Fichas' : 'Solicitudes'} · ${new Date().toLocaleDateString('es-ES')}`); });
      el.querySelector('#json').addEventListener('click', async () => {
        try { await Datos.gestion.completar(todas); } catch (x) { alert('No se ha podido cargar todo: ' + x.message); return; }
        descargar(`2toxic-${soloFichas ? 'fichas' : 'solicitudes'}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(todas.map(({ datosParcial, ...s }) => s), null, 2));
      });
      if (!soloFichas) el.querySelector('#borrar').addEventListener('click', async () => {
        const resueltas = todas.filter((s) => s.estado === 'aprobada' || s.estado === 'rechazada');
        if (!resueltas.length) { alert('No hay solicitudes resueltas.'); return; }
        if (!confirm(`Se van a BORRAR para siempre ${resueltas.length} solicitudes resueltas (aprobadas y rechazadas).\n\nAntes, exporta a PDF o descarga la copia.\nLos personajes aprobados NO se borran: su ficha sigue guardada en el personaje.\n\n¿Seguro?`)) return;
        await Datos.gestion.borrar(resueltas.map((s) => s.id));
        pintar();
      });
      lista();
    },

    /* ---------------- Archivo de fichas + notas del máster ---------------- */
    async archivo(el) {
      let lista, notas;
      try { lista = await Datos.gestion.archivo(); }
      catch (e) {
        el.innerHTML = `<p class="admin__empty">El archivo todavía no está listo: hay que ejecutar <code>supabase/actualizacion-18.sql</code> en Supabase. (${esc(e.message)})</p>`;
        return;
      }
      try { notas = await Datos.gestion.notas(); } catch (e) { notas = null; }
      const datosCache = new Map();
      // una entrada por jugador, con todas sus versiones (la primera = la más antigua)
      const gente = new Map();
      lista.forEach((v) => { (gente.get(v.clave) || gente.set(v.clave, []).get(v.clave)).push(v); });
      const personas = [...gente.entries()].map(([clave, vs]) => {
        vs.sort((a, b) => String(a.creado).localeCompare(String(b.creado)));
        const ult = vs[vs.length - 1], aprob = vs.filter((x) => x.estado === 'aprobada').pop();
        const base = aprob || ult;
        return { clave, vs, ult, aprob, nombre: base.nombre || ult.nombre || '(sin nombre)', usuario: ult.usuario || '', discord: ult.discord_id || '',
          estado: aprob ? 'aprobada' : estadoDe(ult), casa: base.casa || '' };
      }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      const notasDe = (clave) => (notas || []).filter((n) => n.clave === clave);
      let q = '', est = archivoAbrir ? '' : 'aprobada', casaF = '';
      const abrir = archivoAbrir; archivoAbrir = null;
      if (abrir) q = abrir.nombre || '';
      const cuenta = (e) => personas.filter((p) => p.estado === e).length;
      el.innerHTML = `<p class="admin__help">Aquí queda una <b>copia de cada ficha enviada</b>: todas las versiones, también las rechazadas y las que piden cambios. Se guarda sola y no se puede borrar desde la web.
          En las aprobadas, el staff puede escribir <b>notas del máster</b> (tramas, relaciones, avisos…). Los jugadores no ven nada de esto.</p>
        <div class="filters">
          <label>Buscar <input id="aq" type="search" class="arch__q" placeholder="Nombre o Discord" value="${esc(q)}"></label>
          <label>Estado <select id="ae">
            <option value="aprobada">Aprobadas (${cuenta('aprobada')})</option><option value="pendiente">En revisión (${cuenta('pendiente')})</option>
            <option value="cambios">Cambios pedidos (${cuenta('cambios')})</option><option value="rechazada">Rechazadas (${cuenta('rechazada')})</option><option value="incompatible">Incompatibles (${cuenta('incompatible')})</option>
            <option value="">Todas (${personas.length})</option></select></label>
          <label>Casa <select id="ac"><option value="">Todas</option>${Datos.casasNombres.map((n) => `<option>${n}</option>`).join('')}</select></label>
          <span class="filters__count" id="an"></span>
        </div>
        ${notas ? '' : '<p class="admin__demo">No se han podido cargar las notas del máster.</p>'}
        <div id="alista" class="arch__lista"></div>`;
      el.querySelector('#ae').value = est;
      const pintarLista = () => {
        const t = q.trim().toLowerCase();
        const l = personas.filter((p) => (!est || p.estado === est) && (!casaF || p.casa === casaF)
          && (!t || [p.nombre, p.usuario, p.discord, ...p.vs.map((v) => v.nombre)].some((x) => String(x || '').toLowerCase().includes(t))));
        el.querySelector('#an').textContent = `${l.length} ${l.length === 1 ? 'jugador' : 'jugadores'} · ${l.reduce((n, p) => n + p.vs.length, 0)} fichas guardadas`;
        el.querySelector('#alista').innerHTML = l.length ? l.map((p) => {
          const nn = notasDe(p.clave).length;
          return `<details class="arch" data-clave="${esc(p.clave)}">
            <summary><span class="arch__av casa--${esc((p.casa || 'x').toLowerCase())}">${esc(p.nombre.trim().charAt(0).toUpperCase() || '?')}</span>
              <span class="arch__n"><b>${esc(p.nombre)}</b><small>${esc(p.usuario)}${p.casa ? ` · ${esc(p.casa)}` : ''} · ${p.vs.length} ${p.vs.length === 1 ? 'versión' : 'versiones'}</small></span>
              ${nn ? `<span class="arch__cn" title="Notas del máster">${nn} ${nn === 1 ? 'nota' : 'notas'}</span>` : ''}
              <span class="pill pill--${esc(p.estado)}">${ESTADOS[p.estado] || esc(p.estado)}</span></summary>
            <div class="arch__body"></div></details>`;
        }).join('') : '<p class="admin__empty">No hay fichas con estos filtros.</p>';
        el.querySelectorAll('.arch').forEach((d) => d.addEventListener('toggle', () => { if (d.open && !d.dataset.listo) { d.dataset.listo = '1'; abrirPersona(d); } }));
        if (abrir && l.length) { const d = el.querySelector(`.arch[data-clave="${CSS.escape(String(abrir.clave))}"]`); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } }
      };
      async function verVersion(d, p, v) {
        const caja = d.querySelector('.arch__fx');
        d.querySelectorAll('[data-ver]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ver === v.id)));
        d.querySelector('.arch__meta').innerHTML = `${ESTADOS[estadoDe(v)] || esc(v.estado)} · enviada ${fecha(v.creado)}${v.revisado_por ? ` · revisó ${esc(v.revisado_por)}` : ''}${v.origen === 'personaje' ? ' · copiada del personaje aprobado' : ''}
          ${v.nota ? `<br><span class="arch__nota">Nota al jugador: ${esc(v.nota)}</span>` : ''}`;
        caja.innerHTML = '<p class="admin__empty">Cargando la ficha…</p>';
        try {
          if (!datosCache.has(v.id)) datosCache.set(v.id, await Datos.gestion.fichaArchivo(v.id));
          caja.innerHTML = vistaFicha(datosCache.get(v.id));
        } catch (e) { caja.innerHTML = `<p class="admin__empty">No se ha podido cargar: ${esc(e.message)}</p>`; }
        d.dataset.vista = v.id;
      }
      function pintarNotas(d, p) {
        const caja = d.querySelector('.arch__notas');
        if (!caja) return;
        const l = notasDe(p.clave);
        caja.innerHTML = `<h4>Notas del máster</h4>
          <form class="nota-f"><select name="tipo">${Object.entries(NOTA_TIPOS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
            <textarea name="texto" rows="4" maxlength="4000" placeholder="Tramas abiertas, relaciones, secretos, avisos para el staff…" required></textarea>
            <button class="btn">Guardar nota</button></form>
          ${l.length ? `<ul class="notas">${l.map((n) => `<li class="nota nota--${esc(n.tipo)}" data-nota-id="${esc(n.id)}">
            <p class="nota__top"><span class="nota__tipo">${esc(NOTA_TIPOS[n.tipo] || n.tipo)}</span><small>${esc(n.autor || 'staff')} · ${fecha(n.creado)}${n.editado ? ' · editada' : ''}</small></p>
            <div class="nota__txt">${esc(n.texto)}</div>
            <p class="nota__acc"><button class="linkbtn" data-editar="${esc(n.id)}">Editar</button> <button class="linkbtn" data-quitar="${esc(n.id)}">Borrar</button></p></li>`).join('')}</ul>`
          : '<p class="admin__empty">Todavía no hay notas.</p>'}`;
        const recargar = async () => { notas = await Datos.gestion.notas(); pintarNotas(d, p); actualizarCuenta(d, p); };
        caja.querySelector('.nota-f').addEventListener('submit', async (e) => {
          e.preventDefault(); const f = e.target, b = f.querySelector('button'), texto = f.texto.value.trim();
          if (!texto) return;
          b.disabled = true;
          try { await Datos.gestion.notaGuardar({ clave: p.clave, tipo: f.tipo.value, texto }); await recargar(); }
          catch (x) { b.disabled = false; alert(x.message); }
        });
        caja.querySelectorAll('[data-editar]').forEach((b) => b.addEventListener('click', () => {
          const n = l.find((x) => x.id === b.dataset.editar), li = b.closest('.nota');
          li.innerHTML = `<form class="nota-f"><select name="tipo">${Object.entries(NOTA_TIPOS).map(([k, t]) => `<option value="${k}" ${k === n.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select>
            <textarea name="texto" rows="5" maxlength="4000" required>${esc(n.texto)}</textarea>
            <div class="fxa__btns"><button class="btn">Guardar</button><button type="button" class="btn btn--line" data-cancelar>Cancelar</button></div></form>`;
          li.querySelector('[data-cancelar]').addEventListener('click', () => pintarNotas(d, p));
          li.querySelector('form').addEventListener('submit', async (e) => {
            e.preventDefault(); const f = e.target, texto = f.texto.value.trim(); if (!texto) return;
            try { await Datos.gestion.notaGuardar({ id: n.id, clave: p.clave, tipo: f.tipo.value, texto }); await recargar(); } catch (x) { alert(x.message); }
          });
        }));
        caja.querySelectorAll('[data-quitar]').forEach((b) => b.addEventListener('click', async () => {
          if (!confirm('¿Borrar esta nota del máster? No se puede deshacer.')) return;
          try { await Datos.gestion.notaBorrar(b.dataset.quitar); await recargar(); } catch (x) { alert(x.message); }
        }));
      }
      function actualizarCuenta(d, p) {
        const nn = notasDe(p.clave).length, s = d.querySelector('summary');
        let c = s.querySelector('.arch__cn');
        if (!nn) { if (c) c.remove(); return; }
        if (!c) { c = document.createElement('span'); c.className = 'arch__cn'; c.title = 'Notas del máster'; s.insertBefore(c, s.querySelector('.pill')); }
        c.textContent = `${nn} ${nn === 1 ? 'nota' : 'notas'}`;
      }
      function abrirPersona(d) {
        const p = personas.find((x) => String(x.clave) === d.dataset.clave);
        const inicial = p.aprob || p.ult;
        d.querySelector('.arch__body').innerHTML = `<div class="arch__ficha">
            ${p.vs.length > 1 ? `<div class="arch__vers"><span>Versiones:</span>${p.vs.map((v, i) => `<button type="button" data-ver="${esc(v.id)}" aria-pressed="false">${i + 1} · ${new Date(v.creado).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} · ${ESTADOS[estadoDe(v)] || esc(v.estado)}</button>`).join('')}</div>` : ''}
            <p class="arch__meta"></p>
            <div class="arch__fx"></div>
            <p class="arch__pdf"><button class="btn btn--line" data-apdf>Exportar esta ficha a PDF${p.aprob ? ' (con las notas)' : ''}</button></p>
          </div>
          ${p.aprob && notas ? '<aside class="arch__notas"></aside>' : ''}`;
        d.querySelectorAll('[data-ver]').forEach((b) => b.addEventListener('click', () => verVersion(d, p, p.vs.find((v) => v.id === b.dataset.ver))));
        d.querySelector('[data-apdf]').addEventListener('click', async () => {
          const v = p.vs.find((x) => x.id === d.dataset.vista) || inicial;
          if (!datosCache.has(v.id)) datosCache.set(v.id, await Datos.gestion.fichaArchivo(v.id));
          exportarPDF([{ ...v, tipo: 'ficha', perfil: p.usuario, datos: datosCache.get(v.id) }], `Ficha · ${p.nombre}`, p.aprob ? notasDe(p.clave) : null);
        });
        verVersion(d, p, inicial);
        if (p.aprob && notas) pintarNotas(d, p);
      }
      const aq = el.querySelector('#aq');
      aq.addEventListener('input', () => { q = aq.value; pintarLista(); });
      el.querySelector('#ae').addEventListener('change', (e) => { est = e.target.value; pintarLista(); });
      el.querySelector('#ac').addEventListener('change', (e) => { casaF = e.target.value; pintarLista(); });
      pintarLista();
    },

    /* ---------------- Exámenes ---------------- */
    async examenes(el) {
      const [l, qs] = await Promise.all([Datos.gestion.examenes(), Datos.gestion.preguntasExamen().catch(() => [])]);
      const aprob = l.filter((x) => x.aprobado).length;
      el.innerHTML = `<p class="admin__help">Resultados del examen de whitelist. Se corrige solo: hace falta un ${Datos.examen.aprobado} % y, si se suspende, se puede repetir a las ${Datos.examen.esperaHoras} h.
          ${Datos.conectado ? 'Las preguntas se editan en Supabase → Table Editor → <code>examen_preguntas</code>.' : 'Las preguntas de ejemplo están en <code>EXAMEN</code> (js/datos.js).'}</p>
        <div class="filters"><span class="filters__count">${l.length} intentos · ${aprob} aprobados</span>
          <button class="btn btn--line" id="pdf">Exportar a PDF</button>
          <button class="btn btn--line" id="json">Descargar copia (.json)</button>
          <button class="btn btn--danger" id="borrarEx" ${l.length ? '' : 'disabled'}>Borrar intentos…</button></div>
        <p class="admin__help">Borrar intentos no quita el aprobado a nadie: queda guardado en su perfil. Exporta antes a PDF si quieres conservarlos.</p>
        <table class="tbl"><thead><tr><th>Discord</th><th>Aciertos</th><th>Resultado</th><th>Fecha</th></tr></thead>
        <tbody>${l.map((x) => `<tr class="${x.aprobado ? 'is-in' : ''}"><td>${esc(x.perfil)}</td><td>${x.aciertos} / ${x.total}</td><td>${x.aprobado ? 'Aprobado' : 'Suspendido'}</td><td>${fecha(x.creado)}</td></tr>`).join('') || '<tr><td colspan="4">Todavía no hay exámenes.</td></tr>'}</tbody></table>
        <div id="fallos"></div>`;
      pintarFallos(el.querySelector('#fallos'), l, qs);
      el.querySelector('#json').addEventListener('click', () => descargar(`2toxic-examenes-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(l, null, 2)));
      el.querySelector('#pdf').addEventListener('click', () => exportarExamenesPDF(l));
      el.querySelector('#borrarEx').addEventListener('click', async () => {
        if (!confirm(`Vas a borrar ${l.length} intentos de examen de la base de datos. No se puede deshacer.\n\n¿Los has exportado antes a PDF?`)) return;
        await Datos.gestion.borrarExamenes(l.map((x) => x.id).filter(Boolean));
        pintar();
      });
    },

    /* ---------------- Casas · equilibrio automático ---------------- */
    async casas(el) {
      const casas = await Datos.gestion.casas();
      const m = casas[0] ? casas[0].margen : 10, max = Math.max(1, ...casas.map((x) => x.total));
      el.innerHTML = `<p class="admin__help"><b>Cómo funciona.</b> No hay plazas fijas: las casas se equilibran solas. Cada casa cuenta sus <b>fichas aprobadas</b>, las que están <b>en revisión</b> (también las que tienen <b>cambios pedidos</b>: su plaza queda guardada) y las <b>plazas reservadas</b> (2 horas mientras alguien escribe su ficha).
          Una casa está <b>llena</b> cuando tiene <b>${m} o más</b> que la casa con menos: entonces no admite fichas ni reservas nuevas hasta que las demás la alcancen. La casa con menos alumnos siempre tiene plaza, así que nunca se atasca.</p>
        <div class="casas">${casas.map((c) => `<div class="casa casa--${esc(c.nombre.toLowerCase())} ${c.llena ? 'is-llena' : ''}"><b>${esc(c.nombre)}</b> <span class="casa__estado">${c.llena ? 'Llena ahora' : 'Con plaza'}</span>
            <div class="casa__bar"><i style="width:${Math.round(c.total / max * 100)}%"></i></div>
            <small>${c.total} en total: ${c.aprobadas} aprobados · ${c.en_revision} en revisión o corrigiendo · ${c.reservadas} reservadas</small></div>`).join('')}</div>
        <form class="casas-margen" id="margen"><label>Margen mínimo <input name="m" type="number" min="1" max="50" value="${esc(m)}"></label>
          <button class="btn btn--line">Guardar</button></form>
        <p class="admin__help">El margen real es el mayor entre este número y el 10 % de la media de alumnos por casa. Con los ~600 de la Alpha (unos 150 por casa) sube solo a 15. Más bajo = casas más iguales pero más gente redirigida; más alto = más libertad para elegir pero casas más desiguales.</p>`;
      el.querySelector('#margen').addEventListener('submit', async (e) => {
        e.preventDefault(); await Datos.gestion.guardarMargen(+new FormData(e.target).get('m') || 10); pintar();
      });
    }
  };

  arrancar().catch((e) => { root.innerHTML = `<p class="admin__empty">No se ha podido abrir el panel: ${esc(e.message)}</p>`; });
})();
