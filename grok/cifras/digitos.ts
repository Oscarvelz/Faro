import { desdePartes, entero } from './decimal.ts';
import type { DecimalExacto, Idioma } from './tipos.ts';

/**
 * Contrato de separadores:
 * - es: `.` miles (grupos estrictos de 3), `,` decimal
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

  const miles = idioma === 'es' ? '.' : ',';
  const decimal = idioma === 'es' ? ',' : '.';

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
