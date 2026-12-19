import { decimalDesdePartes, decimalEntero } from './decimal.ts';
import type { Decimal, Idioma } from './tipos.ts';

export type ConsumoNumero = { valor: Decimal; n: number };

const UNIDAD_ES: Record<string, number> = {
  cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4,
  cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
};

const DIEZ_ES: Record<string, number> = {
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15,
  dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
};

const VEINTE_ES: Record<string, number> = {
  veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22,
  veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26,
  veintisiete: 27, veintiocho: 28, veintinueve: 29,
};

const DECENA_ES: Record<string, number> = {
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60,
  setenta: 70, ochenta: 80, noventa: 90,
};

const CENTENA_ES: Record<string, number> = {
  cien: 100, ciento: 100, doscientos: 200, doscientas: 200,
  trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400,
  quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600,
  setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800,
  novecientos: 900, novecientas: 900,
};

const UNIDAD_EN: Record<string, number> = {
  zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4,
  five: 5, six: 6, seven: 7, eight: 8, nine: 9,
};

const DIEZ_EN: Record<string, number> = {
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
  fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};

const DECENA_EN: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90,
};

const PALABRAS_NUM_ES = new Set<string>([
  ...Object.keys(UNIDAD_ES), ...Object.keys(DIEZ_ES), ...Object.keys(VEINTE_ES),
  ...Object.keys(DECENA_ES), ...Object.keys(CENTENA_ES),
  'y', 'mil', 'millon', 'millones', 'punto', 'coma',
]);

const PALABRAS_NUM_EN = new Set<string>([
  ...Object.keys(UNIDAD_EN), ...Object.keys(DIEZ_EN), ...Object.keys(DECENA_EN),
  'a', 'and', 'hundred', 'thousand', 'million', 'millions', 'point',
]);

type Cur = { tokens: string[]; i: number };

function peek(c: Cur): string | undefined {
  return c.tokens[c.i];
}

function eat(c: Cur): string | undefined {
  const t = c.tokens[c.i];
  if (t !== undefined) c.i += 1;
  return t;
}

/**
 * Separador cruzado: el token usa la agrupación de miles del otro idioma.
 * `3,650` en `es` y `3.650` en `en` → rechazo, aunque pudieran leerse como decimal.
 */
export function esSeparadorCruzado(token: string, idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (/^[0-9]{1,3}(?:,[0-9]{3})+$/u.test(token)) return true;
    if (/^[0-9]{1,3}(?:,[0-9]{3})+\.[0-9]+$/u.test(token)) return true;
    if (/^[0-9]+\.[0-9]+$/u.test(token) && !/^[0-9]{1,3}(?:\.[0-9]{3})+$/u.test(token)) return true;
    if (token.includes('.') && token.includes(',')) {
      const iComa = token.indexOf(',');
      const iPunto = token.indexOf('.');
      if (iPunto > iComa) return true;
    }
    return false;
  }
  if (/^[0-9]{1,3}(?:\.[0-9]{3})+$/u.test(token)) return true;
  if (/^[0-9]{1,3}(?:\.[0-9]{3})+,[0-9]+$/u.test(token)) return true;
  if (/^[0-9]+,[0-9]+$/u.test(token) && !/^[0-9]{1,3}(?:,[0-9]{3})+$/u.test(token)) return true;
  if (token.includes('.') && token.includes(',')) {
    const iComa = token.indexOf(',');
    const iPunto = token.indexOf('.');
    if (iComa > iPunto) return true;
  }
  return false;
}

function leerEnteroAgrupado(s: string, sep: string): bigint | null {
  const grupos = s.split(sep);
  if (grupos.length < 2) return null;
  if (grupos.some((g) => g.length === 0)) return null;
  if (!/^[0-9]{1,3}$/u.test(grupos[0]!)) return null;
  for (let i = 1; i < grupos.length; i++) {
    if (!/^[0-9]{3}$/u.test(grupos[i]!)) return null;
  }
  return BigInt(grupos.join(''));
}

/** Lee un token de dígitos según el idioma. Cruzado o mal agrupado → `null`. */
export function leerDigitos(token: string, idioma: Idioma): Decimal | null {
  if (token.startsWith('-') || token.startsWith('+')) return null;
  if (!/^[0-9.,]+$/u.test(token)) return null;
  if (esSeparadorCruzado(token, idioma)) return null;

  const miles = idioma === 'es' ? '.' : ',';
  const decimal = idioma === 'es' ? ',' : '.';

  if (token.includes(miles) && token.includes(decimal)) {
    const i = token.indexOf(decimal);
    if (token.indexOf(decimal, i + 1) !== -1) return null;
    if (token.slice(i + 1).includes(miles)) return null;
    const izq = token.slice(0, i);
    const der = token.slice(i + 1);
    if (der.length === 0 || !/^[0-9]+$/u.test(der)) return null;
    const entera = leerEnteroAgrupado(izq, miles);
    if (entera === null) return null;
    return decimalDesdePartes(entera, der);
  }

  if (token.includes(decimal)) {
    if (token.split(decimal).length !== 2) return null;
    const [izq, der] = token.split(decimal);
    if (!izq || !der || !/^[0-9]+$/u.test(izq) || !/^[0-9]+$/u.test(der)) return null;
    return decimalDesdePartes(BigInt(izq), der);
  }

  if (token.includes(miles)) {
    const entera = leerEnteroAgrupado(token, miles);
    if (entera === null) return null;
    return decimalEntero(entera);
  }

  if (!/^[0-9]+$/u.test(token)) return null;
  return decimalEntero(BigInt(token));
}

function leerHasta99Es(c: Cur, antesDeEscala: boolean): number | null {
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
    eat(c);
    return UNIDAD_ES[t]!;
  }

  return null;
}

function esContinuacionBajo100Es(t: string): boolean {
  return t in UNIDAD_ES || t in DIEZ_ES || t in VEINTE_ES || t in DECENA_ES;
}

function leerHasta999Es(c: Cur, antesDeEscala: boolean): number | null {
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
    const sig = peek(c);
    if (sig === undefined || sig === 'mil' || sig === 'millon' || sig === 'millones' || sig === 'y' || sig === 'punto' || sig === 'coma') {
      return base;
    }
    const resto = leerHasta99Es(c, antesDeEscala);
    if (resto === null) return base;
    return base + resto;
  }

  return leerHasta99Es(c, antesDeEscala);
}

function leerMillonesEs(c: Cur): bigint | 'malo' | null {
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
  if (cuantos !== null && (peek(c) === 'millon' || peek(c) === 'millones')) return 'malo';
  c.i = start;
  if (peek(c) === 'millones' || peek(c) === 'millon') return 'malo';
  return null;
}

function leerMilesEs(c: Cur): bigint | 'malo' | null {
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

function leerEnteroEs(c: Cur): bigint | null {
  if (peek(c) === 'cero') {
    eat(c);
    return 0n;
  }

  const millones = leerMillonesEs(c);
  if (millones === 'malo') return null;
  if (millones !== null && (peek(c) === undefined || peek(c) === 'punto' || peek(c) === 'coma' || !esPalabraNumeroEs(peek(c)!))) {
    return millones;
  }

  const miles = leerMilesEs(c);
  if (miles === 'malo') return null;

  if (millones !== null || miles !== null) {
    const sig = peek(c);
    if (sig === undefined || sig === 'punto' || sig === 'coma' || !esPalabraNumeroEs(sig)) {
      return (millones ?? 0n) + (miles ?? 0n);
    }
    if (peek(c) === 'y') {
      eat(c);
      if (peek(c) === undefined) return null;
    }
    const resto = leerHasta999Es(c, false);
    if (resto === null) return null;
    return (millones ?? 0n) + (miles ?? 0n) + BigInt(resto);
  }

  const bajo = leerHasta999Es(c, false);
  return bajo === null ? null : BigInt(bajo);
}

function leerHasta99En(c: Cur): number | null {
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

function leerHasta999En(c: Cur): number | null {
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
    const sig = peek(c);
    if (sig === undefined || sig === 'thousand' || sig === 'million' || sig === 'millions' || sig === 'point' || !esPalabraNumeroEn(sig)) {
      return centenas;
    }
    if (peek(c) === 'and') eat(c);
    const resto = leerHasta99En(c);
    if (resto === null) {
      const ahora = peek(c);
      if (ahora === undefined || ahora === 'thousand' || ahora === 'million' || ahora === 'millions' || ahora === 'point' || !esPalabraNumeroEn(ahora)) {
        return centenas;
      }
      c.i = start;
      return null;
    }
    return centenas + resto;
  }

  return leerHasta99En(c);
}

function leerMillonesEn(c: Cur): bigint | 'malo' | null {
  const start = c.i;
  if (peek(c) === 'million' || peek(c) === 'millions') return 'malo';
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

function leerMilesEn(c: Cur): bigint | 'malo' | null {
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

function leerEnteroEn(c: Cur): bigint | null {
  if ((peek(c) === 'zero' || peek(c) === 'oh') && (c.tokens[c.i + 1] === undefined || !esPalabraNumeroEn(c.tokens[c.i + 1]!))) {
    eat(c);
    return 0n;
  }

  // «a» / «one» sueltos valen 1, salvo que siga hundred/thousand/million.
  if ((peek(c) === 'a' || peek(c) === 'one') && c.tokens[c.i + 1] !== 'hundred' && c.tokens[c.i + 1] !== 'thousand' && c.tokens[c.i + 1] !== 'million') {
    eat(c);
    return 1n;
  }

  const millones = leerMillonesEn(c);
  if (millones === 'malo') return null;

  const miles = leerMilesEn(c);
  if (miles === 'malo') return null;

  if (millones !== null || miles !== null) {
    const sig = peek(c);
    if (sig === undefined || sig === 'point' || !esPalabraNumeroEn(sig)) {
      return (millones ?? 0n) + (miles ?? 0n);
    }
    if (peek(c) === 'and') eat(c);
    const resto = leerHasta999En(c);
    if (resto === null) return null;
    return (millones ?? 0n) + (miles ?? 0n) + BigInt(resto);
  }

  if (millones !== null) return millones;

  const bajo = leerHasta999En(c);
  return bajo === null ? null : BigInt(bajo);
}

function esPalabraNumeroEs(t: string): boolean {
  return PALABRAS_NUM_ES.has(t);
}

function esPalabraNumeroEn(t: string): boolean {
  return PALABRAS_NUM_EN.has(t);
}

function digitoHablado(token: string, idioma: Idioma): string | null {
  if (idioma === 'es') {
    if (token in UNIDAD_ES) return String(UNIDAD_ES[token]);
    return null;
  }
  if (token in UNIDAD_EN) return String(UNIDAD_EN[token]);
  return null;
}

/**
 * Tras `punto`/`coma`/`point`: dígitos hablados uno a uno, un entero 0–99,
 * o un token de dígitos sin separador de miles.
 */
function leerFraccion(c: Cur, idioma: Idioma): string | null {
  const t = peek(c);
  if (t === undefined) return null;

  if (/^[0-9]+$/u.test(t)) {
    eat(c);
    return t;
  }

  const primero = digitoHablado(t, idioma);
  if (primero !== null) {
    let digits = '';
    while (peek(c) !== undefined) {
      const d = digitoHablado(peek(c)!, idioma);
      if (d === null) break;
      digits += d;
      eat(c);
    }
    return digits.length > 0 ? digits : null;
  }

  const start = c.i;
  const n = idioma === 'es' ? leerHasta99Es(c, false) : leerHasta99En(c);
  if (n === null || n < 0 || n > 99) {
    c.i = start;
    return null;
  }
  return n < 10 ? `0${n}` : String(n);
}

function marcadorDecimal(token: string | undefined, idioma: Idioma): boolean {
  if (token === undefined) return false;
  if (idioma === 'es') return token === 'punto' || token === 'coma';
  return token === 'point';
}

/**
 * Consume un número (dígitos o palabras, con decimal hablado opcional)
 * a partir de `tokens[i]`. No consume moneda ni conectores.
 */
/**
 * «three sixty» / «four eighty»: 1–9 + decena redonda.
 * En habla inglesa puede ser el ciento (360, 480) o dinero con centavos (3.60, 4.80).
 */
export function esYuxtaposicionAmbiguaEn(tokens: string[], i: number): boolean {
  const a = tokens[i];
  const b = tokens[i + 1];
  if (a === undefined || b === undefined) return false;
  const unidad = UNIDAD_EN[a];
  if (unidad === undefined || unidad < 1 || unidad > 9) return false;
  return b in DECENA_EN;
}

export function consumirNumero(tokens: string[], i: number, idioma: Idioma): ConsumoNumero | null {
  if (i >= tokens.length) return null;
  if (idioma === 'en' && esYuxtaposicionAmbiguaEn(tokens, i)) return null;
  const t = tokens[i]!;

  if (/^[0-9.,]+$/u.test(t)) {
    const valor = leerDigitos(t, idioma);
    if (valor === null) return null;
    let n = 1;
    const c: Cur = { tokens, i: i + 1 };
    if (marcadorDecimal(peek(c), idioma) && valor.scale === 0) {
      eat(c);
      const frac = leerFraccion(c, idioma);
      if (frac === null) return null;
      n = c.i - i;
      return { valor: decimalDesdePartes(valor.scaled, frac), n };
    }
    return { valor, n };
  }

  const c: Cur = { tokens, i };
  const entero = idioma === 'es' ? leerEnteroEs(c) : leerEnteroEn(c);
  if (entero === null) return null;

  if (marcadorDecimal(peek(c), idioma)) {
    eat(c);
    const frac = leerFraccion(c, idioma);
    if (frac === null) return null;
    return { valor: decimalDesdePartes(entero, frac), n: c.i - i };
  }

  return { valor: decimalEntero(entero), n: c.i - i };
}

export function pareceTokenNumerico(token: string, idioma: Idioma): boolean {
  if (/^[0-9.,]+$/u.test(token)) return true;
  if (idioma === 'es') return PALABRAS_NUM_ES.has(token) && token !== 'y' && token !== 'punto' && token !== 'coma';
  return PALABRAS_NUM_EN.has(token) && token !== 'and' && token !== 'point' && token !== 'a';
}

export function hayPalabraNumericaAjena(tokens: string[], idioma: Idioma): boolean {
  for (const t of tokens) {
    if (idioma === 'es' && PALABRAS_NUM_EN.has(t) && !PALABRAS_NUM_ES.has(t) && t !== 'a') return true;
    if (idioma === 'en' && PALABRAS_NUM_ES.has(t) && !PALABRAS_NUM_EN.has(t)) return true;
  }
  return false;
}
