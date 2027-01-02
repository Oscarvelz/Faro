// Lectura de la frase: normalización, idioma, la marca de la liquidación (la que manda), las marcas de los vecinos
// (el horizonte, la D4, el contrafactual), la cerca del interés, la moneda pedida y las palabras de la entidad.
// Todo sobre texto normalizado.
// Copias declaradas (ver LEEME, «Lo copiado»), sin cambios:
//   `normalizar`, `codigoMoneda`, `contienePalabra`, `leerMonedaFrase`, `RE_FIN`, `RE_PROYECCION`, `RE_FUTURO`,
//   `RE_CIFRA_FUTURA` y las marcas contrafactuales (MARCA_*, NEGATIVA_*, CESE_*): de duet/horizonte/texto.ts
//   (rama duet/horizonte-v1, b8a2a10), que a su vez las copia de duet/derivadas (ee10f7d).
// Nuevo: `RE_LIQUIDA`, `RE_DEUDA_FUTURA`, `RE_INTERES`, `esContrafactual`, `leerIdioma` (con las palabras de esta
// forma), `GENERICAS_DEUDA`, `VACIAS` y `palabrasDeEntidad`.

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
  const en = (n.match(/\b(if|i|we|pay|paying|paid|off|month|monthly|months|when|will|it|be|the|on|my|what|owe|until|clear|how|long|many|much|payments|at|this|rate|debt|done|by|in|out|still|of|per|every|each|is|does|need|should)\b/g) ?? []).length;
  const es = (n.match(/\b(si|abono|abonando|abonandole|pago|pagando|pagar|pagarla|pagarlo|pagarle|al|mes|mensuales|mensual|meses|cuando|termino|de|la|lo|el|en|cuantos|cuantas|cuanto|salgo|mi|deuda|debere|le|que|se|me|con|este|ritmo|pagos|liquido|del|por|cada|debo|necesito|hay)\b/g) ?? []).length;
  return en > es ? 'en' : 'es';
}

// ---------------------------------------------------------------- la marca que manda: la deuda con su abono

const PAGAR_ES = '(?:pagar|abonar|saldar|cancelar|liquidar)(?:la|lo|las|los|le|les)?';
const FIN_ES = '(?:salgo|saldre|salimos|saldremos|termino|terminare|terminamos|acabo|acabare|acabamos|liquido|liquidare|saldo|saldare|cancelo|cancelare|quedo libre|quedare libre|quedo a mano|quedare a mano)';

/**
 * La pregunta por el fin de una deuda que se abona: «termino de pagarla», «salgo de esta deuda», «¿en cuántos meses
 * salgo?», «¿cuándo la liquido?», «paid off», «pay it off», «clear what I owe», «done paying», «out of debt».
 * Sin esta marca la frase no es de este módulo, traiga lo que traiga.
 */
export const RE_LIQUIDA = new RegExp(
  [
    `\\b(?:termino|terminare|terminaria|terminamos|terminaremos|terminar|acabo|acabare|acabaria|acabamos|acabar) de ${PAGAR_ES}\\b`,
    '\\b(?:salgo|saldre|salimos|saldremos|salir|quedo libre|quedare libre|quedar libre) de (?:esta |esa |la |las |mi |mis |tu |esas |estas )?deudas?\\b',
    `\\bcuando (?:la |lo |le |me |nos )?${FIN_ES}\\b`,
    `\\ben cuant[oa]s? (?:meses|pagos|anos|tiempo|cuotas|abonos|semanas) (?:la |lo |le |me |nos )?(?:${FIN_ES.slice(3, -1)}|pago|pagare)\\b`,
    '\\bcuant[oa]s (?:pagos|cuotas|abonos|meses) (?:me |nos )?(?:faltan|quedan|necesito|tengo que hacer)\\b',
    '\\bcuando se (?:me |nos )?(?:acaba|acabara|termina|terminara|salda|saldara|cancela|cancelara|liquida|liquidara) (?:de pagar |la |mi |esta |esa |el )*deudas?\\b',
    '\\bcuando se (?:me |nos )?(?:acaba|acabara|termina|terminara) de pagar\\b',
    '\\bcuando (?:queda|quedara|estara|esta) (?:pagada|pagado|saldada|saldado|cancelada|cancelado|liquidada|liquidado)\\b',
    '\\bpaid off\\b',
    "\\bpay(?:ing)? (?:[a-z']+ ){0,4}?off\\b",
    '\\bclear(?:ing)? (?:off )?(?:what (?:i|we) owe|(?:my|the|this|that) (?:debt|balance|loan|card))\\b',
    '\\bclear it\\b',
    '\\b(?:out of debt|debt[- ]free|done paying|finish(?:ed)? paying|paid in full|settle (?:it|the debt|my debt|what i owe))\\b',
    '\\bhow many (?:payments|months|installments) (?:will it take|until|to pay|left|do i (?:need|have left))\\b',
  ].join('|'),
);

/**
 * Nuevo en la corrección de la v1: la marca de la pregunta inversa, la misma familia preguntada del otro lado.
 * La frase pregunta por el abono («cuánto tengo que / debo / necesito abonar o pagar», «cuánto abono»,
 * «how much do I need to / should I pay») y trae un plazo (que lee `plazo.ts`). Con esta marca la frase es de
 * este módulo aunque no traiga la marca de la forma directa.
 */
export const RE_INVERSA =
  /\b(cuant[oa] (?:tengo que|debo|necesito|hay que) (?:abonar|pagar)(?:le|la|lo|les)?|cuant[oa] abono|how much (?:do i need to|do i have to|should i|do we need to|do we have to|should we) pay)\b/;

// ---------------------------------------------------------------- los vecinos (para sacar la frase nombrándolos)

/** (Copia de duet/horizonte/texto.ts.) La pregunta por el fin de un saldo que se gasta: es del horizonte. */
const VERBO_FIN_ES = '(?:acaban|acabaran|terminan|terminaran|agotan|acaba|acabara|acabaria|termina|terminara|agota|agotara|va a acabar|va a terminar|va a agotar|acabo|termino)';
const VERBO_DURA_ES = '(?:alcanza|alcanzara|alcanzaria|da|dara|dura|durara|aguanta|aguantara|llega|llegara)';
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

/** (Copia de duet/horizonte/texto.ts, que la copia de duet/derivadas.) «a este ritmo», «si sigo así», «at this rate». */
export const RE_PROYECCION =
  /\b(a este ritmo|al ritmo que voy|al paso que voy|a como voy|si sigo (asi|igual|como voy|gastando|ahorrando|ganando)|si (las cosas )?siguen (asi|igual)|siguiendo asi|at this rate|at the current rate|at my current rate|at this pace|if i keep (going|this up|it up|spending|saving|earning)( like this| this way)?|if things (stay|keep going|continue)|keeping this up)\b/;

/** (Copia.) Verbos en futuro de gasto, ingreso o ahorro: piden proyección (D4). */
export const RE_FUTURO =
  /\b(gastare|gastaremos|ahorrare|ganare|voy a gastar|voy a ahorrar|voy a ganar|will i spend|will i save|will i earn|will i make|am i going to spend|i'm going to spend|i will spend|i'll spend)\b/;

/** (Copia de duet/horizonte/texto.ts.) La cifra a una fecha que pregunta la D4 («¿cuánto tendré…?»). */
export const RE_CIFRA_FUTURA =
  /\b(cuanto (tendre|voy a tener|me quedara|me va a quedar|me queda|habra|tendria)|que saldo tendre|how much (will|would) (i|we) have|how much (money )?(will|would) (be left|remain|i have left)|what will my balance be)\b/;

/** Nuevo: la deuda a una fecha («¿cuánto deberé en marzo?», «how much will I owe in March?»): es de la D4. */
export const RE_DEUDA_FUTURA =
  /\b(cuant[oa] (le |les |te )?(debere|deberemos|voy a deber|vamos a deber|seguire debiendo|quedare debiendo|estare debiendo)|cuant[oa] (me |nos )?(quedara|faltara|va a quedar|va a faltar) (por pagar|de deuda|debiendo)|how much (will|am going to) (i|we) (still )?owe|what will (i|we) (still )?owe|how much will (be left|remain) (to pay|owing|on)|what will (my|the) ([a-z]+ )?(debt|balance) be)\b/;

// (Copia de duet/horizonte/texto.ts.) Las marcas de los contrafactuales.
const MARCA_ES = /\b(si (yo )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de haber)\b/;
const MARCA_EN = /(\bif (i|we)(?: had|'d| would have| would've)\b|^had (i|we)\b|\bwhat if i had\b)/;
const NEGATIVA_ES =
  /\b(si (yo )?no (le |les |lo |la |los |las |me |te |se |nos )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de no haber(le|lo|la)?)\b/;
const NEGATIVA_EN = /(\bif (i|we) (hadn't|had not|hadnt|didn't|did not|didnt|wouldn't have)\b|^had (i|we) not\b)/;
const CESE_ES = /\bsi (yo )?(dejo|dejara|dejase|dejaria|dejare|dejamos|dejaramos|dejasemos) de\b/;
const CESE_EN = /\bif (i|we) (stop|stopped|were to stop|quit|quitted|gave up|give up|cut out|cut back on)\b/;

/**
 * Nuevo: solo el supuesto de los contrafactuales sale («si hubiera abonado…», «si dejo de pagar…», «if I had paid…»).
 * «Si abono 200 al mes» no es supuesto en esta forma: es el abono fijo mismo, y la frase lo nombra.
 */
export function esContrafactual(n: string): boolean {
  return [MARCA_ES, MARCA_EN, NEGATIVA_ES, NEGATIVA_EN, CESE_ES, CESE_EN].some((re) => re.test(n));
}

// ---------------------------------------------------------------- la cerca del interés

/** Nuevo: una tasa de interés nombrada («3 % mensual», «24% APR», «tasa de interés», «interest»). */
export const RE_INTERES = /%|\b(por ?ciento|percent|interes|intereses|interest|apr|tasa de interes|tasa anual|tasa mensual|tasa efectiva)\b/;

// ---------------------------------------------------------------- moneda de la frase (copia de duet/horizonte/texto.ts)

const RE_MONEDA_FRASE = /\b(?:en|in) (dolares|dolar|dollars|usd|cordobas|cordoba|nio|pesos|peso|euros|euro|eur|mxn)\b/;

/** «en dólares», «in córdobas»: la moneda en que la frase pide las cifras. (Copia.) */
export function leerMonedaFrase(n: string): { moneda: string; texto: string } | null {
  const m = RE_MONEDA_FRASE.exec(n);
  return m ? { moneda: codigoMoneda(m[1]), texto: m[0] } : null;
}

// ---------------------------------------------------------------- palabras de la entidad

/** Palabras que nombran una deuda sin nombrar cuál: «la tarjeta», «mi deuda», «the card». Nuevo. */
export const GENERICAS_DEUDA = new Set([
  'tarjeta', 'tarjetas', 'deuda', 'deudas', 'prestamo', 'prestamos', 'credito', 'creditos', 'cuota', 'cuotas',
  'card', 'cards', 'debt', 'debts', 'loan', 'loans', 'credit', 'balance',
]);

/** Palabras vacías de esta forma: verbos de pago y de fin, frecuencias, artículos, monedas. Nuevo. */
export const VACIAS = new Set([
  // español
  'si', 'yo', 'abono', 'abonar', 'abonando', 'abonandole', 'abonandoles', 'abonare', 'abonamos', 'pago', 'pagar', 'pagando',
  'pagandole', 'pagarla', 'pagarlo', 'pagarle', 'pagarles', 'pagare', 'pagos', 'pagamos', 'liquido', 'liquidar', 'liquidarla',
  'liquidarlo', 'liquidare', 'saldo', 'saldar', 'saldarla', 'saldarlo', 'cancelo', 'cancelar', 'cancelarla', 'cancelarlo',
  'termino', 'terminare', 'terminaria', 'terminar', 'terminamos', 'acabo', 'acabare', 'acabar', 'salgo', 'saldre', 'salir',
  'salimos', 'quedo', 'quedare', 'libre', 'mano', 'faltan', 'quedan', 'necesito', 'tengo', 'hacer', 'acaba', 'acabara',
  'termina', 'terminara', 'queda', 'quedara', 'pagada', 'pagado', 'saldada', 'cancelada', 'liquidada', 'esta', 'estara',
  'al', 'mes', 'meses', 'mensual', 'mensuales', 'mensualmente', 'cada', 'por', 'para', 'cuando', 'cuanto', 'cuanta', 'cuantos',
  'cuantas', 'tiempo', 'anos', 'semanas', 'abonos', 'de', 'del', 'la', 'las', 'lo', 'los', 'el', 'en', 'a', 'mi', 'mis', 'tu',
  'tus', 'su', 'sus', 'le', 'les', 'me', 'nos', 'se', 'que', 'con', 'y', 'o', 'un', 'una', 'este', 'esa', 'ese', 'esas',
  'estas', 'esto', 'eso', 'ritmo', 'paso', 'voy', 'como', 'hoy', 'ahora', 'todo', 'toda', 'cuenta', 'banco',
  // la pregunta inversa y su plazo (corrección de la v1)
  'debo', 'hay', 'plazo', 'ano', 'anos',
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'setiembre', 'octubre', 'noviembre', 'diciembre',
  // inglés
  'if', 'i', 'we', 'pay', 'paying', 'paid', 'payment', 'payments', 'off', 'month', 'months', 'monthly', 'every', 'each', 'per',
  'when', 'will', 'would', 'it', 'be', 'the', 'on', 'my', 'our', 'what', 'owe', 'owed', 'until', 'clear', 'clearing', 'how',
  'long', 'many', 'much', 'take', 'left', 'need', 'have', 'done', 'finish', 'finished', 'free', 'out', 'of', 'to', 'for', 'at',
  'this', 'that', 'rate', 'current', 'pace', 'full', 'in', 'settle', 'installments', 'do', 'does', 'is', 'am', 'are', 'a', 'an',
  'and', 'or', 'by', 'still', 'account', 'bank',
  // la pregunta inversa y su plazo (corrección de la v1)
  'should', 'need', 'year', 'years',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
  // monedas
  'dolares', 'dolar', 'dollars', 'dollar', 'bucks', 'usd', 'cordobas', 'cordoba', 'nio', 'pesos', 'peso', 'euros', 'euro', 'eur', 'mxn',
]);

/**
 * Las palabras de contenido de la frase: sin los trozos dados, sin números, sin palabras vacías y sin las genéricas
 * de deuda. Sirven para nombrar lo que la frase pide cuando no casa con ninguna deuda del libro.
 */
export function palabrasDeEntidad(n: string, quitar: readonly string[]): string[] {
  let t = ` ${n} `;
  for (const q of [...quitar].sort((a, b) => b.length - a.length)) if (q) t = t.split(q).join(' ');
  return t
    .split(/[\s,.;/]+/)
    .map((w) => w.replace(/'s$/, ''))
    .filter((w) => w.length >= 2 && !VACIAS.has(w) && !GENERICAS_DEUDA.has(w) && !/^[\d$%€]/.test(w));
}
