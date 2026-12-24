// Lectura de la frase: normalización, idioma, la marca del fin del saldo, la marca de la D4, los supuestos,
// la moneda pedida y las palabras con que se busca la cuenta. Todo sobre texto normalizado.
// Copias declaradas (ver LEEME, «Lo copiado»): `normalizar`, `codigoMoneda` y `contienePalabra` de
// duet/derivadas/texto.ts (rama duet/derivadas-v2, ee10f7d), sin cambios; las marcas de supuesto contrafactual
// (MARCA_*, NEGATIVA_*, CESE_*) del mismo archivo, sin cambios; RE_PROYECCION y RE_FUTURO de
// duet/derivadas/horizonte.ts (misma rama), sin cambios, solo para reconocer la D4 y sacarla. El resto es nuevo.

import type { Idioma } from './tipos.ts';

/** Minúsculas, sin acentos, sin signos ¿?¡!, comillas tipográficas a rectas, espacios simples. (Copia.) */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u00b4`]/g, "'")
    .replace(/[\u201c\u201d«»"]/g, ' ')
    .replace(/[¿?¡!;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Moneda nombrada en la frase o en una línea → código. (Copia.)
 * 'PESOS' se deja así a propósito: nunca se vuelve otra moneda por sí solo (ley de la casa, 19 dic).
 */
export function codigoMoneda(s: string): string {
  const t = normalizar(s).replace(/\s+/g, '');
  if (['$', 'us$', 'u$s', 'usd', 'dolar', 'dolares', 'dollar', 'dollars', 'bucks'].includes(t)) return 'USD';
  if (['c$', 'nio', 'cordoba', 'cordobas'].includes(t)) return 'NIO';
  if (['€', 'eur', 'euro', 'euros'].includes(t)) return 'EUR';
  if (['peso', 'pesos'].includes(t)) return 'PESOS';
  return s.trim().toUpperCase();
}

/** ¿Contiene el texto normalizado la palabra (o su singular/plural en -s / -es)? (Copia.) */
export function contienePalabra(textoNormalizado: string, palabra: string): boolean {
  const p = palabra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const formas = new Set([p, p.replace(/s$/, ''), p.replace(/es$/, ''), `${p}s`, `${p}es`].filter(Boolean));
  return new RegExp(`\\b(${[...formas].join('|')})\\b`).test(textoNormalizado);
}

// ---------------------------------------------------------------- idioma

/** Cuenta palabras de cada idioma; gana el que más trae (empate → español). Nuevo, con las palabras de esta forma. */
export function leerIdioma(n: string): Idioma {
  const en = (n.match(/\b(how|long|when|will|would|does|do|money|my|the|in|of|run|runs|out|last|lasts|until|account|at|this|rate|much|have|i|is|it|be|gone|left|days|weeks|months|many|by)\b/g) ?? []).length;
  const es = (n.match(/\b(cuando|cuanto|cuanta|para|hasta|se|me|acaba|acabara|termina|alcanza|alcanzara|dura|durara|dinero|plata|lo|de|del|la|el|mi|mis|en|sueldo|tiempo|que|dia|quedo|sin|a|este|ritmo|tendre|queda)\b/g) ?? []).length;
  return en > es ? 'en' : 'es';
}

// ---------------------------------------------------------------- la marca del fin del saldo (la que manda)

const VERBO_FIN_ES = '(?:acaban|acabaran|terminan|terminaran|agotan|acaba|acabara|acabaria|termina|terminara|agota|agotara|va a acabar|va a terminar|va a agotar|acabo|termino)';
const VERBO_DURA_ES = '(?:alcanza|alcanzara|alcanzaria|da|dara|dura|durara|aguanta|aguantara|llega|llegara)';

/**
 * La pregunta por el fin del saldo: «cuándo se acaba», «para cuánto (tiempo) alcanza», «hasta cuándo», «cuánto tiempo
 * me dura», «cuándo me quedo sin», «how long will … last», «when will … run out». Sin esta marca la frase no es de
 * este módulo, traiga lo que traiga.
 */
export const RE_FIN = new RegExp(
  [
    `\\bcuando se (?:me |nos |le )?${VERBO_FIN_ES}\\b`,
    `\\ben cuanto tiempo se (?:me |nos )?${VERBO_FIN_ES}\\b`,
    `\\bque dia se (?:me |nos )?${VERBO_FIN_ES}\\b`,
    `\\bcuando (?:me |nos )?(?:quedo|quedare|quedamos|voy a quedar|vamos a quedar) sin\\b`,
    `\\bpara cuant[oa]s? (?:tiempo |dias |semanas |meses )?(?:me |nos )?${VERBO_DURA_ES}\\b`,
    `\\bhasta cuando (?:me |nos )?${VERBO_DURA_ES}\\b`,
    `\\bcuant[oa]s? (?:tiempo|dias|semanas|meses) (?:mas )?(?:me |nos )?${VERBO_DURA_ES}\\b`,
    `\\bhow long (?:will|would|does|do|is|can|could)\\b.{0,80}?\\b(?:last|hold out|keep me going|be enough)\\b`,
    `\\bhow many (?:days|weeks|months) (?:will|would|does|do|can|could)\\b.{0,80}?\\blast\\b`,
    `\\bhow long until\\b.{0,80}?\\b(?:runs? out|is gone|hits? zero)\\b`,
    `\\bwhen (?:will|would|does|do|is|am)\\b.{0,80}?\\b(?:run out|runs out|run dry|be gone|hit zero|be empty)\\b`,
    `\\bwhen (?:will|do) (?:i|we) run out\\b`,
  ].join('|'),
);

// ---------------------------------------------------------------- la D4 de las derivadas (para sacarla)

/** (Copia de duet/derivadas/horizonte.ts.) «a este ritmo», «si sigo así», «at this rate»…: un ritmo sin supuesto. */
export const RE_PROYECCION =
  /\b(a este ritmo|al ritmo que voy|al paso que voy|a como voy|si sigo (asi|igual|como voy|gastando|ahorrando|ganando)|si (las cosas )?siguen (asi|igual)|siguiendo asi|at this rate|at the current rate|at my current rate|at this pace|if i keep (going|this up|it up|spending|saving|earning)( like this| this way)?|if things (stay|keep going|continue)|keeping this up)\b/;

/** (Copia de duet/derivadas/horizonte.ts.) Verbos en futuro de gasto, ingreso o ahorro: también piden proyección. */
export const RE_FUTURO =
  /\b(gastare|gastaremos|ahorrare|ganare|voy a gastar|voy a ahorrar|voy a ganar|will i spend|will i save|will i earn|will i make|am i going to spend|i'm going to spend|i will spend|i'll spend)\b/;

/** Nuevo: la cifra a una fecha que pregunta la D4 («¿cuánto tendré…?», «how much will I have…?»). */
export const RE_CIFRA_FUTURA =
  /\b(cuanto (tendre|voy a tener|me quedara|me va a quedar|me queda|habra|tendria)|que saldo tendre|how much (will|would) (i|we) have|how much (money )?(will|would) (be left|remain|i have left)|what will my balance be)\b/;

// ---------------------------------------------------------------- supuestos (puerta de no reconocido)

// (Copia de duet/derivadas/texto.ts.) Las marcas de los contrafactuales.
const MARCA_ES = /\b(si (yo )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de haber)\b/;
const MARCA_EN = /(\bif (i|we)(?: had|'d| would have| would've)\b|^had (i|we)\b|\bwhat if i had\b)/;
const NEGATIVA_ES =
  /\b(si (yo )?no (le |les |lo |la |los |las |me |te |se |nos )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de no haber(le|lo|la)?)\b/;
const NEGATIVA_EN = /(\bif (i|we) (hadn't|had not|hadnt|didn't|did not|didnt|wouldn't have)\b|^had (i|we) not\b)/;
const CESE_ES = /\bsi (yo )?(dejo|dejara|dejase|dejaria|dejare|dejamos|dejaramos|dejasemos) de\b/;
const CESE_EN = /\bif (i|we) (stop|stopped|were to stop|quit|quitted|gave up|give up|cut out|cut back on)\b/;

/**
 * Nuevo: otro supuesto que cambia el ritmo («si gasto 20 al día…», «si me pagan…», «what if…», «suppose…», «if I spend…»).
 * No cuentan como supuesto los «si sigo así» de RE_PROYECCION: esos son el ritmo mismo. «Would» solo, sin «if»,
 * tampoco («how long would my money last» es la pregunta de esta forma, dicha con cortesía).
 */
const OTRO_SUPUESTO = /(\bsi (yo |nosotros |no )?[a-z]{2,}|\bsupon(go|gamos|iendo)\b|\bif (i|we|you|my)\b|\bwhat if\b|\bsuppose\b)/;

export function esSupuesto(n: string): boolean {
  if ([MARCA_ES, MARCA_EN, NEGATIVA_ES, NEGATIVA_EN, CESE_ES, CESE_EN].some((re) => re.test(n))) return true;
  const sinRitmo = n.replace(RE_PROYECCION, ' ');
  return OTRO_SUPUESTO.test(sinRitmo);
}

// ---------------------------------------------------------------- moneda de la frase

const RE_MONEDA_FRASE = /\b(?:en|in) (dolares|dolar|dollars|usd|cordobas|cordoba|nio|pesos|peso|euros|euro|eur|mxn)\b/;

/** «en dólares», «in córdobas»: la moneda en que la frase pide las cifras. (Nueva aquí; la misma lectura que derivadas.) */
export function leerMonedaFrase(n: string): { moneda: string; texto: string } | null {
  const m = RE_MONEDA_FRASE.exec(n);
  return m ? { moneda: codigoMoneda(m[1]), texto: m[0] } : null;
}

// ---------------------------------------------------------------- tarjetas

/** Palabras que nombran una tarjeta en la frase o en el nombre de una cuenta. */
export const RE_TARJETA = /\b(tarjetas?|card|cards|visa|mastercard|master card|amex|american express|credito|credit)\b/;

// ---------------------------------------------------------------- palabras de la cuenta

/** Palabras que nombran dinero sin nombrar una cuenta: «el sueldo», «la plata», «my money». */
export const DINERO_SIN_CUENTA = new Set([
  'dinero', 'plata', 'sueldo', 'sueldos', 'salario', 'salarios', 'quincena', 'quincenas', 'pago', 'saldo', 'fondos', 'reales',
  'money', 'cash', 'salary', 'paycheck', 'paychecks', 'pay', 'wages', 'balance', 'funds',
]);

const VACIAS = new Set([
  // español
  'cuando', 'cuanto', 'cuanta', 'cuantos', 'cuantas', 'para', 'hasta', 'que', 'dia', 'dias', 'tiempo', 'semanas', 'meses', 'mas',
  'se', 'me', 'nos', 'le', 'mi', 'mis', 'tu', 'tus', 'su', 'sus', 'lo', 'la', 'el', 'los', 'las', 'de', 'del', 'en', 'al', 'a', 'y',
  'o', 'u', 'un', 'una', 'con', 'que', 'yo', 'esta', 'este', 'esto', 'eso', 'esa', 'ese', 'tengo', 'hay', 'va', 'voy', 'sin',
  'acaba', 'acabara', 'acabaria', 'acabo', 'termina', 'terminara', 'termino', 'agota', 'agotara', 'alcanza', 'alcanzara',
  'alcanzaria', 'da', 'dara', 'dura', 'durara', 'aguanta', 'aguantara', 'llega', 'llegara', 'quedo', 'quedare', 'quedamos',
  'quedar', 'acabar', 'terminar', 'agotar', 'ritmo', 'paso', 'sigo', 'asi', 'igual', 'como', 'ahora', 'hoy', 'todo', 'toda',
  'cuenta', 'cuentas', 'banco', 'bancos', 'tiene', 'tienes', 'si', 'sigo', 'siguen', 'siguiendo', 'cosas', 'pasar',
  // inglés
  'how', 'long', 'many', 'much', 'when', 'will', 'would', 'does', 'do', 'is', 'can', 'could', 'am', 'are', 'be', 'been', 'the',
  'my', 'our', 'i', 'we', 'me', 'in', 'on', 'of', 'at', 'to', 'for', 'from', 'it', 'its', 'this', 'that', 'last', 'lasts', 'run',
  'runs', 'out', 'dry', 'gone', 'until', 'hit', 'hits', 'zero', 'empty', 'hold', 'keep', 'going', 'enough', 'days', 'weeks',
  'months', 'rate', 'current', 'pace', 'account', 'accounts', 'bank', 'have', 'left', 'there', 'and', 'or', 'a', 'an', 'up',
  // monedas
  'dolares', 'dolar', 'dollars', 'dollar', 'usd', 'cordobas', 'cordoba', 'nio', 'pesos', 'peso', 'euros', 'euro', 'eur', 'mxn',
]);

/**
 * Las palabras de contenido de la frase, sin la marca del fin, sin la marca de ritmo, sin la moneda pedida, sin números
 * y sin palabras vacías. Con ellas se busca la cuenta en el libro.
 */
export function palabrasDeCuenta(n: string, quitar: readonly string[]): string[] {
  let t = ` ${n} `;
  for (const q of [...quitar].sort((a, b) => b.length - a.length)) if (q) t = t.split(q).join(' ');
  return t
    .split(/[\s,.;/]+/)
    .map((w) => w.replace(/'s$/, ''))
    .filter((w) => w.length >= 2 && !VACIAS.has(w) && !/^[\d$%€]/.test(w));
}
