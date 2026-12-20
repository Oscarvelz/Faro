import type { Idioma } from './tipos.ts';
import { leerEnteroDigitos, leerNumero } from './numeros.ts';

/** 1 = lunes … 7 = domingo. Tras el pliegue no quedan tildes. */
const DIA_ES: Record<string, number> = {
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
  domingo: 7,
};

const DIA_EN_SINGULAR: Record<string, number> = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 7,
};

const DIA_EN_PLURAL: Record<string, number> = {
  mondays: 1,
  tuesdays: 2,
  wednesdays: 3,
  thursdays: 4,
  fridays: 5,
  saturdays: 6,
  sundays: 7,
};

const ORDINAL_DIA_ES: Record<string, number> = {
  primero: 1,
  primer: 1,
  uno: 1,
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

const ORDINAL_DIA_EN: Record<string, number> = {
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
  thirty: 30,
};

export type FormaDiaEn = 'singular' | 'plural';

export function diaSemanaEs(token: string): number | null {
  return DIA_ES[token] ?? null;
}

export function diaSemanaEn(token: string): { dia: number; forma: FormaDiaEn } | null {
  if (token in DIA_EN_SINGULAR) return { dia: DIA_EN_SINGULAR[token]!, forma: 'singular' };
  if (token in DIA_EN_PLURAL) return { dia: DIA_EN_PLURAL[token]!, forma: 'plural' };
  return null;
}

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

/**
 * Día de mes en dígitos, con o sin sufijo ordinal inglés.
 * El sufijo, si aparece, tiene que coincidir (`15th`, no `15st`).
 */
export function leerDiaDigitos(token: string, idioma: Idioma): number | null {
  if (idioma === 'es') return leerEnteroDigitos(token);
  const m = /^(\d+)(st|nd|rd|th)?$/u.exec(token);
  if (m === null) return null;
  const n = Number(m[1]);
  if (!Number.isInteger(n)) return null;
  if (m[1]!.length > 1 && m[1]!.startsWith('0')) return null;
  if (m[2] !== undefined && m[2] !== sufijoOrdinalEn(n)) return null;
  return n;
}

export type ConsumoDia = { dia: number; n: number };

/** Día de mes dictado: dígitos o palabras/ordinales. */
export function leerDiaMes(tokens: string[], i: number, idioma: Idioma): ConsumoDia | null {
  if (i >= tokens.length) return null;
  const t = tokens[i]!;

  const dig = leerDiaDigitos(t, idioma);
  if (dig !== null) return { dia: dig, n: 1 };

  if (idioma === 'es') {
    if (t in ORDINAL_DIA_ES) return { dia: ORDINAL_DIA_ES[t]!, n: 1 };
    const num = leerNumero(tokens, i, 'es');
    if (num === null) return null;
    return { dia: num.valor, n: num.n };
  }

  if (t in ORDINAL_DIA_EN && t !== 'thirty') return { dia: ORDINAL_DIA_EN[t]!, n: 1 };

  // twenty-first … twenty-eighth / thirty-first (este último se lee y luego se rechaza)
  if ((t === 'twenty' || t === 'thirty') && tokens[i + 1] !== undefined) {
    const cola = tokens[i + 1]!;
    const base = t === 'twenty' ? 20 : 30;
    const ordinalCola: Record<string, number> = {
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
    if (cola in ordinalCola) return { dia: base + ordinalCola[cola]!, n: 2 };
  }

  const num = leerNumero(tokens, i, 'en');
  if (num === null) return null;
  return { dia: num.valor, n: num.n };
}

/** Día mensual universal: todo mes civil tiene 1–28. Nunca se recorta. */
export function esDiaMensualUniversal(dia: number): boolean {
  return Number.isInteger(dia) && dia >= 1 && dia <= 28;
}
