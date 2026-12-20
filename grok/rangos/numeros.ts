import { decimalDesdePartes, decimalEntero, negar } from './decimal.ts';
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

function agrupadoValido(partes: string[]): boolean {
  if (!/^[0-9]{1,3}$/u.test(partes[0]!)) return false;
  return partes.slice(1).every((p) => /^[0-9]{3}$/u.test(p));
}

function magnitudDesdeGrupos(grupos: string[], frac: string | null): Decimal {
  const entera = BigInt(grupos.join(''));
  if (frac === null) return decimalEntero(entera);
  return decimalDesdePartes(entera, frac);
}

/**
 * Lee un token de dígitos bajo la TABLA VIVA DE LA CASA, la del
 * lector de cifras cerrado (fallo del 2026-12-20):
 * - Español: la coma agrupa miles en grupos estrictos de tres
 *   (`1,250` = 1250) y el punto es el decimal con 1–2 dígitos;
 *   la coma con 1–2 dígitos y sin forma de miles lee decimal
 *   (`142,35` = 142.35); la forma mixta se lee entera
 *   (`1,250.50` = 1250.5); la forma europea (`2.400,50`) y un
 *   punto solo con 3 o más dígitos (`2.400`, `3.1416`) salen
 *   `null`: una convención por libro, en la duda se abstiene.
 * - Inglés: la coma agrupa miles en grupos estrictos y el
 *   punto es el decimal.
 * Devuelve la magnitud (sin signo); el signo lo pone
 * `consumirNumero` desde la palabra o el guion que lo precede.
 */
export function leerDigitos(token: string, idioma: Idioma): Decimal | null {
  if (token.startsWith('-') || token.startsWith('+')) return null;
  if (!/^[0-9]+(?:[.,][0-9]+)*$/u.test(token)) return null;

  const conComa = token.includes(',');
  const conPunto = token.includes('.');

  if (idioma === 'en') {
    if (conComa && conPunto) {
      const corte = token.lastIndexOf('.');
      const grupos = token.slice(0, corte).split(',');
      if (!agrupadoValido(grupos)) return null;
      const frac = token.slice(corte + 1);
      if (!/^[0-9]+$/u.test(frac)) return null;
      return magnitudDesdeGrupos(grupos, frac);
    }
    if (conComa) {
      const grupos = token.split(',');
      if (!agrupadoValido(grupos)) return null;
      return magnitudDesdeGrupos(grupos, null);
    }
    if (conPunto) {
      const partes = token.split('.');
      if (partes.length !== 2) return null;
      return magnitudDesdeGrupos([partes[0]!], partes[1]!);
    }
    return decimalEntero(BigInt(token));
  }

  // español, tabla de la casa
  if (conComa && conPunto) {
    // Solo vale el orden de la casa: coma de miles y punto decimal.
    const corte = token.lastIndexOf('.');
    if (token.indexOf('.') !== corte) return null;
    const grupos = token.slice(0, corte).split(',');
    if (!agrupadoValido(grupos)) return null;
    const frac = token.slice(corte + 1);
    if (!/^[0-9]{1,2}$/u.test(frac)) return null;
    return magnitudDesdeGrupos(grupos, frac);
  }
  if (conComa) {
    const partes = token.split(',');
    if (partes.length > 2) {
      if (!agrupadoValido(partes)) return null;
      return magnitudDesdeGrupos(partes, null);
    }
    const [izq, der] = partes as [string, string];
    if (der.length === 3) {
      if (!agrupadoValido(partes)) return null;
      return magnitudDesdeGrupos(partes, null);
    }
    if (der.length === 1 || der.length === 2) return magnitudDesdeGrupos([izq], der);
    return null;
  }
  if (conPunto) {
    const partes = token.split('.');
    if (partes.length !== 2) return null;
    const [, der] = partes as [string, string];
    if (der.length === 1 || der.length === 2) return magnitudDesdeGrupos([partes[0]!], der);
    return null; // punto solo con 3+ dígitos: no se lee
  }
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
      const antesDeY = c.i;
      eat(c);
      const u = peek(c);
      if (u === undefined || !(u in UNIDAD_ES) || UNIDAD_ES[u] === 0) {
        // La «y» no continúa el número (en un rango es el conector
        // entre cotas): se devuelve la decena sola.
        c.i = antesDeY;
        return base;
      }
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
 * «three sixty» / «four eighty»: 1–9 + decena redonda.
 * En habla inglesa puede ser el ciento (360) o dinero con centavos (3.60).
 */
export function esYuxtaposicionAmbiguaEn(tokens: string[], i: number): boolean {
  const a = tokens[i];
  const b = tokens[i + 1];
  if (a === undefined || b === undefined) return false;
  const unidad = UNIDAD_EN[a];
  if (unidad === undefined || unidad < 1 || unidad > 9) return false;
  return b in DECENA_EN;
}

/**
 * Centavos dichos con «con» tras un entero en palabras:
 * `diez con cincuenta` = 10.5, `diez con cero cinco` = 10.05.
 * Un solo dígito sin «cero» delante es ambiguo → `null`
 * (la misma cerca que el lector de cifras).
 */
function leerConCentavosEs(c: Cur, entero: bigint): Decimal | null {
  // c apunta a «con».
  eat(c);
  if (peek(c) === 'cero') {
    eat(c);
    const u = peek(c);
    if (u === undefined || !(u in UNIDAD_ES) || UNIDAD_ES[u]! < 1) return null;
    eat(c);
    return decimalDesdePartes(entero, `0${UNIDAD_ES[u]!}`);
  }
  const intento = { ...c };
  const v = leerHasta99Es(intento, false);
  if (v !== null && v >= 10) {
    c.i = intento.i;
    return decimalDesdePartes(entero, String(v));
  }
  // La lectura larga pudo caer en la «y» del rango («diez con
  // cincuenta y veinte»): vale la decena sola como centavos.
  const t = peek(c);
  if (t !== undefined) {
    const simple = VEINTE_ES[t] ?? DIEZ_ES[t] ?? DECENA_ES[t];
    if (simple !== undefined && simple >= 10) {
      eat(c);
      return decimalDesdePartes(entero, String(simple));
    }
  }
  return null;
}

export function consumirNumero(tokens: string[], i: number, idioma: Idioma): ConsumoNumero | null {
  if (i >= tokens.length) return null;
  const inicio = i;
  let negativo = false;

  // El signo va pegado a su importe: «menos diez», «minus twenty»
  // o el guion suelto ante dígitos. En otro sitio no es signo.
  if (idioma === 'es' && tokens[i] === 'menos' && tokens[i + 1] !== undefined && tokens[i + 1] !== 'de') {
    negativo = true;
    i += 1;
  } else if (idioma === 'en' && tokens[i] === 'minus' && tokens[i + 1] !== undefined) {
    negativo = true;
    i += 1;
  } else if (tokens[i] === '-' && tokens[i + 1] !== undefined && /^[0-9.,]+$/u.test(tokens[i + 1]!)) {
    negativo = true;
    i += 1;
  }
  if (i >= tokens.length) return null;

  if (idioma === 'en' && esYuxtaposicionAmbiguaEn(tokens, i)) return null;
  const t = tokens[i]!;

  if (/^[0-9.,]+$/u.test(t)) {
    const valor = leerDigitos(t, idioma);
    if (valor === null) return null;
    const c: Cur = { tokens, i: i + 1 };
    if (marcadorDecimal(peek(c), idioma) && valor.scale === 0) {
      eat(c);
      const frac = leerFraccion(c, idioma);
      if (frac === null) return null;
      const conFrac = decimalDesdePartes(valor.scaled, frac);
      return { valor: negativo ? negar(conFrac) : conFrac, n: c.i - inicio };
    }
    return { valor: negativo ? negar(valor) : valor, n: i + 1 - inicio };
  }

  const c: Cur = { tokens, i };
  const entero = idioma === 'es' ? leerEnteroEs(c) : leerEnteroEn(c);
  if (entero === null) return null;

  if (idioma === 'es' && peek(c) === 'con') {
    const conCentavos = leerConCentavosEs(c, entero);
    if (conCentavos === null) return null;
    return { valor: negativo ? negar(conCentavos) : conCentavos, n: c.i - inicio };
  }

  if (marcadorDecimal(peek(c), idioma)) {
    eat(c);
    const frac = leerFraccion(c, idioma);
    if (frac === null) return null;
    const conFrac = decimalDesdePartes(entero, frac);
    return { valor: negativo ? negar(conFrac) : conFrac, n: c.i - inicio };
  }

  const enteroDec = decimalEntero(entero);
  return { valor: negativo ? negar(enteroDec) : enteroDec, n: c.i - inicio };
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

export function pareceCifraSuelta(t: string): boolean {
  if (/^[0-9.,]+$/u.test(t)) return true;
  return PALABRA_CIFRA.has(t);
}

const PALABRA_CIFRA = new Set([
  'cero', 'un', 'uno', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete',
  'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta',
  'noventa', 'cien', 'ciento', 'doscientos', 'doscientas',
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'twenty', 'thirty', 'forty', 'fifty', 'sixty',
  'seventy', 'eighty', 'ninety', 'hundred',
]);
