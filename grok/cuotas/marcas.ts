import type { Idioma } from './tipos.ts';

/** Marcas de cuota / mensualidad en español. */
export const MARCA_CUOTA_ES = new Set([
  'cuota', 'cuotas', 'mensualidad', 'mensualidades',
]);

/** Marcas de installment en inglés. */
export const MARCA_CUOTA_EN = new Set([
  'installment', 'installments', 'instalment', 'instalments',
]);

/** `pago` / `pagos` solo cuentan con construcción de cuota. */
export const PAGO_ES = new Set(['pago', 'pagos']);

/** `payment` / `payments` solo cuentan con construcción de cuota. */
export const PAGO_EN = new Set(['payment', 'payments']);

export const PERIODICO_ES = new Set([
  'mensual', 'mensuales', 'mensualmente',
]);

export const PERIODICO_EN = new Set([
  'monthly',
]);

const INTERES = new Set([
  'interes', 'intereses', 'interest',
]);

const TASA = new Set([
  '%', 'porciento', 'percent', 'apr', 'apy', 'tea', 'tna',
]);

const DEUDA = new Set([
  'debo', 'debe', 'deben', 'debia', 'deuda', 'deudas',
  'prestamo', 'prestamos', 'prestaron', 'presto',
  'owe', 'owes', 'owed', 'owing', 'loan', 'loans', 'debt', 'debts',
]);

const PAGO_PASADO = new Set([
  'pague', 'pagaste', 'pagamos', 'pagaron', 'pagado',
  'paid',
]);

const RANGO = new Set([
  'entre', 'between', 'o', 'or',
]);

const APROX = new Set([
  'como', 'unos', 'unas', 'about', 'around', 'roughly', 'approximately',
  'aproximadamente', 'casi', 'nearly', 'alrededor',
]);

const NEGATIVO = new Set(['-', 'menos', 'minus', 'negative']);

export const RELLENO_ES = new Set([
  'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas',
  'de', 'del', 'al', 'a', 'en', 'es', 'son', 'era',
  'mi', 'mis', 'su', 'sus',
  'cada', 'por', 'mes', 'meses',
  'mensual', 'mensuales', 'mensualmente',
  'yo', 'me',
  'abono',
  'cuota', 'cuotas', 'mensualidad', 'mensualidades',
  'pago', 'pagos',
]);

export const RELLENO_EN = new Set([
  'the', 'a', 'an', 'my', 'our',
  'of', 'in', 'is', 'are', 'was',
  'a', 'per', 'each', 'every',
  'month', 'monthly',
  'installment', 'installments', 'instalment', 'instalments',
  'payment', 'payments',
]);

export function hayInteresOTasa(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (INTERES.has(t) || TASA.has(t)) return true;
    if (t === 'por' && tokens[i + 1] === 'ciento') return true;
    if (t === 'per' && tokens[i + 1] === 'cent') return true;
  }
  return false;
}

export function hayDeudaOPrestamo(tokens: string[]): boolean {
  return tokens.some((t) => DEUDA.has(t));
}

export function hayPagoPasado(tokens: string[]): boolean {
  return tokens.some((t) => PAGO_PASADO.has(t));
}

export function hayRangoOAprox(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (RANGO.has(t) || APROX.has(t)) return true;
    // `10 a 12 cuotas` / `80 a 100`: `a` entre dos cifras.
    if (t === 'a' && i > 0 && i + 1 < tokens.length) {
      const prev = tokens[i - 1]!;
      const sig = tokens[i + 1]!;
      if (pareceCifraSuelta(prev) && pareceCifraSuelta(sig)) return true;
    }
    if (t === 'to' && i > 0 && i + 1 < tokens.length) {
      const prev = tokens[i - 1]!;
      const sig = tokens[i + 1]!;
      if (pareceCifraSuelta(prev) && pareceCifraSuelta(sig)) return true;
    }
    if (t === 'y' && i > 0 && i + 1 < tokens.length) {
      const prev = tokens[i - 1]!;
      const sig = tokens[i + 1]!;
      if (pareceCifraSuelta(prev) && pareceCifraSuelta(sig) && !esCompuestoEs(prev, sig)) {
        return true;
      }
    }
    if (t === 'and' && i > 0 && i + 1 < tokens.length) {
      const prev = tokens[i - 1]!;
      const sig = tokens[i + 1]!;
      if (pareceCifraSuelta(prev) && pareceCifraSuelta(sig)) return true;
    }
  }
  return false;
}

function pareceCifraSuelta(t: string): boolean {
  return /^[0-9.,]+$/u.test(t) || PALABRA_CIFRA.has(t);
}

const PALABRA_CIFRA = new Set([
  'cero', 'un', 'uno', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete',
  'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta',
  'noventa', 'cien', 'ciento',
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'twenty', 'thirty', 'forty', 'fifty', 'sixty',
  'seventy', 'eighty', 'ninety', 'hundred',
]);

/** `treinta y cinco` no es un rango. */
function esCompuestoEs(prev: string, sig: string): boolean {
  const decenas = new Set(['treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']);
  const unidades = new Set(['un', 'uno', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']);
  return decenas.has(prev) && unidades.has(sig);
}

export function hayNegativo(tokens: string[]): boolean {
  return tokens.some((t) => NEGATIVO.has(t) || t.startsWith('-'));
}

export function hayMarcaAjena(tokens: string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    return tokens.some((t) => MARCA_CUOTA_EN.has(t) || PAGO_EN.has(t) || PERIODICO_EN.has(t));
  }
  return tokens.some((t) => MARCA_CUOTA_ES.has(t) || PAGO_ES.has(t) || PERIODICO_ES.has(t) || t === 'abono');
}

export function hayMarcaCuotaFuerte(tokens: string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (tokens.some((t) => MARCA_CUOTA_ES.has(t))) return true;
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i] === 'abono' && tokens[i + 1] === 'mensual') return true;
    }
    return false;
  }
  return tokens.some((t) => MARCA_CUOTA_EN.has(t));
}

export function hayPago(tokens: string[], idioma: Idioma): boolean {
  const tabla = idioma === 'es' ? PAGO_ES : PAGO_EN;
  return tokens.some((t) => tabla.has(t));
}

export function hayPeriodico(tokens: string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (tokens.some((t) => PERIODICO_ES.has(t))) return true;
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i] === 'al' && tokens[i + 1] === 'mes') return true;
      if (tokens[i] === 'por' && tokens[i + 1] === 'mes') return true;
      if (tokens[i] === 'cada' && tokens[i + 1] === 'mes') return true;
    }
    return false;
  }
  if (tokens.some((t) => PERIODICO_EN.has(t))) return true;
  for (let i = 0; i < tokens.length - 1; i++) {
    if ((tokens[i] === 'a' || tokens[i] === 'per' || tokens[i] === 'each' || tokens[i] === 'every') && tokens[i + 1] === 'month') {
      return true;
    }
  }
  return false;
}

export function esNombreCuota(token: string, idioma: Idioma): boolean {
  if (idioma === 'es') {
    return MARCA_CUOTA_ES.has(token) || PAGO_ES.has(token);
  }
  return MARCA_CUOTA_EN.has(token) || PAGO_EN.has(token);
}

export function esAdjetivoPeriodico(token: string, idioma: Idioma): boolean {
  return idioma === 'es' ? PERIODICO_ES.has(token) : PERIODICO_EN.has(token);
}
