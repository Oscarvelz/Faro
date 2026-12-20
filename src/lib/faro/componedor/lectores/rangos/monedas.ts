import type { Idioma } from './tipos.ts';

export type ConsumoMoneda =
  | { ok: true; nombre: string; n: number }
  | { ok: false; razon: 'ambigua' | 'ausente' | 'ajena' };

/**
 * La moneda bajo la normalización de la casa (la del adaptador
 * de cifras): `USD` solo para dólar y dollar, en su palabra o
 * en su símbolo (`us$`, `u$s`, `usd`); para las demás, el
 * nombre dicho, en minúsculas y plegado: «pesos», «euros»,
 * «córdobas», «rupias». También las no reconocidas: el lector
 * no conoce las monedas del mundo; nombra lo que se dijo.
 * `$` desnudo es ambiguo → la frase sale `null`.
 * `€` se nombra «euros», `£` «libras» y `c$` «cordobas».
 */

// Palabras que nunca son nombre de moneda en posición de moneda:
// estructura del rango, tiempo, fechas, unidades y números.
const NUNCA_MONEDA = new Set([
  'y', 'a', 'de', 'del', 'al', 'hasta', 'hacia', 'en', 'con', 'por', 'para', 'o',
  'and', 'to', 'or', 'the', 'of', 'at',
  'entre', 'desde', 'tope', 'sumo', 'maximo', 'maximum', 'max', 'minimo', 'minimum',
  'menos', 'mas', 'minus', 'least', 'under', 'below', 'over', 'above', 'than', 'que',
  'pm', 'am', 'oclock', 'mes', 'meses', 'ano', 'anos', 'dia', 'dias', 'hora', 'horas',
  'minuto', 'minutos', 'segundo', 'segundos', 'semana', 'semanas',
  'month', 'months', 'year', 'years', 'day', 'days', 'hour', 'hours',
  'minute', 'minutes', 'second', 'seconds', 'week', 'weeks',
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'setiembre', 'octubre', 'noviembre', 'diciembre',
  'january', 'february', 'march', 'april', 'june', 'july', 'august',
  'september', 'october', 'november', 'december',
  'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec',
  'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'cero', 'un', 'uno', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete',
  'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiun', 'veintiuno', 'veintiuna', 'veintidos', 'veintitres',
  'veinticuatro', 'veinticinco', 'veintiseis', 'veintisiete', 'veintiocho', 'veintinueve',
  'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta',
  'noventa', 'cien', 'ciento', 'mil', 'millon', 'millones',
  'doscientos', 'doscientas', 'trescientos', 'trescientas', 'cuatrocientos', 'cuatrocientas',
  'quinientos', 'quinientas', 'seiscientos', 'seiscientas', 'setecientos', 'setecientas',
  'ochocientos', 'ochocientas', 'novecientos', 'novecientas',
  'zero', 'oh', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
  'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
  'sixteen', 'seventeen', 'eighteen', 'nineteen',
  'twenty', 'thirty', 'forty', 'fifty',
  'sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'thousand', 'million', 'millions',
  'punto', 'coma', 'point', 'como', 'casi', 'cerca', 'alrededor', 'aproximadamente', 'aprox',
]);

// Moneda dicha en la otra lengua: cerca de lengua estricta.
const AJENAS_ES = new Set([
  'dollar', 'dollars', 'pound', 'pounds', 'mexican', 'british',
  'american', 'chilean', 'colombian', 'argentine', 'argentinian', 'peruvian',
  'dominican', 'uruguayan',
]);

const AJENAS_EN = new Set([
  'dolar', 'dolares', 'libra', 'libras', 'esterlina', 'esterlinas',
  'mexicano', 'mexicanos',
  'costarricense', 'costarricenses', 'nicaraguense', 'nicaraguenses',
  'colombiano', 'colombianos', 'argentino', 'argentinos',
  'chileno', 'chilenos', 'peruano', 'peruanos',
  'dominicano', 'dominicanos', 'uruguayo', 'uruguayos',
]);

// Calificadores de país que acompañan al nombre («pesos dominicanos»).
const CALIFICADOR_ES = new Set([
  'mexicanos', 'mexicano', 'colombianos', 'colombiano',
  'argentinos', 'argentino', 'chilenos', 'chileno',
  'dominicanos', 'dominicano', 'uruguayos', 'uruguayo',
  'nicaraguenses', 'nicaraguense', 'costarricenses', 'costarricense',
  'peruanos', 'peruano', 'estadounidenses', 'estadounidense',
  'americanos', 'americano', 'esterlinas', 'esterlina',
]);

const CALIFICADOR_EN = new Set([
  'mexican', 'colombian', 'argentine', 'argentinian', 'chilean',
  'dominican', 'uruguayan', 'peruvian', 'american',
]);

const NOMBRE_BASE = new Set([
  'pesos', 'peso', 'euros', 'euro', 'cordobas', 'cordoba', 'libras', 'libra',
  'lempiras', 'lempira', 'quetzales', 'quetzal', 'soles', 'sol',
  'colones', 'colon', 'bolivares', 'bolivar', 'reales', 'real',
  'pounds', 'pound', 'sterling',
]);

function esPalabra(t: string): boolean {
  return /^[a-z]+$/u.test(t);
}

export function haySimboloAmbiguo(tokens: string[]): boolean {
  return tokens.some((t) => t === '$');
}

export function hayMonedaAmbigua(tokens: string[]): boolean {
  return tokens.some((t) => t === '$');
}

export function hayMonedaAjena(tokens: string[], idioma: Idioma): boolean {
  const ajenas = idioma === 'es' ? AJENAS_ES : AJENAS_EN;
  return tokens.some((t) => ajenas.has(t));
}

/**
 * Consume la moneda que empieza en `i`, si la hay, y devuelve
 * su nombre de la casa. `ajena` y `ambigua` obligan a `null`;
 * `ausente` deja seguir (la moneda puede no venir).
 */
export function consumirMoneda(tokens: string[], i: number, idioma: Idioma): ConsumoMoneda {
  if (i >= tokens.length) return { ok: false, razon: 'ausente' };
  const t = tokens[i]!;
  if (t === '$') return { ok: false, razon: 'ambigua' };

  // Símbolos con nombre de la casa.
  if (t === 'us$' || t === 'u$s') return { ok: true, nombre: 'USD', n: 1 };
  if (t === 'c$') return { ok: true, nombre: 'cordobas', n: 1 };
  if (t === '€') return { ok: true, nombre: 'euros', n: 1 };
  if (t === '£') return { ok: true, nombre: 'libras', n: 1 };

  // Dólar: USD, con su cerca de lengua.
  if (t === 'dolares' || t === 'dolar') {
    if (idioma !== 'es') return { ok: false, razon: 'ajena' };
    const sig = tokens[i + 1];
    if (sig !== undefined && CALIFICADOR_ES.has(sig)) {
      return { ok: true, nombre: 'USD', n: 2 };
    }
    return { ok: true, nombre: 'USD', n: 1 };
  }
  if (t === 'dollars' || t === 'dollar') {
    if (idioma !== 'en') return { ok: false, razon: 'ajena' };
    return { ok: true, nombre: 'USD', n: 1 };
  }
  if (t === 'usd') return { ok: true, nombre: 'USD', n: 1 };
  if ((t === 'us' || t === 'american') && (tokens[i + 1] === 'dollars' || tokens[i + 1] === 'dollar')) {
    if (idioma !== 'en') return { ok: false, razon: 'ajena' };
    return { ok: true, nombre: 'USD', n: 2 };
  }

  const ajenas = idioma === 'es' ? AJENAS_ES : AJENAS_EN;
  if (ajenas.has(t)) return { ok: false, razon: 'ajena' };

  // Nombre dicho: una palabra que no sea estructura, y su
  // calificador de país si lo trae («pesos dominicanos»,
  // «dominican pesos»).
  if (!esPalabra(t) || NUNCA_MONEDA.has(t)) return { ok: false, razon: 'ausente' };

  if (idioma === 'en' && CALIFICADOR_EN.has(t)) {
    const sig = tokens[i + 1];
    if (sig !== undefined && (sig === 'pesos' || sig === 'peso')) {
      return { ok: true, nombre: `${t} ${sig}`, n: 2 };
    }
    if (sig !== undefined && (sig === 'dollars' || sig === 'dollar')) {
      return { ok: true, nombre: 'USD', n: 2 };
    }
    return { ok: false, razon: 'ausente' };
  }

  if (NOMBRE_BASE.has(t)) {
    const sig = tokens[i + 1];
    const calificadores = idioma === 'es' ? CALIFICADOR_ES : CALIFICADOR_EN;
    if (sig !== undefined && calificadores.has(sig)) {
      return { ok: true, nombre: `${t} ${sig}`, n: 2 };
    }
  }
  return { ok: true, nombre: t, n: 1 };
}

export function esTokenMoneda(token: string): boolean {
  if (token === '$' || token === '€' || token === '£' || token === 'us$' || token === 'u$s' || token === 'c$') {
    return true;
  }
  if (NUNCA_MONEDA.has(token)) return false;
  return esPalabra(token);
}
