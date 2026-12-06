/* =========================================================
   La carta de invitación a la Ceremonia de Ruptura del Sello
   Llega cuando el staff aprueba la ficha de personaje.
   1. El sobre llega por el anverso (dirección a mano y matasellos).
   2. Al pulsarlo se da la vuelta: solapa y sello de lacre.
   3. Al pulsar el sello se rompe en dos, la solapa se abre,
      la carta sale del sobre y se despliega en tres partes.
   4. El texto se escribe solo, línea a línea.
   ?prueba en la dirección: carta de ejemplo para enseñarla.
   ========================================================= */
(function () {
  const escena = document.getElementById('escena');
  const sobre = document.getElementById('sobre');
  const carta = document.getElementById('carta');
  const hint = document.getElementById('hint');
  const acciones = document.getElementById('acciones');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  let fase = 'frente', pj = null;

  /* ---------- datos del personaje ---------- */
  async function cargarPersonaje() {
    if (new URLSearchParams(location.search).has('prueba')) {
      return { id: 'prueba', nombre: 'Elena Brightwood', ficha: { genero: 'Mujer', nacionalidad: 'Irlandesa', sangre: 'Mestiza' } };
    }
    if (Datos.conectado && !(await Datos.sesion())) return null;
    if (!Datos.conectado && !(await Datos.sesion())) return null;
    const c = await Datos.miPersonaje();
    return c && c.estado === 'aprobada' ? c : null;
  }
  function registro(id) {
    let h = 2166136261; for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return '2300-' + (h >>> 0).toString(16).toUpperCase().slice(0, 4).padStart(4, '0');
  }
  function textos(c) {
    const f = c.ficha || {}, g = f.genero;
    const a = g === 'Mujer' ? 'a' : g === 'Hombre' ? 'o' : 'e';
    return {
      saludo: `Estimad${a} ${c.nombre}:`,
      convocad: `convocad${a}`,
      nacionalidad: f.nacionalidad || '—',
      linaje: f.sangre || '—',
      registro: registro(c.id || c.nombre)
    };
  }

  /* ---------- montar la carta ---------- */
  function rellenar(c) {
    const t = textos(c);
    document.querySelectorAll('[data-nombre]').forEach((el) => { el.textContent = c.nombre; });
    document.getElementById('nacionalidadSobre').textContent = t.nacionalidad;
    document.getElementById('cuerpoA').innerHTML = `
      <p class="ln ln--saludo">${esc(t.saludo)}</p>
      <p class="ln">${Number(c.edad) > 18 ? 'Nos complace comunicarle que el Velo ha registrado su Despertar tardío y que, conforme a la Ley de Custodia, ha llegado el día de romper su Sello.' : 'Nos complace comunicarle que, cumplidos los dieciocho años que establece la Ley de Custodia, ha llegado el día de romper su Sello.'}</p>`;
    document.getElementById('cuerpo').innerHTML = `
      <p class="ln">Queda usted ${esc(t.convocad)} a la <b>Ceremonia de Ruptura del Sello</b>, que se celebrará en el Gran Comedor de la Universidad Mágica de Hogwarts. Allí sentirá su magia por primera vez y conocerá la casa que habrá de acogerle.</p>
      <p class="ln">Le rogamos que acuda con esta carta. La fecha le llegará por lechuza.</p>
      <p class="ln ln--pd">P. D.: Hasta ese día su Sello seguirá intacto. Si nota un leve hormigueo en las manos, no se alarme: les ocurre a todos los convocados.</p>`;
    document.getElementById('ficha').innerHTML = `
      <div class="ln"><span>Nacionalidad</span><b>${esc(t.nacionalidad)}</b></div>
      <div class="ln"><span>Linaje</span><b>${esc(t.linaje)}</b></div>
      <div class="ln"><span>Registro de Custodia</span><b>Nº ${esc(t.registro)}</b></div>`;
    document.getElementById('registroSobre').textContent = 'Nº ' + t.registro;
  }

  /* ---------- inclinación con el ratón ---------- */
  const mesa = document.getElementById('mesa');
  if (!reduced && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      mesa.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
      mesa.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    }, { passive: true });
  }

  /* ---------- secuencia ---------- */
  async function darLaVuelta() {
    fase = 'girando';
    if (typeof Sonido !== 'undefined') Sonido.pagina(0.7);
    sobre.classList.add('is-dorso');
    hint.textContent = '';
    await espera(900);
    hint.textContent = 'Rompe el sello';
    fase = 'dorso';
  }

  async function romperSello(x, y) {
    fase = 'abriendo';
    hint.textContent = '';
    if (typeof Sonido !== 'undefined') Sonido.revelio();
    if (window.wandBurst) window.wandBurst(x, y, 110);
    sobre.classList.add('is-roto');                   // el sello se parte y caen las mitades
    await espera(650);
    if (typeof Sonido !== 'undefined') Sonido.pagina(0.8);
    sobre.classList.add('is-abierto');                // la solapa se levanta
    await espera(900);
    sobre.classList.add('is-sacando');                // la carta sube y sale del sobre
    await espera(1100);
    sacarCarta();
    await espera(950);
    if (typeof Sonido !== 'undefined') Sonido.pagina(1);
    carta.classList.add('is-arriba');                 // se despliega el tercio de arriba
    await espera(750);
    if (typeof Sonido !== 'undefined') Sonido.pagina(0.9);
    carta.classList.add('is-abajo');                  // y el de abajo
    await espera(800);
    escribir();
  }

  // la carta pasa del sobre a la mesa (se mide dónde está y se anima hasta el centro)
  function sacarCarta() {
    const r = carta.getBoundingClientRect(), m = mesa.getBoundingClientRect();
    const capa = document.getElementById('cartaFuera');
    capa.appendChild(carta);
    carta.classList.add('is-fuera');
    carta.style.setProperty('--fx', `${r.left + r.width / 2 - (m.left + m.width / 2)}px`);
    carta.style.setProperty('--fy', `${r.top + r.height / 2 - (m.top + m.height / 2)}px`);
    void carta.offsetWidth;
    carta.classList.add('is-centro');
    sobre.classList.add('is-fuera');                  // el sobre baja y se aparta
  }

  async function escribir() {
    const lineas = [...carta.querySelectorAll('.ln')];
    for (const l of lineas) {
      const ms = Math.min(1500, 300 + l.textContent.length * 8);
      l.style.setProperty('--dur', ms + 'ms');
      l.classList.add('is-escrita');
      await espera(ms * 0.82);
    }
    carta.classList.add('is-firmada');
    await espera(1200);
    carta.classList.add('is-sellada');
    await espera(500);
    acciones.hidden = false;
    try { localStorage.setItem('2toxic-carta-leida', String(pj.id || pj.nombre)); } catch (e) { /* nada */ }
  }

  sobre.addEventListener('click', (e) => {
    if (fase === 'frente') return darLaVuelta();
    if (fase === 'dorso') {
      const s = sobre.querySelector('.sobre__sello').getBoundingClientRect();
      return romperSello(s.left + s.width / 2, s.top + s.height / 2);
    }
  });
  sobre.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sobre.click(); } });
  document.getElementById('otraVez').addEventListener('click', () => location.reload());
  document.getElementById('imprimir').addEventListener('click', () => print());

  /* ---------- arranque ---------- */
  (async () => {
    pj = await cargarPersonaje();
    if (!pj) {
      escena.innerHTML = `<div class="adm-card adm-card--center carta-vacia"><h2>Todavía no hay carta</h2>
        <p>La invitación a la Ceremonia de Ruptura del Sello llega cuando el staff aprueba tu ficha de personaje.</p>
        <a class="btn-ink" href="admision.html">Ver mi admisión</a></div>`;
      return;
    }
    rellenar(pj);
    escena.classList.add('is-lista');
    hint.textContent = 'Te ha llegado una lechuza. Pulsa el sobre para darle la vuelta.';
    sobre.focus({ preventScroll: true });
    // ?auto: se abre sola (para enseñarla o probarla)
    if (new URLSearchParams(location.search).has('auto')) { await espera(1700); await darLaVuelta(); await espera(700); sobre.click(); }
  })().catch((x) => { hint.textContent = 'No se ha podido cargar tu carta: ' + x.message; });
})();
