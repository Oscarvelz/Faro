import type { Idioma } from './tipos.ts';

export type Consumo = { valor: number; n: number };

const ES_UNIDAD: Record<string, number> = {
  cero: 0,
  un: 1,
  uno: 1,
  una: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
};

const ES_ESPECIAL: Record<string, number> = {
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
  veintiuna: 21,
  veintidos: 22,
  veintitres: 23,
  veinticuatro: 24,
  veinticinco: 25,
  veintiseis: 26,
  veintisiete: 27,
  veintiocho: 28,
  veintinueve: 29,
};

const ES_DECENA: Record<string, number> = {
  treinta: 30,
  cuarenta: 40,
  cincuenta: 50,
  sesenta: 60,
  setenta: 70,
  ochenta: 80,
  noventa: 90,
};

const ES_CENTENA: Record<string, number> = {
  cien: 100,
  ciento: 100,
  doscientos: 200,
  doscientas: 200,
  trescientos: 300,
  trescientas: 300,
  cuatrocientos: 400,
  cuatrocientas: 400,
  quinientos: 500,
  quinientas: 500,
  seiscientos: 600,
  seiscientas: 600,
  setecientos: 700,
  setecientas: 700,
  ochocientos: 800,
  ochocientas: 800,
  novecientos: 900,
  novecientas: 900,
};

const EN_UNIDAD: Record<string, number> = {
  zero: 0,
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

const EN_ESPECIAL: Record<string, number> = {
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
};

const EN_DECENA: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

/** Entero en dígitos, sin signo ni decimal. */
export function leerEnteroDigitos(token: string): number | null {
  if (!/^\d+$/u.test(token)) return null;
  if (token.length > 1 && token.startsWith('0')) return null;
  return Number(token);
}

/** El token parece cantidad, pero es decimal, negativo o cero escrito raro. */
export function esCantidadInvalida(token: string): boolean {
  if (/^-\d/u.test(token)) return true;
  if (/^\d+[.,]\d+$/u.test(token)) return true;
  if (/^\d+[.,]$/u.test(token)) return true;
  return false;
}

function leerRestoEs(tokens: string[], i: number): Consumo | null {
  if (i >= tokens.length) return { valor: 0, n: 0 };
  const t = tokens[i]!;
  if (t in ES_DECENA) {
    const base = ES_DECENA[t]!;
    if (tokens[i + 1] === 'y' && tokens[i + 2] !== undefined && tokens[i + 2]! in ES_UNIDAD) {
      const u = ES_UNIDAD[tokens[i + 2]!]!;
      if (u === 0) return null;
      return { valor: base + u, n: 3 };
    }
    return { valor: base, n: 1 };
  }
  if (t in ES_ESPECIAL) return { valor: ES_ESPECIAL[t]!, n: 1 };
  if (t in ES_UNIDAD) return { valor: ES_UNIDAD[t]!, n: 1 };
  return null;
}

/**
 * Consume un número español desde `tokens[i]`.
 * Dígitos enteros o palabras canónicas de 0 a 999. Sin `a`/`an`.
 */
export function leerNumeroEs(tokens: string[], i: number): Consumo | null {
  if (i >= tokens.length) return null;
  const t = tokens[i]!;
  if (esCantidadInvalida(t)) return null;
  const dig = leerEnteroDigitos(t);
  if (dig !== null) return { valor: dig, n: 1 };

  if (t in ES_CENTENA) {
    const base = ES_CENTENA[t]!;
    if (t === 'cien') return { valor: 100, n: 1 };
    const resto = leerRestoEs(tokens, i + 1);
    if (resto === null) return { valor: base, n: 1 };
    if (resto.n === 0) return { valor: base, n: 1 };
    return { valor: base + resto.valor, n: 1 + resto.n };
  }

  return leerRestoEs(tokens, i);
}

function leerDecenaEn(tokens: string[], i: number): Consumo | null {
  if (i >= tokens.length) return { valor: 0, n: 0 };
  const t = tokens[i]!;
  if (t in EN_DECENA) {
    const base = EN_DECENA[t]!;
    const sig = tokens[i + 1];
    if (sig !== undefined && sig in EN_UNIDAD && EN_UNIDAD[sig]! > 0) {
      return { valor: base + EN_UNIDAD[sig]!, n: 2 };
    }
    return { valor: base, n: 1 };
  }
  if (t in EN_ESPECIAL) return { valor: EN_ESPECIAL[t]!, n: 1 };
  if (t in EN_UNIDAD) return { valor: EN_UNIDAD[t]!, n: 1 };
  return null;
}

/**
 * Consume un número inglés desde `tokens[i]`.
 * Dígitos enteros o palabras de 0 a 999. No trata `a`/`an` como 1.
 */
export function leerNumeroEn(tokens: string[], i: number): Consumo | null {
  if (i >= tokens.length) return null;
  const t = tokens[i]!;
  if (esCantidadInvalida(t)) return null;
  const dig = leerEnteroDigitos(t);
  if (dig !== null) return { valor: dig, n: 1 };

  if (t === 'hundred') return null;

  const cabeza = t === 'one' ? 1 : t in EN_UNIDAD ? EN_UNIDAD[t]! : null;
  if (cabeza !== null && cabeza >= 1 && cabeza <= 9 && tokens[i + 1] === 'hundred') {
    const restoBase = i + 2;
    const cien = cabeza * 100;
    if (tokens[restoBase] === 'and') {
      const trasAnd = leerDecenaEn(tokens, restoBase + 1);
      if (trasAnd === null || trasAnd.n === 0) return null;
      return { valor: cien + trasAnd.valor, n: 3 + trasAnd.n };
    }
    const resto = leerDecenaEn(tokens, restoBase);
    if (resto === null) return { valor: cien, n: 2 };
    if (resto.n === 0) return { valor: cien, n: 2 };
    return { valor: cien + resto.valor, n: 2 + resto.n };
  }

  return leerDecenaEn(tokens, i);
}

export function leerNumero(tokens: string[], i: number, idioma: Idioma): Consumo | null {
  return idioma === 'es' ? leerNumeroEs(tokens, i) : leerNumeroEn(tokens, i);
}

export function esEnteroPositivo(valor: number): boolean {
  return Number.isInteger(valor) && valor >= 1;
}
