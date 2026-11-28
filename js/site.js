/* =========================================================
   2TOXIC · común a todas las páginas
   ========================================================= */

/* CAMBIA: tu invitación de Discord. Se aplica a todos los enlaces con data-discord. */
const DISCORD_URL = 'https://discord.com/invite/V8RfXCKj9a';

(function () {
  document.querySelectorAll('[data-discord]').forEach((a) => { a.href = DISCORD_URL; });
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // enlace activo del menú
  const page = document.body.dataset.page;
  document.querySelectorAll('.nav__links a').forEach((a) => {
    if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
  });

  // menú móvil
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  if (nav && burger) {
    burger.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', String(nav.classList.toggle('is-open')));
    });
  }
})();

/* En la demostración (?demo) los enlaces internos siguen en modo demo */
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || !new URLSearchParams(location.search).has('demo')) return;
  const u = new URL(a.getAttribute('href'), location.href);
  if (u.origin === location.origin && /\.html$/.test(u.pathname) && !u.searchParams.has('demo')) { u.searchParams.set('demo', ''); a.href = u.href; }
}, true);
