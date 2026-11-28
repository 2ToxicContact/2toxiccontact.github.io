/* =========================================================
   La Gaceta de 2Toxic
   - Las secciones y el paso de página están en libro.js.
   - Fotos vivas: fragmentos del tráiler oficial de Hogwarts
     Legacy, incrustados desde YouTube, en bucle y sin sonido.
   ========================================================= */
(function () {
  /* ---------- fotos vivas ---------- */
  const frames = [...document.querySelectorAll('.living[data-yt]')];
  let apiReady = null;
  function loadApi() {
    if (apiReady) return apiReady;
    apiReady = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); resolve(); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    });
    return apiReady;
  }
  function start(frame) {
    if (frame._started) return;
    frame._started = true;
    const holder = document.createElement('div');
    holder.className = 'living__player';
    frame.appendChild(holder);
    const from = +frame.dataset.start || 0, to = +frame.dataset.end || from + 8;
    loadApi().then(() => {
      // eslint-disable-next-line no-undef
      frame._player = new YT.Player(holder, {
        videoId: frame.dataset.yt,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, playsinline: 1, rel: 0, iv_load_policy: 3, fs: 0, modestbranding: 1, start: from, end: to },
        events: {
          onReady: (e) => { e.target.mute(); e.target.playVideo(); },
          onStateChange: (e) => {
            // 1 = reproduciendo · 0 = terminado → vuelve al principio del fragmento
            if (e.data === 1) frame.classList.add('is-playing');
            if (e.data === 0) { e.target.seekTo(from, true); e.target.playVideo(); }
          }
        }
      });
    });
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { start(en.target); io.unobserve(en.target); } });
  }, { rootMargin: '200px' }) : null;
  function wakePhotos() { frames.forEach((f) => { if (!f._started && io && f.offsetParent) io.observe(f); }); }
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!motion) frames.length = 0; // sin animaciones: se quedan las imágenes fijas

  // libro.js la llama al cambiar de página
  window.gacetaFotos = wakePhotos;
  wakePhotos();
})();
