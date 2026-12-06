/* =========================================================
   Idioma de la portada y de las páginas para todos (ES / EN)
   ---------------------------------------------------------
   · Detecta el idioma del navegador la primera vez (español si
     alguno de sus idiomas es español; si no, inglés) y recuerda
     lo que elija la persona.
   · Solo traduce las páginas que cargan este archivo: la portada
     el expediente del juego propio y la comunidad. Los proyectos en español
     (2Toxic RP, Alpha, Admisión, Espejo…) son solo en español.
   · Una página con data-lang-fijo="en" (GTA 6 Metaverse) va
     siempre en inglés y no enseña el selector.
   · El texto en español es el que ya está en el HTML; aquí solo
     está el inglés, por clave (data-i18n).
   ========================================================= */
(function () {
  const CLAVE = '2toxic-lang';
  const EN = {
    // portada
    titulo: 'A different community.<br><span>Zero toxicity.</span>',
    linea: 'We are 2Toxic: a groundbreaking community, eager to innovate in everything we do and far from any toxicity. The name is a joke: we aim for the exact opposite.',
    ctaProyectos: 'See our projects',
    ctaComunidad: 'The community',
    navProyectos: 'Projects',
    navComunidad: 'Community',
    proyectos: 'Our projects',
    grpEs: 'Spanish only',
    grpEn: 'International · in English',
    grpTodos: 'For everyone',
    rpSub: 'Hogwarts Legacy roleplay server (in Spanish)',
    rpCta: 'Cast Revelio →',
    mvSub: 'International metaverse · work in progress',
    mvCta: 'See the project →',
    pjNombre: 'Project',
    pjSub: 'Our own game, in development',
    pjCta: 'Open the file →',
    v1: '<b>A different community</b><span>We break with the usual in every project.</span>',
    v2: '<b>Zero toxicity</b><span>Respect in and out of character.</span>',
    v3: '<b>Quality over speed</b><span>Better late and polished.</span>',
    v4: '<b>Eager to innovate</b><span>We try what nobody has tried.</span>',
    v5: '<b>Transparency</b><span>What we do, when and why.</span>',
    // expediente del juego propio
    dTop1: '2Toxic · File P-02',
    dTop2: 'Copy 1 of 1',
    dTop3: 'Do not remove from the room',
    dP1: 'This file describes 2Toxic\'s project for everyone: our own video game, built from scratch by the team. Its name, genre and reveal date are <span class="x">████████████████</span> and will not be made public until <span class="x">████ ███████ ██████ ███</span>.',
    dP2: 'Please do not ask about <span class="x">███████</span> on Discord. <span class="x">██ ████████ ███████████ ████ ██ ████████</span>.',
    dNombre: 'Name', dGenero: 'Genre', dMotor: 'Engine', dPlat: 'Platforms', dEstudio: 'Studio', dEstado: 'Status', dEnDes: 'In development', dPres: 'Reveal',
    dSello: 'CLASSIFIED',
    sello: 'Classified',
    dRetirada: 'Image removed',
    dFirma: 'Signed: <span class="x">██████████</span>, 2Toxic management.',
    dDespues: 'The first reveal will be on Discord.',
    dAvisad: 'Notify me',
    // comunidad
    cTitulo: 'Commu<i>n</i>ity',
    cLead: 'This is where everything is told first: progress, news and what happens in each project.',
    cDiscords: 'One Discord per project',
    cRp: 'The roleplay server\'s Discord: announcements, the Alpha and everyday life. Spanish only.',
    cUnirme: 'Join',
    cMv: 'It will have its own Discord, in English. We\'ll announce it here.',
    cPronto: 'Coming soon',
    cTiktok: 'On TikTok',
    cTiktokP: 'Development diaries of our projects. Tap one to watch it here.',
    cRedes: 'Social media',
    cRedesP: 'Follow us wherever you like.',
    // pie
    legal: '2Toxic\'s projects are non-profit fan projects. They are not affiliated with or endorsed by Warner Bros. Games, Avalanche Software, Wizarding World, Rockstar Games or Take-Two Interactive. All trademarks belong to their owners.'
  };
  const fijo = document.body.dataset.langFijo;
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } };
  const guardar = (v) => { try { localStorage.setItem(CLAVE, v); } catch (e) { /* sin almacenamiento */ } };
  function detectar() {
    const g = leer(); if (g === 'es' || g === 'en') return g;
    const l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es'];
    return l.some((x) => /^es\b/i.test(x)) ? 'es' : 'en';
  }

  const nodos = [...document.querySelectorAll('[data-i18n]')];
  nodos.forEach((n) => { n.dataset.es = n.innerHTML; });

  function aplicar(lang) {
    document.documentElement.lang = lang;
    nodos.forEach((n) => {
      const en = EN[n.dataset.i18n];
      n.innerHTML = lang === 'en' && en ? en : n.dataset.es;
    });
    // lo que solo interesa a quien habla español (p. ej. la Alpha de 2Toxic RP)
    document.querySelectorAll('.solo-es').forEach((n) => { n.hidden = lang !== 'es'; });
    document.querySelectorAll('.lang-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }

  if (fijo) { aplicar(fijo); return; }

  // selector en la barra de arriba
  const nav = document.querySelector('.nav');
  if (nav) {
    const sw = document.createElement('div');
    sw.className = 'lang-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'Idioma / Language');
    sw.innerHTML = '<button type="button" data-lang="es" lang="es" title="Español">ES</button><button type="button" data-lang="en" lang="en" title="English">EN</button>';
    // antes del primer botón de la barra (Mi Espejo / Discord), siempre un hijo directo de la barra
    const antes = [...nav.children].find((c) => c.matches('.btn, [data-discord], .nav__burger')) || null;
    nav.insertBefore(sw, antes);
    sw.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]'); if (!b) return;
      guardar(b.dataset.lang); aplicar(b.dataset.lang);
    });
  }
  aplicar(detectar());
})();
