/* =========================================================
   Portada: los dos proyectos son objetos sobre la mesa.
   Con el ratón encima se inclinan hacia ti (3D) y se levantan;
   el expediente además abre la tapa.
   ========================================================= */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.obj').forEach((o) => {
    const body = o.querySelector('.obj__body');
    o.addEventListener('pointermove', (e) => {
      const r = o.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      body.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
      body.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
      body.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
      body.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    });
    o.addEventListener('pointerleave', () => { ['--rx', '--ry'].forEach((p) => body.style.removeProperty(p)); });
  });
})();
