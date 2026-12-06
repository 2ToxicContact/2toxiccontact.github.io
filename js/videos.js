/* =========================================================
   Vídeos cortos (YouTube Shorts y TikTok)
   Se pintan en cualquier elemento con data-reel.
   Al pulsar uno, se reproduce ahí mismo.
   ========================================================= */

/* CAMBIA: tus enlaces y los ID de cada vídeo.
   - youtube: lo que va después de /shorts/ en el enlace del short
   - tiktok: el número largo del enlace (…/video/7312345678901234567)
   Si un vídeo no tiene ID, al pulsarlo se abre tu canal. */
const VIDEOS = {
  canalYoutube: 'https://www.youtube.com/@2ToxicOfi',
  perfilTiktok: 'https://www.tiktok.com/@2toxicofi',
  lista: [
    { titulo: 'Día 1 · Spoilers', portada: 'assets/img/dia1.webp', youtube: '', tiktok: '' },
    { titulo: 'Día 2 · Nuevas zonas', portada: 'assets/img/dia2.webp', youtube: '', tiktok: '' },
    { titulo: 'Día 3 · Su personaje', portada: 'assets/img/dia3.webp', youtube: '', tiktok: '' },
    { titulo: 'Día 4 · Quidditch', portada: 'assets/img/dia4.webp', youtube: '', tiktok: '' }
  ]
};

(function () {
  document.querySelectorAll('[data-reel]').forEach((box) => {
    const prefer = box.dataset.reel; // "youtube" o "tiktok"
    VIDEOS.lista.forEach((v) => {
      const src = prefer === 'tiktok' ? (v.tiktok ? 'tiktok' : v.youtube ? 'youtube' : '') : (v.youtube ? 'youtube' : v.tiktok ? 'tiktok' : '');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'reel__item';
      b.innerHTML = `<div class="reel__media"><img src="${v.portada}" alt="" loading="lazy"><span class="reel__play" aria-hidden="true">▶</span></div>
        <span class="reel__label"><span></span><small>${src === 'tiktok' ? 'TikTok' : src === 'youtube' ? 'YouTube' : prefer === 'tiktok' ? 'TikTok' : 'YouTube'}</small></span>`;
      b.querySelector('.reel__label span').textContent = v.titulo;
      b.setAttribute('aria-label', 'Ver ' + v.titulo);
      b.addEventListener('click', () => {
        if (!src) { window.open(prefer === 'tiktok' ? VIDEOS.perfilTiktok : VIDEOS.canalYoutube, '_blank', 'noopener'); return; }
        const media = b.querySelector('.reel__media');
        const url = src === 'youtube'
          ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}?autoplay=1&playsinline=1&rel=0`
          : `https://www.tiktok.com/embed/v2/${encodeURIComponent(v.tiktok)}`;
        media.innerHTML = `<iframe src="${url}" title="${v.titulo.replace(/"/g, '')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      }, { once: true });
      box.appendChild(b);
    });
  });
  document.querySelectorAll('[data-canal="youtube"]').forEach((a) => { a.href = VIDEOS.canalYoutube; });
  document.querySelectorAll('[data-canal="tiktok"]').forEach((a) => { a.href = VIDEOS.perfilTiktok; });
})();
