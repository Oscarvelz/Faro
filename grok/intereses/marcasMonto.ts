import type { Idioma } from './tipos.ts';

const INTERES_ES = new Set(['interes', 'intereses']);
const INTERES_EN = new Set(['interest']);

const SIN_INTERES = [
  ['sin', 'interes'],
  ['sin', 'intereses'],
  ['interest', 'free'],
  ['no', 'interest'],
  ['without', 'interest'],
];

const CARGO_AJENO_ES = new Set([
  'envio', 'envios', 'comision', 'comisiones', 'cuota', 'cuotas',
  'membresia', 'membresias', 'cafe', 'propina', 'propinas',
  'iva', 'impuesto', 'impuestos', 'descuento', 'descuentos',
]);

const CARGO_AJENO_EN = new Set([
  'shipping', 'fee', 'fees', 'coffee', 'tip', 'tips',
  'tax', 'taxes', 'commission', 'commissions', 'discount', 'discounts',
  'membership',
]);

const TASA = new Set([
  '%', 'porciento', 'percent', 'apr', 'apy', 'tea', 'tna',
]);

const RANGO = new Set(['entre', 'between', 'desde', 'hasta']);

const AJENA_ES = new Set([
  'interest', 'percent', 'monthly', 'annual', 'annually', 'yearly',
  'dollar', 'dollars', 'pound', 'pounds', 'charge', 'charges', 'charged',
  'paid', 'shipping', 'fee', 'fees',
]);

const AJENA_EN = new Set([
  'interes', 'intereses', 'porciento', 'mensual', 'mensuales', 'mensualmente',
  'anual', 'anuales', 'anualmente', 'dolar', 'dolares', 'libra', 'libras',
  'cobra', 'cobran', 'cobro', 'cobraron', 'pague', 'envio', 'comision',
]);

function contieneSecuencia(tokens: string[], seq: readonly string[]): boolean {
  if (seq.length === 0 || tokens.length < seq.length) return false;
  for (let i = 0; i <= tokens.length - seq.length; i++) {
    let ok = true;
    for (let j = 0; j < seq.length; j++) {
      if (tokens[i + j] !== seq[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

function coincide(tokens: string[], i: number, seq: readonly string[]): boolean {
  if (i + seq.length > tokens.length) return false;
  for (let j = 0; j < seq.length; j++) {
    if (tokens[i + j] !== seq[j]) return false;
  }
  return true;
}

function marcar(usados: Set<number>, desde: number, hasta: number): void {
  for (let i = desde; i < hasta; i++) usados.add(i);
}

export function hayInteresExplicito(tokens: string[], idioma: Idioma): boolean {
  const tabla = idioma === 'es' ? INTERES_ES : INTERES_EN;
  return tokens.some((t) => tabla.has(t));
}

export function esPalabraInteresMonto(token: string, idioma: Idioma): boolean {
  return (idioma === 'es' ? INTERES_ES : INTERES_EN).has(token);
}

export function haySinIntereses(tokens: string[]): boolean {
  for (const seq of SIN_INTERES) {
    if (contieneSecuencia(tokens, seq)) return true;
  }
  return false;
}

export function hayCargoAjeno(tokens: string[], idioma: Idioma): boolean {
  const tabla = idioma === 'es' ? CARGO_AJENO_ES : CARGO_AJENO_EN;
  return tokens.some((t) => tabla.has(t));
}

export function hayTasaOPorcentaje(tokens: string[], idioma: Idioma): boolean {
  if (tokens.some((t) => TASA.has(t))) return true;
  if (idioma === 'es' && contieneSecuencia(tokens, ['por', 'ciento'])) return true;
  if (idioma === 'en' && contieneSecuencia(tokens, ['per', 'cent'])) return true;
  if (contieneSecuencia(tokens, ['por', 'ciento']) || contieneSecuencia(tokens, ['per', 'cent'])) {
    return true;
  }
  return false;
}

export function hayRangoOConjuncion(tokens: string[]): boolean {
  if (tokens.some((t) => RANGO.has(t))) return true;
  if (tokens.includes('y') || tokens.includes('and') || tokens.includes('o') || tokens.includes('or')) {
    return true;
  }
  return false;
}

export function hayLenguaAjenaMonto(tokens: string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (tokens.includes('interest') || tokens.includes('percent')) return true;
    if (contieneSecuencia(tokens, ['per', 'cent'])) return true;
    if (contieneSecuencia(tokens, ['this', 'month']) || contieneSecuencia(tokens, ['last', 'month'])) {
      return true;
    }
    if (contieneSecuencia(tokens, ['per', 'month']) || contieneSecuencia(tokens, ['this', 'year'])) {
      return true;
    }
    return tokens.some((t) => AJENA_ES.has(t));
  }
  if (tokens.includes('interes') || tokens.includes('intereses') || tokens.includes('porciento')) {
    return true;
  }
  if (contieneSecuencia(tokens, ['por', 'ciento'])) return true;
  if (contieneSecuencia(tokens, ['al', 'mes']) || contieneSecuencia(tokens, ['este', 'mes'])) return true;
  if (contieneSecuencia(tokens, ['el', 'mes', 'pasado'])) return true;
  return tokens.some((t) => AJENA_EN.has(t));
}

const PERIODO_SEQ_ES: readonly (readonly string[])[] = [
  ['al', 'mes'], ['por', 'mes'], ['cada', 'mes'], ['/', 'mes'],
  ['al', 'ano'], ['por', 'ano'], ['cada', 'ano'], ['/', 'ano'],
  ['este', 'mes'], ['el', 'mes', 'pasado'], ['mes', 'pasado'],
  ['este', 'ano'], ['el', 'ano', 'pasado'], ['ano', 'pasado'],
  ['el', 'mes'],
];

const PERIODO_SEQ_EN: readonly (readonly string[])[] = [
  ['per', 'month'], ['a', 'month'], ['each', 'month'], ['every', 'month'],
  ['/', 'month'], ['/', 'mo'],
  ['per', 'year'], ['a', 'year'], ['each', 'year'], ['every', 'year'],
  ['per', 'annum'], ['/', 'year'], ['/', 'yr'],
  ['this', 'month'], ['last', 'month'],
  ['this', 'year'], ['last', 'year'],
];

const PERIODO_PAL_ES = new Set([
  'mensual', 'mensuales', 'mensualmente',
  'anual', 'anuales', 'anualmente',
  'hoy', 'ayer',
]);

const PERIODO_PAL_EN = new Set([
  'monthly', 'annual', 'annually', 'yearly',
  'today', 'yesterday',
]);

/** Marca periodo y tiempo del cobro para que no se filtren al sujeto. */
export function marcarPeriodoCobro(tokens: string[], idioma: Idioma): Set<number> {
  const usados = new Set<number>();
  const seqs = idioma === 'es' ? PERIODO_SEQ_ES : PERIODO_SEQ_EN;
  const pals = idioma === 'es' ? PERIODO_PAL_ES : PERIODO_PAL_EN;
  for (let i = 0; i < tokens.length; i++) {
    for (const seq of seqs) {
      if (coincide(tokens, i, seq)) marcar(usados, i, i + seq.length);
    }
    if (pals.has(tokens[i]!)) usados.add(i);
  }
  return usados;
}

export const RELLENO_MONTO_ES = new Set([
  'al', 'a', 'es', 'son', 'esta', 'estan', 'me', 'te', 'le', 'se', 'nos',
  'tiene', 'tienen', 'hay', 'con', 'en', 'por', 'para', 'que',
  'cobra', 'cobran', 'cobro', 'cobras', 'cobramos', 'cobraron', 'cobraste',
  'interes', 'intereses',
  'paga', 'pagan', 'pago', 'pague', 'pagaron', 'pagamos', 'pagaste', 'yo',
  'mi', 'mis',
]);

export const RELLENO_MONTO_EN = new Set([
  'on', 'at', 'by', 'from', 'is', 'are', 'am', 'be', 'being',
  'was', 'were', 'been', 'had',
  'got', 'get', 'gets', 'getting',
  'it', 'in', 'for', 'with',
  'charge', 'charges', 'charged', 'charging',
  'has', 'have', 'interest',
  'pays', 'pay', 'paid', 'paying', 'i', 'we', 'me',
  'my',
]);
