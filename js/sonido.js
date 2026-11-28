/* =========================================================
   Sonidos de la Gaceta (grabaciones reales, licencia libre)
   - assets/audio/revelio.mp3   → al lanzar Revelio
   - assets/audio/pagina-1/2.mp3 → al pasar página (se alternan)
   Origen y licencia: assets/audio/LICENCIA.txt
   El botón del altavoz de la Gaceta los apaga y se recuerda.
   ========================================================= */
const Sonido = (() => {
  const KEY = '2toxic-sonido';
  const ARCHIVOS = { revelio: 'assets/audio/revelio.mp3', p1: 'assets/audio/pagina-1.mp3', p2: 'assets/audio/pagina-2.mp3' };
  let activo = true;
  try { activo = localStorage.getItem(KEY) !== 'no'; } catch (e) { /* nada */ }
  let ctx = null;
  const buffers = {};
  let ultimaPagina = 0;

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // se descargan al principio para que suenen sin retraso
  async function cargar(clave) {
    if (buffers[clave]) return buffers[clave];
    const c = ac(); if (!c) return null;
    const datos = await (await fetch(ARCHIVOS[clave])).arrayBuffer();
    buffers[clave] = await new Promise((ok, ko) => c.decodeAudioData(datos, ok, ko));
    return buffers[clave];
  }
  async function tocar(clave, volumen, velocidad = 1) {
    if (!activo) return;
    try {
      const c = ac(); const b = await cargar(clave); if (!c || !b) return;
      const src = c.createBufferSource(); src.buffer = b; src.playbackRate.value = velocidad;
      const g = c.createGain(); g.gain.value = volumen;
      src.connect(g).connect(c.destination); src.start();
    } catch (e) { /* sin sonido: no pasa nada */ }
  }
  // precarga discreta tras el primer gesto (los navegadores no dejan sonar antes)
  addEventListener('pointerdown', () => { if (activo) Object.keys(ARCHIVOS).forEach((k) => cargar(k).catch(() => {})); }, { once: true });

  return {
    pagina(intensidad = 1) {
      const ahora = performance.now();
      const clave = Math.random() < 0.6 ? 'p1' : 'p2';
      // si pasan varias páginas seguidas, cada una un poco más suave
      const vol = (ahora - ultimaPagina < 400 ? 0.28 : 0.42) * intensidad;
      ultimaPagina = ahora;
      tocar(clave, vol, 0.94 + Math.random() * 0.12);
    },
    revelio() { tocar('revelio', 0.75); },
    get activo() { return activo; },
    alternar() {
      activo = !activo;
      try { localStorage.setItem(KEY, activo ? 'si' : 'no'); } catch (e) { /* nada */ }
      if (!activo && ctx) ctx.suspend();
      return activo;
    }
  };
})();

/* botón del altavoz (si la página lo tiene) */
(function () {
  const b = document.getElementById('soundToggle');
  if (!b) return;
  const pintar = () => { b.setAttribute('aria-pressed', String(Sonido.activo)); b.title = Sonido.activo ? 'Sonido activado' : 'Sonido apagado'; b.classList.toggle('is-off', !Sonido.activo); };
  b.addEventListener('click', () => { Sonido.alternar(); pintar(); });
  pintar();
})();
