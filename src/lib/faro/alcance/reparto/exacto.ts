// Aritmética exacta en fracciones de enteros (BigInt), redondeo a dos decimales y formato por idioma.
// COPIA DECLARADA, sin cambios, de duet/calculadora/exacto.ts (rama duet/calculadora-v1, 8c5fed1).
// Ningún cálculo pasa por coma flotante: el número de JavaScript solo se arma al final, desde centésimos.

import type { Idioma } from './tipos.ts';

/** p/q con q > 0 y la fracción en su mínima expresión. */
export interface Exacto {
  readonly p: bigint;
  readonly q: bigint;
}

function mcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export function fraccion(p: bigint, q: bigint): Exacto {
  if (q === 0n) throw new RangeError('denominador cero');
  if (q < 0n) {
    p = -p;
    q = -q;
  }
  const g = mcd(p, q) || 1n;
  return { p: p / g, q: q / g };
}

export const entero = (n: number | bigint): Exacto => fraccion(BigInt(n), 1n);

/** «2300», «50» → 2300.50 exacto. */
export function desdeDecimal(parteEntera: string, decimales: string): Exacto {
  const d = decimales ?? '';
  return fraccion(BigInt((parteEntera || '0') + d), 10n ** BigInt(d.length));
}

export const sumar = (a: Exacto, b: Exacto): Exacto => fraccion(a.p * b.q + b.p * a.q, a.q * b.q);
export const restar = (a: Exacto, b: Exacto): Exacto => fraccion(a.p * b.q - b.p * a.q, a.q * b.q);
export const multiplicar = (a: Exacto, b: Exacto): Exacto => fraccion(a.p * b.p, a.q * b.q);
/** null si el divisor es cero. */
export const dividir = (a: Exacto, b: Exacto): Exacto | null => (b.p === 0n ? null : fraccion(a.p * b.q, a.q * b.p));

export const esCero = (a: Exacto): boolean => a.p === 0n;

/** Valor aproximado como número (para los operandos y las cifras leídas; el resultado sale de `redondear2`). */
export const aNumero = (a: Exacto): number => Number(a.p) / Number(a.q);

/** «345», «100/3». */
export const exactoTexto = (a: Exacto): string => (a.q === 1n ? `${a.p}` : `${a.p}/${a.q}`);

export interface Redondeo {
  /** El valor en centésimos, ya redondeado. */
  readonly centesimos: bigint;
  readonly valor: number;
  /** true si el valor exacto no cabía en dos decimales. */
  readonly redondeado: boolean;
}

/** Redondeo a dos decimales, mitad lejos del cero (0,005 → 0,01; −0,005 → −0,01). */
export function redondear2(a: Exacto): Redondeo {
  const c = a.p * 100n;
  let cociente = c / a.q; // trunca hacia cero
  const resto = c % a.q;
  const abs = resto < 0n ? -resto : resto;
  if (abs * 2n >= a.q && resto !== 0n) cociente += c < 0n ? -1n : 1n;
  return { centesimos: cociente, valor: Number(cociente) / 100, redondeado: resto !== 0n };
}

/** ¿Tiene la fracción una expresión decimal finita (denominador solo con 2 y 5)? */
function decimalFinito(a: Exacto): number | null {
  let q = a.q;
  let k2 = 0;
  let k5 = 0;
  while (q % 2n === 0n) {
    q /= 2n;
    k2++;
  }
  while (q % 5n === 0n) {
    q /= 5n;
    k5++;
  }
  return q === 1n ? Math.max(k2, k5) : null;
}

const SEP = { es: { miles: '.', decimal: ',' }, en: { miles: ',', decimal: '.' } } as const;

function agruparMiles(digitos: string, sep: string): string {
  return digitos.length < 4 ? digitos : digitos.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

/** Entero con signo y cifras decimales dadas (`decimales` = cuántas lleva `escalado`). */
function formatearEscalado(escalado: bigint, decimales: number, idioma: Idioma): string {
  const s = SEP[idioma];
  const neg = escalado < 0n;
  const abs = (neg ? -escalado : escalado).toString().padStart(decimales + 1, '0');
  const ent = abs.slice(0, abs.length - decimales) || '0';
  const dec = decimales > 0 ? abs.slice(abs.length - decimales) : '';
  return `${neg ? '-' : ''}${agruparMiles(ent, s.miles)}${dec ? s.decimal + dec : ''}`;
}

/**
 * Una cifra exacta escrita con los separadores del idioma, con todos sus decimales (las cifras leídas y el factor
 * del porcentaje siempre tienen decimales finitos). Si no los tuviera, sale redondeada a dos decimales.
 */
export function formatearExacto(a: Exacto, idioma: Idioma): string {
  const k = decimalFinito(a);
  if (k === null) return formatearResultado(redondear2(a), idioma);
  const escalado = (a.p * 10n ** BigInt(k)) / a.q;
  return formatearEscalado(escalado, k, idioma);
}

/** El resultado: sin decimales si es entero; si no, siempre con dos («33,33», «112,50»). */
export function formatearResultado(r: Redondeo, idioma: Idioma): string {
  if (r.centesimos % 100n === 0n) return formatearEscalado(r.centesimos / 100n, 0, idioma);
  return formatearEscalado(r.centesimos, 2, idioma);
}
