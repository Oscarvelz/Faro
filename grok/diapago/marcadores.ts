/**
 * Marcas obligatorias de día de pago, por idioma.
 * Sin una marca del idioma pedido, el lector devuelve `null`.
 * Copia interna de `grok/diapago/`.
 */

import type { Idioma } from './tipos.ts';

/** Más largas primero, para no partir `mi dia de pago` en `dia de pago`. */
export const MARCAS_ES: readonly (readonly string[])[] = [
  ['me', 'pagan', 'la', 'quincena'],
  ['me', 'pagan', 'la', 'nomina'],
  ['me', 'pagan', 'el', 'sueldo'],
  ['me', 'cae', 'la', 'nomina'],
  ['me', 'cae', 'el', 'sueldo'],
  ['me', 'cae', 'el', 'pago'],
  ['me', 'llega', 'el', 'sueldo'],
  ['me', 'llega', 'el', 'pago'],
  ['recibo', 'mi', 'sueldo'],
  ['recibo', 'el', 'sueldo'],
  ['recibo', 'mi', 'pago'],
  ['mi', 'dia', 'de', 'pago'],
  ['dia', 'de', 'pago'],
  ['nos', 'depositan'],
  ['me', 'depositan'],
  ['nos', 'pagan'],
  ['me', 'pagan'],
  ['cobro'],
];

export const MARCAS_EN: readonly (readonly string[])[] = [
  ['direct', 'deposit', 'hits'],
  ['i', 'receive', 'my', 'paycheck'],
  ['i', 'receive', 'my', 'pay'],
  ['my', 'paycheck', 'arrives'],
  ['my', 'paycheck', 'comes'],
  ['my', 'pay', 'comes'],
  ['they', 'pay', 'us'],
  ['they', 'pay', 'me'],
  ['we', 'get', 'paid'],
  ['i', 'get', 'paid'],
  ['get', 'paid'],
  ['my', 'pay', 'day'],
  ['my', 'payday'],
  ['pay', 'day'],
  ['payday'],
];

export type HallazgoMarca = { inicio: number; n: number };

function coincide(tokens: readonly string[], i: number, marca: readonly string[]): boolean {
  if (i + marca.length > tokens.length) return false;
  for (let k = 0; k < marca.length; k += 1) {
    if (tokens[i + k] !== marca[k]) return false;
  }
  return true;
}

function marcasDe(idioma: Idioma): readonly (readonly string[])[] {
  return idioma === 'es' ? MARCAS_ES : MARCAS_EN;
}

/** Primera marca del idioma, la más larga en esa posición. */
export function hallarMarca(tokens: readonly string[], idioma: Idioma): HallazgoMarca | null {
  const marcas = marcasDe(idioma);
  for (let i = 0; i < tokens.length; i += 1) {
    for (const marca of marcas) {
      if (coincide(tokens, i, marca)) return { inicio: i, n: marca.length };
    }
  }
  return null;
}

export function hayMarca(tokens: readonly string[], idioma: Idioma): boolean {
  return hallarMarca(tokens, idioma) !== null;
}

/** Cuenta marcas no solapadas del idioma. Más de una es frase compuesta. */
export function contarMarcas(tokens: readonly string[], idioma: Idioma): number {
  const marcas = marcasDe(idioma);
  let i = 0;
  let n = 0;
  while (i < tokens.length) {
    let hallada = 0;
    for (const marca of marcas) {
      if (coincide(tokens, i, marca)) {
        hallada = marca.length;
        break;
      }
    }
    if (hallada > 0) {
      n += 1;
      i += hallada;
    } else {
      i += 1;
    }
  }
  return n;
}
