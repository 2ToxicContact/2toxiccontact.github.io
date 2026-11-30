/* =========================================================
   El equipo · cromos 3D holográficos
   ---------------------------------------------------------
   Con el ratón (o arrastrando el dedo) el cromo se inclina, la luz
   y la lámina holográfica se mueven y la foto se desplaza al revés
   dentro de la ventana, como si estuviera hundida en el marco.
   Sin tocarlo, se mece despacio; en el móvil además se inclina un
   poco al hacer scroll. Con «reducir movimiento» se queda quieto.
   Solo se anima lo que está a la vista (la página del equipo).
   ========================================================= */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const est = new Map();        // cromo -> estado
  const vistos = new Set();     // cromos en pantalla
  let raf = 0;

  function estado(c) {
    let s = est.get(c);
    if (!s) { s = { x: 0, y: 0, i: 0, tx: 0, ty: 0, mano: false, fase: Math.random() * 6.283 }; est.set(c, s); }
    return s;
  }
  // los cromos de verdad (no las copias que hace el libro al pasar página)
  const cromoDe = (el) => { const c = el && el.closest && el.closest('.cromo'); return c && !c.closest('[aria-hidden="true"]') ? c : null; };

  function apuntar(c, e) {
    const r = c.getBoundingClientRect(); if (!r.width) return;
    const s = estado(c);
    s.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    s.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    s.mano = true; arrancar();
  }
  document.addEventListener('pointermove', (e) => { const c = cromoDe(e.target); if (c) apuntar(c, e); }, { passive: true });
  document.addEventListener('pointerdown', (e) => { const c = cromoDe(e.target); if (c) apuntar(c, e); }, { passive: true });
  const soltar = (e) => {
    const c = cromoDe(e.target); if (!c) return;
    if (e.type === 'pointerout' && e.relatedTarget && c.contains(e.relatedTarget)) return;
    estado(c).mano = false; arrancar();
  };
  ['pointerout', 'pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, (e) => { if (e.pointerType !== 'mouse' || t === 'pointerout') soltar(e); }, { passive: true }));

  function paso(t) {
    raf = 0;
    const seg = t / 1000, vh = innerHeight || 1;
    let sigue = false;
    for (const c of vistos) {
      const s = estado(c);
      let tx, ty;
      if (s.mano) { tx = s.tx; ty = s.ty; }
      else {
        tx = Math.sin(seg * 0.55 + s.fase) * 0.32;
        ty = Math.cos(seg * 0.42 + s.fase * 1.3) * 0.22;
        if (!fino) { const r = c.getBoundingClientRect(); ty += Math.max(-0.6, Math.min(0.6, ((r.top + r.height / 2) / vh - 0.5) * 1.4)); }
      }
      s.x += (tx - s.x) * 0.12; s.y += (ty - s.y) * 0.12; s.i += ((s.mano ? 1 : 0) - s.i) * 0.1;
      const st = c.style;
      st.setProperty('--dx', s.x.toFixed(4)); st.setProperty('--dy', s.y.toFixed(4)); st.setProperty('--int', s.i.toFixed(3));
      st.setProperty('--mx', (50 + s.x * 45).toFixed(2)); st.setProperty('--my', (45 + s.y * 45).toFixed(2));
      sigue = true;
    }
    if (sigue) raf = requestAnimationFrame(paso);
  }
  function arrancar() { if (!raf && vistos.size) raf = requestAnimationFrame(paso); }

  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) vistos.add(en.target); else { vistos.delete(en.target); estado(en.target).mano = false; } });
    arrancar();
  }, { rootMargin: '80px' });
  document.querySelectorAll('.cromo').forEach((c) => { if (!c.closest('[aria-hidden="true"]')) io.observe(c); });
})();
