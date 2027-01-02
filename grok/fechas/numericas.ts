/**
 * Fechas numéricas.
 * ISO `YYYY-MM-DD` es neutro. El resto se interpreta según `idioma`.
 * Años de 2 dígitos, separadores mixtos y días imposibles → rechazo.
 */

import { aIso, civil, parsearIso } from './calendario.ts';
import type { FechaCivil, Idioma, ResultadoFecha } from './tipos.ts';

export type LecturaNumerica = { ok: true; valor: ResultadoFecha } | { ok: false; reconocida: boolean };

function fechaIso(f: FechaCivil): ResultadoFecha {
  return { fecha: aIso(f) };
}

function armar(anio: number, mes: number, dia: number): LecturaNumerica {
  const f = civil(anio, mes, dia);
  if (!f) return { ok: false, reconocida: true };
  return { ok: true, valor: fechaIso(f) };
}

/** ISO estricto, igual en `es` y `en`. */
export function leerIso(texto: string): LecturaNumerica {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return { ok: false, reconocida: false };
  const f = parsearIso(texto);
  if (!f) return { ok: false, reconocida: true };
  return { ok: true, valor: fechaIso(f) };
}

/**
 * Dos partes: `es` = DD/MM, `en` = MM/DD, año = el de `hoy`.
 * Tres partes con año de 4 dígitos: `es` = DD/MM/YYYY, `en` = MM/DD/YYYY.
 */
export function leerNumerica(texto: string, idioma: Idioma, hoy: FechaCivil): LecturaNumerica {
  const iso = leerIso(texto);
  if (iso.ok || iso.reconocida) return iso;

  if (/^\d{1,4}[/-]\d{1,4}(?:[/-]\d{1,4})?$/.test(texto) && /[/-]/.test(texto)) {
    const mixto = texto.includes('/') && texto.includes('-');
    if (mixto) return { ok: false, reconocida: true };
  }

  const dos = /^(\d{1,2})([/-])(\d{1,2})$/.exec(texto);
  if (dos) {
    const a = Number(dos[1]);
    const b = Number(dos[3]);
    if (idioma === 'es') return armar(hoy.anio, b, a);
    return armar(hoy.anio, a, b);
  }

  const tresCorto = /^(\d{1,2})([/-])(\d{1,2})\2(\d{2})$/.exec(texto);
  if (tresCorto) return { ok: false, reconocida: true };

  const tresMixto = /^(\d{1,2})([/-])(\d{1,2})([/-])(\d{2}|\d{4})$/.exec(texto);
  if (tresMixto && tresMixto[2] !== tresMixto[4]) return { ok: false, reconocida: true };

  const tres = /^(\d{1,2})([/-])(\d{1,2})\2(\d{4})$/.exec(texto);
  if (tres) {
    const a = Number(tres[1]);
    const b = Number(tres[3]);
    const anio = Number(tres[4]);
    if (idioma === 'es') return armar(anio, b, a);
    return armar(anio, a, b);
  }

  if (/^\d{1,4}[/-]\d{1,4}[/-]\d{1,4}$/.test(texto)) return { ok: false, reconocida: true };

  return { ok: false, reconocida: false };
}
