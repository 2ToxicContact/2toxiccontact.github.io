/* =========================================================
   Revelio · la gaceta llega hechizada: borrosa y con las
   letras bailando. Al lanzar «Revelio» (clic o tecla) las
   letras vuelven a su sitio desde el punto donde se lanza.
   Solo se pide una vez por sesión del navegador.
   ========================================================= */
(function () {
  const paper = document.querySelector('[data-revelio]');
  const veil = document.getElementById('veil');
  if (!paper || !veil) return;

  let seen = false;
  try { seen = sessionStorage.getItem('2toxic-revelio') === '1'; } catch (e) { /* sin almacenamiento */ }
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (new URLSearchParams(location.search).has('pliegue')) return; // modo de revisión del paso de página

  // texto que se va a desordenar
  const nodes = [];
  const walker = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (/\S/.test(n.nodeValue) && !n.parentElement.closest('script, style, iframe')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
  });
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const LETTERS = 'abcdefghijklmnopqrstuvwxyzñáéíóú';
  const isLetter = /[A-Za-zÁÉÍÓÚÜáéíóúüÑñ]/;
  const scramble = (s) => s.replace(/[A-Za-zÁÉÍÓÚÜáéíóúüÑñ]/g, (c) => {
    const r = LETTERS[Math.random() * LETTERS.length | 0];
    return c === c.toUpperCase() ? r.toUpperCase() : r;
  });
  nodes.forEach((n) => { n._orig = n.nodeValue; n.nodeValue = scramble(n._orig); });

  document.body.classList.add('is-veiled');
  veil.hidden = false;
  // las letras no paran quietas mientras dura el hechizo
  const jitter = setInterval(() => {
    for (let i = 0; i < 14; i++) { const n = nodes[Math.random() * nodes.length | 0]; n.nodeValue = scramble(n._orig); }
  }, 120);

  function settle(node, ms) {
    const orig = node._orig, len = orig.length, t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / ms), fixed = Math.floor(len * k);
      let out = orig.slice(0, fixed);
      for (let i = fixed; i < len; i++) out += isLetter.test(orig[i]) ? LETTERS[Math.random() * LETTERS.length | 0] : orig[i];
      node.nodeValue = out;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  let cast = false;
  function revelio(x, y) {
    if (cast) return;
    cast = true;
    clearInterval(jitter);
    try { sessionStorage.setItem('2toxic-revelio', '1'); } catch (e) { /* nada */ }

    const word = document.createElement('div');
    word.className = 'spell-word'; word.textContent = '¡Revelio!';
    word.style.left = x + 'px'; word.style.top = y + 'px';
    document.body.appendChild(word);
    setTimeout(() => word.remove(), 1500);
    if (window.wandBurst) window.wandBurst(x, y, 90);
    if (typeof Sonido !== 'undefined') Sonido.revelio();

    veil.classList.add('is-gone');
    document.body.classList.remove('is-veiled');
    setTimeout(() => { veil.hidden = true; }, 900);

    // cada trozo de texto se ordena según lo lejos que esté del punto del hechizo
    const range = document.createRange();
    nodes.forEach((n) => {
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      const d = r.width ? Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) : 0;
      setTimeout(() => settle(n, 380), Math.min(1600, d * 1.1));
    });
  }

  veil.addEventListener('click', (e) => {
    if (e.target.closest('.veil__skip')) {
      cast = true; clearInterval(jitter);
      try { sessionStorage.setItem('2toxic-revelio', '1'); } catch (x) { /* nada */ }
      nodes.forEach((n) => { n.nodeValue = n._orig; });
      document.body.classList.remove('is-veiled'); veil.hidden = true;
      return;
    }
    revelio(e.clientX, e.clientY);
  });
  // con teclado: el botón Revelio responde a Intro y Espacio (clic sin coordenadas)
  veil.querySelector('.veil__spell').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const b = e.currentTarget.getBoundingClientRect();
      revelio(b.left + b.width / 2, b.top + b.height / 2);
    }
  });
})();
