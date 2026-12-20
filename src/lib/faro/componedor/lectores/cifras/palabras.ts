import { entero } from './decimal.ts';
import type { DecimalExacto, Idioma } from './tipos.ts';

type Cursor = { tokens: string[]; i: number };

const UNIDAD_ES: Record<string, number> = {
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

const DIEZ_ES: Record<string, number> = {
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
};

const VEINTE_ES: Record<string, number> = {
  veinte: 20,
  veintiun: 21,
  veintiuno: 21,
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

const DECENA_ES: Record<string, number> = {
  treinta: 30,
  cuarenta: 40,
  cincuenta: 50,
  sesenta: 60,
  setenta: 70,
  ochenta: 80,
  noventa: 90,
};

const CENTENA_ES: Record<string, number> = {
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

const UNIDAD_EN: Record<string, number> = {
  zero: 0,
  oh: 0,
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

const DIEZ_EN: Record<string, number> = {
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

const DECENA_EN: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

function peek(c: Cursor): string | undefined {
  return c.tokens[c.i];
}

function eat(c: Cursor): string | undefined {
  const t = c.tokens[c.i];
  if (t !== undefined) c.i += 1;
  return t;
}

function done(c: Cursor): boolean {
  return c.i >= c.tokens.length;
}

export function leerPalabras(tokens: string[], idioma: Idioma): DecimalExacto | null {
  if (tokens.length === 0) return null;
  const c: Cursor = { tokens, i: 0 };
  const valor = idioma === 'es' ? leerNumeroEs(c) : leerNumeroEn(c);
  if (valor === null || !done(c)) return null;
  return entero(valor);
}

export function leerCentavosPalabras(tokens: string[], idioma: Idioma): number | null {
  if (tokens.length === 0) return null;
  const c: Cursor = { tokens, i: 0 };
  const n = idioma === 'es' ? leerCentavosEs(c) : leerCentavosEn(c);
  if (n === null || !done(c)) return null;
  return n;
}

export function leerEnteroPalabras(tokens: string[], idioma: Idioma): bigint | null {
  const d = leerPalabras(tokens, idioma);
  if (d === null || d.scale !== 0) return null;
  return d.scaled;
}

/** «millón y medio» / «a million and a half» y compuestos con resto. */
export function leerConMitad(tokens: string[], idioma: Idioma): DecimalExacto | null {
  if (idioma === 'es') return leerMitadEs(tokens);
  return leerMitadEn(tokens);
}

function leerNumeroEs(c: Cursor): bigint | null {
  if (peek(c) === 'cero' && c.tokens.length === 1) {
    eat(c);
    return 0n;
  }

  const millones = leerMillonesEs(c);
  if (millones === 'malo') return null;

  if (millones !== null && done(c)) return millones;

  const miles = leerMilesEs(c);
  if (miles === 'malo') return null;

  if (millones !== null || miles !== null) {
    if (done(c)) return (millones ?? 0n) + (miles ?? 0n);
    if (peek(c) === 'y') {
      eat(c);
      if (done(c)) return null;
    }
    const resto = leerHasta999Es(c, false);
    if (resto === null) return null;
    return (millones ?? 0n) + (miles ?? 0n) + BigInt(resto);
  }

  const bajo = leerHasta999Es(c, false);
  return bajo === null ? null : BigInt(bajo);
}

function leerMillonesEs(c: Cursor): bigint | 'malo' | null {
  const start = c.i;
  if (peek(c) === 'millon') {
    eat(c);
    return 1_000_000n;
  }
  if (peek(c) === 'un' && c.tokens[c.i + 1] === 'millon') {
    eat(c);
    eat(c);
    return 1_000_000n;
  }
  const cuantos = leerHasta999Es(c, true);
  if (cuantos !== null && cuantos >= 2 && peek(c) === 'millones') {
    eat(c);
    return BigInt(cuantos) * 1_000_000n;
  }
  if (cuantos !== null && peek(c) === 'millon') return 'malo';
  if (cuantos !== null && peek(c) === 'millones') return 'malo';
  c.i = start;
  if (peek(c) === 'millones' || peek(c) === 'millon') return 'malo';
  return null;
}

function leerMilesEs(c: Cursor): bigint | 'malo' | null {
  const start = c.i;
  if (peek(c) === 'mil') {
    eat(c);
    if (peek(c) === 'mil') return 'malo';
    return 1000n;
  }
  if (peek(c) === 'un' && c.tokens[c.i + 1] === 'mil') {
    eat(c);
    eat(c);
    if (peek(c) === 'mil') return 'malo';
    return 1000n;
  }
  const cuantos = leerHasta999Es(c, true);
  if (cuantos !== null && cuantos >= 1 && peek(c) === 'mil') {
    eat(c);
    if (peek(c) === 'mil') return 'malo';
    return BigInt(cuantos) * 1000n;
  }
  c.i = start;
  if (peek(c) === 'mil') return 'malo';
  return null;
}

function leerHasta999Es(c: Cursor, antesDeEscala: boolean): number | null {
  const start = c.i;
  const t = peek(c);
  if (t === undefined) return null;

  if (t === 'cien') {
    eat(c);
    if (!antesDeEscala && peek(c) !== undefined && esContinuacionBajo100Es(peek(c)!)) {
      c.i = start;
      return null;
    }
    return 100;
  }

  if (t === 'ciento') {
    eat(c);
    const resto = leerHasta99Es(c, antesDeEscala);
    if (resto === null || resto === 0) {
      c.i = start;
      return null;
    }
    return 100 + resto;
  }

  if (t in CENTENA_ES && CENTENA_ES[t]! >= 200) {
    eat(c);
    const base = CENTENA_ES[t]!;
    if (peek(c) === undefined || peek(c) === 'mil' || peek(c) === 'millon' || peek(c) === 'millones' || peek(c) === 'y') {
      return base;
    }
    const resto = leerHasta99Es(c, antesDeEscala);
    if (resto === null) return base;
    return base + resto;
  }

  return leerHasta99Es(c, antesDeEscala);
}

function esContinuacionBajo100Es(t: string): boolean {
  return t in UNIDAD_ES || t in DIEZ_ES || t in VEINTE_ES || t in DECENA_ES;
}

function leerHasta99Es(c: Cursor, antesDeEscala: boolean): number | null {
  const t = peek(c);
  if (t === undefined) return null;

  if (t in VEINTE_ES) {
    if (antesDeEscala && (t === 'veintiuno' || t === 'veintiuna')) return null;
    eat(c);
    return VEINTE_ES[t]!;
  }

  if (t in DECENA_ES) {
    eat(c);
    const base = DECENA_ES[t]!;
    if (peek(c) === 'y') {
      eat(c);
      const u = peek(c);
      if (u === undefined || !(u in UNIDAD_ES) || UNIDAD_ES[u] === 0) return null;
      if (antesDeEscala && (u === 'uno' || u === 'una')) return null;
      if (!antesDeEscala && u === 'un') {
        // «treinta y un» solo ante escala o moneda; aquí el llamador decide el consumo total
      }
      eat(c);
      return base + UNIDAD_ES[u]!;
    }
    return base;
  }

  if (t in DIEZ_ES) {
    eat(c);
    return DIEZ_ES[t]!;
  }

  if (t in UNIDAD_ES) {
    if (antesDeEscala && (t === 'uno' || t === 'una' || t === 'cero')) return null;
    if (!antesDeEscala && t === 'un') {
      // «un» suelto vale 1; «un millón» lo consume la escala
    }
    eat(c);
    return UNIDAD_ES[t]!;
  }

  return null;
}

function leerMitadEs(tokens: string[]): DecimalExacto | null {
  // Formas: [un] millon y medio | N millones y medio
  const t = tokens;
  if (t.length >= 3 && t[t.length - 2] === 'y' && (t[t.length - 1] === 'medio' || t[t.length - 1] === 'media')) {
    const cabeza = t.slice(0, -2);
    const n = leerEnteroPalabras(cabeza, 'es');
    if (n === null) return null;
    if (cabeza[cabeza.length - 1] === 'millon' || cabeza[cabeza.length - 1] === 'millones') {
      if (n % 1_000_000n !== 0n) return null;
      // millón y medio = 1_500_000; dos millones y medio = 2_500_000
      return entero(n + 500_000n);
    }
    // «mil y medio», «dos mil y medio»: ambiguo
    return null;
  }
  return null;
}

function leerCentavosEs(c: Cursor): number | null {
  // «cero cinco» = 5; un solo dígito 1-9 es ambiguo (5 vs 50) → null
  if (peek(c) === 'cero') {
    eat(c);
    if (done(c)) return 0;
    const u = peek(c);
    if (u !== undefined && u in UNIDAD_ES && UNIDAD_ES[u]! >= 1) {
      eat(c);
      return UNIDAD_ES[u]!;
    }
    return null;
  }
  const n = leerHasta99Es(c, false);
  if (n === null) return null;
  if (n >= 1 && n <= 9) return null;
  if (n >= 10 && n <= 99) return n;
  if (n === 0) return 0;
  return null;
}

function leerNumeroEn(c: Cursor): bigint | null {
  if ((peek(c) === 'zero' || peek(c) === 'oh') && c.tokens.length === 1) {
    eat(c);
    return 0n;
  }

  const millones = leerMillonesEn(c);
  if (millones === 'malo') return null;
  if (millones !== null && done(c)) return millones;

  if (millones !== null && peek(c) === 'and') {
    const save = c.i;
    eat(c);
    if (peek(c) === 'a' && c.tokens[c.i + 1] === 'half') return null;
    c.i = save;
  }

  const miles = leerMilesEn(c);
  if (miles === 'malo') return null;

  if (millones !== null || miles !== null) {
    if (done(c)) return (millones ?? 0n) + (miles ?? 0n);
    if (peek(c) === 'and') eat(c);
    const resto = leerHasta999En(c);
    if (resto === null) return null;
    return (millones ?? 0n) + (miles ?? 0n) + BigInt(resto);
  }

  const bajo = leerHasta999En(c);
  return bajo === null ? null : BigInt(bajo);
}

function leerMillonesEn(c: Cursor): bigint | 'malo' | null {
  const start = c.i;
  if (peek(c) === 'million') return 'malo';
  if ((peek(c) === 'a' || peek(c) === 'one') && c.tokens[c.i + 1] === 'million') {
    eat(c);
    eat(c);
    if (peek(c) === 'million' || peek(c) === 'millions') return 'malo';
    return 1_000_000n;
  }
  const cuantos = leerHasta999En(c);
  if (cuantos !== null && cuantos >= 2 && (peek(c) === 'million' || peek(c) === 'millions')) {
    eat(c);
    if (peek(c) === 'million' || peek(c) === 'millions') return 'malo';
    return BigInt(cuantos) * 1_000_000n;
  }
  if (cuantos === 1 && (peek(c) === 'million' || peek(c) === 'millions')) return 'malo';
  c.i = start;
  return null;
}

function leerMilesEn(c: Cursor): bigint | 'malo' | null {
  const start = c.i;
  if (peek(c) === 'thousand') return 'malo';
  if ((peek(c) === 'a' || peek(c) === 'one') && c.tokens[c.i + 1] === 'thousand') {
    eat(c);
    eat(c);
    if (peek(c) === 'thousand') return 'malo';
    return 1000n;
  }
  const cuantos = leerHasta999En(c);
  if (cuantos !== null && cuantos >= 1 && peek(c) === 'thousand') {
    eat(c);
    if (peek(c) === 'thousand') return 'malo';
    return BigInt(cuantos) * 1000n;
  }
  c.i = start;
  return null;
}

function leerHasta999En(c: Cursor): number | null {
  const start = c.i;
  let centenas = 0;
  const t0 = peek(c);
  if (t0 === 'a' && c.tokens[c.i + 1] === 'hundred') {
    eat(c);
    eat(c);
    centenas = 100;
  } else {
    const u = t0 !== undefined ? UNIDAD_EN[t0] : undefined;
    if (u !== undefined && u >= 1 && c.tokens[c.i + 1] === 'hundred') {
      eat(c);
      eat(c);
      centenas = u * 100;
    } else if (t0 === 'hundred') {
      return null;
    }
  }

  if (centenas > 0) {
    if (done(c) || peek(c) === 'thousand' || peek(c) === 'million' || peek(c) === 'millions') {
      return centenas;
    }
    if (peek(c) === 'and') eat(c);
    const resto = leerHasta99En(c);
    if (resto === null) {
      if (peek(c) === 'thousand' || peek(c) === 'million' || peek(c) === 'millions' || done(c)) {
        return centenas;
      }
      c.i = start;
      return null;
    }
    return centenas + resto;
  }

  return leerHasta99En(c);
}

function leerHasta99En(c: Cursor): number | null {
  const t = peek(c);
  if (t === undefined) return null;
  if (t in DECENA_EN) {
    eat(c);
    const base = DECENA_EN[t]!;
    const u = peek(c);
    if (u !== undefined && u in UNIDAD_EN && UNIDAD_EN[u]! >= 1) {
      eat(c);
      return base + UNIDAD_EN[u]!;
    }
    return base;
  }
  if (t in DIEZ_EN) {
    eat(c);
    return DIEZ_EN[t]!;
  }
  if (t in UNIDAD_EN && t !== 'oh') {
    eat(c);
    return UNIDAD_EN[t]!;
  }
  return null;
}

function leerMitadEn(tokens: string[]): DecimalExacto | null {
  // [a|one|N] million and a half
  const t = tokens;
  if (t.length >= 4 && t[t.length - 3] === 'and' && t[t.length - 2] === 'a' && t[t.length - 1] === 'half') {
    const cabeza = t.slice(0, -3);
    const n = leerEnteroPalabras(cabeza, 'en');
    if (n === null) return null;
    const ultimo = cabeza[cabeza.length - 1];
    if (ultimo === 'million' || ultimo === 'millions') {
      if (n % 1_000_000n !== 0n) return null;
      return entero(n + 500_000n);
    }
    return null;
  }
  return null;
}

function leerCentavosEn(c: Cursor): number | null {
  if (peek(c) === 'oh' || peek(c) === 'zero') {
    eat(c);
    if (done(c)) return 0;
    const u = peek(c);
    if (u !== undefined && u in UNIDAD_EN && UNIDAD_EN[u]! >= 1) {
      eat(c);
      return UNIDAD_EN[u]!;
    }
    return null;
  }
  const n = leerHasta99En(c);
  if (n === null) return null;
  if (n >= 1 && n <= 9) return null;
  if (n >= 0 && n <= 99) return n;
  return null;
}

/** Parte dinero inglés: izquierda número, derecha centavos 0-99. */
export function partirDineroEn(tokens: string[]): { izq: string[]; der: string[] } | null {
  if (tokens.length < 2) return null;
  for (let corte = 1; corte < tokens.length; corte++) {
    const izq = tokens.slice(0, corte);
    const der = tokens.slice(corte);
    const dolares = leerEnteroPalabras(izq, 'en');
    const cents = leerCentavosPalabras(der, 'en');
    if (dolares !== null && cents !== null) return { izq, der };
  }
  return null;
}

export function esAnioIngles(dolares: bigint, centavos: number): boolean {
  // 19xx / 20xx dictados como par: nineteen fifty, twenty twenty, twenty fifteen
  if (dolares === 19n || dolares === 20n) return centavos >= 0 && centavos <= 99;
  return false;
}

/**
 * «three sixty» admite 360 (cientos hablados) y 3.60 (centavos).
 * Solo aplica a 1–9 + decena redonda; «ten fifty» / «eleven fifty» no entran.
 */
export function esCientosYuxtapuestos(dolares: bigint, centavos: number): boolean {
  if (dolares < 1n || dolares > 9n) return false;
  return centavos === 20 || centavos === 30 || centavos === 40 || centavos === 50
    || centavos === 60 || centavos === 70 || centavos === 80 || centavos === 90;
}

const PALABRAS_ES = new Set<string>([
  ...Object.keys(UNIDAD_ES),
  ...Object.keys(DIEZ_ES),
  ...Object.keys(VEINTE_ES),
  ...Object.keys(DECENA_ES),
  ...Object.keys(CENTENA_ES),
  'y',
  'mil',
  'millon',
  'millones',
  'medio',
  'media',
  'con',
  'menos',
]);

const PALABRAS_EN = new Set<string>([
  ...Object.keys(UNIDAD_EN),
  ...Object.keys(DIEZ_EN),
  ...Object.keys(DECENA_EN),
  'a',
  'and',
  'hundred',
  'thousand',
  'million',
  'millions',
  'half',
  'minus',
]);

export function parecePalabraEs(t: string): boolean {
  return PALABRAS_ES.has(t);
}

export function parecePalabraEn(t: string): boolean {
  return PALABRAS_EN.has(t);
}

export function hayMezclaDeLengua(tokens: string[], idioma: Idioma): boolean {
  for (const t of tokens) {
    if (idioma === 'es' && parecePalabraEn(t) && !parecePalabraEs(t)) return true;
    if (idioma === 'en' && parecePalabraEs(t) && !parecePalabraEn(t)) return true;
  }
  return false;
}
