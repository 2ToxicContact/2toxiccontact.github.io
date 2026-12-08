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
/* Mascota del Espejo: lo que hay en la tienda. Los precios mandan en Supabase
   (función mascota_comprar): si cambias uno aquí, cámbialo también allí. */
const MASCOTA_CATALOGO = {
  especies: { gato: { n: 'Gato', e: '🐈' }, lechuza: { n: 'Lechuza', e: '🦉' }, sapo: { n: 'Sapo', e: '🐸' } },
  comida: {
    pienso: { n: 'Pienso del castillo', e: '🥣', gratis: true, comida: 15 },
    golosinas: { n: 'Golosinas', e: '🍬', precio: 1, pack: 3, comida: 25, carino: 10 },
    pescado: { n: 'Pescado fresco', e: '🐟', precio: 2, pack: 3, comida: 40, carino: 5 },
    pastel: { n: 'Pastelito de calabaza', e: '🥧', precio: 2, pack: 2, comida: 30, carino: 20 }
  },
  bebida: {
    agua: { n: 'Agua fresca', e: '💧', gratis: true, bebida: 30 },
    leche: { n: 'Leche templada', e: '🥛', precio: 1, pack: 3, bebida: 45, carino: 5 }
  },
  ropa: {
    bufanda: { n: 'Bufanda', e: '🧣', precio: 4, sitio: 'cuello' },
    lazo: { n: 'Lazo de gala', e: '🎀', precio: 3, sitio: 'cuello' },
    copa: { n: 'Sombrero de copa', e: '🎩', precio: 6, sitio: 'cabeza' },
    corona: { n: 'Corona de papel', e: '👑', precio: 5, sitio: 'cabeza' },
    birrete: { n: 'Birrete', e: '🎓', precio: 5, sitio: 'cabeza' },
    gafas: { n: 'Gafas redondas', e: '👓', precio: 4, sitio: 'cara' }
  },
  baja: { comida: 4, bebida: 6, limpieza: 3, carino: 5 }     // puntos que pierde cada hora
};
const hoyMadrid = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });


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

/* Examen de whitelist.
   Las preguntas DE VERDAD están solo en Supabase (tabla examen_preguntas) y la web
   solo las recibe cuando el examen está abierto. Aquí, únicamente ejemplos para la
   demostración en local: NUNCA pongas aquí las reales, este archivo es público. */
const EXAMEN = {
  aprobado: 100,         // porcentaje mínimo para aprobar: hay que acertarlas todas
  esperaHoras: 1,        // horas para repetir si se suspende (en Supabase: ajustes_web «examen_espera_horas»)
  preguntas: [
    { id: 1, primera: true, pregunta: 'Pregunta de ejemplo (demostración): ¿acepta las normas?', opciones: ['Sí', 'No'], correcta: 0 },
    { id: 2, pregunta: 'Pregunta de ejemplo (demostración): elija la a.', opciones: ['Esta', 'Esta no', 'Tampoco', 'Ninguna'], correcta: 0 },
    { id: 3, pregunta: 'Pregunta de ejemplo (demostración): elija la c.', opciones: ['No', 'No', 'Esta', 'No'], correcta: 2 }
  ]
};

/* CAMBIA: apellidos del canon que no se permiten en las fichas */
const APELLIDOS_CANON = ['potter', 'weasley', 'granger', 'malfoy', 'black', 'lestrange', 'dumbledore', 'snape', 'lupin', 'longbottom', 'lovegood', 'riddle', 'gaunt', 'grindelwald', 'sallow', 'fig', 'ollivander', 'hagrid', 'mcgonagall', 'scamander', 'diggory', 'crouch', 'pettigrew', 'tonks', 'delacour', 'krum'];

/* Las cuatro casas. El orden de preferencia lo pone cada jugador en su ficha. */
const CASAS = ['Gryffindor', 'Hufflepuff', 'Ravenclaw', 'Slytherin'];

/* Casas equilibradas: una casa está «llena» cuando tiene «margen» alumnos más que la más vacía
   (alumnos = fichas aprobadas + fichas en revisión que ya tienen esa casa prevista).
   El margen es el mayor entre el ajuste del staff (10 por defecto) y el 10 % de la media. */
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
  // ?demo fuerza la demostración, pero SOLO en local (localhost): en la web pública no hace nada,
  // para que nadie pueda ver el examen o la ficha antes de que se abran.
  const demoLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const conectado = !!(ESPEJO_CONFIG.supabaseUrl && ESPEJO_CONFIG.supabaseAnonKey) && !(demoLocal && new URLSearchParams(location.search).has('demo'));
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
        { id: 'r1', personaje_id: 'c2', texto: 'Primer entrenamiento de la temporada. Nadie se ha caído (casi).', imagen: 'assets/img/quidditch.webp', creado: hace(40), likes: ['c1', 'c3'], comentarios: [{ id: 'm1', personaje_id: 'c1', texto: '¿Casi? Yo vi a alguien abrazado a la escoba boca abajo.', creado: hace(30) }, { id: 'm2', personaje_id: 'c2', texto: 'Eso era una maniobra avanzada.', creado: hace(25) }] },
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
        { id: 'k4', tipo: 'negocio', titulo: 'Negocios', texto: 'Locales disponibles en el pueblo.', abierta: false, cupo: 3 },
        { id: 'k5', tipo: 'empleo', titulo: 'Empleos', texto: 'Trabajos en tiendas, el castillo y el ministerio.', abierta: false, cupo: null }
      ],
      solicitudes: [
        { id: 's1', tipo: 'ficha', perfil: 'owen_pryce', personaje: 'Owen Pryce', datos: { nombre: 'Owen Pryce', edad: 22, origen: 'Gales', historia: 'Hijo de un fabricante de escobas que quiere abrir su propia tienda.' }, estado: 'pendiente', nota: '', creado: hace(300) },
        { id: 's3', tipo: 'ficha', perfil: 'mara_q', personaje: '', datos: { nombre: 'Mara Quillon', genero: 'Mujer', edad: 18, despertar: 'A los 18 años, como la mayoría', nacionalidad: 'Gales', sangre: 'Nacida de muggles', velo: 'Puente: hay que volver a convivir con los muggles', familia: 'Su familia es muggle: no sabe nada de la guerra. Su abuela, en secreto, era squib.', fisica: 'Bajita, pelo rizado y pelirrojo, siempre con un jersey de lana enorme y botas de agua.', psicologica: 'Curiosa y testaruda. Habla demasiado cuando está nerviosa y no soporta las injusticias.', historia: 'Creció en una granja de ovejas al norte de Gales, convencida de que los ruidos del granero eran cosa del viento. A los 18 años el Sello se rompió de golpe: el establo entero se llenó de luz y su abuela, que nunca había dicho nada, sacó una varita de una caja de galletas.\n\nDesde entonces vive entre dos mundos. Escribe cartas a su hermano pequeño que nunca puede enviar y guarda en un frasco la lana de la última oveja que esquiló.', historia_drive: false, historia_enlace: '', objetivos: 'Encontrar la forma de volver a ver a su hermano sin romper el Velo.', debilidades: '- Miedo a las alturas\n- Confía demasiado rápido\n- Mala en Pociones', imagen: 'https://i.imgur.com/ejemplo.png', casa: 'Hufflepuff', casa_prevista: 'Hufflepuff', en_espera: false }, estado: 'cambios', nota: 'La historia es muy corta: cuéntanos más sobre cómo llegó al castillo.', creado: hace(3000) },
        { id: 's4', tipo: 'ficha', perfil: 'mara_q', personaje: '', datos: { nombre: 'Mara Quillon', genero: 'Mujer', edad: 18, despertar: 'A los 18 años, como la mayoría', nacionalidad: 'Gales', sangre: 'Nacida de muggles', velo: 'Puente: hay que volver a convivir con los muggles', familia: 'Su familia es muggle: no sabe nada de la guerra. Su abuela, en secreto, era squib.', fisica: 'Bajita, pelo rizado y pelirrojo, siempre con un jersey de lana enorme y botas de agua.', psicologica: 'Curiosa y testaruda. Habla demasiado cuando está nerviosa y no soporta las injusticias.', historia: 'Creció en una granja de ovejas al norte de Gales, convencida de que los ruidos del granero eran cosa del viento. A los 18 años el Sello se rompió de golpe: el establo entero se llenó de luz y su abuela, que nunca había dicho nada, sacó una varita de una caja de galletas.\n\nDesde entonces vive entre dos mundos. Escribe cartas a su hermano pequeño que nunca puede enviar y guarda en un frasco la lana de la última oveja que esquiló.\n\nLa carta llegó con una lechuza empapada en plena tormenta. Mara la leyó tres veces antes de creérsela.', historia_drive: false, historia_enlace: '', objetivos: 'Encontrar la forma de volver a ver a su hermano sin romper el Velo.', debilidades: '- Miedo a las alturas\n- Confía demasiado rápido\n- Mala en Pociones', imagen: 'https://i.imgur.com/ejemplo.png', casa: 'Hufflepuff', casa_prevista: 'Hufflepuff', en_espera: false }, estado: 'pendiente', nota: '', creado: hace(900) },
        { id: 's5', tipo: 'ficha', perfil: 'iris.c', personaje: 'Iris Calder', datos: { nombre: 'Iris Calder', genero: 'Mujer', edad: 20, despertar: 'Tardío: su Sello no se rompió a los 18 años', nacionalidad: 'Escocia', sangre: 'Mestiza', velo: 'Neutral', familia: 'Su padre luchó en la Gran Fractura y nunca habla de ello.', fisica: 'Alta, pelo negro muy corto, una cicatriz en la ceja.', psicologica: 'Reservada, observadora, colecciona secretos ajenos.', historia: '', historia_drive: true, historia_enlace: 'https://docs.google.com/document/d/ejemplo', objetivos: 'Descubrir qué hizo su padre en la guerra.', debilidades: 'No sabe pedir ayuda.', casa: 'Ravenclaw', casa_prevista: 'Ravenclaw', casa_asignada: 'Ravenclaw', en_espera: false }, estado: 'aprobada', nota: '', creado: hace(9000) },
        { id: 's6', tipo: 'ficha', perfil: 'kai_m', personaje: '', datos: { nombre: 'Kai Malfoy', genero: 'Hombre', edad: 18, despertar: 'A los 18 años, como la mayoría', nacionalidad: 'Inglaterra', sangre: 'Sangre limpia', velo: 'Veladora: el Velo debe ser eterno', fisica: 'Rubio.', psicologica: 'Malo.', historia: 'Es malo.', objetivos: 'Ganar.', debilidades: 'Ninguna.', casa: 'Slytherin', casa_prevista: 'Slytherin', en_espera: false }, estado: 'rechazada', nota: 'Apellido de la saga y ficha sin desarrollar.', creado: hace(12000) },
        { id: 's2', tipo: 'negocio', perfil: 'nora.vale', personaje: 'Nora Vale', datos: { negocio: 'Invernadero Vale', tipo: 'Plantas y semillas', descripcion: 'Venta de plantas mágicas y encargos de herbología.' }, estado: 'pendiente', nota: '', creado: hace(1500) }
      ],
      casas: { Gryffindor: 40, Hufflepuff: 40, Ravenclaw: 40, Slytherin: 40 },
      examenes: [
        { id: 'x1', perfil: 'owen_pryce', aciertos: 3, total: 3, aprobado: true, respuestas: { 1: 0, 2: 0, 3: 2 }, creado: hace(400) },
        { id: 'x2', perfil: 'kai_m', aciertos: 1, total: 3, aprobado: false, respuestas: { 1: 0, 2: 1, 3: 0 }, creado: hace(200) },
        { id: 'x3', perfil: 'lia_r', aciertos: 2, total: 3, aprobado: false, respuestas: { 1: 0, 2: 0, 3: 1 }, creado: hace(150) },
        { id: 'x4', perfil: 'owen_pryce', aciertos: 2, total: 3, aprobado: false, respuestas: { 1: 0, 2: 3, 3: 2 }, creado: hace(500) }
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
  /* ficha incompatible: esa persona ya no puede enviar más fichas */
  function bloqueadaDemo(usuario) { return cargar().solicitudes.some((s) => s.tipo === 'ficha' && s.perfil === usuario && (s.datos || {}).incompatible); }
  /* solo el nombre exacto de la casa («Slytherin · llena» → «Slytherin»): personajes solo acepta los cuatro nombres */
  function casaExacta(t) { const c = CASAS.find((n) => String(t || '').trim().startsWith(n)); if (!c) throw new Error(`Casa no válida: ${t}`); return c; }
  function reservaDemo() { const r = cargar().reservaCasa; return r && new Date(r.hasta) > new Date() ? r : null; }
  /* plaza guardada: su última ficha tiene cambios pedidos (sin «rehacer en otra casa») */
  function guardadaDemo(usuario) {
    const f = cargar().solicitudes.filter((s) => s.tipo === 'ficha' && s.perfil === usuario).sort((a, b) => b.creado.localeCompare(a.creado))[0];
    return f && f.estado === 'cambios' && f.datos && !f.datos.rehacer_casa ? (f.datos.casa_prevista || f.datos.casa || null) : null;
  }
  function casasDemo() {
    const d = cargar();
    const base = CASAS.map((nombre) => ({
      nombre,
      aprobadas: d.personajes.filter((c) => c.casa === nombre && c.estado === 'aprobada').length,
      en_revision: d.solicitudes.filter((s) => s.tipo === 'ficha' && s.estado === 'pendiente' && s.datos && s.datos.casa_prevista === nombre && !s.datos.en_espera).length
        + [...new Set(d.solicitudes.filter((s) => s.tipo === 'ficha').map((s) => s.perfil))].filter((u) => guardadaDemo(u) === nombre).length,
      en_espera: d.solicitudes.filter((s) => s.tipo === 'ficha' && s.estado === 'pendiente' && s.datos && s.datos.casa_prevista === nombre && s.datos.en_espera).length,
      reservadas: reservaDemo() && reservaDemo().casa === nombre ? 1 : 0
    }));
    return equilibrar(base, d.margenCasas || 10);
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
      async publicar({ imagen, texto, fondo }) {
        if (!miPj()) throw new Error('Primero necesita un personaje');
        (cargar().historias = cargar().historias || []).push({ id: uid(), personaje_id: yoId(), imagen: imagen || null, texto, fondo: fondo || null, creado: ahora() }); guardar();
      },
      async borrar(id) { cargar().historias = (cargar().historias || []).filter((h) => h.id !== id); guardar(); }
    },
    async personajes() { return cargar().personajes.filter((c) => c.id !== yoId()); },

    retratos: {
      async listar(de) {
        return cargar().retratos.filter((r) => !de || r.personaje_id === de).sort((a, b) => b.creado.localeCompare(a.creado))
          .map((r) => ({ ...r, autor: pj(r.personaje_id), mio: r.personaje_id === yoId(), meGusta: r.likes.includes(yoId()), total: r.likes.length, nComentarios: (r.comentarios || []).length }));
      },
      async ver(id) {
        const r = (await demo.retratos.listar()).find((x) => x.id === id); if (!r) throw new Error('Este retrato ya no existe');
        return { ...r, comentarios: (r.comentarios || []).map((m) => ({ ...m, autor: pj(m.personaje_id), mio: m.personaje_id === yoId() })) };
      },
      async publicar({ texto, imagen }) {
        cargar().retratos.push({ id: uid(), personaje_id: yoId(), texto: texto || '', imagen, creado: ahora(), likes: [], comentarios: [] }); guardar();
      },
      async borrar(id) { cargar().retratos = cargar().retratos.filter((r) => r.id !== id); guardar(); },
      async comentar(id, texto) {
        const r = cargar().retratos.find((x) => x.id === id); if (!r) throw new Error('Este retrato ya no existe');
        (r.comentarios = r.comentarios || []).push({ id: uid(), personaje_id: yoId(), texto, creado: ahora() }); guardar();
      },
      async borrarComentario(id) { cargar().retratos.forEach((r) => { r.comentarios = (r.comentarios || []).filter((m) => m.id !== id); }); guardar(); },
      async meGusta(id) {
        const r = cargar().retratos.find((x) => x.id === id); if (!r) return;
        const i = r.likes.indexOf(yoId()); if (i >= 0) r.likes.splice(i, 1); else r.likes.push(yoId()); guardar();
      }
    },

    /* mascota (en la demo, en este navegador) */
    mascota: {
      async abierta() { return !!cargar().mascotaAbierta; },
      async get() { return cargar().mascota ? JSON.parse(JSON.stringify(cargar().mascota)) : null; },
      async adoptar(especie, nombre) {
        if (!MASCOTA_CATALOGO.especies[especie]) throw new Error('Esa mascota no existe');
        cargar().mascota = { especie, nombre, estado: {}, inventario: { ropa: [] }, galeones: 3, premio: null }; guardar();
        return demo.mascota.get();
      },
      async guardar(estado) { const m = cargar().mascota; if (m) { m.estado = estado; guardar(); } },
      async comprar(item) {
        const m = cargar().mascota, c = MASCOTA_CATALOGO, it = c.comida[item] || c.bebida[item] || c.ropa[item];
        if (!m || !it || it.gratis) throw new Error('Eso no se vende');
        if (m.galeones < it.precio) throw new Error('No tiene galeones suficientes');
        m.inventario.ropa = m.inventario.ropa || [];
        if (c.ropa[item]) { if (m.inventario.ropa.includes(item)) throw new Error('Ya lo tiene'); m.inventario.ropa.push(item); }
        else m.inventario[item] = (m.inventario[item] || 0) + it.pack;
        m.galeones -= it.precio; guardar(); return demo.mascota.get();
      },
      async usar(item) {
        const m = cargar().mascota; if (!m || !(m.inventario[item] > 0)) throw new Error('No le queda');
        m.inventario[item]--; guardar(); return demo.mascota.get();
      },
      async premio() {
        const m = cargar().mascota, t = (m.estado || {}).tareas || {}, hoy = hoyMadrid();
        if (m.premio === hoy) throw new Error('Ya ha cobrado el galeón de hoy');
        if (!(t.fecha === hoy && t.comer >= 2 && t.beber >= 1 && t.limpiar && t.acariciar && t.jugar >= 1)) throw new Error('Aún faltan tareas de hoy');
        m.galeones++; m.premio = hoy; guardar(); return demo.mascota.get();
      }
    },
    /* chat global de futuros alumnos */
    charla: {
      async listar() {
        const l = cargar().charla = cargar().charla || [
          { id: 'q1', personaje_id: 'c3', texto: '¿Alguien más ha recibido una carta muy rara esta mañana? Una lechuza casi me rompe la ventana.', creado: new Date(Date.now() - 50 * 60000).toISOString() },
          { id: 'q2', personaje_id: 'c1', texto: 'Yo también. Pone que me esperan en una ceremonia… No sé ni dónde está ese sitio.', creado: new Date(Date.now() - 42 * 60000).toISOString() },
          { id: 'q3', personaje_id: 'c4', texto: 'Mi madre dice que es una broma. Yo voy a ir igualmente.', creado: new Date(Date.now() - 30 * 60000).toISOString() }
        ];
        return l.slice(-80).map((m) => ({ ...m, autor: pj(m.personaje_id), mio: m.personaje_id === yoId() }));
      },
      async enviar(texto) {
        if (!miPj()) throw new Error('Primero necesita un personaje');
        (cargar().charla = cargar().charla || []).push({ id: uid(), personaje_id: yoId(), texto, creado: ahora() }); guardar();
      },
      async borrar(id) { cargar().charla = (cargar().charla || []).filter((m) => m.id !== id); guardar(); }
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
      async completar() {},
      async casas() { return casasDemo(); },
      async guardarMargen(n) { cargar().margenCasas = Math.max(1, Number(n) || 10); guardar(); },
      async guardarFase(f) { cargar().fase = f; demo.fase = f; guardar(); },
      async guardarMascota(si) { cargar().mascotaAbierta = !!si; guardar(); },
      async resolver(id, estado, nota, extra) {
        const s = cargar().solicitudes.find((x) => x.id === id); s.estado = estado; s.nota = nota || '';
        if (extra && extra.casa) s.datos = { ...s.datos, casa_asignada: casaExacta(extra.casa) };
        if (extra && extra.rehacer) s.datos = { ...s.datos, rehacer_casa: true };
        if (extra && extra.incompatible) s.datos = { ...s.datos, incompatible: true };
        // ficha aprobada → el personaje existe y su Espejo se activa
        if (s.tipo === 'ficha' && estado === 'aprobada' && s.perfil === (cargar().yo || {}).usuario) {
          let c = miPj();
          if (!c) { c = { id: 'YO', perfil_id: 'yo', color: '#1e1810' }; cargar().personajes.push(c); cargar().yo.personaje_id = 'YO'; }
          Object.assign(c, { nombre: s.datos.nombre, edad: Math.max(18, Number(s.datos.edad) || 18), bio: s.datos.psicologica || '', ficha: s.datos, casa: s.datos.casa_asignada || s.datos.casa_prevista || (s.datos.casas || [])[0], estado: 'aprobada' });
        }
        guardar();
      },
      async examenes() {
        const l = cargar().examenes, ok = new Set(l.filter((x) => x.aprobado).map((x) => x.perfil));
        return l.map((x) => ({ ...x, examen_ok: ok.has(x.perfil) })).sort((a, b) => b.creado.localeCompare(a.creado));
      },
      async preguntasExamen() { return EXAMEN.preguntas.map((q) => ({ ...q, activa: true })); },
      async borrar(ids) { cargar().solicitudes = cargar().solicitudes.filter((x) => !ids.includes(x.id)); guardar(); },
      async editarNota(id, nota) { cargar().solicitudes.find((x) => x.id === id).nota = nota; guardar(); },
      async marcarIncompatible(id, si) { const s = cargar().solicitudes.find((x) => x.id === id); s.datos = { ...s.datos, incompatible: !!si }; guardar(); },
      async borrarExamenes(ids) { cargar().examenes = cargar().examenes.filter((x) => !ids.includes(x.id)); guardar(); },
      /* Archivo de fichas: en la demo sale de las fichas guardadas en el navegador */
      async archivo() {
        return cargar().solicitudes.filter((s) => s.tipo === 'ficha').map((s) => ({ id: s.id, clave: s.perfil, usuario: s.perfil, nombre: (s.datos || {}).nombre || '', estado: s.estado, nota: s.nota || '', incompatible: !!(s.datos || {}).incompatible,
          casa: (s.datos || {}).casa_asignada || (s.datos || {}).casa_prevista || '', creado: s.creado, revisado_por: s.estado === 'pendiente' ? '' : 'staff de prueba', origen: 'solicitud' }));
      },
      async fichaArchivo(id) { const s = cargar().solicitudes.find((x) => x.id === id); return s ? s.datos || {} : {}; },
      async notas() { return (cargar().fichaNotas || []).slice().sort((a, b) => b.creado.localeCompare(a.creado)); },
      async notaGuardar(n) {
        const l = cargar().fichaNotas = cargar().fichaNotas || [];
        if (n.id) Object.assign(l.find((x) => x.id === n.id), { texto: n.texto, tipo: n.tipo, editado: ahora() });
        else l.push({ id: uid(), clave: n.clave, tipo: n.tipo || 'general', texto: n.texto, autor: (cargar().yo || {}).usuario || 'staff', creado: ahora(), editado: null });
        guardar();
      },
      async notaBorrar(id) { cargar().fichaNotas = (cargar().fichaNotas || []).filter((x) => x.id !== id); guardar(); }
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
          ficha: { abierta: !!conv('ficha').abierta, estado: fichaOk ? 'aprobada' : ficha ? ficha.estado : 'sin', nota: ficha ? ficha.nota : '', datos: ficha ? ficha.datos : (pjA && pjA.ficha) || null, bloqueada: bloqueadaDemo(yo.usuario) }
        };
      },
      async preguntas() { return EXAMEN.preguntas.map(({ id, pregunta, opciones, primera }) => ({ id, pregunta, opciones, primera: !!primera, r: Math.random() })).sort((a, b) => (b.primera - a.primera) || (a.r - b.r)); },
      async corregir(respuestas) {
        const est = await demo.admision.estado();
        if (!est.examen.abierto && cargar().yo.rol !== 'staff') throw new Error('El examen está cerrado');
        if (est.examen.esperaHasta) throw new Error('Todavía no puedes repetirlo');
        const total = EXAMEN.preguntas.length, aciertos = EXAMEN.preguntas.filter((q) => Number(respuestas[q.id]) === q.correcta).length;
        const r = { id: uid(), perfil: cargar().yo.usuario, aciertos, total, aprobado: aciertos * 100 >= total * EXAMEN.aprobado, respuestas, creado: ahora() };
        if (r.aprobado) cargar().yo.examen_ok = r.creado;
        cargar().examenes.push(r); guardar(); return r;
      },
      async casas() { return casasDemo(); },
      async miReserva() { const g = guardadaDemo(cargar().yo.usuario); return reservaDemo() || (g ? { casa: g, hasta: null, guardada: true } : null); },
      async reservarCasa(c) {
        const d = cargar();
        if (!c) { delete d.reservaCasa; guardar(); return null; }
        if (bloqueadaDemo(d.yo.usuario)) throw new Error('Tu ficha se calificó como incompatible con el servidor: no puedes enviar más fichas');
        if (guardadaDemo(d.yo.usuario) === c) { delete d.reservaCasa; guardar(); return { casa: c, hasta: null, guardada: true }; }
        const mia = reservaDemo();
        if (mia && mia.casa === c) {
          if (mia.ampliada) throw new Error('Ya ampliaste tu reserva una vez: no se puede ampliar más');
          d.reservaCasa = { casa: c, hasta: new Date(new Date(mia.hasta).getTime() + 2 * 3600000).toISOString(), ampliada: true }; guardar();
          return d.reservaCasa;
        }
        delete d.reservaCasa;
        if ((casasDemo().find((x) => x.nombre === c) || {}).llena) throw new Error(`${c} acaba de llenarse: elige otra casa con plaza`);
        d.reservaCasa = mia ? { casa: c, hasta: mia.hasta, ampliada: !!mia.ampliada } : { casa: c, hasta: new Date(Date.now() + 2 * 3600000).toISOString(), ampliada: false }; guardar();
        return d.reservaCasa;
      },
      async enviarFicha(datos) {
        const est = await demo.admision.estado(), staff = cargar().yo.rol === 'staff';
        if (!est.ficha.abierta && !staff) throw new Error('Las fichas están cerradas');
        if (!est.examen.aprobado && !staff) throw new Error('Primero hay que aprobar el examen de whitelist');
        if (est.ficha.bloqueada) throw new Error('Tu ficha se calificó como incompatible con el servidor: no puedes enviar más fichas');
        if (est.ficha.estado === 'pendiente') throw new Error('Ya tienes una ficha esperando revisión');
        const anos = Number(datos.edad);
        if (!Number.isInteger(anos) || anos < 18 || anos > 120) throw new Error('El personaje tiene que tener 18 años o más');
        if (anos > 18 && !/^Tardío/.test(datos.despertar || '')) throw new Error('Con más de 18 años, su Despertar tiene que ser tardío');
        if (datos.historia_drive ? !/^https:\/\/(drive|docs)\.google\.com\//i.test(datos.historia_enlace || '') : String(datos.historia || '').trim().split(/\s+/).filter(Boolean).length < 350) throw new Error(datos.historia_drive ? 'Pega el enlace de Google Drive o Google Docs de la historia' : 'La historia necesita al menos 350 palabras');
        if (!CASAS.includes(datos.casa)) throw new Error('Elige la casa de tu personaje');
        const casas = casasDemo();
        const llena = !!(casas.find((c) => c.nombre === datos.casa) || {}).llena;
        const reservada = !!(reservaDemo() && reservaDemo().casa === datos.casa);
        if (llena && !reservada && guardadaDemo(cargar().yo.usuario) !== datos.casa) throw new Error(`${datos.casa} está llena ahora mismo: elige otra casa con plaza`);
        delete cargar().reservaCasa;
        const d = { ...datos, edad: anos, casa_prevista: datos.casa, en_espera: false };
        delete d.esperar; delete d.casa_asignada; delete d.casas; delete d.rehacer_casa; delete d.incompatible;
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
  /* columnas de un personaje que puede ver cualquiera: SIN la ficha (historia, debilidades…),
     para que nadie lea la ficha de otro ni se descargue de más (actualizacion-26.sql) */
  const PJ = 'id, perfil_id, nombre, edad, bio, bio_fecha, color, foto_v, casa, estado, creado';
  /* Fotos de personaje: las listas traen solo «foto_v» (una huella de la foto) y la foto se guarda
     en este navegador. Solo se descarga si es nueva o ha cambiado (actualizacion-25.sql). */
  const fotos = (() => {
    let memP = null, dbP = null;
    const db = () => dbP = dbP || new Promise((res) => {
      try { const r = indexedDB.open('2toxic-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); }
    });
    const mem = () => memP = memP || (async () => {
      const m = new Map(), d = await db(); if (!d) return m;
      await new Promise((res) => { try { const rq = d.transaction('fotos').objectStore('fotos').openCursor(); rq.onsuccess = () => { const cur = rq.result; if (cur) { m.set(cur.key, cur.value); cur.continue(); } else res(); }; rq.onerror = () => res(); } catch (e) { res(); } });
      return m;
    })();
    async function guardar(m, id, v, f) { m.set(id, { v, f }); const d = await db(); if (d) try { d.transaction('fotos', 'readwrite').objectStore('fotos').put({ v, f }, id); } catch (e) { /* sin caché: no pasa nada */ } }
    // rellena .foto en todos los personajes que haya dentro de «datos» (listas, autores, miembros…)
    return async function conFotos(datos) {
      const pjs = [], ver = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(ver); return; } if (o.id && 'foto_v' in o) pjs.push(o); for (const k in o) if (o[k] && typeof o[k] === 'object') ver(o[k]); };
      ver(datos); if (!pjs.length) return datos;
      const m = await mem(), faltan = new Set();
      for (const o of pjs) {
        if (!o.foto_v) { o.foto = null; continue; }
        if (typeof o.foto === 'string') { const e = m.get(o.id); if (!e || e.v !== o.foto_v) await guardar(m, o.id, o.foto_v, o.foto); continue; }
        const e = m.get(o.id); if (e && e.v === o.foto_v) o.foto = e.f; else faltan.add(o.id);
      }
      if (faltan.size) {
        const ids = [...faltan], c = await cliente();
        for (let i = 0; i < ids.length; i += 40) {
          try { for (const r of ok(await c.from('personajes').select('id, foto, foto_v').in('id', ids.slice(i, i + 40)))) await guardar(m, r.id, r.foto_v, r.foto || null); } catch (e) { /* sin foto esta vez */ }
        }
        for (const o of pjs) if (faltan.has(o.id)) { const e = m.get(o.id); o.foto = e ? e.f : null; }
      }
      return datos;
    };
  })();
  async function miPersonajeSb() {
    if (pjCache !== undefined) return pjCache;
    const p = await perfil(); if (!p) return null;
    pjCache = await fotos(ok(await (await cliente()).from('personajes').select(PJ).eq('perfil_id', p.id).maybeSingle()));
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

    /* su propia ficha (la carta la usa) llega por su admisión, no leyendo la tabla */
    async miPersonaje() {
      const c = await miPersonajeSb();
      if (c && c.ficha === undefined && c.estado === 'aprobada') {
        try { const e = ok(await (await cliente()).rpc('admision_estado')); c.ficha = (e && e.ficha && e.ficha.datos) || null; } catch (x) { c.ficha = null; }
      }
      return c;
    },
    async crearPersonaje({ nombre, edad }) {
      const p = await perfil();
      pjCache = await fotos(ok(await (await cliente()).from('personajes').insert({ perfil_id: p.id, nombre, edad }).select(PJ).single()));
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
        // sin la foto (hasta 450 KB cada una): se pide al verla, de una en una
        const rows = ok(await c.from('historias').select(`id, personaje_id, texto, fondo, creado, autor:personajes(${PJ})`).gt('creado', desde).order('creado', { ascending: true }).limit(200));
        return fotos(rows.map((h) => ({ ...h, mia: !!yo && h.personaje_id === yo.id })));
      },
      async imagen(id) { return (ok(await (await cliente()).from('historias').select('imagen').eq('id', id).maybeSingle()) || {}).imagen || null; },
      async publicar({ imagen, texto, fondo }) {
        const yo = await miPersonajeSb(); if (!yo) throw new Error('Primero necesita un personaje');
        ok(await (await cliente()).from('historias').insert({ personaje_id: yo.id, imagen: imagen || null, texto: texto || null, fondo: fondo || null }));
      },
      async borrar(id) { ok(await (await cliente()).from('historias').delete().eq('id', id)); }
    },
    async personajes() { const c = await miPersonajeSb(); return fotos(ok(await (await cliente()).from('personajes').select(PJ).neq('id', c ? c.id : '00000000-0000-0000-0000-000000000000'))); },

    retratos: {
      // retratos y personajes tienen varias relaciones (autor, me gusta, comentarios): se dice cuál usar
      async listar(de) {
        const c = await cliente(), yo = await miPersonajeSb();
        let q = c.from('retratos').select(`*, autor:personajes!retratos_personaje_id_fkey(${PJ}), likes:retrato_likes(personaje_id), comentarios:retrato_comentarios(count)`);
        if (de) q = q.eq('personaje_id', de);
        const rows = await fotos(ok(await q.order('creado', { ascending: false }).limit(de ? 60 : 50)));
        return rows.map((r) => ({ ...r, imagen: r.imagen_url, mio: !!yo && r.personaje_id === yo.id, total: r.likes.length, meGusta: !!yo && r.likes.some((l) => l.personaje_id === yo.id),
          nComentarios: (r.comentarios && r.comentarios[0] && r.comentarios[0].count) || 0 }));
      },
      async ver(id) {
        const c = await cliente(), yo = await miPersonajeSb();
        const r = await fotos(ok(await c.from('retratos').select(`*, autor:personajes!retratos_personaje_id_fkey(${PJ}), likes:retrato_likes(personaje_id)`).eq('id', id).maybeSingle()));
        if (!r) throw new Error('Este retrato ya no existe');
        const com = await fotos(ok(await c.from('retrato_comentarios').select('*, autor:personajes!retrato_comentarios_personaje_id_fkey(id, nombre, color, foto_v)').eq('retrato_id', id).order('creado').limit(200)));
        return { ...r, imagen: r.imagen_url, mio: !!yo && r.personaje_id === yo.id, total: r.likes.length, meGusta: !!yo && r.likes.some((l) => l.personaje_id === yo.id),
          nComentarios: com.length, comentarios: com.map((m) => ({ ...m, mio: !!yo && m.personaje_id === yo.id })) };
      },
      async borrar(id) { ok(await (await cliente()).from('retratos').delete().eq('id', id)); },
      async comentar(id, texto) {
        const yo = await miPersonajeSb(); if (!yo) throw new Error('Primero necesita un personaje');
        ok(await (await cliente()).from('retrato_comentarios').insert({ retrato_id: id, personaje_id: yo.id, texto }));
      },
      async borrarComentario(id) { ok(await (await cliente()).from('retrato_comentarios').delete().eq('id', id)); },
      async publicar({ texto, imagen }) {
        const c = await cliente(), yo = await miPersonajeSb();
        let url = null;
        if (imagen && imagen.startsWith('data:')) {
          const blob = await (await fetch(imagen)).blob();
          const ruta = `${yo.id}/${Date.now()}.jpg`;
          ok(await c.storage.from('retratos').upload(ruta, blob, { contentType: 'image/jpeg' }));
          url = c.storage.from('retratos').getPublicUrl(ruta).data.publicUrl;
        }
        ok(await c.from('retratos').insert({ personaje_id: yo.id, texto: texto || '', imagen_url: url }));
      },
      async meGusta(id) {
        const c = await cliente(), yo = await miPersonajeSb();
        const ya = ok(await c.from('retrato_likes').select('retrato_id').eq('retrato_id', id).eq('personaje_id', yo.id));
        if (ya.length) ok(await c.from('retrato_likes').delete().eq('retrato_id', id).eq('personaje_id', yo.id));
        else ok(await c.from('retrato_likes').insert({ retrato_id: id, personaje_id: yo.id }));
      }
    },

    /* mascota: los galeones y lo comprado solo cambian con las funciones de Supabase */
    mascota: {
      async abierta() { try { const f = ok(await (await cliente()).from('ajustes_web').select('valor').eq('clave', 'mascota_abierta').maybeSingle()); return !!f && f.valor === 'true'; } catch (e) { return false; } },
      async get() {
        const yo = await miPersonajeSb(); if (!yo) return null;
        const r = ok(await (await cliente()).from('mascotas').select('*').eq('personaje_id', yo.id).maybeSingle());
        return r ? { ...r, premio: r.ultimo_premio } : null;
      },
      async adoptar(especie, nombre) { const r = ok(await (await cliente()).rpc('mascota_adoptar', { especie, nombre })); return { ...r, premio: r.ultimo_premio }; },
      async guardar(estado) { ok(await (await cliente()).rpc('mascota_guardar', { e: estado })); },
      async comprar(item) { const r = ok(await (await cliente()).rpc('mascota_comprar', { item })); return { ...r, premio: r.ultimo_premio }; },
      async usar(item) { const r = ok(await (await cliente()).rpc('mascota_usar', { item })); return { ...r, premio: r.ultimo_premio }; },
      async premio() { const r = ok(await (await cliente()).rpc('mascota_premio')); return { ...r, premio: r.ultimo_premio }; }
    },
    charla: {
      async listar() {
        const c = await cliente(), yo = await miPersonajeSb();
        const rows = ok(await c.from('charla').select('*, autor:personajes!charla_personaje_id_fkey(id, nombre, color)').order('creado', { ascending: false }).limit(80));
        return rows.reverse().map((m) => ({ ...m, mio: !!yo && m.personaje_id === yo.id }));
      },
      // solo los mensajes posteriores a «desde» (casi siempre ninguno: la respuesta pesa casi nada)
      async nuevos(desde) {
        const c = await cliente(), yo = await miPersonajeSb();
        const rows = ok(await c.from('charla').select('*, autor:personajes!charla_personaje_id_fkey(id, nombre, color)').gt('creado', desde).order('creado', { ascending: true }).limit(80));
        return rows.map((m) => ({ ...m, mio: !!yo && m.personaje_id === yo.id }));
      },
      async enviar(texto) {
        const yo = await miPersonajeSb(); if (!yo) throw new Error('Primero necesita un personaje');
        ok(await (await cliente()).from('charla').insert({ personaje_id: yo.id, texto }));
      },
      async borrar(id) { ok(await (await cliente()).from('charla').delete().eq('id', id)); }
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
      /* La lista llega sin el texto de las fichas ya resueltas (pesan mucho y se piden a menudo):
         solo vienen completas las pendientes y las de cambios pedidos. Las demás se completan con
         completar() al verlas, exportarlas o copiarlas. */
      async solicitudes() {
        const c = await cliente();
        const [rows, enCola] = await Promise.all([
          c.from('solicitudes').select('id, tipo, perfil_id, personaje_id, estado, nota, revisado_por, creado, d_nombre:datos->>nombre, d_incompatible:datos->>incompatible, perfil:perfiles!solicitudes_perfil_id_fkey(usuario), pj:personajes(nombre)').order('creado', { ascending: false }),
          c.from('solicitudes').select('id, datos').in('estado', ['pendiente', 'cambios'])]);
        const completos = new Map(ok(enCola).map((x) => [x.id, x.datos]));
        return ok(rows).map(({ d_nombre, d_incompatible, ...s }) => {
          const datos = completos.get(s.id);
          return { ...s, perfil: s.perfil ? s.perfil.usuario : '', personaje: s.pj ? s.pj.nombre : '',
            datos: datos || { nombre: d_nombre || undefined, incompatible: d_incompatible === 'true' }, datosParcial: !datos };
        });
      },
      async completar(lista) {
        const faltan = (lista || []).filter((s) => s && s.datosParcial), c = await cliente();
        for (let i = 0; i < faltan.length; i += 100) {
          const lote = faltan.slice(i, i + 100);
          const m = new Map(ok(await c.from('solicitudes').select('id, datos').in('id', lote.map((s) => s.id))).map((x) => [x.id, x.datos]));
          for (const s of lote) if (m.has(s.id)) { s.datos = m.get(s.id) || {}; s.datosParcial = false; }
        }
      },
      async casas() { return ok(await (await cliente()).rpc('casas_estado')); },
      async guardarMargen(n) { ok(await (await cliente()).from('ajustes_web').update({ valor: String(Math.max(1, Number(n) || 10)) }).eq('clave', 'casas_margen')); },
      async guardarFase(f) { ok(await (await cliente()).from('ajustes_web').update({ valor: f }).eq('clave', 'fase')); supa.fase = f; },
      async guardarMascota(si) { ok(await (await cliente()).from('ajustes_web').update({ valor: si ? 'true' : 'false' }).eq('clave', 'mascota_abierta')); },
      async resolver(id, estado, nota, extra) {
        const p = await perfil(), c = await cliente(), cambios = { estado, nota, revisado_por: p.id };
        if (extra && (extra.casa || extra.rehacer || extra.incompatible)) {
          const s = ok(await c.from('solicitudes').select('datos').eq('id', id).single());
          cambios.datos = { ...s.datos, ...(extra.casa ? { casa_asignada: casaExacta(extra.casa) } : {}), ...(extra.rehacer ? { rehacer_casa: true } : {}), ...(extra.incompatible ? { incompatible: true } : {}) };
        }
        ok(await c.from('solicitudes').update(cambios).eq('id', id));
      },
      async examenes() {
        const rows = ok(await (await cliente()).from('examen_intentos').select('*, perfil:perfiles(usuario, examen_ok)').order('creado', { ascending: false }).limit(500));
        return rows.map((r) => ({ ...r, perfil: r.perfil ? r.perfil.usuario : '', examen_ok: !!(r.perfil && r.perfil.examen_ok) }));
      },
      /* solo el staff puede leerlas (Supabase lo impide a los demás); no se guardan en la web */
      async preguntasExamen() { return ok(await (await cliente()).from('examen_preguntas').select('id, pregunta, opciones, correcta, activa').order('id')); },
      async borrar(ids) { ok(await (await cliente()).from('solicitudes').delete().in('id', ids)); },
      /* solo cambia el texto de la nota: no cambia el estado ni vuelve a avisar en Discord */
      async editarNota(id, nota) { ok(await (await cliente()).from('solicitudes').update({ nota }).eq('id', id)); },
      /* ficha incompatible (actualizacion-23.sql): marcada, esa persona no puede enviar más fichas; desmarcada, vuelve a poder */
      async marcarIncompatible(id, si) {
        const c = await cliente(), s = ok(await c.from('solicitudes').select('datos').eq('id', id).single());
        ok(await c.from('solicitudes').update({ datos: { ...s.datos, incompatible: !!si } }).eq('id', id));
      },
      async borrarExamenes(ids) { ok(await (await cliente()).from('examen_intentos').delete().in('id', ids)); },
      /* Archivo de fichas (actualizacion-18.sql): copia de cada ficha enviada; solo el staff la lee.
         La lista llega sin el texto de la ficha (pesa poco); el texto se pide al abrirla. */
      async archivo() {
        const c = await cliente(), out = [];
        for (let i = 0; ; i += 1000) {
          const rows = ok(await c.from('fichas_archivo').select('id, perfil_id, usuario, discord_id, nombre, estado, nota, revisado_por, origen, creado, actualizado, casa:datos->>casa_asignada, casa_prev:datos->>casa_prevista, incompatible:datos->>incompatible')
            .order('creado', { ascending: false }).range(i, i + 999));
          out.push(...rows);
          if (rows.length < 1000) break;
        }
        return out.map((r) => ({ ...r, clave: r.perfil_id || r.usuario || r.id, casa: r.casa || r.casa_prev || '', incompatible: r.incompatible === 'true' }));
      },
      async fichaArchivo(id) { return (ok(await (await cliente()).from('fichas_archivo').select('datos').eq('id', id).single()) || {}).datos || {}; },
      async notas() { return ok(await (await cliente()).from('ficha_notas').select('*').order('creado', { ascending: false })).map((n) => ({ ...n, clave: n.perfil_id })); },
      async notaGuardar(n) {
        const c = await cliente();
        if (n.id) ok(await c.from('ficha_notas').update({ texto: n.texto, tipo: n.tipo }).eq('id', n.id));
        else ok(await c.from('ficha_notas').insert({ perfil_id: n.clave, tipo: n.tipo || 'general', texto: n.texto }));
      },
      async notaBorrar(id) { ok(await (await cliente()).from('ficha_notas').delete().eq('id', id)); }
    },

    admision: {
      async estado() { return ok(await (await cliente()).rpc('admision_estado')); },
      async preguntas() { return ok(await (await cliente()).rpc('examen_preguntas_ver')); },
      async corregir(respuestas) { return ok(await (await cliente()).rpc('examen_corregir', { respuestas })); },
      async casas() { return ok(await (await cliente()).rpc('casas_estado')); },
      async miReserva() { return ok(await (await cliente()).rpc('mi_reserva_casa')) || null; },
      async reservarCasa(c) { return ok(await (await cliente()).rpc('casa_reservar', { c: c || null })) || null; },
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
        const rows = await fotos(ok(await (await cliente()).from('grupo_mensajes').select(`*, autor:personajes(${PJ})`).eq('grupo_id', id).order('creado')));
        return rows.map((m) => ({ ...m, mio: m.de === yo.id }));
      },
      async enviar(id, texto) { const yo = await miPersonajeSb(); ok(await (await cliente()).from('grupo_mensajes').insert({ grupo_id: id, de: yo.id, texto })); },
      async info(id) { const g = await fotos(ok(await (await cliente()).from('grupos').select(`*, gente:grupo_miembros(personajes(${PJ}))`).eq('id', id).single())); return { ...g, gente: g.gente.map((x) => x.personajes) }; }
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

  let faseDemo = null; if (!conectado) { try { faseDemo = (JSON.parse(localStorage.getItem(KEY)) || {}).fase || null; } catch (e) { faseDemo = null; } }
  return Object.assign(conectado ? supa : demo, { conectado, fase: faseDemo || ESPEJO_FASE, examen: EXAMEN, apellidosCanon: APELLIDOS_CANON, casasNombres: CASAS, casaSugerida, mascotaCatalogo: MASCOTA_CATALOGO, hoyMadrid });
})();
