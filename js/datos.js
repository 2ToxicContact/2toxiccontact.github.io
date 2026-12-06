/* =========================================================
   Datos del Espejo y del panel de gestión
   ---------------------------------------------------------
   Dos modos:
   · DEMOSTRACIÓN (por defecto): todo se guarda en el navegador
     de quien la usa. Sirve para enseñar y probar la web.
   · SUPABASE: cuentas con Discord y datos compartidos de verdad.
     Rellena ESPEJO_CONFIG y ejecuta supabase/esquema.sql.
   Las páginas solo usan el objeto Datos, así que cambiar de
   modo no obliga a tocar nada más.
   ========================================================= */

/* CAMBIA: datos de tu proyecto de Supabase (Project Settings → API). Vacío = demostración. */
const ESPEJO_CONFIG = {
  supabaseUrl: 'https://nofldkjyecwdgrnskpmr.supabase.co',
  // clave «publishable»: está hecha para ir dentro de la web (la protegen las políticas RLS)
  supabaseAnonKey: 'sb_publishable_-i_VkZBDGxwlfRvVPTlO2w_1eBLasDb'
};

/* CAMBIA: fase del servidor. 'antes' = antes de la Alpha · 'alpha' · 'abierto'.
   Antes de la Alpha, las apps sociales del Espejo están cerradas (el staff puede verlas). */
const ESPEJO_FASE = 'antes';

/* Personalización del perfil. origen: gratis · apoyo (donaciones) · juego (se consigue jugando) · evento */
const COSMETICOS = [
  { id: 'm-sencillo', tipo: 'marco', nombre: 'Sencillo', origen: 'gratis' },
  { id: 'm-laton', tipo: 'marco', nombre: 'Latón', origen: 'gratis' },
  { id: 'm-plata', tipo: 'marco', nombre: 'Plata labrada', origen: 'juego', como: 'Consigue tu primer cromo de rana de chocolate' },
  { id: 'm-veneno', tipo: 'marco', nombre: 'Veneno', origen: 'apoyo', como: 'Apoyando al servidor' },
  { id: 'm-fundador', tipo: 'marco', nombre: 'Fundador', origen: 'apoyo', como: 'Pack de fundador' },
  { id: 'm-ceniza', tipo: 'marco', nombre: 'Ceniza', origen: 'evento', como: 'Evento especial' },
  { id: 'f-noche', tipo: 'fondo', nombre: 'Noche', origen: 'gratis' },
  { id: 'f-pergamino', tipo: 'fondo', nombre: 'Pergamino', origen: 'gratis' },
  { id: 'f-lago', tipo: 'fondo', nombre: 'Lago Negro', origen: 'juego', como: 'Pesca en el lago por primera vez' },
  { id: 'f-aurora', tipo: 'fondo', nombre: 'Aurora', origen: 'apoyo', como: 'Apoyando al servidor' },
  { id: 'f-velo', tipo: 'fondo', nombre: 'El Velo', origen: 'evento', como: 'Evento especial' },
  { id: 'c-tinta', tipo: 'color', nombre: 'Tinta', origen: 'gratis' },
  { id: 'c-oro', tipo: 'color', nombre: 'Oro', origen: 'juego', como: 'Llega al nivel 10' },
  { id: 'c-esmeralda', tipo: 'color', nombre: 'Esmeralda', origen: 'apoyo', como: 'Apoyando al servidor' },
  { id: 'c-iris', tipo: 'color', nombre: 'Iridiscente', origen: 'apoyo', como: 'Pack de fundador' },
  { id: 't-primer', tipo: 'titulo', nombre: 'Alumno de primer curso', origen: 'gratis' },
  { id: 't-pociones', tipo: 'titulo', nombre: 'Aprendiz de pociones', origen: 'juego', como: 'Elabora tu primera poción' },
  { id: 't-mecenas', tipo: 'titulo', nombre: 'Mecenas del castillo', origen: 'apoyo', como: 'Apoyando al servidor' },
  { id: 't-alpha', tipo: 'titulo', nombre: 'Superviviente de la Alpha', origen: 'evento', como: 'Jugar en la Alpha' },
  { id: 'i-alpha', tipo: 'insignia', nombre: 'Alpha', origen: 'evento', como: 'Jugar en la Alpha' },
  { id: 'i-fundador', tipo: 'insignia', nombre: 'Fundador', origen: 'apoyo', como: 'Pack de fundador' },
  { id: 'i-cromos', tipo: 'insignia', nombre: 'Coleccionista', origen: 'juego', como: 'Reúne 50 cromos' },
  { id: 'i-duelo', tipo: 'insignia', nombre: 'Duelista', origen: 'juego', como: 'Gana 10 duelos' }
];

/* Preguntas del examen de whitelist (tipo test, sacadas de la normativa publicada).
   Con Supabase, las preguntas de verdad van en la tabla examen_preguntas y esta lista no se usa
   (así nadie puede ver las respuestas mirando el código de la web). */
const EXAMEN = {
  aprobado: 100,         // porcentaje mínimo para aprobar: hay que acertarlas todas
  esperaHoras: 24,       // tiempo para repetir si se suspende
  preguntas: [
    {"id": 1, "pregunta": "¿Qué es el metagaming (MG)?", "opciones": ["Intentar «ganar» siempre cualquier escena", "Ausentarse un momento del teclado", "Matar de forma permanente a otro personaje", "Usar en el rol información que su personaje no conoce, obtenida fuera del juego o por chats"], "correcta": 3},
    {"id": 2, "pregunta": "¿Qué es el powergaming (PG)?", "opciones": ["Intentar «ganar» siempre las escenas a costa de la diversión y el rol de los demás", "Rolear con un modulador de voz", "Hablar en Discord sobre el parche del juego", "Repetir un rol que salió mal"], "correcta": 0},
    {"id": 3, "pregunta": "Su personaje cae inconsciente tras un duelo y tendrá que ser sanado. ¿Cómo se llama esto?", "opciones": ["CK", "MG", "PK", "AFK"], "correcta": 2},
    {"id": 4, "pregunta": "¿Qué hace falta para matar de forma permanente (CK) a otro personaje?", "opciones": ["Que los dos jugadores estén de acuerdo", "Basta con ganar un duelo", "Que el personaje tenga más de 30 años", "Un rol de larga duración y la aprobación previa del staff, con pruebas en vídeo"], "correcta": 3},
    {"id": 5, "pregunta": "¿Cómo se considera todo lo que ocurre en el Espejo de Comunicación?", "opciones": ["IC solo en las llamadas", "Siempre IC: perfiles, publicaciones, historias, lechuzas y todo lo demás forman parte del rol", "Un canal OOC para hablar del servidor", "OOC, salvo las lechuzas"], "correcta": 1},
    {"id": 6, "pregunta": "¿Qué edad pueden tener los personajes?", "opciones": ["Exactamente 18 años", "Cualquier edad, también menores", "18 años o más: se permiten despertares tardíos si encajan con su historia", "Entre 16 y 25 años"], "correcta": 2},
    {"id": 7, "pregunta": "¿Se pueden pactar roles entre jugadores (acordar de antemano lo que va a pasar)?", "opciones": ["Sí, si los dos están de acuerdo", "Solo los duelos de exhibición", "Sí, con permiso de algún miembro del staff que sea amigo", "No: cualquier rol pactado está prohibido"], "correcta": 3},
    {"id": 8, "pregunta": "Un rol ha salido mal para su personaje. ¿Se puede repetir o hacer un rollback?", "opciones": ["No: solo el staff puede hacerlo, y únicamente si se ha incumplido la normativa", "Sí, si el otro jugador acepta", "Sí, con un Obliviate", "Sí, desconectándose antes de que termine"], "correcta": 0},
    {"id": 9, "pregunta": "Le atacan y, para librarse, su personaje se desaparece o usted se desconecta. ¿Qué es?", "opciones": ["Una estrategia válida", "Evasión de rol: está prohibido", "Powergaming permitido", "Solo está mal si le pillan"], "correcta": 1},
    {"id": 10, "pregunta": "¿Qué hace falta para empezar un duelo?", "opciones": ["Basta con querer pelear", "Pedir permiso al staff cada vez", "Un motivo y un rol previo que lo justifiquen", "Solo se puede en el club de duelo"], "correcta": 2},
    {"id": 11, "pregunta": "¿Qué hace falta para usar la maldición Imperius o un Obliviate sobre otro personaje?", "opciones": ["Nada, se puede siempre", "Está prohibido", "Permiso del staff", "Permiso del jugador afectado"], "correcta": 3},
    {"id": 12, "pregunta": "¿Cuándo se puede usar la maldición asesina (Avada Kedavra)?", "opciones": ["Solo con permiso del staff", "Nunca, está prohibida", "Libremente en un duelo", "Solo con permiso del otro jugador"], "correcta": 0},
    {"id": 13, "pregunta": "Va a herir a otro personaje sin amputarle nada. ¿Qué debe hacer?", "opciones": ["Pedir permiso al staff", "No necesita permiso, pero debe avisar antes por privado al jugador afectado", "Nada: las heridas están prohibidas", "Nada: no hace falta avisar a nadie"], "correcta": 1},
    {"id": 14, "pregunta": "¿Qué nombre puede tener su personaje?", "opciones": ["El de un personaje secundario de la saga", "Uno con apellido de la saga, si el nombre es inventado", "Ninguno de un personaje famoso, conocido o ficticio, ni con nombres o apellidos de la saga", "Cualquiera"], "correcta": 2},
    {"id": 15, "pregunta": "Su personaje no quiere ser reconocido. ¿Qué tiene que hacer?", "opciones": ["Basta con decir OOC que no es él", "Nada: nadie puede reconocer a nadie", "Solo puede ocultarse con poción multijugos", "Esforzarse por ocultarse: cambiar de ropa, taparse el rostro y cambiar la voz"], "correcta": 3},
    {"id": 16, "pregunta": "¿Se puede usar un modulador de voz?", "opciones": ["Sí, si no es exagerado; los modulados troll se sancionan", "No, está prohibido", "Es obligatorio", "Solo el staff"], "correcta": 0},
    {"id": 17, "pregunta": "Usar escobas, monturas o la Sala de los Menesteres de formas que el juego permite pero el rol no justifica es…", "opciones": ["Válido si le beneficia", "Abuso de mecánicas: está prohibido", "Solo está prohibido en los duelos", "Válido fuera de Hogwarts"], "correcta": 1},
    {"id": 18, "pregunta": "Decir en el rol «Merlín me ha teletransportado» para justificar un reinicio es…", "opciones": ["Una frase de rol válida", "Válido si es gracioso", "Un término «pseudo IC» para hablar de cosas OOC: no está permitido", "Válido si lo dice el staff"], "correcta": 2},
    {"id": 19, "pregunta": "¿Cuándo puede escribir por privado en Discord a otro usuario?", "opciones": ["Siempre", "Solo para hablar de rol", "Solo si están en la misma casa", "Solo con su permiso"], "correcta": 3},
    {"id": 20, "pregunta": "¿Cómo son los reportes en el Discord?", "opciones": ["Públicos, por transparencia; el resto de tickets son privados", "Privados", "Se hacen por mensaje privado al staff", "No hay reportes"], "correcta": 0},
    {"id": 21, "pregunta": "¿Tiene el staff personajes intocables?", "opciones": ["Sí, para guiar el rol", "No: dentro del rol es un jugador más y solo actúa como staff fuera del rol", "Sí, pero solo los profesores", "Sí, y pueden saltarse la normativa"], "correcta": 1},
    {"id": 22, "pregunta": "Su personaje se enfrenta con hostilidad a varios enemigos estando en clara inferioridad, como si no valorara su vida. ¿Qué puede pasar?", "opciones": ["Nada", "Solo un aviso OOC", "Puede acabar en muerte permanente (CK)", "Gana puntos para su casa"], "correcta": 2},
    {"id": 23, "pregunta": "Los sanadores fijan un tiempo de recuperación para las heridas de su personaje. ¿Qué tiene que hacer?", "opciones": ["Puede ignorarlo", "Cumplirlo solo si le parece justo", "Cumplirlo solo dentro del castillo", "Está obligado a rolearlo"], "correcta": 3},
    {"id": 24, "pregunta": "Burlarse OOC por el chat de voz IC de una caída o una herida…", "opciones": ["Está prohibido: es evasión interpretativa", "Está permitido si es gracioso", "Está permitido en los roles troll", "Solo está prohibido con el staff"], "correcta": 0},
    {"id": 25, "pregunta": "¿Qué roles sensibles se permiten?", "opciones": ["Ninguno", "Todos, incluidas las artes oscuras, salvo los de abusos sexuales o similares, que ninguna magia puede forzar", "Todos, sin ninguna excepción", "Solo los que se fuerzan con un Imperius"], "correcta": 1}
  ]
};

/* CAMBIA: apellidos del canon que no se permiten en las fichas */
const APELLIDOS_CANON = ['potter', 'weasley', 'granger', 'malfoy', 'black', 'lestrange', 'dumbledore', 'snape', 'lupin', 'longbottom', 'lovegood', 'riddle', 'gaunt', 'grindelwald', 'sallow', 'fig', 'ollivander', 'hagrid', 'mcgonagall', 'scamander', 'diggory', 'crouch', 'pettigrew', 'tonks', 'delacour', 'krum'];

/* Las cuatro casas. El orden de preferencia lo pone cada jugador en su ficha. */
const CASAS = ['Gryffindor', 'Hufflepuff', 'Ravenclaw', 'Slytherin'];

/* Casas equilibradas: una casa está «llena» cuando tiene «margen» alumnos más que la más vacía
   (alumnos = fichas aprobadas + fichas en revisión que ya tienen esa casa prevista).
   El margen es el mayor entre el ajuste del staff (3 por defecto) y el 10 % de la media. */
function equilibrar(base, margenAjuste) {
  const totales = base.map((c) => c.aprobadas + c.en_revision);
  const minimo = Math.min(...totales), media = totales.reduce((s, x) => s + x, 0) / (totales.length || 1);
  const margen = Math.max(margenAjuste || 3, Math.ceil(media * 0.1));
  return base.map((c, i) => ({ ...c, total: totales[i], llena: totales[i] >= minimo + margen, margen }));
}
/* La casa que le toca: la primera de su lista que no esté llena. */
function casaSugerida(prioridad, casas) {
  const info = Object.fromEntries(casas.map((c) => [c.nombre, c]));
  const libre = (prioridad || []).find((n) => info[n] && !info[n].llena);
  if (libre) return { casa: libre, motivo: libre === prioridad[0] ? 'Su primera opción' : `Su ${prioridad.indexOf(libre) + 1}.ª opción: las anteriores están llenas` };
  const vacia = casas.slice().sort((a, b) => a.total - b.total)[0];
  return { casa: vacia ? vacia.nombre : (prioridad || [])[0], motivo: 'La casa más vacía' };
}

const Datos = (() => {
  // ?demo en la dirección fuerza la demostración (para enseñar o probar sin tocar los datos reales)
  const conectado = !!(ESPEJO_CONFIG.supabaseUrl && ESPEJO_CONFIG.supabaseAnonKey) && !new URLSearchParams(location.search).has('demo');
  const uid = () => Math.random().toString(36).slice(2, 10);
  const ahora = () => new Date().toISOString();
  const papeletas = (lista, d) => 1 + lista.filter((x) => x.invitado_por === d).length;

  /* =======================================================
     MODO DEMOSTRACIÓN
     ======================================================= */
  const KEY = '2toxic-espejo-demo';
  let db = null;
  function semilla() {
    const casasDemo = ['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff', 'Gryffindor'];
    const p = (id, nombre, edad, bio, color) => ({ id, perfil_id: 'demo-' + id, nombre, edad, bio, color, estado: 'aprobada', casa: casasDemo[Number(id.slice(1)) - 1] });
    const hace = (min) => new Date(Date.now() - min * 60000).toISOString();
    return {
      yo: null,
      personajes: [
        p('c1', 'Elena Brightwood', 19, 'Pociones, té muy cargado y paseos por el lago.', '#7d1a28'),
        p('c2', 'Tomás Weaver', 21, 'Guardián suplente. Siempre llega tarde a Encantamientos.', '#1d4a2a'),
        p('c3', 'Iris Calder', 20, 'Colecciono cromos y secretos ajenos.', '#2b3f73'),
        p('c4', 'Owen Pryce', 22, 'Trabajo en la tienda de escobas. Pregunta por descuentos.', '#6b5435'),
        p('c5', 'Nora Vale', 19, 'Herbología, música y cero paciencia para los duelos.', '#5a2b6b')
      ],
      retratos: [
        { id: 'r1', personaje_id: 'c2', texto: 'Primer entrenamiento de la temporada. Nadie se ha caído (casi).', imagen: 'assets/img/quidditch.webp', creado: hace(40), likes: ['c1', 'c3'] },
        { id: 'r2', personaje_id: 'c1', texto: 'El callejón de noche tiene otro encanto.', imagen: 'assets/img/zonas.webp', creado: hace(180), likes: ['c5'] },
        { id: 'r3', personaje_id: 'c4', texto: 'Recién llegado. ¿Alguien sabe dónde se compran túnicas decentes?', imagen: 'assets/img/personaje.webp', creado: hace(600), likes: [] }
      ],
      amortentia: { perfiles: { c1: true, c2: true, c3: true, c5: true }, votos: [{ de: 'c2', a: 'YO', si: true }] },
      lechuzas: [
        { id: 'l1', de: 'c3', a: 'YO', texto: '¡Bienvenida al castillo! Si necesitas algo, escríbeme.', creado: hace(90), leido: false }
      ],
      convocatorias: [
        { id: 'k1', tipo: 'alpha', titulo: 'Alpha · primera tanda', texto: 'Solicitudes abiertas. Entran por tandas.', abierta: true, cupo: null },
        { id: 'k2', tipo: 'ficha', titulo: 'Fichas de personaje', texto: 'Se abrirá después del examen de whitelist.', abierta: false, cupo: null },
        { id: 'k3', tipo: 'whitelist', titulo: 'Examen de whitelist', texto: 'Preguntas sobre la normativa. Se abrirá más adelante.', abierta: false, cupo: null },
        { id: 'k4', tipo: 'negocio', titulo: 'Negocios', texto: 'Locales disponibles en el pueblo.', abierta: false, cupo: 3 }
      ],
      solicitudes: [
        { id: 's1', tipo: 'ficha', perfil: 'owen_pryce', personaje: 'Owen Pryce', datos: { nombre: 'Owen Pryce', edad: 22, origen: 'Gales', historia: 'Hijo de un fabricante de escobas que quiere abrir su propia tienda.' }, estado: 'pendiente', nota: '', creado: hace(300) },
        { id: 's2', tipo: 'negocio', perfil: 'nora.vale', personaje: 'Nora Vale', datos: { negocio: 'Invernadero Vale', tipo: 'Plantas y semillas', descripcion: 'Venta de plantas mágicas y encargos de herbología.' }, estado: 'pendiente', nota: '', creado: hace(1500) }
      ],
      casas: { Gryffindor: 40, Hufflepuff: 40, Ravenclaw: 40, Slytherin: 40 },
      examenes: [
        { id: 'x1', perfil: 'owen_pryce', aciertos: 5, total: 5, aprobado: true, creado: hace(400) },
        { id: 'x2', perfil: 'kai_m', aciertos: 3, total: 5, aprobado: false, creado: hace(200) }
      ],
      estilo: { marco: 'm-laton', fondo: 'f-noche', color: 'c-tinta', titulo: 't-primer', insignias: [] },
      desbloqueos: ['m-plata', 'c-oro', 'i-cromos'],
      eventos: [
        { id: 'e1', titulo: 'Ceremonia de apertura de la Alpha', cuando: null, lugar: 'Gran Comedor', texto: 'La fecha se anunciará en el Discord.', oficial: true, autor: 'Dirección de 2Toxic RP', asistentes: ['c1', 'c2', 'c3'] },
        { id: 'e2', titulo: 'Club de duelo (ejemplo)', cuando: hace(-60 * 24 * 3), lugar: 'Patio de la Torre del Reloj', texto: 'Evento de ejemplo de la demostración.', oficial: false, autor: 'Tomás Weaver', asistentes: ['c4'] }
      ],
      grupos: [
        { id: 'g1', nombre: 'Estudio de Pociones', miembros: ['YO', 'c1', 'c3'], mensajes: [{ de: 'c1', texto: '¿Repasamos mañana en la biblioteca?', creado: hace(120) }] }
      ],
      alpha: [
        { discord: 'elena_bw', invitado_por: '', creado: hace(4000), tanda: 1 },
        { discord: 'tomas.weaver', invitado_por: 'elena_bw', creado: hace(3000), tanda: null },
        { discord: 'iris_c', invitado_por: 'elena_bw', creado: hace(2500), tanda: null },
        { discord: 'owen_pryce', invitado_por: '', creado: hace(2000), tanda: null },
        { discord: 'nora.vale', invitado_por: 'iris_c', creado: hace(1000), tanda: null },
        { discord: 'kai_m', invitado_por: 'iris_c', creado: hace(800), tanda: null },
        { discord: 'luna_rp', invitado_por: '', creado: hace(500), tanda: null }
      ]
    };
  }
  function casasDemo() {
    const d = cargar();
    const base = CASAS.map((nombre) => ({
      nombre,
      aprobadas: d.personajes.filter((c) => c.casa === nombre && c.estado === 'aprobada').length,
      en_revision: d.solicitudes.filter((s) => s.tipo === 'ficha' && s.estado === 'pendiente' && s.datos && s.datos.casa_prevista === nombre && !s.datos.en_espera).length,
      en_espera: d.solicitudes.filter((s) => s.tipo === 'ficha' && s.estado === 'pendiente' && s.datos && s.datos.casa_prevista === nombre && s.datos.en_espera).length
    }));
    return equilibrar(base, d.margenCasas || 3);
  }
  function cargar() {
    if (db) return db;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.personajes) db = semilla();
    return db;
  }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* lleno o bloqueado */ } }
  const yoId = () => (cargar().yo && cargar().yo.personaje_id) || 'YO';
  const pj = (id) => (id === 'YO' || id === yoId()) ? miPj() : cargar().personajes.find((x) => x.id === id);
  const miPj = () => cargar().personajes.find((x) => x.id === yoId()) || null;

  const demo = {
    async sesion() { return cargar().yo; },
    async entrar(opciones) {
      const staff = !!(opciones && opciones.staff);
      const yo = cargar().yo || { id: 'yo', usuario: 'demo_usuario', discord_id: '000000000000000000', rol: 'jugador', personaje_id: null };
      if (staff) yo.rol = 'staff';
      cargar().yo = yo; guardar(); return yo;
    },
    async verComoStaff(si) { if (cargar().yo) { cargar().yo.rol = si ? 'staff' : 'jugador'; guardar(); } },
    async salir() { cargar().yo = null; guardar(); },
    async borrarTodo() { db = semilla(); guardar(); },

    async miPersonaje() { return miPj(); },
    async crearPersonaje({ nombre, edad }) {
      const c = { id: 'YO', perfil_id: 'yo', nombre, edad, bio: '', color: '#1e1810', estado: 'pendiente' };
      cargar().personajes.push(c); cargar().yo.personaje_id = 'YO'; guardar(); return c;
    },
    async guardarBio(bio) { const c = miPj(); c.bio = bio; guardar(); },
    async guardarPerfil(cambios) { const c = miPj(); if (!c) throw new Error('Primero necesita un personaje'); Object.assign(c, cambios); guardar(); return c; },
    historias: {
      async listar() {
        const dia = Date.now() - 864e5;
        return (cargar().historias || []).filter((h) => new Date(h.creado).getTime() > dia)
          .sort((a, b) => a.creado.localeCompare(b.creado)).map((h) => ({ ...h, autor: pj(h.personaje_id), mia: h.personaje_id === yoId() }));
      },
      async publicar({ imagen, texto }) {
        if (!miPj()) throw new Error('Primero necesita un personaje');
        (cargar().historias = cargar().historias || []).push({ id: uid(), personaje_id: yoId(), imagen, texto, creado: ahora() }); guardar();
      },
      async borrar(id) { cargar().historias = (cargar().historias || []).filter((h) => h.id !== id); guardar(); }
    },
    async personajes() { return cargar().personajes.filter((c) => c.id !== yoId()); },

    retratos: {
      async listar() {
        return cargar().retratos.slice().sort((a, b) => b.creado.localeCompare(a.creado))
          .map((r) => ({ ...r, autor: pj(r.personaje_id), meGusta: r.likes.includes(yoId()), total: r.likes.length }));
      },
      async publicar({ texto, imagen }) {
        cargar().retratos.push({ id: uid(), personaje_id: yoId(), texto, imagen, creado: ahora(), likes: [] }); guardar();
      },
      async meGusta(id) {
        const r = cargar().retratos.find((x) => x.id === id); if (!r) return;
        const i = r.likes.indexOf(yoId()); if (i >= 0) r.likes.splice(i, 1); else r.likes.push(yoId()); guardar();
      }
    },

    amortentia: {
      async activo() { return !!cargar().amortentia.perfiles[yoId()]; },
      async activar(bio) { cargar().amortentia.perfiles[yoId()] = true; if (bio != null) miPj().bio = bio; guardar(); },
      async siguiente() {
        const a = cargar().amortentia, ya = new Set(a.votos.filter((v) => v.de === yoId()).map((v) => v.a));
        return cargar().personajes.find((c) => c.id !== yoId() && a.perfiles[c.id] && !ya.has(c.id)) || null;
      },
      async votar(id, si) {
        const a = cargar().amortentia;
        a.votos.push({ de: yoId(), a: id, si });
        const match = si && a.votos.some((v) => v.de === id && (v.a === yoId() || v.a === 'YO') && v.si);
        if (match) cargar().lechuzas.push({ id: uid(), de: id, a: yoId(), texto: '✦ Amortentia os ha juntado. ¿Un té en Hogsmeade?', creado: ahora(), leido: false });
        guardar(); return { match };
      },
      async parejas() {
        const a = cargar().amortentia;
        return a.votos.filter((v) => v.de === yoId() && v.si && a.votos.some((w) => w.de === v.a && (w.a === yoId() || w.a === 'YO') && w.si)).map((v) => pj(v.a));
      }
    },

    lechuzas: {
      async hilos() {
        const yo = yoId(), m = cargar().lechuzas.filter((l) => [l.de, l.a].some((x) => x === yo || x === 'YO'));
        const por = new Map();
        m.forEach((l) => { const otro = (l.de === yo || l.de === 'YO') ? l.a : l.de; const prev = por.get(otro); if (!prev || prev.creado < l.creado) por.set(otro, l); });
        return [...por.entries()].map(([otro, ult]) => ({ con: pj(otro), ultimo: ult, sinLeer: m.filter((l) => l.de === otro && !l.leido).length }))
          .sort((a, b) => b.ultimo.creado.localeCompare(a.ultimo.creado));
      },
      async mensajes(otro) {
        const yo = yoId(), list = cargar().lechuzas.filter((l) => (l.de === otro && (l.a === yo || l.a === 'YO')) || ((l.de === yo || l.de === 'YO') && l.a === otro));
        list.forEach((l) => { if (l.de === otro) l.leido = true; }); guardar();
        return list.sort((a, b) => a.creado.localeCompare(b.creado)).map((l) => ({ ...l, mio: l.de !== otro }));
      },
      async enviar(otro, texto) { cargar().lechuzas.push({ id: uid(), de: yoId(), a: otro, texto, creado: ahora(), leido: true }); guardar(); },
      async sinLeer() { const yo = yoId(); return cargar().lechuzas.filter((l) => (l.a === yo || l.a === 'YO') && !l.leido).length; }
    },

    tramites: {
      async convocatorias() { return cargar().convocatorias.slice(); },
      async mias() { return cargar().solicitudes.filter((s) => s.perfil === cargar().yo.usuario).sort((a, b) => b.creado.localeCompare(a.creado)); },
      async enviar(tipo, datos) {
        cargar().solicitudes.push({ id: uid(), tipo, perfil: cargar().yo.usuario, personaje: (miPj() || {}).nombre || '', datos, estado: 'pendiente', nota: '', creado: ahora() }); guardar();
      }
    },

    gestion: {
      async convocatorias() { return cargar().convocatorias.slice(); },
      async guardarConvocatoria(id, cambios) { Object.assign(cargar().convocatorias.find((k) => k.id === id), cambios); guardar(); },
      async solicitudes() { return cargar().solicitudes.slice().sort((a, b) => b.creado.localeCompare(a.creado)); },
      async casas() { return casasDemo(); },
      async guardarMargen(n) { cargar().margenCasas = Math.max(1, Number(n) || 3); guardar(); },
      async resolver(id, estado, nota, extra) {
        const s = cargar().solicitudes.find((x) => x.id === id); s.estado = estado; s.nota = nota || '';
        if (extra && extra.casa) s.datos = { ...s.datos, casa_asignada: extra.casa };
        // ficha aprobada → el personaje existe y su Espejo se activa
        if (s.tipo === 'ficha' && estado === 'aprobada' && s.perfil === (cargar().yo || {}).usuario) {
          let c = miPj();
          if (!c) { c = { id: 'YO', perfil_id: 'yo', color: '#1e1810' }; cargar().personajes.push(c); cargar().yo.personaje_id = 'YO'; }
          Object.assign(c, { nombre: s.datos.nombre, edad: Math.max(18, Number(s.datos.edad) || 18), bio: s.datos.psicologica || '', ficha: s.datos, casa: s.datos.casa_asignada || s.datos.casa_prevista || (s.datos.casas || [])[0], estado: 'aprobada' });
        }
        guardar();
      },
      async examenes() { return cargar().examenes.slice().sort((a, b) => b.creado.localeCompare(a.creado)); },
      async borrar(ids) { cargar().solicitudes = cargar().solicitudes.filter((x) => !ids.includes(x.id)); guardar(); },
      async borrarExamenes(ids) { cargar().examenes = cargar().examenes.filter((x) => !ids.includes(x.id)); guardar(); }
    },

    admision: {
      async estado() {
        const yo = cargar().yo, conv = (t) => cargar().convocatorias.find((k) => k.tipo === t) || {};
        const mia = await demo.alpha.mia();
        const intentos = cargar().examenes.filter((x) => x.perfil === yo.usuario).sort((a, b) => b.creado.localeCompare(a.creado));
        const ultimo = intentos[0] || null, aprobado = !!yo.examen_ok || intentos.some((x) => x.aprobado);
        const espera = ultimo && !aprobado ? new Date(new Date(ultimo.creado).getTime() + EXAMEN.esperaHoras * 3600000) : null;
        const ficha = cargar().solicitudes.filter((x) => x.tipo === 'ficha' && x.perfil === yo.usuario).sort((a, b) => b.creado.localeCompare(a.creado))[0] || null;
        const pjA = miPj(), fichaOk = !!(pjA && pjA.estado === 'aprobada');
        return {
          alpha: { apuntado: !!mia, tanda: mia ? (cargar().alpha.find((x) => (x.codigo || x.discord) === mia.codigo) || {}).tanda : null },
          examen: { abierto: !!conv('whitelist').abierta, aprobado, ultimo, esperaHasta: espera && espera > new Date() ? espera.toISOString() : null },
          ficha: { abierta: !!conv('ficha').abierta, estado: fichaOk ? 'aprobada' : ficha ? ficha.estado : 'sin', nota: ficha ? ficha.nota : '', datos: ficha ? ficha.datos : (pjA && pjA.ficha) || null }
        };
      },
      async preguntas() { return EXAMEN.preguntas.map(({ id, pregunta, opciones }) => ({ id, pregunta, opciones })).sort(() => Math.random() - 0.5); },
      async corregir(respuestas) {
        const est = await demo.admision.estado();
        if (!est.examen.abierto && cargar().yo.rol !== 'staff') throw new Error('El examen está cerrado');
        if (est.examen.esperaHasta) throw new Error('Todavía no puedes repetirlo');
        const total = EXAMEN.preguntas.length, aciertos = EXAMEN.preguntas.filter((q) => Number(respuestas[q.id]) === q.correcta).length;
        const r = { id: uid(), perfil: cargar().yo.usuario, aciertos, total, aprobado: aciertos * 100 >= total * EXAMEN.aprobado, creado: ahora() };
        if (r.aprobado) cargar().yo.examen_ok = r.creado;
        cargar().examenes.push(r); guardar(); return r;
      },
      async casas() { return casasDemo(); },
      async enviarFicha(datos) {
        const est = await demo.admision.estado(), staff = cargar().yo.rol === 'staff';
        if (!est.ficha.abierta && !staff) throw new Error('Las fichas están cerradas');
        if (!est.examen.aprobado && !staff) throw new Error('Primero hay que aprobar el examen de whitelist');
        if (est.ficha.estado === 'pendiente') throw new Error('Ya tienes una ficha esperando revisión');
        const anos = Number(datos.edad);
        if (!Number.isInteger(anos) || anos < 18 || anos > 120) throw new Error('El personaje tiene que tener 18 años o más');
        if (anos > 18 && !/^Tardío/.test(datos.despertar || '')) throw new Error('Con más de 18 años, su Despertar tiene que ser tardío');
        const casas = casasDemo(), primera = (datos.casas || [])[0], esperar = !!datos.esperar;
        const llenaPrimera = !!(casas.find((c) => c.nombre === primera) || {}).llena;
        const d = { ...datos, edad: anos, casa_prevista: esperar ? primera : casaSugerida(datos.casas, casas).casa, en_espera: esperar && llenaPrimera };
        delete d.esperar; delete d.casa_asignada;
        cargar().solicitudes.push({ id: uid(), tipo: 'ficha', perfil: cargar().yo.usuario, personaje: datos.nombre, datos: d, estado: 'pendiente', nota: '', creado: ahora() }); guardar();
      }
    },

    estilo: {
      async get() { return { ...cargar().estilo }; },
      async guardar(cambios) { Object.assign(cargar().estilo, cambios); guardar(); },
      async tengo() { return new Set([...COSMETICOS.filter((c) => c.origen === 'gratis').map((c) => c.id), ...cargar().desbloqueos]); }
    },

    tablon: {
      async listar() {
        const yo = yoId();
        return cargar().eventos.map((e) => ({ ...e, voy: e.asistentes.includes(yo), total: e.asistentes.length }))
          .sort((a, b) => (b.oficial - a.oficial) || String(a.cuando || '9').localeCompare(String(b.cuando || '9')));
      },
      async apuntarme(id) { const e = cargar().eventos.find((x) => x.id === id), yo = yoId(); const i = e.asistentes.indexOf(yo); if (i >= 0) e.asistentes.splice(i, 1); else e.asistentes.push(yo); guardar(); },
      async crear(ev) { const yo = cargar().yo; cargar().eventos.push({ id: uid(), ...ev, oficial: yo.rol === 'staff' && !!ev.oficial, autor: (miPj() || {}).nombre || yo.usuario, asistentes: [yoId()] }); guardar(); }
    },

    grupos: {
      async listar() { const yo = yoId(); return cargar().grupos.filter((g) => g.miembros.includes(yo) || g.miembros.includes('YO')).map((g) => ({ ...g, ultimo: g.mensajes[g.mensajes.length - 1] || null })); },
      async crear(nombre, miembros) { const g = { id: uid(), nombre, miembros: [yoId(), ...miembros], mensajes: [] }; cargar().grupos.push(g); guardar(); return g; },
      async mensajes(id) { const g = cargar().grupos.find((x) => x.id === id); return g.mensajes.map((m) => ({ ...m, autor: pj(m.de), mio: m.de === yoId() || m.de === 'YO' })); },
      async enviar(id, texto) { cargar().grupos.find((x) => x.id === id).mensajes.push({ de: yoId(), texto, creado: ahora() }); guardar(); },
      async info(id) { const g = cargar().grupos.find((x) => x.id === id); return { ...g, gente: g.miembros.map(pj).filter(Boolean) }; }
    },

    alpha: {
      // En la demostración el "Discord vinculado" es el nombre que se escribe
      async mia() {
        let u = null; try { u = localStorage.getItem('2toxic-alpha-user'); } catch (e) { /* nada */ }
        const l = cargar().alpha, f = u && l.find((x) => x.discord === u);
        const cod = f && (f.codigo || f.discord);
        return f ? { codigo: cod, discord: f.discord, papeletas: papeletas(l, cod), tanda: f.tanda || null } : null;
      },
      async apuntar({ discord, invitado_por }) {
        const d = cargar(), l = d.alpha;
        if ((d.alphaBloqueos || []).some((b) => b.discord_id === discord)) throw new Error('ALPHA_BLOQUEADA: Esta cuenta de Discord no puede inscribirse en la Alpha. Si cree que es un error, abra un ticket en nuestro Discord.');
        if (invitado_por === discord || !l.some((x) => (x.codigo || x.discord) === invitado_por)) invitado_por = '';
        if (!l.some((x) => x.discord === discord)) l.push({ discord, invitado_por: invitado_por || '', creado: ahora(), tanda: null });
        guardar(); try { localStorage.setItem('2toxic-alpha-user', discord); } catch (e) { /* nada */ }
        return { codigo: discord };
      },
      async invitador(codigo) { const f = cargar().alpha.find((x) => (x.codigo || x.discord) === codigo); return f ? f.discord : null; },
      async papeletas(codigo) { const l = cargar().alpha; return l.some((x) => (x.codigo || x.discord) === codigo) ? papeletas(l, codigo) : 0; },
      async olvidar() { try { localStorage.removeItem('2toxic-alpha-user'); } catch (e) { /* nada */ } },
      async lista() { const l = cargar().alpha; return l.map((x) => ({ ...x, codigo: x.codigo || x.discord, discord_id: x.discord_id || x.discord, papeletas: papeletas(l, x.codigo || x.discord) })); },
      async marcarTanda(codigos, tanda) { cargar().alpha.forEach((x) => { if (codigos.includes(x.codigo || x.discord)) x.tanda = tanda; }); guardar(); },

      /* ---- cuentas: reiniciar, denegar, traspasar (en la demo, el «ID» es el nombre) ---- */
      async bloqueada() {
        let u = null; try { u = localStorage.getItem('2toxic-alpha-user'); } catch (e) { /* nada */ }
        return !!u && (cargar().alphaBloqueos || []).some((b) => b.discord_id === u);
      },
      async bloqueos() { return [...(cargar().alphaBloqueos || [])].sort((a, b) => b.creado.localeCompare(a.creado)); },
      async registro() { return [...(cargar().alphaRegistro || [])].sort((a, b) => b.creado.localeCompare(a.creado)).slice(0, 100); },
      async buscarCuenta(q) {
        const n = clean(q); if (!n) return [];
        const d = cargar();
        return [{ usuario: n, discord_id: n, apuntada: d.alpha.some((x) => x.discord === n), bloqueada: (d.alphaBloqueos || []).some((b) => b.discord_id === n) }];
      },
      async reiniciar(codigo, motivo) { quitarDemo(codigo, 'reiniciar', motivo, false); },
      async denegar(codigo, motivo) { quitarDemo(codigo, 'denegar', motivo, true); },
      async traspasar(codigo, nueva, motivo) {
        const d = cargar(), n = clean(nueva), a = d.alpha.find((x) => (x.codigo || x.discord) === codigo);
        if (!a) throw new Error('Esa inscripción ya no existe');
        if (!n) throw new Error('Escriba la cuenta nueva');
        if (n === a.discord) throw new Error('Es la misma cuenta.');
        if (d.alpha.some((x) => x.discord === n)) throw new Error('La cuenta nueva ya está apuntada. Reinicie o deniegue primero esa inscripción y vuelva a traspasar.');
        if ((d.alphaBloqueos || []).some((b) => b.discord_id === n)) throw new Error('La cuenta nueva está bloqueada. Desbloquéela primero si de verdad es la buena.');
        const antes = a.discord;
        a.codigo = a.codigo || a.discord;   // el código (y las papeletas) se conservan
        a.discord = n; a.discord_id = n;
        bloquearDemo(antes, 'Inscripción traspasada a ' + n);
        registrarDemo('traspasar', antes, 'A ' + n + (motivo ? ' · ' + motivo : ''));
        guardar(); return n;
      },
      async desbloquear(did) {
        const d = cargar(); const b = (d.alphaBloqueos || []).find((x) => x.discord_id === did);
        if (!b) throw new Error('Esa cuenta no estaba bloqueada');
        d.alphaBloqueos = d.alphaBloqueos.filter((x) => x !== b);
        registrarDemo('desbloquear', did, '—'); guardar();
      }
    }
  };
  function clean(s) { return String(s || '').trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9._]/g, '').slice(0, 32); }
  function registrarDemo(accion, did, detalle) {
    const d = cargar(); d.alphaRegistro = d.alphaRegistro || [];
    d.alphaRegistro.push({ accion, discord_id: did, usuario: did, detalle: detalle || '—', por: 'Usted (demo)', creado: ahora() });
  }
  function bloquearDemo(did, motivo) {
    const d = cargar(); d.alphaBloqueos = (d.alphaBloqueos || []).filter((x) => x.discord_id !== did);
    d.alphaBloqueos.push({ discord_id: did, usuario: did, motivo: motivo || null, por: 'Usted (demo)', creado: ahora() });
  }
  function quitarDemo(codigo, accion, motivo, bloquear) {
    const d = cargar(), a = d.alpha.find((x) => (x.codigo || x.discord) === codigo);
    if (!a) throw new Error('Esa inscripción ya no existe');
    d.alpha = d.alpha.filter((x) => x !== a);
    if (bloquear) bloquearDemo(a.discord, motivo);
    registrarDemo(accion, a.discord, motivo || '—');
    guardar();
  }

  /* =======================================================
     MODO SUPABASE (sin probar: necesita tu proyecto)
     ======================================================= */
  let sb = null, perfilCache = null, pjCache;
  async function cliente() {
    if (sb) return sb;
    if (!window.supabase) {
      await new Promise((ok, ko) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.min.js';
        s.onload = ok; s.onerror = () => ko(new Error('No se pudo cargar Supabase'));
        document.head.appendChild(s);
      });
    }
    sb = window.supabase.createClient(ESPEJO_CONFIG.supabaseUrl, ESPEJO_CONFIG.supabaseAnonKey);
    return sb;
  }
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  async function perfil() {
    if (perfilCache) return perfilCache;
    const c = await cliente();
    const { data: { session } } = await c.auth.getSession();
    if (!session) return null;
    perfilCache = ok(await c.from('perfiles').select('*').eq('id', session.user.id).single());
    return perfilCache;
  }
  async function miPersonajeSb() {
    if (pjCache !== undefined) return pjCache;
    const p = await perfil(); if (!p) return null;
    pjCache = ok(await (await cliente()).from('personajes').select('*').eq('perfil_id', p.id).maybeSingle());
    return pjCache;
  }

  const supa = {
    async sesion() {
      // la fase del servidor se cambia en Supabase (tabla ajustes_web) sin tocar la web
      try { const f = ok(await (await cliente()).from('ajustes_web').select('valor').eq('clave', 'fase').maybeSingle()); if (f) supa.fase = f.valor; } catch (e) { /* se queda la de ESPEJO_FASE */ }
      return perfil();
    },
    async entrar() {
      const c = await cliente();
      await c.auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: location.href } });
      return null; // la página se recarga al volver de Discord
    },
    async salir() { await (await cliente()).auth.signOut(); perfilCache = null; pjCache = undefined; },
    async verComoStaff() { /* solo en la demostración */ },
    async borrarTodo() { /* solo existe en la demostración */ },

    async miPersonaje() { return miPersonajeSb(); },
    async crearPersonaje({ nombre, edad }) {
      const p = await perfil();
      pjCache = ok(await (await cliente()).from('personajes').insert({ perfil_id: p.id, nombre, edad }).select().single());
      return pjCache;
    },
    async guardarBio(bio) { const c = await miPersonajeSb(); ok(await (await cliente()).from('personajes').update({ bio }).eq('id', c.id)); c.bio = bio; },
    async guardarPerfil(cambios) {
      const c = await miPersonajeSb(); if (!c) throw new Error('Primero necesita un personaje');
      ok(await (await cliente()).from('personajes').update(cambios).eq('id', c.id)); Object.assign(c, cambios); return c;
    },
    historias: {
      async listar() {
        const c = await cliente(), yo = await miPersonajeSb();
        const desde = new Date(Date.now() - 864e5).toISOString();
        const rows = ok(await c.from('historias').select('*, autor:personajes(*)').gt('creado', desde).order('creado', { ascending: true }).limit(200));
        return rows.map((h) => ({ ...h, mia: !!yo && h.personaje_id === yo.id }));
      },
      async publicar({ imagen, texto }) {
        const yo = await miPersonajeSb(); if (!yo) throw new Error('Primero necesita un personaje');
        ok(await (await cliente()).from('historias').insert({ personaje_id: yo.id, imagen, texto }));
      },
      async borrar(id) { ok(await (await cliente()).from('historias').delete().eq('id', id)); }
    },
    async personajes() { const c = await miPersonajeSb(); return ok(await (await cliente()).from('personajes').select('*').neq('id', c ? c.id : '00000000-0000-0000-0000-000000000000')); },

    retratos: {
      async listar() {
        const c = await cliente(), yo = await miPersonajeSb();
        const rows = ok(await c.from('retratos').select('*, autor:personajes(*), likes:retrato_likes(personaje_id)').order('creado', { ascending: false }).limit(50));
        return rows.map((r) => ({ ...r, imagen: r.imagen_url, total: r.likes.length, meGusta: !!yo && r.likes.some((l) => l.personaje_id === yo.id) }));
      },
      async publicar({ texto, imagen }) {
        const c = await cliente(), yo = await miPersonajeSb();
        let url = null;
        if (imagen && imagen.startsWith('data:')) {
          const blob = await (await fetch(imagen)).blob();
          const ruta = `${yo.id}/${Date.now()}.jpg`;
          ok(await c.storage.from('retratos').upload(ruta, blob, { contentType: 'image/jpeg' }));
          url = c.storage.from('retratos').getPublicUrl(ruta).data.publicUrl;
        }
        ok(await c.from('retratos').insert({ personaje_id: yo.id, texto, imagen_url: url }));
      },
      async meGusta(id) {
        const c = await cliente(), yo = await miPersonajeSb();
        const ya = ok(await c.from('retrato_likes').select('retrato_id').eq('retrato_id', id).eq('personaje_id', yo.id));
        if (ya.length) ok(await c.from('retrato_likes').delete().eq('retrato_id', id).eq('personaje_id', yo.id));
        else ok(await c.from('retrato_likes').insert({ retrato_id: id, personaje_id: yo.id }));
      }
    },

    amortentia: {
      async activo() { const yo = await miPersonajeSb(); return !!ok(await (await cliente()).from('amortentia').select('personaje_id').eq('personaje_id', yo.id)).length; },
      async activar(bio) { const yo = await miPersonajeSb(); if (bio != null) await supa.guardarBio(bio); ok(await (await cliente()).from('amortentia').upsert({ personaje_id: yo.id, activo: true })); },
      async siguiente() { const r = ok(await (await cliente()).rpc('amortentia_siguiente')); return r && r[0] ? r[0] : null; },
      async votar(id, si) { const r = ok(await (await cliente()).rpc('amortentia_votar', { otro: id, me_gusta: si })); return { match: !!r }; },
      async parejas() { return ok(await (await cliente()).rpc('amortentia_parejas')); }
    },

    lechuzas: {
      async hilos() { return ok(await (await cliente()).rpc('lechuzas_hilos')); },
      async mensajes(otro) {
        const c = await cliente(), yo = await miPersonajeSb();
        const rows = ok(await c.from('lechuzas').select('*').or(`and(de.eq.${yo.id},a.eq.${otro}),and(de.eq.${otro},a.eq.${yo.id})`).order('creado'));
        await c.from('lechuzas').update({ leido: true }).eq('de', otro).eq('a', yo.id).eq('leido', false);
        return rows.map((l) => ({ ...l, mio: l.de === yo.id }));
      },
      async enviar(otro, texto) { const yo = await miPersonajeSb(); ok(await (await cliente()).from('lechuzas').insert({ de: yo.id, a: otro, texto })); },
      async sinLeer() { const yo = await miPersonajeSb(); if (!yo) return 0; const { count } = await (await cliente()).from('lechuzas').select('id', { count: 'exact', head: true }).eq('a', yo.id).eq('leido', false); return count || 0; }
    },

    tramites: {
      async convocatorias() { return ok(await (await cliente()).from('convocatorias').select('*').order('id')); },
      async mias() { const p = await perfil(); return ok(await (await cliente()).from('solicitudes').select('*').eq('perfil_id', p.id).order('creado', { ascending: false })); },
      async enviar(tipo, datos) { const p = await perfil(), yo = await miPersonajeSb(); ok(await (await cliente()).from('solicitudes').insert({ tipo, perfil_id: p.id, personaje_id: yo ? yo.id : null, datos })); }
    },

    gestion: {
      async convocatorias() { return supa.tramites.convocatorias(); },
      async guardarConvocatoria(id, cambios) { ok(await (await cliente()).from('convocatorias').update(cambios).eq('id', id)); },
      async solicitudes() {
        const rows = ok(await (await cliente()).from('solicitudes').select('*, perfil:perfiles!solicitudes_perfil_id_fkey(usuario), pj:personajes(nombre)').order('creado', { ascending: false }));
        return rows.map((s) => ({ ...s, perfil: s.perfil ? s.perfil.usuario : '', personaje: s.pj ? s.pj.nombre : '' }));
      },
      async casas() { return ok(await (await cliente()).rpc('casas_estado')); },
      async guardarMargen(n) { ok(await (await cliente()).from('ajustes_web').update({ valor: String(Math.max(1, Number(n) || 3)) }).eq('clave', 'casas_margen')); },
      async resolver(id, estado, nota, extra) {
        const p = await perfil(), c = await cliente(), cambios = { estado, nota, revisado_por: p.id };
        if (extra && extra.casa) { const s = ok(await c.from('solicitudes').select('datos').eq('id', id).single()); cambios.datos = { ...s.datos, casa_asignada: extra.casa }; }
        ok(await c.from('solicitudes').update(cambios).eq('id', id));
      },
      async examenes() {
        const rows = ok(await (await cliente()).from('examen_intentos').select('*, perfil:perfiles(usuario)').order('creado', { ascending: false }).limit(500));
        return rows.map((r) => ({ ...r, perfil: r.perfil ? r.perfil.usuario : '' }));
      },
      async borrar(ids) { ok(await (await cliente()).from('solicitudes').delete().in('id', ids)); },
      async borrarExamenes(ids) { ok(await (await cliente()).from('examen_intentos').delete().in('id', ids)); }
    },

    admision: {
      async estado() { return ok(await (await cliente()).rpc('admision_estado')); },
      async preguntas() { return ok(await (await cliente()).rpc('examen_preguntas_ver')); },
      async corregir(respuestas) { return ok(await (await cliente()).rpc('examen_corregir', { respuestas })); },
      async casas() { return ok(await (await cliente()).rpc('casas_estado')); },
      async enviarFicha(datos) { ok(await (await cliente()).rpc('ficha_enviar', { d: datos })); }
    },

    estilo: {
      async get() { const p = await perfil(); return ok(await (await cliente()).from('estilos').select('*').eq('perfil_id', p.id).maybeSingle()) || { marco: 'm-laton', fondo: 'f-noche', color: 'c-tinta', titulo: 't-primer', insignias: [] }; },
      async guardar(cambios) { const p = await perfil(); ok(await (await cliente()).from('estilos').upsert({ perfil_id: p.id, ...cambios })); },
      async tengo() { const p = await perfil(); const rows = ok(await (await cliente()).from('desbloqueos').select('item').eq('perfil_id', p.id)); return new Set([...COSMETICOS.filter((c) => c.origen === 'gratis').map((c) => c.id), ...rows.map((r) => r.item)]); }
    },

    tablon: {
      async listar() { return ok(await (await cliente()).rpc('tablon_listar')); },
      async apuntarme(id) { ok(await (await cliente()).rpc('tablon_apuntarme', { ev: id })); },
      async crear(ev) { ok(await (await cliente()).from('eventos').insert({ titulo: ev.titulo, cuando: ev.cuando || null, lugar: ev.lugar, texto: ev.texto, oficial: !!ev.oficial })); }
    },

    grupos: {
      async listar() { return ok(await (await cliente()).rpc('grupos_listar')); },
      async crear(nombre, miembros) { return ok(await (await cliente()).rpc('grupos_crear', { nombre_grupo: nombre, miembros })); },
      async mensajes(id) {
        const yo = await miPersonajeSb();
        const rows = ok(await (await cliente()).from('grupo_mensajes').select('*, autor:personajes(*)').eq('grupo_id', id).order('creado'));
        return rows.map((m) => ({ ...m, mio: m.de === yo.id }));
      },
      async enviar(id, texto) { const yo = await miPersonajeSb(); ok(await (await cliente()).from('grupo_mensajes').insert({ grupo_id: id, de: yo.id, texto })); },
      async info(id) { const g = ok(await (await cliente()).from('grupos').select('*, gente:grupo_miembros(personajes(*))').eq('id', id).single()); return { ...g, gente: g.gente.map((x) => x.personajes) }; }
    },

    alpha: {
      async mia() {
        const p = await perfil(); if (!p) return null;
        const f = ok(await (await cliente()).from('alpha_papeletas').select('codigo, discord, papeletas, tanda').eq('perfil_id', p.id).maybeSingle());
        return f || null;
      },
      async apuntar({ invitado_por }) {
        const p = await perfil(); if (!p) throw new Error('Primero hay que conectar Discord');
        ok(await (await cliente()).from('alpha').insert({ perfil_id: p.id, invitado_por: invitado_por || null }));
        return supa.alpha.mia();
      },
      async invitador(codigo) { return ok(await (await cliente()).rpc('invitador', { cod: codigo })) || null; },
      async papeletas(codigo) { return ok(await (await cliente()).rpc('papeletas_de', { cod: codigo })) || 0; },
      async olvidar() { await supa.salir(); },
      async lista() { return ok(await (await cliente()).from('alpha_papeletas').select('*')); },
      async marcarTanda(codigos, tanda) { ok(await (await cliente()).from('alpha').update({ tanda }).in('codigo', codigos)); },

      /* ---- cuentas: reiniciar, denegar, traspasar (actualizacion-10.sql) ---- */
      async bloqueada() { const p = await perfil(); if (!p) return false; return !!ok(await (await cliente()).rpc('alpha_bloqueada')); },
      async bloqueos() { return ok(await (await cliente()).from('alpha_bloqueos').select('*').order('creado', { ascending: false })); },
      async registro() { return ok(await (await cliente()).from('alpha_registro').select('*').order('creado', { ascending: false }).limit(100)); },
      async buscarCuenta(q) { return ok(await (await cliente()).rpc('alpha_buscar_cuenta', { q })) || []; },
      async reiniciar(codigo, motivo) { ok(await (await cliente()).rpc('alpha_reiniciar', { cod: codigo, motivo: motivo || '' })); },
      async denegar(codigo, motivo) { ok(await (await cliente()).rpc('alpha_denegar', { cod: codigo, motivo: motivo || '' })); },
      async traspasar(codigo, nueva, motivo) { return ok(await (await cliente()).rpc('alpha_traspasar', { cod: codigo, nueva, motivo: motivo || '' })); },
      async desbloquear(did) { ok(await (await cliente()).rpc('alpha_desbloquear', { did })); }
    }
  };

  return Object.assign(conectado ? supa : demo, { conectado, fase: ESPEJO_FASE, examen: EXAMEN, apellidosCanon: APELLIDOS_CANON, casasNombres: CASAS, casaSugerida });
})();
