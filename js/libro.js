/* =========================================================
   La Gaceta como libro: pasar página de verdad
   ---------------------------------------------------------
   Hacia delante: la esquina de abajo a la derecha se levanta y
   la hoja se dobla sobre sí misma hasta pasar al otro lado.
   Se ve el reverso del papel (con su sombreado) y la sombra
   que proyecta sobre la página de debajo.
   Hacia atrás: la hoja vuelve desde la izquierda y se posa.
   Cómo se dibuja: la línea del pliegue es la mediatriz entre la
   esquina y el punto al que se lleva. La parte de la página que
   queda a un lado se recorta (clip-path) y la otra se refleja
   sobre el pliegue y se pinta como reverso (SVG).
   Además: «anterior / siguiente» al pie de cada página y dos
   botones flotantes (subir y elegir sección).
   ========================================================= */
(function () {
  const book = document.getElementById('book');
  if (!book) return;
  const NS = 'http://www.w3.org/2000/svg';
  const tabs = [...document.querySelectorAll('.sections [role="tab"]')];
  const pages = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const nombres = tabs.map((t) => t.textContent.trim());
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ?lento=5 en la dirección: pasa las páginas 5 veces más despacio (para revisarlo)
  const LENTO = Math.min(20, Math.max(1, Number(new URLSearchParams(location.search).get('lento')) || 1));
  let actual = 0, ocupado = false, pendiente = null;

  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

  function marcar(i) { tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; }); }
  function mostrar(i) {
    pages.forEach((p, j) => { p.hidden = j !== i; });
    actual = i; marcar(i);
    if (window.gacetaFotos) window.gacetaFotos();
  }

  /* ---------- copia de una página (sin vídeos ni ids repetidos) ---------- */
  function copia(page) {
    const c = page.cloneNode(true);
    c.hidden = false; c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    c.querySelectorAll('iframe, .living__player').forEach((e) => e.remove());
    return c;
  }

  /* ---------- geometría ---------- */
  // recorta un polígono por el semiplano (X - M)·n <= 0  (signo = 1) o >= 0 (signo = -1)
  function recortar(poly, M, n, signo) {
    const lado = (p) => signo * ((p[0] - M[0]) * n[0] + (p[1] - M[1]) * n[1]);
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], la = lado(a), lb = lado(b);
      if (la <= 0) out.push(a);
      if ((la < 0 && lb > 0) || (la > 0 && lb < 0)) { const k = la / (la - lb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    }
    return out;
  }
  const reflejar = (p, M, n) => { const d = 2 * ((p[0] - M[0]) * n[0] + (p[1] - M[1]) * n[1]); return [p[0] - d * n[0], p[1] - d * n[1]]; };
  const pts = (poly, dx = 0) => poly.map((p) => `${(p[0] + dx).toFixed(1)},${p[1].toFixed(1)}`).join(' ');

  /* ---------- una hoja que se dobla ---------- */
  function hoja(page, W, H) {
    const wrap = document.createElement('div');
    wrap.className = 'peel';
    wrap.style.width = W + 'px'; wrap.style.height = H + 'px';
    const front = document.createElement('div'); front.className = 'peel__front';
    const dentro = copia(page); dentro.classList.add('peel__content'); dentro.style.width = W + 'px';
    front.appendChild(dentro);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'peel__svg');
    svg.setAttribute('width', String(2 * W)); svg.setAttribute('height', String(H));
    svg.style.left = -W + 'px';
    const id = 'pg' + Math.random().toString(36).slice(2, 7);
    svg.innerHTML = `
      <defs>
        <linearGradient id="${id}f" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#bfae86"/><stop offset=".18" stop-color="#e2d4b2"/><stop offset=".55" stop-color="#f1e7cd"/><stop offset="1" stop-color="#e6d8b6"/></linearGradient>
        <linearGradient id="${id}u" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#140c04" stop-opacity=".5"/><stop offset="1" stop-color="#140c04" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}o" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#140c04" stop-opacity=".28"/><stop offset="1" stop-color="#140c04" stop-opacity="0"/></linearGradient>
        <filter id="${id}d" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="-3" dy="5" stdDeviation="7" flood-color="#140c04" flood-opacity=".35"/></filter>
      </defs>
      <polygon class="peel__under" fill="url(#${id}u)"/>
      <polygon class="peel__over" fill="url(#${id}o)"/>
      <polygon class="peel__flap" fill="url(#${id}f)" filter="url(#${id}d)"/>
      <polyline class="peel__edge" fill="none" stroke="#fffaf0" stroke-opacity=".55" stroke-width="1.2"/>`;
    wrap.append(front, svg);
    return {
      wrap, front, W, H,
      under: svg.querySelector('.peel__under'), over: svg.querySelector('.peel__over'), flap: svg.querySelector('.peel__flap'), edge: svg.querySelector('.peel__edge'),
      gf: svg.querySelector(`#${id}f`), gu: svg.querySelector(`#${id}u`), go: svg.querySelector(`#${id}o`),
    };
  }

  // e = 0: página plana · e = 1: página pasada del todo a la izquierda
  function pintar(h, e) {
    const { W, H } = h;
    const rect = [[0, 0], [W, 0], [W, H], [0, H]];
    if (e <= 0.001) { h.front.style.clipPath = 'none'; [h.under, h.over, h.flap].forEach((p) => p.setAttribute('points', '')); h.edge.setAttribute('points', ''); h.wrap.style.opacity = '1'; return; }
    const lift = Math.min(H * 0.42, 260);
    const P = [W - 2 * W * e, H - lift * Math.pow(Math.sin(Math.PI * Math.min(1, e * 1.05)), 0.85)];
    const C = [W, H];
    const M = [(C[0] + P[0]) / 2, (C[1] + P[1]) / 2];
    let n = [C[0] - M[0], C[1] - M[1]]; const len = Math.hypot(n[0], n[1]) || 1; n = [n[0] / len, n[1] / len];
    const visible = recortar(rect, M, n, 1);       // lo que sigue plano
    const levantado = recortar(rect, M, n, -1);    // lo que se ha levantado (deja ver la siguiente)
    const solapa = levantado.map((p) => reflejar(p, M, n));
    h.front.style.clipPath = visible.length > 2 ? `polygon(${visible.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
    h.under.setAttribute('points', pts(levantado, W));
    h.flap.setAttribute('points', pts(solapa, W));
    // el pliegue: los dos puntos comunes entre lo plano y lo levantado
    const pliegue = levantado.filter((p) => Math.abs((p[0] - M[0]) * n[0] + (p[1] - M[1]) * n[1]) < 0.5);
    h.edge.setAttribute('points', pts(pliegue, W));
    // sombra que cae sobre la página plana, por delante de la solapa
    const ancho = Math.min(70, 10 + len * 0.35);
    const sombra = recortar(recortar(rect, M, n, 1), [M[0] - n[0] * ancho, M[1] - n[1] * ancho], n, -1);
    h.over.setAttribute('points', pts(sombra, W));
    const set = (g, a, b) => { g.setAttribute('x1', a[0] + W); g.setAttribute('y1', a[1]); g.setAttribute('x2', b[0] + W); g.setAttribute('y2', b[1]); };
    set(h.gf, M, P);                                              // reverso: oscuro en el pliegue, claro en la punta
    set(h.gu, M, [M[0] + n[0] * Math.min(140, len), M[1] + n[1] * Math.min(140, len)]); // página de debajo
    set(h.go, M, [M[0] - n[0] * ancho, M[1] - n[1] * ancho]);    // sombra sobre la plana
    h.wrap.style.opacity = e > 0.86 ? String(Math.max(0, 1 - (e - 0.86) / 0.14)) : '1';
  }

  function animar(h, desde, hasta, dur) {
    return new Promise((ok) => {
      const t0 = performance.now();
      (function frame(now) {
        const p = Math.min(1, (now - t0) / dur);
        pintar(h, desde + (hasta - desde) * ease(p));
        if (p < 1) requestAnimationFrame(frame); else ok();
      })(t0);
    });
  }

  /* ---------- ir a una sección ---------- */
  async function irA(destino) {
    if (destino === actual || destino < 0 || destino >= pages.length) return;
    if (ocupado) { pendiente = destino; return; }
    history.replaceState(null, '', '#' + pages[destino].id);
    if (reduced) { mostrar(destino); subirAlLibro('auto'); return; }
    ocupado = true;
    await subirAlLibro('smooth');

    const navH = (document.getElementById('nav') || { offsetHeight: 0 }).offsetHeight;
    const W = book.clientWidth;
    const adelante = destino > actual;
    const recorrido = [];
    if (adelante) for (let i = actual; i < destino; i++) recorrido.push(i);
    else for (let i = actual - 1; i >= destino; i--) recorrido.push(i);
    const dur = (recorrido.length > 1 ? 620 : 950) * LENTO, solape = 0.45;
    const alto = (i) => Math.max(240, Math.min(pages[i].offsetHeight || innerHeight, innerHeight - navH - 20));
    book.classList.add('is-turning');

    for (let k = 0; k < recorrido.length; k++) {
      const idx = recorrido[k];
      const h = hoja(pages[idx], W, adelante ? alto(actual) : alto(idx));
      h.wrap.style.zIndex = String(adelante ? 100 - k : 100 + k); // la hoja de encima, encima
      if (adelante) {
        pintar(h, 0); book.appendChild(h.wrap);
        mostrar(idx + 1);                 // la página siguiente ya espera debajo
        if (typeof Sonido !== 'undefined') Sonido.pagina(k ? 0.8 : 1);
        const fin = animar(h, 0, 1, dur);
        if (k < recorrido.length - 1) await new Promise((r) => setTimeout(r, dur * solape)); else await fin;
        fin.then(() => h.wrap.remove());
      } else {
        pintar(h, 1); h.wrap.style.opacity = '0'; book.appendChild(h.wrap);
        if (typeof Sonido !== 'undefined') Sonido.pagina(k ? 0.8 : 1);
        await animar(h, 1, 0, dur);
        mostrar(idx);
        h.wrap.remove();
      }
    }
    book.querySelectorAll('.peel').forEach((p) => p.remove());
    book.classList.remove('is-turning');
    ocupado = false;
    if (pendiente != null && pendiente !== actual) { const p = pendiente; pendiente = null; irA(p); } else pendiente = null;
  }

  // sube hasta el principio del libro con una animación propia (más fiable que el scroll suave del navegador)
  function subirAlLibro(comportamiento) {
    const navH = (document.getElementById('nav') || { offsetHeight: 0 }).offsetHeight;
    const y0 = scrollY, y = Math.max(0, book.getBoundingClientRect().top + scrollY - navH - 12);
    if (Math.abs(y0 - y) < 30) return Promise.resolve();
    if (comportamiento !== 'smooth') { scrollTo(0, y); return Promise.resolve(); }
    const dur = Math.min(650, 220 + Math.abs(y0 - y) / 5);
    return new Promise((ok) => {
      const t0 = performance.now();
      (function paso(now) {
        const p = Math.min(1, (now - t0) / dur);
        scrollTo(0, y0 + (y - y0) * ease(p));
        if (p < 1) requestAnimationFrame(paso); else ok();
      })(t0);
    });
  }

  /* ---------- índice, teclado y enlaces ---------- */
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => irA(i));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = (i + d + tabs.length) % tabs.length;
      tabs[n].focus(); irA(n);
    });
  });
  addEventListener('hashchange', () => { const i = pages.findIndex((p) => '#' + p.id === location.hash); if (i >= 0) irA(i); });

  /* ---------- «anterior / siguiente» al pie de cada página ---------- */
  pages.forEach((p, i) => {
    const f = p.querySelector('.folio'); if (!f) return;
    const nav = document.createElement('nav');
    nav.className = 'folio'; nav.setAttribute('aria-label', 'Pasar página');
    const prev = i > 0 ? `<button type="button" class="folio__btn" data-ir="${i - 1}">← ${nombres[i - 1]}</button>` : '<span></span>';
    const next = i < pages.length - 1 ? `<button type="button" class="folio__btn folio__btn--next" data-ir="${i + 1}">${nombres[i + 1]} →</button>` : '<span></span>';
    nav.innerHTML = `${prev}<span class="folio__n">${f.textContent}</span>${next}`;
    f.replaceWith(nav);
  });
  book.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) irA(Number(b.dataset.ir)); });

  /* ---------- botones flotantes: subir y secciones ---------- */
  const fab = document.createElement('div');
  fab.className = 'fab';
  fab.innerHTML = `
    <div class="fab__menu" id="fabMenu" hidden>${nombres.map((n, i) => `<button type="button" data-sec="${i}">${n}</button>`).join('')}<a href="alpha.html">Alpha →</a></div>
    <button type="button" class="fab__btn" id="fabSec" aria-expanded="false" aria-controls="fabMenu" title="Secciones"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Secciones</span></button>
    <button type="button" class="fab__btn" id="fabUp" title="Subir"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Subir</span></button>`;
  document.body.appendChild(fab);
  const menu = fab.querySelector('#fabMenu'), secBtn = fab.querySelector('#fabSec');
  const cerrarMenu = () => { menu.hidden = true; secBtn.setAttribute('aria-expanded', 'false'); };
  secBtn.addEventListener('click', () => { menu.hidden = !menu.hidden; secBtn.setAttribute('aria-expanded', String(!menu.hidden)); });
  menu.addEventListener('click', (e) => { const b = e.target.closest('[data-sec]'); if (b) { cerrarMenu(); irA(Number(b.dataset.sec)); } });
  fab.querySelector('#fabUp').addEventListener('click', () => { cerrarMenu(); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
  document.addEventListener('click', (e) => { if (!fab.contains(e.target)) cerrarMenu(); });
  const indice = document.querySelector('.sections');
  const ver = () => fab.classList.toggle('is-on', indice.getBoundingClientRect().bottom < 0);
  addEventListener('scroll', ver, { passive: true }); ver();

  const inicial = Math.max(0, pages.findIndex((p) => '#' + p.id === location.hash));
  mostrar(inicial);

  // ?pliegue=0.35 → deja la primera página congelada a medio pasar (solo para revisar el dibujo)
  const congelar = Number(new URLSearchParams(location.search).get('pliegue'));
  if (congelar > 0 && congelar < 1 && pages.length > 1) {
    const navH = (document.getElementById('nav') || { offsetHeight: 0 }).offsetHeight;
    const h = hoja(pages[0], book.clientWidth, Math.max(240, Math.min(pages[0].offsetHeight, innerHeight - navH - 20)));
    book.appendChild(h.wrap); mostrar(1); pintar(h, congelar);
  }
})();
