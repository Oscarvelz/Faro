// Lectura de la frase en piezas: cifras (dígitos y palabras), fracciones, el porcentaje y los operadores.
// COPIA DECLARADA de duet/calculadora/cifras.ts (rama duet/calculadora-v1, 8c5fed1), con tres cambios, los tres
// declarados en el LEEME («Lo copiado»):
//  1. El cuerpo del bucle de `piezas` sale a una función exportada, `piezaEn` (lee una pieza en una posición), y
//     `piezas` la llama: mismo comportamiento (cifras.test.ts, copiado sin cambios, lo prueba).
//  2. `leerFraccion` y `piezaEn` aceptan la opción `libre`: la fracción vale también seguida de una palabra que
//     asigna («para», «pa», «a», «for», «to»), como en «la mitad para Carlos», con el numerador en palabras
//     (nunca en dígitos: «Out of 900, half for…» no es «900 halves»). Sin la opción, nada cambia.
//  3. `leerFraccion`, `sigueACiento` y `ASIGNA` se exportan (el léxico del reparto los usa).

import { type Exacto, desdeDecimal, entero, multiplicar, sumar } from './exacto.ts';
import type { Idioma, Operacion } from './tipos.ts';

export type Pieza =
  | { readonly tipo: 'cifra'; readonly valor: Exacto; readonly texto: string; readonly lectura: 'digitos' | 'palabras' | 'mixta'; readonly moneda: string | null; readonly tolerada?: boolean }
  | { readonly tipo: 'ambigua'; readonly texto: string; readonly motivo: 'coma_tres' | 'punto_tres' | 'otro_idioma' }
  | { readonly tipo: 'fraccion'; readonly num: number; readonly den: number; readonly texto: string }
  | { readonly tipo: 'porcentaje'; readonly texto: string }
  | { readonly tipo: 'operador'; readonly op: Exclude<Operacion, 'porcentaje' | 'fraccion'>; readonly texto: string }
  | { readonly tipo: 'palabra'; readonly texto: string };

// ---------------------------------------------------------------- monedas

const MONEDA_PALABRA: Record<string, string> = {
  dolar: 'USD', dolares: 'USD', dollar: 'USD', dollars: 'USD', bucks: 'USD', usd: 'USD',
  cordoba: 'NIO', cordobas: 'NIO', nio: 'NIO',
  euro: 'EUR', euros: 'EUR', eur: 'EUR',
  peso: 'PESOS', pesos: 'PESOS', mxn: 'MXN',
};
const MONEDA_SIGNO: Record<string, string> = { 'us$': 'USD', 'u$s': 'USD', $: 'USD', 'c$': 'NIO', '€': 'EUR' };
const RE_SIGNO = /^(us\$|u\$s|c\$|\$|€)/;

// ---------------------------------------------------------------- palabras de número

const ES_UNIDAD: Record<string, number> = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9 };
const ES_DIEZ: Record<string, number> = {
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25,
  veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
};
const ES_DECENA: Record<string, number> = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
const ES_CIENTO: Record<string, number> = {
  cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400,
  quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800,
  ochocientas: 800, novecientos: 900, novecientas: 900,
};
const EN_UNIDAD: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const EN_DIEZ: Record<string, number> = {
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const EN_DECENA: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

const MIL = { es: new Set(['mil']), en: new Set(['thousand']) } as const;
const MILLON = { es: new Set(['millon', 'millones']), en: new Set(['million', 'millions']) } as const;

/** ¿Es la palabra parte de un número escrito en el idioma (sin contar conectores)? */
function esPalabraNumero(w: string, idioma: Idioma): boolean {
  if (idioma === 'es') return w in ES_UNIDAD || w in ES_DIEZ || w in ES_DECENA || w in ES_CIENTO || MIL.es.has(w) || MILLON.es.has(w);
  return w in EN_UNIDAD || w in EN_DIEZ || w in EN_DECENA || w === 'hundred' || MIL.en.has(w) || MILLON.en.has(w);
}

/** Palabras que, solas, no son cifra: «un», «una» (artículo) en español; «a», «an» en inglés. */
const ARTICULO_SOLO = { es: new Set(['un', 'una']), en: new Set(['a', 'an']) } as const;

interface LecturaPalabras {
  readonly valor: number;
  readonly largo: number;
}

/**
 * Lee un número escrito en palabras desde `i`. Devuelve su valor y cuántas palabras tomó, o null.
 * Español: unidades, diez a veintinueve, decenas con «y», cientos, «mil», «millón/millones».
 * Inglés: unidades, diez a diecinueve, decenas (con guion, ya separado), «hundred», «thousand», «million»,
 * «a» como uno delante de hundred/thousand/million, «and» tras hundred/thousand.
 * `corta(j)`: true si en j empieza una fracción (la lectura para ahí).
 */
function leerPalabras(ws: readonly string[], i: number, idioma: Idioma, corta: (j: number) => boolean): LecturaPalabras | null {
  let total = 0;
  let actual = 0; // el grupo por debajo de mil
  let j = i;
  let tomadas = 0;
  let ultimo: 'nada' | 'unidad' | 'diez' | 'decena' | 'ciento' | 'mil' | 'millon' | 'hundred' = 'nada';
  let huboMil = false;
  let huboMillon = false;
  while (j < ws.length) {
    if (j > i && corta(j)) break;
    const w = ws[j];
    if (idioma === 'es') {
      if (w === 'y' && ultimo === 'decena' && ws[j + 1] in ES_UNIDAD && ES_UNIDAD[ws[j + 1]] > 0) {
        actual += ES_UNIDAD[ws[j + 1]];
        j += 2;
        tomadas += 2;
        ultimo = 'unidad';
        continue;
      }
      if (w in ES_CIENTO) {
        if (actual !== 0) break;
        actual = ES_CIENTO[w];
        ultimo = 'ciento';
      } else if (w in ES_DECENA || w in ES_DIEZ) {
        if (actual % 100 !== 0) break;
        actual += w in ES_DECENA ? ES_DECENA[w] : ES_DIEZ[w];
        ultimo = w in ES_DECENA ? 'decena' : 'diez';
      } else if (w in ES_UNIDAD) {
        if (actual % 100 !== 0) break;
        if (ES_UNIDAD[w] === 0 && (tomadas > 0 || total > 0)) break;
        actual += ES_UNIDAD[w];
        ultimo = 'unidad';
      } else if (MIL.es.has(w)) {
        if (huboMil) break;
        total += (actual === 0 ? 1 : actual) * 1000;
        actual = 0;
        huboMil = true;
        ultimo = 'mil';
      } else if (MILLON.es.has(w)) {
        if (huboMillon || huboMil) break;
        total = (total + actual === 0 ? 1 : total + actual) * 1_000_000;
        actual = 0;
        huboMillon = true;
        ultimo = 'millon';
      } else break;
    } else {
      if (w === 'and' && (ultimo === 'hundred' || ultimo === 'mil') && j + 1 < ws.length && esPalabraNumero(ws[j + 1], 'en') && !MIL.en.has(ws[j + 1])) {
        j++;
        tomadas++;
        continue;
      }
      if ((w === 'a' || w === 'an') && tomadas === 0 && ['hundred', 'thousand', 'million'].includes(ws[j + 1])) {
        actual = 1;
        ultimo = 'unidad';
      } else if (w === 'hundred') {
        if (actual === 0 || actual >= 100 || ultimo === 'hundred') break;
        actual *= 100;
        ultimo = 'hundred';
      } else if (w in EN_DECENA || w in EN_DIEZ) {
        if (actual % 100 !== 0) break;
        actual += w in EN_DECENA ? EN_DECENA[w] : EN_DIEZ[w];
        ultimo = w in EN_DECENA ? 'decena' : 'diez';
      } else if (w in EN_UNIDAD) {
        if (ultimo === 'unidad' || ultimo === 'diez') break;
        if (actual % 10 !== 0) break;
        if (EN_UNIDAD[w] === 0 && (tomadas > 0 || total > 0)) break;
        actual += EN_UNIDAD[w];
        ultimo = 'unidad';
      } else if (MIL.en.has(w)) {
        if (huboMil || actual === 0) break;
        total += actual * 1000;
        actual = 0;
        huboMil = true;
        ultimo = 'mil';
      } else if (MILLON.en.has(w)) {
        if (huboMillon || huboMil || actual === 0) break;
        total = (total + actual) * 1_000_000;
        actual = 0;
        huboMillon = true;
        ultimo = 'millon';
      } else break;
    }
    j++;
    tomadas++;
  }
  if (tomadas === 0) return null;
  // «un», «una», «a», «an» solos son artículo, no cifra.
  if (tomadas === 1 && ARTICULO_SOLO[idioma].has(ws[i])) return null;
  return { valor: total + actual, largo: tomadas };
}

// ---------------------------------------------------------------- cifras en dígitos

type LecturaDigitos = { valor: Exacto; tolerada?: boolean } | { ambigua: 'coma_tres' | 'punto_tres' | 'otro_idioma' } | null;

/**
 * Una cifra en dígitos, con los separadores del idioma.
 * Español: punto = miles (grupos de tres exactos), coma = decimales: 2.300 · 2.300,50 · 12,5 · 2300.
 * Inglés: coma = miles, punto = decimales: 2,300 · 2,300.50 · 12.5 · 2300.
 * El separador decimal del idioma seguido de tres dígitos exactos («2,300» en español, «2.300» en inglés) es
 * ambiguo (es la cifra de miles al modo del otro idioma) y no se lee, salvo con parte entera 0 («0,125»).
 * Tolerancia: el separador de miles del idioma seguido de uno o dos dígitos («12.5» en español, «12,5» en inglés)
 * no puede ser de miles y se lee como decimal; lo mismo con parte entera 0 («0.150» en español).
 * Cualquier otra combinación (los dos separadores al modo del otro idioma, grupos mal formados) no se lee.
 */
export function leerDigitos(s: string, idioma: Idioma): LecturaDigitos {
  if (!/^\d[\d.,]*$/.test(s)) return null;
  const em = idioma === 'es' ? '\\.' : ',';
  const ed = idioma === 'es' ? ',' : '\\.';
  if (/^\d+$/.test(s)) return { valor: entero(BigInt(s)) };
  let m = new RegExp(`^([1-9]\\d{0,2}(?:${em}\\d{3})+)(?:${ed}(\\d+))?$`).exec(s);
  if (m) return { valor: desdeDecimal(m[1].replace(/[.,]/g, ''), m[2] ?? '') };
  m = new RegExp(`^(\\d+)${ed}(\\d+)$`).exec(s);
  if (m) {
    if (m[2].length === 3 && m[1] !== '0') return { ambigua: idioma === 'es' ? 'coma_tres' : 'punto_tres' };
    return { valor: desdeDecimal(m[1], m[2]) };
  }
  m = new RegExp(`^(\\d+)${em}(\\d+)$`).exec(s);
  if (m && (m[2].length <= 2 || m[1] === '0')) return { valor: desdeDecimal(m[1], m[2]), tolerada: true };
  return { ambigua: 'otro_idioma' };
}

// ---------------------------------------------------------------- fracciones

const ES_NUMERADOR: Record<string, number> = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const ES_DENOMINADOR: Record<string, number> = {
  medio: 2, medios: 2, media: 2, medias: 2, tercio: 3, tercios: 3, cuarto: 4, cuartos: 4, quinto: 5, quintos: 5, sexto: 6, sextos: 6,
  septimo: 7, septimos: 7, setimo: 7, setimos: 7, octavo: 8, octavos: 8, noveno: 9, novenos: 9, decimo: 10, decimos: 10,
};
const ES_PARTE: Record<string, number> = {
  tercera: 3, terceras: 3, cuarta: 4, cuartas: 4, quinta: 5, quintas: 5, sexta: 6, sextas: 6, septima: 7, septimas: 7,
  octava: 8, octavas: 8, novena: 9, novenas: 9, decima: 10, decimas: 10,
};
const EN_NUMERADOR: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const EN_DENOMINADOR: Record<string, number> = {
  half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4, fourth: 4, fourths: 4, fifth: 5, fifths: 5, sixth: 6, sixths: 6,
  seventh: 7, sevenths: 7, eighth: 8, eighths: 8, ninth: 9, ninths: 9, tenth: 10, tenths: 10,
};

const DE = { es: new Set(['de', 'del']), en: new Set(['of']) } as const;

/** Palabras de relleno: no cuentan como contenido al ver si a un lado de la operación no hay nada. */
export const RELLENO = {
  es: new Set([
    'cuanto', 'cuanta', 'cuantos', 'cuantas', 'es', 'son', 'seria', 'sera', 'da', 'dan', 'sale', 'salen', 'eso', 'esto', 'igual', 'a',
    'me', 'dime', 'calcula', 'calculame', 'calcular', 'el', 'la', 'los', 'las', 'lo', 'resultado', 'que', 'total', 'y', 'hazme', 'dame',
    'cuenta', 'operacion', '=', 'oye', 'claude', 'faro',
  ]),
  en: new Set([
    'what', 'whats', "what's", 'is', 'how', 'much', 'the', 'that', 'it', 'equals', 'equal', 'to', 'calculate', 'tell', 'me', 'give',
    'be', 'would', 'does', 'do', 'come', 'out', 'make', 'result', 'total', 'and', 'so', '=', 'hey', 'claude', 'faro', 'figure',
  ]),
} as const;

const ARTICULO_BASE = { es: new Set(['el', 'la', 'los', 'las']), en: new Set(['the']) } as const;
export const esArticuloBase = (w: string, idioma: Idioma): boolean => ARTICULO_BASE[idioma].has(w);
export const esDe = (w: string, idioma: Idioma): boolean => DE[idioma].has(w);

interface LecturaFraccion {
  readonly num: number;
  readonly den: number;
  readonly largo: number;
}

/** Palabras que asignan una parte a alguien («la mitad para Carlos»). Añadido del reparto. */
export const ASIGNA = { es: new Set(['para', 'pa', 'a']), en: new Set(['for', 'to']) } as const;

/**
 * Una fracción que empieza en i, seguida de «de/del/of» o del final de la frase (solo relleno).
 * Con `libre` (añadido del reparto), también seguida de una palabra que asigna (ASIGNA).
 */
export function leerFraccion(ws: readonly string[], i: number, idioma: Idioma, libre = false): LecturaFraccion | null {
  const numerador = (w: string): number | null => {
    if (/^\d+$/.test(w) && Number(w) > 0) return Number(w);
    const tabla = idioma === 'es' ? ES_NUMERADOR : EN_NUMERADOR;
    return w in tabla ? tabla[w] : null;
  };
  let f: LecturaFraccion | null = null;
  const w0 = ws[i];
  const w1 = ws[i + 1];
  const w2 = ws[i + 2];
  if (idioma === 'es') {
    if (w0 === 'mitad') f = { num: 1, den: 2, largo: 1 };
    else if (w0 in ES_PARTE && (w1 === 'parte' || w1 === 'partes')) f = { num: 1, den: ES_PARTE[w0], largo: 2 };
    else {
      const k = numerador(w0);
      if (k !== null && w1 in ES_DENOMINADOR) f = { num: k, den: ES_DENOMINADOR[w1], largo: 2 };
      else if (k !== null && w1 in ES_PARTE && (w2 === 'parte' || w2 === 'partes')) f = { num: k, den: ES_PARTE[w1], largo: 3 };
    }
  } else {
    if (w0 === 'half') f = { num: 1, den: 2, largo: 1 };
    else {
      const k = numerador(w0);
      if (k !== null && w1 in EN_DENOMINADOR) f = { num: k, den: EN_DENOMINADOR[w1], largo: 2 };
    }
  }
  if (!f) return null;
  const sig = i + f.largo;
  if (sig < ws.length && DE[idioma].has(ws[sig])) return f;
  if (ws.slice(sig).every((w) => RELLENO[idioma].has(w))) return f;
  // Con `libre`, el numerador en dígitos no vale («Out of 900, half for Carlos» no es «900 halves»): solo en palabras.
  if (libre && !/^\d/.test(w0) && sig < ws.length && ASIGNA[idioma].has(ws[sig])) return f;
  return null;
}

// ---------------------------------------------------------------- operadores

const ES_OP: Record<string, Exclude<Operacion, 'porcentaje' | 'fraccion'>> = { mas: 'suma', menos: 'resta', por: 'multiplicacion', entre: 'division' };
const EN_OP: Record<string, Exclude<Operacion, 'porcentaje' | 'fraccion'>> = { plus: 'suma', minus: 'resta', times: 'multiplicacion' };

function leerOperador(ws: readonly string[], i: number, idioma: Idioma): { op: Exclude<Operacion, 'porcentaje' | 'fraccion'>; largo: number } | null {
  const w = ws[i];
  const w1 = ws[i + 1];
  if (idioma === 'es') {
    if (/^multiplicad[oa]s?$/.test(w) && w1 === 'por') return { op: 'multiplicacion', largo: 2 };
    if (/^dividid[oa]s?$/.test(w) && (w1 === 'por' || w1 === 'entre')) return { op: 'division', largo: 2 };
    if (w in ES_OP) return { op: ES_OP[w], largo: 1 };
  } else {
    if (w === 'multiplied' && w1 === 'by') return { op: 'multiplicacion', largo: 2 };
    if (w === 'divided' && w1 === 'by') return { op: 'division', largo: 2 };
    if (w in EN_OP) return { op: EN_OP[w], largo: 1 };
  }
  return null;
}

// ---------------------------------------------------------------- la frase en piezas

/** ¿Puede esta palabra seguir a «ciento» / «cien» dentro de un número? («ciento veinte», «cien mil») */
export function sigueACiento(w: string | undefined): boolean {
  if (w === undefined) return false;
  return (w in ES_UNIDAD && ES_UNIDAD[w] > 0 && !ARTICULO_SOLO.es.has(w)) || w in ES_DIEZ || w in ES_DECENA || MIL.es.has(w) || MILLON.es.has(w);
}

/** Las palabras de la frase normalizada, con «por ciento», «percent» y «%» ya hechos una sola marca «%». */
export function palabras(n: string, idioma: Idioma): string[] {
  const t = ` ${n} `
    .replace(/\s(por favor|porfa|please)\s/g, ' ')
    .replace(/([a-z])-(?=[a-z])/g, '$1 ')
    .replace(/%/g, ' % ');
  const crudas = t
    .split(/\s+/)
    .map((w) => w.replace(/^[(]+/, '').replace(/[.,)]+$/, ''))
    .filter(Boolean);
  const ws: string[] = [];
  for (let i = 0; i < crudas.length; i++) {
    const w = crudas[i];
    if (idioma === 'es') {
      if (w === 'porciento') {
        ws.push('%');
        continue;
      }
      // «por ciento» / «por cien» es porcentaje, salvo que siga un número que continúa el ciento («15 por ciento veinte» = 15 × 120).
      if (w === 'por' && ['ciento', 'cientos', 'cien'].includes(crudas[i + 1]) && !sigueACiento(crudas[i + 2])) {
        ws.push('%');
        i++;
        continue;
      }
    } else {
      if (w === 'percent' || w === 'pct') {
        ws.push('%');
        continue;
      }
      if (w === 'per' && crudas[i + 1] === 'cent') {
        ws.push('%');
        i++;
        continue;
      }
    }
    ws.push(w);
  }

  return ws;
}

/** La frase en piezas: cifras, cifras ambiguas, fracciones, el porcentaje, operadores y palabras. */
export function piezas(n: string, idioma: Idioma): Pieza[] {
  const ws = palabras(n, idioma);
  const out: Pieza[] = [];
  let i = 0;
  while (i < ws.length) {
    const r = piezaEn(ws, i, idioma);
    out.push(r.pieza);
    i += r.largo;
  }
  return out;
}

/**
 * La pieza que empieza en la palabra i, y cuántas palabras toma (al menos una).
 * El orden de lectura es el de `piezas` en la calculadora: porcentaje, fracción, cifra en dígitos, cifra en
 * palabras, operador, palabra. Con `libre`, la fracción también vale seguida de una palabra que asigna.
 */
export function piezaEn(ws: readonly string[], i: number, idioma: Idioma, libre = false): { pieza: Pieza; largo: number } {
  const corta = (j: number) => leerFraccion(ws, j, idioma, libre) !== null;
  const w = ws[i];
  if (w === '%') return { pieza: { tipo: 'porcentaje', texto: '%' }, largo: 1 };
  const fr = leerFraccion(ws, i, idioma, libre);
  if (fr) return { pieza: { tipo: 'fraccion', num: fr.num, den: fr.den, texto: ws.slice(i, i + fr.largo).join(' ') }, largo: fr.largo };
  // Cifra en dígitos, con signo de moneda pegado o suelto delante.
  let j = i;
  let moneda: string | null = null;
  let tok = w;
  if (w in MONEDA_SIGNO && /^\d/.test(ws[i + 1] ?? '')) {
    moneda = MONEDA_SIGNO[w];
    j = i + 1;
    tok = ws[j];
  }
  const sg = RE_SIGNO.exec(tok);
  if (sg && /^\d/.test(tok.slice(sg[0].length))) {
    moneda = MONEDA_SIGNO[sg[1]];
    tok = tok.slice(sg[0].length);
  }
  const d = leerDigitos(tok, idioma);
  if (d) {
    if ('ambigua' in d) return { pieza: { tipo: 'ambigua', texto: ws.slice(i, j + 1).join(' '), motivo: d.ambigua }, largo: j + 1 - i };
    let valor = d.valor;
    let lectura: 'digitos' | 'mixta' = 'digitos';
    let k = j + 1;
    if (MIL[idioma].has(ws[k]) || MILLON[idioma].has(ws[k])) {
      const esMil = MIL[idioma].has(ws[k]);
      valor = multiplicar(valor, entero(esMil ? 1000 : 1_000_000));
      lectura = 'mixta';
      k++;
      if (esMil) {
        const resto = leerPalabras(ws, k, idioma, corta);
        if (resto && resto.valor < 1000) {
          valor = sumar(valor, entero(resto.valor));
          k += resto.largo;
        }
      }
    }
    if (ws[k] in MONEDA_PALABRA) {
      moneda = moneda ?? MONEDA_PALABRA[ws[k]];
      k++;
    }
    return { pieza: { tipo: 'cifra', valor, texto: ws.slice(i, k).join(' '), lectura, moneda, ...(d.tolerada ? { tolerada: true } : {}) }, largo: k - i };
  }
  // Cifra en palabras.
  const p = leerPalabras(ws, i, idioma, corta);
  if (p) {
    let k = i + p.largo;
    let mon: string | null = null;
    if (ws[k] in MONEDA_PALABRA) {
      mon = MONEDA_PALABRA[ws[k]];
      k++;
    }
    return { pieza: { tipo: 'cifra', valor: entero(p.valor), texto: ws.slice(i, k).join(' '), lectura: 'palabras', moneda: mon }, largo: k - i };
  }
  const op = leerOperador(ws, i, idioma);
  if (op) return { pieza: { tipo: 'operador', op: op.op, texto: ws.slice(i, i + op.largo).join(' ') }, largo: op.largo };
  return { pieza: { tipo: 'palabra', texto: w }, largo: 1 };
}
