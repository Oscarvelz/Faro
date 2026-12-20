import { pareceCifraSuelta } from './numeros.ts';
import type { Idioma } from './tipos.ts';

/** Marcas de aproximación en preposición, de más larga a más corta. */
export const PRE_ES: readonly (readonly string[])[] = [
  ['como', 'unos'],
  ['como', 'unas'],
  ['cerca', 'de'],
  ['alrededor', 'de'],
  ['mas', 'o', 'menos'],
  ['por', 'ahi', 'de'],
  ['aproximadamente'],
  ['aprox'],
  ['como'],
  ['unos'],
  ['unas'],
  ['casi'],
];

export const PRE_EN: readonly (readonly string[])[] = [
  ['more', 'or', 'less'],
  ['close', 'to'],
  ['about'],
  ['around'],
  ['roughly'],
  ['approximately'],
  ['approx'],
  ['nearly'],
  ['almost'],
];

/** Marcas de aproximación en posposición, de más larga a más corta. */
export const POST_ES: readonly (readonly string[])[] = [
  ['mas', 'o', 'menos'],
  ['aproximadamente'],
  ['aprox'],
];

export const POST_EN: readonly (readonly string[])[] = [
  ['more', 'or', 'less'],
  ['or', 'so'],
  ['approximately'],
  ['approx'],
];

const PRE_AJENA_ES = PRE_EN;
const PRE_AJENA_EN = PRE_ES;

const INTERES = new Set([
  'interes', 'intereses', 'interest',
]);

const TASA = new Set([
  '%', 'porciento', 'percent', 'apr', 'apy', 'tea', 'tna',
]);

const CUOTA = new Set([
  'cuota', 'cuotas', 'mensualidad', 'mensualidades',
  'installment', 'installments', 'instalment', 'instalments',
]);

const PAGO_CUOTA = new Set([
  'pago', 'pagos', 'payment', 'payments',
]);

const PERIODICO = new Set([
  'mensual', 'mensuales', 'mensualmente', 'monthly',
]);

const DURACION = new Set([
  'dia', 'dias', 'hora', 'horas', 'semana', 'semanas',
  'minuto', 'minutos', 'segundo', 'segundos',
  'mes', 'meses', 'ano', 'anos',
  'day', 'days', 'hour', 'hours', 'week', 'weeks',
  'minute', 'minutes', 'second', 'seconds',
  'month', 'months', 'year', 'years',
]);

const TIEMPO = new Set([
  'pm', 'am', 'oclock',
]);

const CONTEO = new Set([
  'libro', 'libros', 'persona', 'personas', 'gente',
  'book', 'books', 'people', 'person', 'persons',
  'item', 'items', 'cosa', 'cosas', 'thing', 'things',
]);

const RANGO_PALABRA = new Set([
  'entre', 'between',
]);

const NEGATIVO = new Set(['-', 'minus', 'negative', 'negativo']);

function coincide(tokens: string[], i: number, pieza: readonly string[]): boolean {
  if (i < 0 || i + pieza.length > tokens.length) return false;
  for (let k = 0; k < pieza.length; k++) {
    if (tokens[i + k] !== pieza[k]) return false;
  }
  return true;
}

export function preDe(idioma: Idioma): readonly (readonly string[])[] {
  return idioma === 'es' ? PRE_ES : PRE_EN;
}

export function postDe(idioma: Idioma): readonly (readonly string[])[] {
  return idioma === 'es' ? POST_ES : POST_EN;
}

/** Índice de inicio de la marca pre más larga que termina justo en `fin`. */
export function marcaPreAntes(tokens: string[], fin: number, idioma: Idioma): number | null {
  for (const marca of preDe(idioma)) {
    const inicio = fin - marca.length;
    if (coincide(tokens, inicio, marca)) return inicio;
  }
  return null;
}

/** Longitud de la marca post más larga que empieza justo en `inicio`. */
export function marcaPostDesde(tokens: string[], inicio: number, idioma: Idioma): number | null {
  for (const marca of postDe(idioma)) {
    if (coincide(tokens, inicio, marca)) return marca.length;
  }
  return null;
}

export function hayMarcaAjena(tokens: string[], idioma: Idioma): boolean {
  const ajenas = idioma === 'es' ? PRE_AJENA_ES : PRE_AJENA_EN;
  for (let i = 0; i < tokens.length; i++) {
    for (const marca of ajenas) {
      if (coincide(tokens, i, marca)) return true;
    }
  }
  // Posposiciones ajenas que no están ya en PRE.
  if (idioma === 'es') {
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i] === 'or' && tokens[i + 1] === 'so') return true;
    }
  }
  return false;
}

export function hayInteresOTasa(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (INTERES.has(t) || TASA.has(t)) return true;
    if (t === 'por' && tokens[i + 1] === 'ciento') return true;
    if (t === 'per' && tokens[i + 1] === 'cent') return true;
  }
  return false;
}

export function hayCuotaOPagoPeriodico(tokens: string[]): boolean {
  if (tokens.some((t) => CUOTA.has(t))) return true;
  if (tokens.some((t) => PERIODICO.has(t))) return true;
  for (let i = 0; i < tokens.length - 1; i++) {
    if (tokens[i] === 'al' && tokens[i + 1] === 'mes') return true;
    if (tokens[i] === 'por' && tokens[i + 1] === 'mes') return true;
    if (tokens[i] === 'cada' && tokens[i + 1] === 'mes') return true;
    if ((tokens[i] === 'a' || tokens[i] === 'per' || tokens[i] === 'each' || tokens[i] === 'every') && tokens[i + 1] === 'month') {
      return true;
    }
  }
  // «12 pagos de» / «6 payments of» / «monthly payment»
  for (let i = 0; i < tokens.length; i++) {
    if (!PAGO_CUOTA.has(tokens[i]!)) continue;
    const prev = tokens[i - 1];
    const sig = tokens[i + 1];
    if (prev !== undefined && pareceCifraSuelta(prev)) return true;
    if (sig === 'de' || sig === 'of') return true;
    if (tokens.some((t) => PERIODICO.has(t))) return true;
  }
  return false;
}

export function hayDuracion(tokens: string[]): boolean {
  return tokens.some((t) => DURACION.has(t));
}

export function hayTiempo(tokens: string[]): boolean {
  if (tokens.some((t) => TIEMPO.has(t))) return true;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t === 'oclock') return true;
    // «a las 5», «alrededor de las 3»
    if (t === 'las' && i + 1 < tokens.length && pareceCifraSuelta(tokens[i + 1]!)) return true;
    if (t === 'a' && tokens[i + 1] === 'las') return true;
    if ((t === 'at' || t === 'around' || t === 'about') && i + 1 < tokens.length && pareceCifraSuelta(tokens[i + 1]!)) {
      const sig2 = tokens[i + 2];
      if (sig2 === 'pm' || sig2 === 'am' || sig2 === 'oclock') return true;
    }
  }
  return false;
}

export function hayConteoNoMonetario(tokens: string[]): boolean {
  return tokens.some((t) => CONTEO.has(t));
}

function esCompuestoEs(prev: string, sig: string): boolean {
  const decenas = new Set(['treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']);
  const unidades = new Set(['un', 'uno', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']);
  return decenas.has(prev) && unidades.has(sig);
}

function esMarcaOrSo(tokens: string[], i: number): boolean {
  return tokens[i] === 'or' && tokens[i + 1] === 'so';
}

function esMarcaMoreOrLess(tokens: string[], i: number): boolean {
  return tokens[i] === 'or' && tokens[i - 1] === 'more' && tokens[i + 1] === 'less';
}

function esMarcaMasOMenos(tokens: string[], i: number): boolean {
  return tokens[i] === 'o' && tokens[i - 1] === 'mas' && tokens[i + 1] === 'menos';
}

export function hayRango(tokens: string[]): boolean {
  if (tokens.some((t) => RANGO_PALABRA.has(t))) return true;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;

    if ((t === 'a' || t === 'to') && i > 0 && i + 1 < tokens.length) {
      if (pareceCifraSuelta(tokens[i - 1]!) && pareceCifraSuelta(tokens[i + 1]!)) return true;
    }

    if (t === 'o' && i > 0 && i + 1 < tokens.length) {
      if (esMarcaMasOMenos(tokens, i)) continue;
      if (pareceCifraSuelta(tokens[i - 1]!) && pareceCifraSuelta(tokens[i + 1]!)) return true;
    }

    if (t === 'or' && i > 0 && i + 1 < tokens.length) {
      if (esMarcaOrSo(tokens, i) || esMarcaMoreOrLess(tokens, i)) continue;
      if (pareceCifraSuelta(tokens[i - 1]!) && pareceCifraSuelta(tokens[i + 1]!)) return true;
    }

    if (t === 'y' && i > 0 && i + 1 < tokens.length) {
      const prev = tokens[i - 1]!;
      const sig = tokens[i + 1]!;
      if (pareceCifraSuelta(prev) && pareceCifraSuelta(sig) && !esCompuestoEs(prev, sig)) return true;
    }

    if (t === 'and' && i > 0 && i + 1 < tokens.length) {
      if (pareceCifraSuelta(tokens[i - 1]!) && pareceCifraSuelta(tokens[i + 1]!)) return true;
    }

    // «de 40 a 50» / «from 40 to 50»
    if ((t === 'de' || t === 'from') && i + 3 < tokens.length) {
      const n1 = tokens[i + 1]!;
      const mid = tokens[i + 2]!;
      const n2 = tokens[i + 3]!;
      if (pareceCifraSuelta(n1) && (mid === 'a' || mid === 'to') && pareceCifraSuelta(n2)) return true;
    }
  }

  // Rangos con guion: 40-50
  if (tokens.some((t) => /^[0-9]+-[0-9]+$/u.test(t))) return true;
  return false;
}

export function hayNegativo(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (NEGATIVO.has(t) || t.startsWith('-')) return true;
    if (t === 'menos') {
      // «más o menos» no es un signo.
      if (i >= 2 && tokens[i - 1] === 'o' && tokens[i - 2] === 'mas') continue;
      return true;
    }
  }
  return false;
}
