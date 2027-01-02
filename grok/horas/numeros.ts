/** Lectura de horas y minutos en dígitos o en palabras, por idioma. */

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
};

const EN_UNIDAD: Record<string, number> = {
  zero: 0,
  oh: 0,
  o: 0,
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
};

export type Consumo = { valor: number; n: number };

function enteroDigitos(token: string): number | null {
  if (!/^\d{1,2}$/u.test(token)) return null;
  return Number(token);
}

/** Hora o minuto en dígitos (`0`–`59` / `00`–`59`). */
export function leerDigitos(token: string): number | null {
  return enteroDigitos(token);
}

/**
 * Consume un número español desde `tokens[i]`.
 * Acepta `cuarenta y cinco` y las formas de 0 a 60.
 */
export function leerNumeroEs(tokens: string[], i: number): Consumo | null {
  if (i >= tokens.length) return null;
  const t = tokens[i]!;
  const dig = enteroDigitos(t);
  if (dig !== null) return { valor: dig, n: 1 };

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
 * Consume un número inglés desde `tokens[i]`.
 * Acepta `forty five`, `oh five` y dígitos.
 */
export function leerNumeroEn(tokens: string[], i: number): Consumo | null {
  if (i >= tokens.length) return null;
  const t = tokens[i]!;
  const dig = enteroDigitos(t);
  if (dig !== null) return { valor: dig, n: 1 };

  if (t in EN_DECENA) {
    const base = EN_DECENA[t]!;
    const sig = tokens[i + 1];
    if (sig !== undefined && sig in EN_UNIDAD && EN_UNIDAD[sig]! > 0) {
      return { valor: base + EN_UNIDAD[sig]!, n: 2 };
    }
    return { valor: base, n: 1 };
  }
  if (t === 'oh' || t === 'o') {
    const sig = tokens[i + 1];
    if (sig !== undefined && sig in EN_UNIDAD && EN_UNIDAD[sig]! > 0) {
      return { valor: EN_UNIDAD[sig]!, n: 2 };
    }
    if (sig !== undefined && enteroDigitos(sig) !== null && enteroDigitos(sig)! < 10) {
      return { valor: enteroDigitos(sig)!, n: 2 };
    }
    return { valor: 0, n: 1 };
  }
  if (t in EN_ESPECIAL) return { valor: EN_ESPECIAL[t]!, n: 1 };
  if (t in EN_UNIDAD) return { valor: EN_UNIDAD[t]!, n: 1 };
  return null;
}
