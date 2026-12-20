import { pareceCifraSuelta } from './numeros.ts';
import type { Idioma } from './tipos.ts';

/** Marcas de techo, de más larga a más corta. */
export const TECHO_ES: readonly (readonly string[])[] = [
  ['un', 'maximo', 'de'],
  ['como', 'maximo'],
  ['no', 'mas', 'de'],
  ['con', 'tope', 'de'],
  ['a', 'lo', 'sumo'],
  ['tope', 'de'],
  ['maximo'],
  ['hasta'],
];

export const TECHO_EN: readonly (readonly string[])[] = [
  ['no', 'more', 'than'],
  ['not', 'more', 'than'],
  ['maximum', 'of'],
  ['capped', 'at'],
  ['at', 'most'],
  ['up', 'to'],
  ['maximum'],
  ['max'],
];

/** Aperturas de intervalo cerrado. */
export const APERTURA_ES: readonly (readonly string[])[] = [
  ['desde'],
  ['entre'],
  ['de'],
];

export const APERTURA_EN: readonly (readonly string[])[] = [
  ['between'],
  ['from'],
];

const APROX_ES: readonly (readonly string[])[] = [
  ['como', 'unos'],
  ['como', 'unas'],
  ['cerca', 'de'],
  ['alrededor', 'de'],
  ['mas', 'o', 'menos'],
  ['por', 'ahi', 'de'],
  ['aproximadamente'],
  ['aprox'],
  ['unos'],
  ['unas'],
  ['casi'],
  ['como'],
];

const APROX_EN: readonly (readonly string[])[] = [
  ['more', 'or', 'less'],
  ['close', 'to'],
  ['or', 'so'],
  ['about'],
  ['around'],
  ['roughly'],
  ['approximately'],
  ['approx'],
  ['nearly'],
  ['almost'],
];

const PISO_ES: readonly (readonly string[])[] = [
  ['por', 'lo', 'menos'],
  ['al', 'menos'],
  ['minimo'],
];

const PISO_EN: readonly (readonly string[])[] = [
  ['at', 'least'],
  ['minimum'],
];

const DESIGUALDAD_ES: readonly (readonly string[])[] = [
  ['menos', 'de'],
  ['mas', 'de'],
  ['mayor', 'que'],
  ['menor', 'que'],
  ['superior', 'a'],
  ['inferior', 'a'],
];

const DESIGUALDAD_EN: readonly (readonly string[])[] = [
  ['greater', 'than'],
  ['less', 'than'],
  ['more', 'than'],
  ['under'],
  ['below'],
  ['over'],
  ['above'],
];

const INTERES = new Set(['interes', 'intereses', 'interest']);

const TASA = new Set(['%', 'porciento', 'percent', 'apr', 'apy', 'tea', 'tna']);

const CUOTA = new Set([
  'cuota', 'cuotas', 'mensualidad', 'mensualidades',
  'installment', 'installments', 'instalment', 'instalments',
]);

const PAGO_CUOTA = new Set(['pago', 'pagos', 'payment', 'payments']);

const PERIODICO = new Set(['mensual', 'mensuales', 'mensualmente', 'monthly']);

const DURACION = new Set([
  'dia', 'dias', 'hora', 'horas', 'semana', 'semanas',
  'minuto', 'minutos', 'segundo', 'segundos',
  'mes', 'meses', 'ano', 'anos',
  'day', 'days', 'hour', 'hours', 'week', 'weeks',
  'minute', 'minutes', 'second', 'seconds',
  'month', 'months', 'year', 'years',
]);

const TIEMPO = new Set(['pm', 'am', 'oclock']);

const MES = new Set([
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'setiembre', 'octubre', 'noviembre', 'diciembre',
  'january', 'february', 'march', 'april', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
  'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec',
]);

const DIA_SEMANA = new Set([
  'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]);

const NEGATIVO = new Set(['minus', 'negative', 'negativo']);

const MARCA_AJENA_ES = new Set([
  'between', 'from', 'to', 'up', 'most', 'maximum', 'max',
  'than', 'capped', 'least', 'minimum', 'under', 'below', 'over', 'above',
  'about', 'around', 'roughly', 'approximately', 'approx', 'nearly', 'almost',
]);

const MARCA_AJENA_EN = new Set([
  'entre', 'desde', 'hasta', 'hacia', 'maximo', 'tope', 'sumo',
  'menos', 'mas', 'minimo', 'unos', 'unas', 'casi', 'alrededor',
  'aproximadamente', 'aprox', 'cerca',
]);

function coincide(tokens: string[], i: number, pieza: readonly string[]): boolean {
  if (i < 0 || i + pieza.length > tokens.length) return false;
  for (let k = 0; k < pieza.length; k++) {
    if (tokens[i + k] !== pieza[k]) return false;
  }
  return true;
}

export function techoDe(idioma: Idioma): readonly (readonly string[])[] {
  return idioma === 'es' ? TECHO_ES : TECHO_EN;
}

export function aperturaDe(idioma: Idioma): readonly (readonly string[])[] {
  return idioma === 'es' ? APERTURA_ES : APERTURA_EN;
}

/** Longitud de la marca de techo más larga que empieza en `inicio`. */
export function marcaTechoDesde(tokens: string[], inicio: number, idioma: Idioma): number | null {
  for (const marca of techoDe(idioma)) {
    if (coincide(tokens, inicio, marca)) return marca.length;
  }
  return null;
}

export function marcaAperturaDesde(tokens: string[], inicio: number, idioma: Idioma): number | null {
  for (const marca of aperturaDe(idioma)) {
    if (coincide(tokens, inicio, marca)) return marca.length;
  }
  return null;
}

function hayPieza(tokens: string[], piezas: readonly (readonly string[])[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    for (const pieza of piezas) {
      if (coincide(tokens, i, pieza)) return true;
    }
  }
  return false;
}

function esComoMaximo(tokens: string[], i: number): boolean {
  return tokens[i] === 'como' && tokens[i + 1] === 'maximo';
}

export function hayAproximacion(tokens: string[], idioma: Idioma): boolean {
  const marcas = idioma === 'es' ? APROX_ES : APROX_EN;
  for (let i = 0; i < tokens.length; i++) {
    for (const marca of marcas) {
      if (!coincide(tokens, i, marca)) continue;
      if (idioma === 'es' && marca.length === 1 && marca[0] === 'como' && esComoMaximo(tokens, i)) {
        continue;
      }
      return true;
    }
  }
  if (idioma === 'es') {
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] === 'como' && !esComoMaximo(tokens, i)) return true;
    }
  }
  return false;
}

export function hayAproximacionAjena(tokens: string[], idioma: Idioma): boolean {
  return hayAproximacion(tokens, idioma === 'es' ? 'en' : 'es');
}

export function hayPiso(tokens: string[]): boolean {
  return hayPieza(tokens, PISO_ES) || hayPieza(tokens, PISO_EN);
}

/**
 * Desigualdad estricta. `no mas de` / `no more than` / `not more than`
 * son techos inclusivos y no cuentan como `mas de` / `more than`.
 */
export function hayDesigualdadEstricta(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    for (const pieza of DESIGUALDAD_ES) {
      if (!coincide(tokens, i, pieza)) continue;
      if (pieza[0] === 'mas' && pieza[1] === 'de' && tokens[i - 1] === 'no') continue;
      return true;
    }
    for (const pieza of DESIGUALDAD_EN) {
      if (!coincide(tokens, i, pieza)) continue;
      if (pieza[0] === 'more' && pieza[1] === 'than') {
        const prev = tokens[i - 1];
        if (prev === 'no' || prev === 'not') continue;
      }
      return true;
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
    if (
      (tokens[i] === 'a' || tokens[i] === 'per' || tokens[i] === 'each' || tokens[i] === 'every') &&
      tokens[i + 1] === 'month'
    ) {
      return true;
    }
  }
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
    if (t === 'las' && i + 1 < tokens.length && pareceCifraSuelta(tokens[i + 1]!)) return true;
    if (t === 'a' && tokens[i + 1] === 'las') return true;
    if ((t === 'at' || t === 'around' || t === 'about') && i + 1 < tokens.length && pareceCifraSuelta(tokens[i + 1]!)) {
      const sig2 = tokens[i + 2];
      if (sig2 === 'pm' || sig2 === 'am' || sig2 === 'oclock') return true;
    }
  }
  return false;
}

export function hayFecha(tokens: string[]): boolean {
  if (tokens.some((t) => MES.has(t) || DIA_SEMANA.has(t))) return true;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t === 'may' && i + 1 < tokens.length && pareceCifraSuelta(tokens[i + 1]!)) return true;
    if (t === 'may' && i > 0 && pareceCifraSuelta(tokens[i - 1]!)) return true;
    if (t === 'del' && i + 1 < tokens.length && pareceCifraSuelta(tokens[i + 1]!)) return true;
    if (t === 'al' && i > 0 && pareceCifraSuelta(tokens[i - 1]!)) return true;
  }
  return false;
}

export function hayAlternancia(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t === 'o') {
      if (i > 0 && tokens[i - 1] === 'mas' && tokens[i + 1] === 'menos') continue;
      return true;
    }
    if (t === 'or') {
      if (tokens[i + 1] === 'so') continue;
      if (i > 0 && tokens[i - 1] === 'more' && tokens[i + 1] === 'less') continue;
      return true;
    }
  }
  return false;
}

export function hayNegativo(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (NEGATIVO.has(t)) return true;
    if (t.startsWith('-') && t !== '-') return true;
    if (t === '-') {
      const prev = tokens[i - 1];
      const sig = tokens[i + 1];
      const entreCifras =
        prev !== undefined &&
        sig !== undefined &&
        (/^[0-9.,]+$/u.test(prev) || pareceCifraSuelta(prev)) &&
        (/^[0-9.,]+$/u.test(sig) || pareceCifraSuelta(sig));
      if (!entreCifras) return true;
      continue;
    }
    if (t === 'menos') {
      if (i >= 2 && tokens[i - 1] === 'o' && tokens[i - 2] === 'mas') continue;
      if (tokens[i + 1] === 'de') continue; // «menos de» es desigualdad, otra cerca
      if (tokens[i - 1] === 'no') continue;
      return true;
    }
  }
  return false;
}

export function hayMarcaAjena(tokens: string[], idioma: Idioma): boolean {
  const ajenas = idioma === 'es' ? MARCA_AJENA_ES : MARCA_AJENA_EN;
  if (tokens.some((t) => ajenas.has(t))) return true;
  if (idioma === 'es') {
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i] === 'up' && tokens[i + 1] === 'to') return true;
      if (tokens[i] === 'at' && tokens[i + 1] === 'most') return true;
      if (tokens[i] === 'at' && tokens[i + 1] === 'least') return true;
    }
  }
  if (idioma === 'en') {
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i] === 'como' && tokens[i + 1] === 'maximo') return true;
      if (tokens[i] === 'no' && tokens[i + 1] === 'mas') return true;
    }
  }
  return false;
}

export function hayConectorRango(token: string, idioma: Idioma): boolean {
  if (token === '-') return true;
  if (idioma === 'es') return token === 'y' || token === 'a' || token === 'hasta';
  return token === 'and' || token === 'to';
}
