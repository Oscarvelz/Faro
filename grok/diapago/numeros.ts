/**
 * Días del mes en dígitos y en palabras, 1..31, más formas fuera de rango
 * que el lector reconoce para devolver `null`.
 * Copia interna de `grok/diapago/`.
 */

import type { Idioma } from './tipos.ts';

export type ConsumoDia = { dia: number; n: number; fueraDeRango: boolean };

const ES_CARDINAL: Record<string, number> = {
  uno: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
  once: 11,
  doce: 12,
  trece: 13,
  catorce: 14,
  quince: 15,
  dieciseis: 16,
  diecisiete: 17,
  dieciocho: 18,
  diecinueve: 19,
  veinte: 20,
  veintiuno: 21,
  veintiun: 21,
  veintidos: 22,
  veintitres: 23,
  veinticuatro: 24,
  veinticinco: 25,
  veintiseis: 26,
  veintisiete: 27,
  veintiocho: 28,
  veintinueve: 29,
  treinta: 30,
};

const ES_ORDINAL: Record<string, number> = {
  primero: 1,
  primer: 1,
  segundo: 2,
  tercero: 3,
  tercer: 3,
  cuarto: 4,
  quinto: 5,
  sexto: 6,
  septimo: 7,
  octavo: 8,
  noveno: 9,
  decimo: 10,
};

const EN_CARDINAL: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
};

const EN_ORDINAL: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
  eleventh: 11,
  twelfth: 12,
  thirteenth: 13,
  fourteenth: 14,
  fifteenth: 15,
  sixteenth: 16,
  seventeenth: 17,
  eighteenth: 18,
  nineteenth: 19,
  twentieth: 20,
  thirtieth: 30,
};

const EN_COLA_ORDINAL: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
};

const EN_COLA_CARDINAL: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
};

function sufijoOrdinalEn(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return 'th';
  switch (n % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

function empaquetar(dia: number, n: number): ConsumoDia {
  const entero = Number.isInteger(dia);
  return {
    dia,
    n,
    fueraDeRango: !entero || dia < 1 || dia > 31,
  };
}

/** Decimal, negativo o entero con cero a la izquierda: forma inválida de día. */
export function esFormaDiaInvalida(token: string): boolean {
  if (/^-\d/u.test(token)) return true;
  if (/^\d+[.,]\d+$/u.test(token)) return true;
  if (/^\d+[.,]$/u.test(token)) return true;
  if (/^0\d+/u.test(token)) return true;
  return false;
}

function leerDigitosEs(token: string): ConsumoDia | null {
  const m = /^(\d+)(?:ro|er|do|to|mo|vo|no|º|ª|o|a)?$/u.exec(token);
  if (m === null) return null;
  if (m[1]!.length > 1 && m[1]!.startsWith('0')) return null;
  const n = Number(m[1]);
  if (!Number.isInteger(n)) return null;
  return empaquetar(n, 1);
}

function leerDigitosEn(token: string): ConsumoDia | null {
  const m = /^(\d+)(st|nd|rd|th)?$/u.exec(token);
  if (m === null) return null;
  if (m[1]!.length > 1 && m[1]!.startsWith('0')) return null;
  const n = Number(m[1]);
  if (!Number.isInteger(n)) return null;
  if (m[2] !== undefined && m[2] !== sufijoOrdinalEn(n)) return null;
  return empaquetar(n, 1);
}

function leerPalabraEs(tokens: string[], i: number): ConsumoDia | null {
  const t = tokens[i]!;
  if (t === 'treinta' && tokens[i + 1] === 'y' && tokens[i + 2] === 'uno') {
    return empaquetar(31, 3);
  }
  if (t in ES_ORDINAL) return empaquetar(ES_ORDINAL[t]!, 1);
  if (t in ES_CARDINAL) return empaquetar(ES_CARDINAL[t]!, 1);
  return null;
}

function leerPalabraEn(tokens: string[], i: number): ConsumoDia | null {
  const t = tokens[i]!;
  if ((t === 'twenty' || t === 'thirty') && tokens[i + 1] !== undefined) {
    const cola = tokens[i + 1]!;
    const base = t === 'twenty' ? 20 : 30;
    if (cola in EN_COLA_ORDINAL) return empaquetar(base + EN_COLA_ORDINAL[cola]!, 2);
    if (cola in EN_COLA_CARDINAL) return empaquetar(base + EN_COLA_CARDINAL[cola]!, 2);
  }
  if (t in EN_ORDINAL) return empaquetar(EN_ORDINAL[t]!, 1);
  if (t in EN_CARDINAL) return empaquetar(EN_CARDINAL[t]!, 1);
  return null;
}

/** Día de mes dictado en la posición `i`, o `null` si ahí no hay forma de día. */
export function leerDiaMes(tokens: string[], i: number, idioma: Idioma): ConsumoDia | null {
  if (i >= tokens.length) return null;
  const t = tokens[i]!;
  if (esFormaDiaInvalida(t)) {
    return { dia: Number.NaN, n: 1, fueraDeRango: true };
  }
  const dig = idioma === 'es' ? leerDigitosEs(t) : leerDigitosEn(t);
  if (dig !== null) return dig;
  return idioma === 'es' ? leerPalabraEs(tokens, i) : leerPalabraEn(tokens, i);
}

export function esDiaDelMesValido(dia: number): boolean {
  return Number.isInteger(dia) && dia >= 1 && dia <= 31;
}
