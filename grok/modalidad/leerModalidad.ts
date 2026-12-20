import { tokensDe } from './normalizar.ts';
import type { Idioma, Modalidad } from './tipos.ts';

/**
 * Lee la modalidad del hecho de UN fragmento entero: si lo
 * que se dice ocurrió, no ocurrió, es plan, cuelga de una
 * condición, es deseo o es pregunta. Lee solo las señales
 * declaradas en este censo, casi todas en la apertura del
 * fragmento, que es donde el dictado pone la modalidad.
 * Sin señal declarada devuelve `null`: una afirmación sin
 * marca no es de este lector, y adivinar la modalidad de un
 * hecho sería asentar planes e hipótesis como si hubieran
 * pasado. El orden de las cercas es el de la fuerza de la
 * señal: la pregunta manda sobre todo, la condición sobre
 * la negación, y la negación sobre el plan («no voy a
 * pagar» niega un plan: es negación).
 */
export function leerModalidad(frase: string, idioma: Idioma): Modalidad | null {
  if (idioma !== 'es' && idioma !== 'en') return null;
  if (typeof frase !== 'string') return null;

  // La pregunta se busca en el texto crudo: el pliegue
  // retira los signos de los bordes.
  if (frase.includes('?') || frase.includes('¿')) return 'pregunta';

  const t = tokensDe(frase);
  if (t.length === 0) return null;
  return idioma === 'es' ? leerEs(t) : leerEn(t);
}

function abreCon(t: string[], marca: string[]): boolean {
  return t.length >= marca.length && marca.every((w, k) => t[k] === w);
}

function contiene(t: string[], marca: string[]): boolean {
  for (let i = 0; i + marca.length <= t.length; i++) {
    if (marca.every((w, k) => t[i + k] === w)) return true;
  }
  return false;
}

/* ---------------- español ---------------- */

// Verbos de pasado del censo, en apertura: el libro de la
// casa se dicta con estos verbos.
const PASADO_ES = new Set([
  'gaste', 'pague', 'compre', 'recibi', 'cobre', 'vendi', 'ahorre', 'preste',
  'entro', 'salio', 'salieron', 'pagaron', 'gano', 'perdio',
]);

// Anclas de tiempo pasada: valen en cualquier posición.
const ANCLAS_PASADO_ES: string[][] = [
  ['ayer'], ['anoche'], ['anteayer'],
  ['la', 'semana', 'pasada'], ['el', 'mes', 'pasado'], ['el', 'ano', 'pasado'],
];

// Anclas de tiempo futura en apertura.
const FUTURO_ABRE_ES: string[][] = [
  ['manana'], ['pasado', 'manana'],
  ['la', 'proxima', 'semana'], ['el', 'proximo', 'mes'], ['el', 'mes', 'que', 'viene'],
  ['el', 'lunes'], ['el', 'martes'], ['el', 'miercoles'], ['el', 'jueves'],
  ['el', 'viernes'], ['el', 'sabado'], ['el', 'domingo'],
];

// Lo que sigue a «no» en apertura y es territorio de
// correcciones: allí este lector calla.
const NO_DE_CORRECCION = new Set(['era', 'eran', 'es', 'fue', 'fueron', 'lo']);

function leerEs(t: string[]): Modalidad | null {
  if (t[0] === 'si') return 'condicional';

  if (t[0] === 'no') {
    if (t.length >= 2 && NO_DE_CORRECCION.has(t[1]!)) return null;
    return 'negacion';
  }
  if (t[0] === 'nunca' || t[0] === 'jamas' || t[0] === 'tampoco') return 'negacion';

  if (t[0] === 'ojala') return 'deseo';
  if (t[0] === 'quiero' || t[0] === 'quisiera' || abreCon(t, ['me', 'gustaria'])) return 'deseo';

  if (abreCon(t, ['voy', 'a']) || abreCon(t, ['vamos', 'a'])) return 'futuro';
  for (const marca of FUTURO_ABRE_ES) {
    if (abreCon(t, marca)) return 'futuro';
  }

  for (const ancla of ANCLAS_PASADO_ES) {
    if (contiene(t, ancla)) return 'pasado';
  }
  if (PASADO_ES.has(t[0]!)) return 'pasado';

  return null;
}

/* ---------------- inglés ---------------- */

const PASADO_EN = new Set([
  'spent', 'paid', 'bought', 'received', 'got', 'sold', 'saved', 'earned',
]);

const ANCLAS_PASADO_EN: string[][] = [
  ['yesterday'], ['last', 'night'], ['last', 'week'], ['last', 'month'], ['last', 'year'],
];

const FUTURO_ABRE_EN: string[][] = [
  ['tomorrow'],
  ['next', 'week'], ['next', 'month'],
  ['on', 'monday'], ['on', 'tuesday'], ['on', 'wednesday'], ['on', 'thursday'],
  ['on', 'friday'], ['on', 'saturday'], ['on', 'sunday'],
];

function leerEn(t: string[]): Modalidad | null {
  if (t[0] === 'if') return 'condicional';

  if (
    abreCon(t, ['i', 'didnt']) || abreCon(t, ['i', 'did', 'not']) ||
    abreCon(t, ['i', 'dont']) || abreCon(t, ['i', 'never']) ||
    abreCon(t, ['we', 'didnt']) || abreCon(t, ['we', 'did', 'not']) ||
    t[0] === 'never'
  ) {
    return 'negacion';
  }

  if (
    abreCon(t, ['i', 'want']) || abreCon(t, ['i', 'wish']) ||
    abreCon(t, ['id', 'like']) || abreCon(t, ['i', 'would', 'like'])
  ) {
    return 'deseo';
  }

  if (
    abreCon(t, ['i', 'will']) || abreCon(t, ['ill']) ||
    abreCon(t, ['im', 'going', 'to']) || abreCon(t, ['i', 'am', 'going', 'to']) ||
    abreCon(t, ['we', 'will'])
  ) {
    return 'futuro';
  }
  for (const marca of FUTURO_ABRE_EN) {
    if (abreCon(t, marca)) return 'futuro';
  }

  for (const ancla of ANCLAS_PASADO_EN) {
    if (contiene(t, ancla)) return 'pasado';
  }
  if (PASADO_EN.has(t[0]!)) return 'pasado';
  // El inglés dicta el sujeto delante del verbo: «i spent…».
  if (
    (t[0] === 'i' || t[0] === 'we' || t[0] === 'she' || t[0] === 'he' || t[0] === 'they') &&
    t.length >= 2 && PASADO_EN.has(t[1]!)
  ) {
    return 'pasado';
  }

  return null;
}
