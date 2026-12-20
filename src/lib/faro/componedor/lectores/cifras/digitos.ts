import { desdePartes, entero } from './decimal.ts';
import type { DecimalExacto, Idioma } from './tipos.ts';

/**
 * Contrato de separadores:
 * - es: `,` miles (grupos estrictos de 3), `.` decimal (1 o 2 dígitos);
 *   la coma con 1 o 2 dígitos detrás, sin forma de miles, es decimal
 *   (`142,35` = 142.35); el punto que separa grupos estrictos de 3
 *   también lee miles (`11.700` = 11700, `2.400` = 2400 — corrección
 *   de tabla del 2026-12-20: gana la cerca viva de la casa, que así
 *   asienta en la app); el punto con 1 o 2 dígitos es decimal, y el
 *   punto que no agrupa ni trae 1 o 2 dígitos (`3.1416`, `1.2000`)
 *   es ambiguo → `null`. La forma mixta con los dos signos
 *   compone en los dos órdenes: el último separador es el
 *   decimal y el otro agrupa miles (`1,250.50` y `2.400,50`
 *   leen las dos).
 * - en: `,` miles (grupos estrictos de 3), `.` decimal
 * Sin separador de miles, la parte entera es una tira de dígitos.
 */
export function leerDigitos(texto: string, idioma: Idioma): DecimalExacto | null {
  let s = texto;
  let signo: 1 | -1 = 1;
  if (s.startsWith('-')) {
    signo = -1;
    s = s.slice(1);
  }
  if (s.length === 0 || s.startsWith('-') || s.endsWith('-')) return null;
  if (!/^[0-9.,]+$/u.test(s)) return null;

  if (idioma === 'es') return leerDigitosEs(s, signo);

  const miles = ',';
  const decimal = '.';

  if (s.includes(miles) && s.includes(decimal)) {
    const i = s.indexOf(decimal);
    if (s.indexOf(decimal, i + 1) !== -1) return null;
    if (s.slice(i + 1).includes(miles)) return null;
    const izq = s.slice(0, i);
    const der = s.slice(i + 1);
    if (der.length === 0 || !/^[0-9]+$/u.test(der)) return null;
    const entera = leerEnteroAgrupado(izq, miles);
    if (entera === null) return null;
    return desdePartes(entera, der, signo);
  }

  if (s.includes(decimal)) {
    if (s.split(decimal).length !== 2) return null;
    const [izq, der] = s.split(decimal);
    if (!izq || !der || !/^[0-9]+$/u.test(izq) || !/^[0-9]+$/u.test(der)) return null;
    return desdePartes(BigInt(izq), der, signo);
  }

  if (s.includes(miles)) {
    const entera = leerEnteroAgrupado(s, miles);
    if (entera === null) return null;
    return entero(entera, signo);
  }

  if (!/^[0-9]+$/u.test(s)) return null;
  return entero(BigInt(s), signo);
}

/** Tabla española de la casa: coma de miles, punto decimal. */
function leerDigitosEs(s: string, signo: 1 | -1): DecimalExacto | null {
  if (s.includes(',') && s.includes('.')) {
    // La composición lee: el último separador es el decimal y
    // el otro agrupa miles en grupos estrictos. Entran las dos
    // formas: la de la casa (`1,250.50`) y la de punto de miles
    // con coma decimal (`2.400,50` = 2400.5), porque el punto
    // que agrupa lee miles y la coma lee decimal, sin
    // ambigüedad en esta casa (fallo del comandante, 2026-12-20).
    if (s.lastIndexOf('.') > s.lastIndexOf(',')) {
      if (s.split('.').length !== 2) return null;
      const [izq, der] = s.split('.');
      if (!izq || !der || !/^[0-9]+$/u.test(der)) return null;
      if (izq.includes('.')) return null;
      const entera = leerEnteroAgrupado(izq, ',');
      if (entera === null) return null;
      return desdePartes(entera, der, signo);
    }
    if (s.split(',').length !== 2) return null;
    const [izq, der] = s.split(',');
    if (!izq || der.length < 1 || der.length > 2) return null;
    if (!/^[0-9]+$/u.test(der)) return null;
    const entera = leerEnteroAgrupado(izq, '.');
    if (entera === null) return null;
    return desdePartes(entera, der, signo);
  }

  if (s.includes(',')) {
    const agrupada = leerEnteroAgrupado(s, ',');
    if (agrupada !== null) return entero(agrupada, signo);
    // Coma decimal: una sola coma con 1 o 2 dígitos detrás no puede
    // ser separador de miles, así que no hay segunda lectura.
    if (s.split(',').length !== 2) return null;
    const [izq, der] = s.split(',');
    if (!izq || der.length < 1 || der.length > 2) return null;
    if (!/^[0-9]+$/u.test(izq) || !/^[0-9]+$/u.test(der)) return null;
    return desdePartes(BigInt(izq), der, signo);
  }

  if (s.includes('.')) {
    // El punto que separa grupos estrictos de tres lee miles
    // (`11.700`, `2.400`, `1.200.000`): es la lectura de la
    // cerca viva de la casa, y manda sobre la ambigüedad que
    // la orilla anterior temía.
    const agrupada = leerEnteroAgrupado(s, '.');
    if (agrupada !== null) return entero(agrupada, signo);
    // Punto decimal solo con 1 o 2 dígitos detrás. Lo que no
    // agrupa y trae 3 o más (`3.1416`, `1.2000`) es ambiguo → null.
    if (s.split('.').length !== 2) return null;
    const [izq, der] = s.split('.');
    if (!izq || der.length < 1 || der.length > 2) return null;
    if (!/^[0-9]+$/u.test(izq) || !/^[0-9]+$/u.test(der)) return null;
    return desdePartes(BigInt(izq), der, signo);
  }

  if (!/^[0-9]+$/u.test(s)) return null;
  return entero(BigInt(s), signo);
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

/** El fragmento parece una cifra en dígitos (con o sin signo). */
export function pareceDigitos(texto: string): boolean {
  return /^-?[0-9.,]+$/u.test(texto);
}
