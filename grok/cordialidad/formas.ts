import { normalizar } from './normalizar.ts';
import type { Familia, FormaDetectada, Idioma } from './tipos.ts';

type IdiomaTurno = Idioma | 'ambos';

interface Entrada {
  readonly familia: Familia;
  readonly idioma: IdiomaTurno;
}

/**
 * Formas puras, ya normalizadas. El turno entero tiene que coincidir
 * con una de estas cadenas (tras quitar muletillas cerradas).
 * Cualquier palabra de más — pregunta, orden, cifra, hecho — deja
 * el turno fuera y el módulo devuelve null.
 */
const FORMAS: ReadonlyArray<readonly [string, Entrada]> = [
  // —— Saludo · español ——
  ['hola', { familia: 'saludo', idioma: 'es' }],
  ['hola hola', { familia: 'saludo', idioma: 'es' }],
  ['holis', { familia: 'saludo', idioma: 'es' }],
  ['buenas', { familia: 'saludo', idioma: 'es' }],
  ['muy buenas', { familia: 'saludo', idioma: 'es' }],
  ['buenas buenas', { familia: 'saludo', idioma: 'es' }],
  ['hola buenas', { familia: 'saludo', idioma: 'es' }],
  ['buenos dias', { familia: 'saludo', idioma: 'es' }],
  ['buen dia', { familia: 'saludo', idioma: 'es' }],
  ['muy buenos dias', { familia: 'saludo', idioma: 'es' }],
  ['buenas tardes', { familia: 'saludo', idioma: 'es' }],
  ['muy buenas tardes', { familia: 'saludo', idioma: 'es' }],
  ['buenas noches', { familia: 'saludo', idioma: 'es' }],
  ['muy buenas noches', { familia: 'saludo', idioma: 'es' }],
  ['saludos', { familia: 'saludo', idioma: 'es' }],
  ['un saludo', { familia: 'saludo', idioma: 'es' }],
  ['saludo', { familia: 'saludo', idioma: 'es' }],

  // —— Saludo · inglés ——
  ['hi', { familia: 'saludo', idioma: 'en' }],
  ['hello', { familia: 'saludo', idioma: 'en' }],
  ['hi there', { familia: 'saludo', idioma: 'en' }],
  ['hello there', { familia: 'saludo', idioma: 'en' }],
  ['hey there', { familia: 'saludo', idioma: 'en' }],
  ['hi hi', { familia: 'saludo', idioma: 'en' }],
  ['hello hello', { familia: 'saludo', idioma: 'en' }],
  ['good morning', { familia: 'saludo', idioma: 'en' }],
  ['good afternoon', { familia: 'saludo', idioma: 'en' }],
  ['good evening', { familia: 'saludo', idioma: 'en' }],
  ['good day', { familia: 'saludo', idioma: 'en' }],
  ['greetings', { familia: 'saludo', idioma: 'en' }],
  ['morning', { familia: 'saludo', idioma: 'en' }],
  ['howdy', { familia: 'saludo', idioma: 'en' }],
  ['hiya', { familia: 'saludo', idioma: 'en' }],

  // —— Saludo · compartido ——
  ['hey', { familia: 'saludo', idioma: 'ambos' }],

  // —— Despedida · español ——
  ['adios', { familia: 'despedida', idioma: 'es' }],
  ['nos vemos', { familia: 'despedida', idioma: 'es' }],
  ['hasta luego', { familia: 'despedida', idioma: 'es' }],
  ['hasta pronto', { familia: 'despedida', idioma: 'es' }],
  ['hasta manana', { familia: 'despedida', idioma: 'es' }],
  ['hasta la proxima', { familia: 'despedida', idioma: 'es' }],
  ['hasta la vista', { familia: 'despedida', idioma: 'es' }],
  ['nos vemos luego', { familia: 'despedida', idioma: 'es' }],
  ['nos vemos pronto', { familia: 'despedida', idioma: 'es' }],
  ['chao', { familia: 'despedida', idioma: 'es' }],
  ['chau', { familia: 'despedida', idioma: 'es' }],
  ['me voy', { familia: 'despedida', idioma: 'es' }],
  ['me despido', { familia: 'despedida', idioma: 'es' }],

  // —— Despedida · inglés ——
  ['bye', { familia: 'despedida', idioma: 'en' }],
  ['goodbye', { familia: 'despedida', idioma: 'en' }],
  ['good bye', { familia: 'despedida', idioma: 'en' }],
  ['bye bye', { familia: 'despedida', idioma: 'en' }],
  ['see you', { familia: 'despedida', idioma: 'en' }],
  ['see you later', { familia: 'despedida', idioma: 'en' }],
  ['see you soon', { familia: 'despedida', idioma: 'en' }],
  ['see ya', { familia: 'despedida', idioma: 'en' }],
  ['see you tomorrow', { familia: 'despedida', idioma: 'en' }],
  ['take care', { familia: 'despedida', idioma: 'en' }],
  ['later', { familia: 'despedida', idioma: 'en' }],
  ['catch you later', { familia: 'despedida', idioma: 'en' }],
  ['im off', { familia: 'despedida', idioma: 'en' }],
  ['i have to go', { familia: 'despedida', idioma: 'en' }],
  ['got to go', { familia: 'despedida', idioma: 'en' }],
  ['good night', { familia: 'despedida', idioma: 'en' }],
  ['farewell', { familia: 'despedida', idioma: 'en' }],

  // —— Agradecimiento · español ——
  ['gracias', { familia: 'agradecimiento', idioma: 'es' }],
  ['muchas gracias', { familia: 'agradecimiento', idioma: 'es' }],
  ['mil gracias', { familia: 'agradecimiento', idioma: 'es' }],
  ['gracias mil', { familia: 'agradecimiento', idioma: 'es' }],
  ['muchisimas gracias', { familia: 'agradecimiento', idioma: 'es' }],
  ['te agradezco', { familia: 'agradecimiento', idioma: 'es' }],
  ['te lo agradezco', { familia: 'agradecimiento', idioma: 'es' }],
  ['se agradece', { familia: 'agradecimiento', idioma: 'es' }],
  ['muy agradecido', { familia: 'agradecimiento', idioma: 'es' }],
  ['muy agradecida', { familia: 'agradecimiento', idioma: 'es' }],
  ['gracias de verdad', { familia: 'agradecimiento', idioma: 'es' }],
  ['mil gracias de verdad', { familia: 'agradecimiento', idioma: 'es' }],

  // —— Agradecimiento · inglés ——
  ['thanks', { familia: 'agradecimiento', idioma: 'en' }],
  ['thank you', { familia: 'agradecimiento', idioma: 'en' }],
  ['thanks a lot', { familia: 'agradecimiento', idioma: 'en' }],
  ['thanks so much', { familia: 'agradecimiento', idioma: 'en' }],
  ['thank you so much', { familia: 'agradecimiento', idioma: 'en' }],
  ['thank you very much', { familia: 'agradecimiento', idioma: 'en' }],
  ['thanks very much', { familia: 'agradecimiento', idioma: 'en' }],
  ['many thanks', { familia: 'agradecimiento', idioma: 'en' }],
  ['much appreciated', { familia: 'agradecimiento', idioma: 'en' }],
  ['appreciate it', { familia: 'agradecimiento', idioma: 'en' }],
  ['i appreciate it', { familia: 'agradecimiento', idioma: 'en' }],
  ['thanks a bunch', { familia: 'agradecimiento', idioma: 'en' }],
  ['cheers', { familia: 'agradecimiento', idioma: 'en' }],

  // —— Apertura social · español ——
  ['como estas', { familia: 'apertura', idioma: 'es' }],
  ['como esta', { familia: 'apertura', idioma: 'es' }],
  ['como te va', { familia: 'apertura', idioma: 'es' }],
  ['que tal', { familia: 'apertura', idioma: 'es' }],
  ['que tal todo', { familia: 'apertura', idioma: 'es' }],
  ['que tal estas', { familia: 'apertura', idioma: 'es' }],
  ['como andas', { familia: 'apertura', idioma: 'es' }],
  ['como va', { familia: 'apertura', idioma: 'es' }],
  ['como va todo', { familia: 'apertura', idioma: 'es' }],
  ['como te encuentras', { familia: 'apertura', idioma: 'es' }],
  ['todo bien', { familia: 'apertura', idioma: 'es' }],
  ['que hay', { familia: 'apertura', idioma: 'es' }],
  ['que hubo', { familia: 'apertura', idioma: 'es' }],
  ['quiubo', { familia: 'apertura', idioma: 'es' }],
  ['como estamos', { familia: 'apertura', idioma: 'es' }],
  ['como andamos', { familia: 'apertura', idioma: 'es' }],
  ['como vamos', { familia: 'apertura', idioma: 'es' }],

  // —— Apertura social · inglés ——
  ['how are you', { familia: 'apertura', idioma: 'en' }],
  ['how are you doing', { familia: 'apertura', idioma: 'en' }],
  ['hows it going', { familia: 'apertura', idioma: 'en' }],
  ['how is it going', { familia: 'apertura', idioma: 'en' }],
  ['whats up', { familia: 'apertura', idioma: 'en' }],
  ['what is up', { familia: 'apertura', idioma: 'en' }],
  ['how do you do', { familia: 'apertura', idioma: 'en' }],
  ['how have you been', { familia: 'apertura', idioma: 'en' }],
  ['hows everything', { familia: 'apertura', idioma: 'en' }],
  ['how is everything', { familia: 'apertura', idioma: 'en' }],
  ['how are things', { familia: 'apertura', idioma: 'en' }],
  ['how you doing', { familia: 'apertura', idioma: 'en' }],
  ['how ya doing', { familia: 'apertura', idioma: 'en' }],

  // —— Buenos deseos · español ——
  // «cuídate» y «que te vaya bien» vivían en despedida en v1; pasan
  // aquí porque esta tajada las nombra como buenos deseos.
  ['que tengas un buen dia', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que tengas buen dia', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que tengas un lindo dia', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que tengas un excelente dia', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que tengas un bonito dia', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que te vaya bien', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que te vaya muy bien', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que te vaya bonito', { familia: 'buenosDeseos', idioma: 'es' }],
  ['pasala bien', { familia: 'buenosDeseos', idioma: 'es' }],
  ['pasalo bien', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que la pases bien', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que lo pases bien', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que estes bien', { familia: 'buenosDeseos', idioma: 'es' }],
  ['cuidate', { familia: 'buenosDeseos', idioma: 'es' }],
  ['cuidate mucho', { familia: 'buenosDeseos', idioma: 'es' }],
  ['disfruta tu dia', { familia: 'buenosDeseos', idioma: 'es' }],
  ['que disfrutes el dia', { familia: 'buenosDeseos', idioma: 'es' }],

  // —— Buenos deseos · inglés ——
  // «take care» sigue en despedida: ya vivía ahí en v1.
  ['have a nice day', { familia: 'buenosDeseos', idioma: 'en' }],
  ['have a good day', { familia: 'buenosDeseos', idioma: 'en' }],
  ['have a great day', { familia: 'buenosDeseos', idioma: 'en' }],
  ['have a lovely day', { familia: 'buenosDeseos', idioma: 'en' }],
  ['have a wonderful day', { familia: 'buenosDeseos', idioma: 'en' }],
  ['have a good one', { familia: 'buenosDeseos', idioma: 'en' }],
  ['have a great one', { familia: 'buenosDeseos', idioma: 'en' }],
  ['enjoy your day', { familia: 'buenosDeseos', idioma: 'en' }],
  ['enjoy the rest of your day', { familia: 'buenosDeseos', idioma: 'en' }],
  ['all the best', { familia: 'buenosDeseos', idioma: 'en' }],

  // —— Respuesta al agradecimiento · español ——
  ['de nada', { familia: 'respuestaGracias', idioma: 'es' }],
  ['de nada de nada', { familia: 'respuestaGracias', idioma: 'es' }],
  ['no hay de que', { familia: 'respuestaGracias', idioma: 'es' }],
  ['no hay por que', { familia: 'respuestaGracias', idioma: 'es' }],
  ['a la orden', { familia: 'respuestaGracias', idioma: 'es' }],
  ['no hay problema', { familia: 'respuestaGracias', idioma: 'es' }],
  ['no es nada', { familia: 'respuestaGracias', idioma: 'es' }],
  ['con gusto', { familia: 'respuestaGracias', idioma: 'es' }],
  ['para eso estamos', { familia: 'respuestaGracias', idioma: 'es' }],

  // —— Respuesta al agradecimiento · inglés ——
  ['youre welcome', { familia: 'respuestaGracias', idioma: 'en' }],
  ['you are welcome', { familia: 'respuestaGracias', idioma: 'en' }],
  ['no problem', { familia: 'respuestaGracias', idioma: 'en' }],
  ['no problems', { familia: 'respuestaGracias', idioma: 'en' }],
  ['anytime', { familia: 'respuestaGracias', idioma: 'en' }],
  ['my pleasure', { familia: 'respuestaGracias', idioma: 'en' }],
  ['dont mention it', { familia: 'respuestaGracias', idioma: 'en' }],
  ['no worries', { familia: 'respuestaGracias', idioma: 'en' }],
  ['sure thing', { familia: 'respuestaGracias', idioma: 'en' }],

  // —— Felicitación pura · español ——
  ['felicidades', { familia: 'felicitacion', idioma: 'es' }],
  ['felicitaciones', { familia: 'felicitacion', idioma: 'es' }],
  ['enhorabuena', { familia: 'felicitacion', idioma: 'es' }],
  ['en hora buena', { familia: 'felicitacion', idioma: 'es' }],
  ['muchas felicidades', { familia: 'felicitacion', idioma: 'es' }],
  ['mil felicidades', { familia: 'felicitacion', idioma: 'es' }],
  ['te felicito', { familia: 'felicitacion', idioma: 'es' }],

  // —— Felicitación pura · inglés ——
  ['congrats', { familia: 'felicitacion', idioma: 'en' }],
  ['congratulations', { familia: 'felicitacion', idioma: 'en' }],
  ['congrats to you', { familia: 'felicitacion', idioma: 'en' }],
  ['congratulations to you', { familia: 'felicitacion', idioma: 'en' }],
  ['many congratulations', { familia: 'felicitacion', idioma: 'en' }],

  // —— Disculpa pura · español ——
  ['perdon', { familia: 'disculpa', idioma: 'es' }],
  ['disculpa', { familia: 'disculpa', idioma: 'es' }],
  ['disculpe', { familia: 'disculpa', idioma: 'es' }],
  ['perdon por eso', { familia: 'disculpa', idioma: 'es' }],
  ['disculpa por eso', { familia: 'disculpa', idioma: 'es' }],
  ['disculpame', { familia: 'disculpa', idioma: 'es' }],
  ['perdoname', { familia: 'disculpa', idioma: 'es' }],
  ['lo siento', { familia: 'disculpa', idioma: 'es' }],
  ['mil disculpas', { familia: 'disculpa', idioma: 'es' }],
  ['una disculpa', { familia: 'disculpa', idioma: 'es' }],

  // —— Disculpa pura · inglés ——
  ['sorry', { familia: 'disculpa', idioma: 'en' }],
  ['my bad', { familia: 'disculpa', idioma: 'en' }],
  ['sorry about that', { familia: 'disculpa', idioma: 'en' }],
  ['im sorry', { familia: 'disculpa', idioma: 'en' }],
  ['i am sorry', { familia: 'disculpa', idioma: 'en' }],
  ['so sorry', { familia: 'disculpa', idioma: 'en' }],
  ['apologies', { familia: 'disculpa', idioma: 'en' }],
  ['i apologize', { familia: 'disculpa', idioma: 'en' }],

  // —— Chequeo de presencia / dictado · español ——
  ['me escuchas', { familia: 'chequeo', idioma: 'es' }],
  ['me oyes', { familia: 'chequeo', idioma: 'es' }],
  ['estas ahi', { familia: 'chequeo', idioma: 'es' }],
  ['sigues ahi', { familia: 'chequeo', idioma: 'es' }],
  ['probando', { familia: 'chequeo', idioma: 'es' }],
  ['probando probando', { familia: 'chequeo', idioma: 'es' }],
  ['me escuchas ahi', { familia: 'chequeo', idioma: 'es' }],
  ['me oyes ahi', { familia: 'chequeo', idioma: 'es' }],
  ['estas por ahi', { familia: 'chequeo', idioma: 'es' }],
  ['sigues por ahi', { familia: 'chequeo', idioma: 'es' }],
  ['me estas escuchando', { familia: 'chequeo', idioma: 'es' }],
  ['me estas oyendo', { familia: 'chequeo', idioma: 'es' }],
  ['me escuchas bien', { familia: 'chequeo', idioma: 'es' }],
  ['me oyes bien', { familia: 'chequeo', idioma: 'es' }],
  ['sigues ahi todavia', { familia: 'chequeo', idioma: 'es' }],
  ['hay alguien ahi', { familia: 'chequeo', idioma: 'es' }],
  ['me recibes', { familia: 'chequeo', idioma: 'es' }],
  ['prueba prueba', { familia: 'chequeo', idioma: 'es' }],
  ['estas ahi todavia', { familia: 'chequeo', idioma: 'es' }],

  // —— Chequeo de presencia / dictado · inglés ——
  ['can you hear me', { familia: 'chequeo', idioma: 'en' }],
  ['are you there', { familia: 'chequeo', idioma: 'en' }],
  ['you still there', { familia: 'chequeo', idioma: 'en' }],
  ['testing', { familia: 'chequeo', idioma: 'en' }],
  ['testing testing', { familia: 'chequeo', idioma: 'en' }],
  ['can you hear me now', { familia: 'chequeo', idioma: 'en' }],
  ['do you hear me', { familia: 'chequeo', idioma: 'en' }],
  ['are you still there', { familia: 'chequeo', idioma: 'en' }],
  ['still there', { familia: 'chequeo', idioma: 'en' }],
  ['you there', { familia: 'chequeo', idioma: 'en' }],
  ['can you hear me okay', { familia: 'chequeo', idioma: 'en' }],
  ['can you hear me ok', { familia: 'chequeo', idioma: 'en' }],
  ['do you hear me okay', { familia: 'chequeo', idioma: 'en' }],
  ['is anyone there', { familia: 'chequeo', idioma: 'en' }],
  ['anybody there', { familia: 'chequeo', idioma: 'en' }],
  ['testing one two', { familia: 'chequeo', idioma: 'en' }],
  ['you still around', { familia: 'chequeo', idioma: 'en' }],
  ['are you around', { familia: 'chequeo', idioma: 'en' }],

  // —— Deseo de ocasión · español ——
  ['feliz cumpleanos', { familia: 'deseoOcasion', idioma: 'es' }],
  ['feliz navidad', { familia: 'deseoOcasion', idioma: 'es' }],
  ['feliz ano nuevo', { familia: 'deseoOcasion', idioma: 'es' }],
  ['prospero ano nuevo', { familia: 'deseoOcasion', idioma: 'es' }],
  ['felices fiestas', { familia: 'deseoOcasion', idioma: 'es' }],
  ['feliz cumple', { familia: 'deseoOcasion', idioma: 'es' }],
  ['muy feliz cumpleanos', { familia: 'deseoOcasion', idioma: 'es' }],
  ['muy feliz navidad', { familia: 'deseoOcasion', idioma: 'es' }],
  ['muy feliz ano nuevo', { familia: 'deseoOcasion', idioma: 'es' }],
  ['feliz y prospero ano nuevo', { familia: 'deseoOcasion', idioma: 'es' }],
  ['feliz navidad y prospero ano nuevo', { familia: 'deseoOcasion', idioma: 'es' }],
  ['felices fiestas y prospero ano nuevo', { familia: 'deseoOcasion', idioma: 'es' }],
  ['felices pascuas', { familia: 'deseoOcasion', idioma: 'es' }],
  ['feliz cumpleanos a ti', { familia: 'deseoOcasion', idioma: 'es' }],

  // —— Deseo de ocasión · inglés ——
  ['happy birthday', { familia: 'deseoOcasion', idioma: 'en' }],
  ['merry christmas', { familia: 'deseoOcasion', idioma: 'en' }],
  ['happy new year', { familia: 'deseoOcasion', idioma: 'en' }],
  ['happy holidays', { familia: 'deseoOcasion', idioma: 'en' }],
  ['happy birthday to you', { familia: 'deseoOcasion', idioma: 'en' }],
  ['merry christmas to you', { familia: 'deseoOcasion', idioma: 'en' }],
  ['happy new year to you', { familia: 'deseoOcasion', idioma: 'en' }],
  ['happy holidays to you', { familia: 'deseoOcasion', idioma: 'en' }],
  ['merry christmas and happy new year', { familia: 'deseoOcasion', idioma: 'en' }],
  ['happy holidays and a happy new year', { familia: 'deseoOcasion', idioma: 'en' }],
  ['seasons greetings', { familia: 'deseoOcasion', idioma: 'en' }],
  ['happy easter', { familia: 'deseoOcasion', idioma: 'en' }],
];

/**
 * Formas de noche que, con `cierre === true`, se contestan como
 * despedida. `detectarForma` sigue clasificando «buenas noches»
 * como saludo, para no mover el censo de v1.
 */
const FORMAS_NOCHE_CIERRE = new Set([
  'buenas noches',
  'muy buenas noches',
  'good night',
]);

const INDICE: ReadonlyMap<string, Entrada> = new Map(FORMAS);

/** Muletillas que no convierten el turno en pregunta ni en orden. */
const MULETILLAS_CABEZA = new Set(['bueno', 'pues', 'well', 'so']);
const MULETILLAS_COLA = new Set(['pues', 'please']);
const MULETILLAS_FRASE_COLA = ['por favor'];

function buscar(forma: string): FormaDetectada | null {
  const e = INDICE.get(forma);
  if (!e) return null;
  return { familia: e.familia, idiomaTurno: e.idioma, forma };
}

function quitarMuletillas(n: string): string {
  let t = n;
  for (const frase of MULETILLAS_FRASE_COLA) {
    if (t.endsWith(' ' + frase)) t = t.slice(0, -(frase.length + 1)).trim();
  }
  const partes = t.split(' ').filter(Boolean);
  while (partes.length > 1 && MULETILLAS_CABEZA.has(partes[0])) partes.shift();
  while (partes.length > 1 && MULETILLAS_COLA.has(partes[partes.length - 1])) partes.pop();
  return partes.join(' ');
}

/**
 * Detecta si el texto es una forma social pura de una sola familia.
 * Devuelve null si hay cualquier contenido de más.
 */
export function detectarForma(texto: string): FormaDetectada | null {
  const n = normalizar(texto);
  if (!n) return null;
  if (/\d/.test(n)) return null;
  const directa = buscar(n);
  if (directa) return directa;
  const limpia = quitarMuletillas(n);
  if (limpia !== n) return buscar(limpia);
  return null;
}

/**
 * Idioma de la respuesta.
 *
 * Regla (cero fugas):
 * 1. Si el turno casa con una forma exclusiva de un idioma, ese
 *    idioma manda, aunque `idiomaSesion` diga otra cosa.
 * 2. Si el turno es una forma compartida (`hey`), se usa
 *    `idiomaSesion`.
 * 3. Nunca se responde en un idioma distinto del resuelto aquí.
 */
export function resolverIdioma(forma: FormaDetectada, idiomaSesion: Idioma): Idioma {
  if (forma.idiomaTurno === 'es' || forma.idiomaTurno === 'en') return forma.idiomaTurno;
  return idiomaSesion === 'en' ? 'en' : 'es';
}

/**
 * Familia con la que se responde. Con `cierre`, las formas de noche
 * pasan a despedida; el resto no cambia.
 */
export function familiaEfectiva(forma: FormaDetectada, cierre: boolean): Familia {
  if (cierre && FORMAS_NOCHE_CIERRE.has(forma.forma)) return 'despedida';
  return forma.familia;
}

/** Solo para pruebas: el censo cerrado de formas. */
export function censoFormas(): ReadonlyArray<readonly [string, Entrada]> {
  return FORMAS;
}
