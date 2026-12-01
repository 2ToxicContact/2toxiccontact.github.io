/* =========================================================
   La Gaceta · página «Las casas»
   Un apartado por casa: los botones de colores enseñan la historia
   completa de una casa cada vez. Sin JavaScript se ven las cuatro.
   Los enlaces «Su historia completa →» de El mundo pasan a esta
   página y abren directamente esa casa.
   ========================================================= */
(function () {
  const pag = document.getElementById('casas');
  if (!pag) return;
  const btns = [...pag.querySelectorAll('.casa-btn')];
  const aps = [...pag.querySelectorAll('.casa-ap')];
  if (!btns.length) return;
  const CLAVE = '2toxic-casa';

  function elegir(casa) {
    if (!btns.some((b) => b.dataset.casa === casa)) casa = btns[0].dataset.casa;
    btns.forEach((b) => { const si = b.dataset.casa === casa; b.setAttribute('aria-selected', String(si)); b.tabIndex = si ? 0 : -1; });
    aps.forEach((a) => { a.hidden = a.dataset.casa !== casa; });
    try { sessionStorage.setItem(CLAVE, casa); } catch (e) { /* sin almacenamiento: no pasa nada */ }
  }

  let inicial = btns[0].dataset.casa;
  try { inicial = sessionStorage.getItem(CLAVE) || inicial; } catch (e) { /* idem */ }
  pag.classList.add('js-casas');
  elegir(inicial);

  pag.addEventListener('click', (e) => {
    const b = e.target.closest('.casa-btn');
    if (b) elegir(b.dataset.casa);
  });
  pag.addEventListener('keydown', (e) => {
    const b = e.target.closest('.casa-btn'); if (!b) return;
    const i = btns.indexOf(b); let j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % btns.length;
    else if (e.key === 'ArrowLeft') j = (i + btns.length - 1) % btns.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = btns.length - 1;
    if (j < 0) return;
    e.preventDefault(); elegir(btns[j].dataset.casa); btns[j].focus();
  });

  // desde El mundo: «Su historia completa →» (href="#casas" + data-ir-casa)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ir-casa]');
    if (!a || a.closest('[aria-hidden="true"]')) return;
    elegir(a.dataset.irCasa);
    // cuando el libro termina de pasar la página, baja hasta las cuatro casas
    const destino = document.getElementById('casas-cuatro');
    const t0 = performance.now();
    (function esperar() {
      if (!pag.hidden && !document.querySelector('.peel')) { destino && destino.scrollIntoView({ block: 'start' }); return; }
      if (performance.now() - t0 < 5000) requestAnimationFrame(esperar);
    })();
  });
})();
