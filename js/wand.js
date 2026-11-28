/* =========================================================
   Varita · solo en las páginas de Hogwarts RP y Alpha.
   - Cursor de varita (CSS) con estela de chispas.
   - Clic o toque: pequeño destello.
   - En la página de noche flotan unas motas doradas.
   body[data-wand="paper"] → chispas visibles sobre papel claro
   body[data-wand="night"] → chispas que brillan sobre fondo oscuro
   ========================================================= */
(function () {
  const mode = document.body.dataset.wand;
  if (!mode || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'wand-layer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const night = mode === 'night';
  let W = 0, H = 0;
  const sparks = [], motes = [];

  function resize() {
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (night) {
      const n = Math.min(40, Math.round(W * H / 38000));
      while (motes.length < n) motes.push(mote(true));
      motes.length = n;
    }
  }
  function mote(any) {
    return { x: Math.random() * W, y: any ? Math.random() * H : H + 10, r: Math.random() * 1.3 + .5, vy: -(Math.random() * .22 + .05), ph: Math.random() * 6.28 };
  }
  function spark(x, y, speed, life) {
    const a = Math.random() * 6.283, v = Math.random() * speed;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .25, life, max: life, r: Math.random() * 1.7 + .8 });
  }

  let last = null, idle = true, raf = 0;
  function wake() { if (idle) { idle = false; raf = requestAnimationFrame(frame); } }

  addEventListener('pointermove', (e) => {
    const p = { x: e.clientX, y: e.clientY };
    if (last) {
      const steps = Math.min(5, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 10));
      for (let i = 1; i <= steps; i++) spark(last.x + (p.x - last.x) * i / steps, last.y + (p.y - last.y) * i / steps, .8, 1);
    }
    last = p;
    if (sparks.length > 320) sparks.splice(0, sparks.length - 320);
    wake();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { last = null; });
  addEventListener('pointerdown', (e) => { for (let i = 0; i < 34; i++) spark(e.clientX, e.clientY, 4.2, 1.3); wake(); });
  // destello desde fuera (p. ej. al sellar la carta)
  window.wandBurst = (x, y, n = 60) => { for (let i = 0; i < n; i++) spark(x, y, 6, 1.5); wake(); };

  function dot(x, y, r, core, halo, a) {
    ctx.globalAlpha = a * (night ? .22 : .35); ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 6.283); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = night ? 'lighter' : 'source-over';

    for (const m of motes) {
      m.y += m.vy; m.x += Math.sin(t / 1800 + m.ph) * .1;
      if (m.y < -10) Object.assign(m, mote(false));
      dot(m.x, m.y, m.r, '#f0d58a', '#f0d58a', .22 + Math.sin(t / 650 + m.ph) * .18);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vx *= .96; s.vy = s.vy * .96 + .03; s.life -= .024;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      const k = s.life / s.max;
      if (night) dot(s.x, s.y, s.r * k, k > .6 ? '#fff6d8' : '#e8c160', '#e8c160', Math.min(1, k * 1.4));
      else dot(s.x, s.y, s.r * (.6 + k * .6), k > .55 ? '#c9901c' : '#8a5a12', '#e7b23c', Math.min(1, k * 1.3));
    }
    ctx.globalAlpha = 1;

    // sin motas y sin chispas no hace falta seguir dibujando
    if (!motes.length && !sparks.length) { idle = true; ctx.clearRect(0, 0, W, H); return; }
    raf = requestAnimationFrame(frame);
  }

  resize(); addEventListener('resize', resize);
  if (night) wake();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); idle = true; } else if (night) wake(); });
})();
