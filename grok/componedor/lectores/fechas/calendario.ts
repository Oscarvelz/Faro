/**
 * Aritmética civil gregoriana en enteros.
 * Nunca usa el reloj ni un objeto de fecha-hora: zona y DST no pueden mover un día.
 */

import type { FechaCivil } from './tipos.ts';

const DIAS_MES = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
}

export function diasDelMes(anio: number, mes: number): number {
  if (mes === 2) return esBisiesto(anio) ? 29 : 28;
  return DIAS_MES[mes] ?? 0;
}

export function esFechaReal(anio: number, mes: number, dia: number): boolean {
  if (!Number.isInteger(anio) || !Number.isInteger(mes) || !Number.isInteger(dia)) return false;
  if (anio < 1 || anio > 9999) return false;
  if (mes < 1 || mes > 12) return false;
  if (dia < 1 || dia > diasDelMes(anio, mes)) return false;
  return true;
}

export function aIso(f: FechaCivil): string {
  const y = String(f.anio).padStart(4, '0');
  const m = String(f.mes).padStart(2, '0');
  const d = String(f.dia).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** ISO estricto `YYYY-MM-DD` de un día real. Rechaza `2025-02-29` y `2026-2-5`. */
export function parsearIso(texto: string): FechaCivil | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!m) return null;
  const anio = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (!esFechaReal(anio, mes, dia)) return null;
  return { anio, mes, dia };
}

export function civil(anio: number, mes: number, dia: number): FechaCivil | null {
  if (!esFechaReal(anio, mes, dia)) return null;
  return { anio, mes, dia };
}

export function sumarDias(f: FechaCivil, n: number): FechaCivil | null {
  let anio = f.anio;
  let mes = f.mes;
  let dia = f.dia + n;

  while (dia > diasDelMes(anio, mes)) {
    dia -= diasDelMes(anio, mes);
    mes += 1;
    if (mes > 12) {
      mes = 1;
      anio += 1;
    }
    if (anio > 9999) return null;
  }

  while (dia < 1) {
    mes -= 1;
    if (mes < 1) {
      mes = 12;
      anio -= 1;
    }
    if (anio < 1) return null;
    dia += diasDelMes(anio, mes);
  }

  return { anio, mes, dia };
}

/**
 * Día de la semana: 0 = lunes … 6 = domingo.
 * Algoritmo de Sakamoto, solo enteros.
 */
export function diaSemanaLunes0(f: FechaCivil): number {
  const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  let y = f.anio;
  const m = f.mes;
  if (m < 3) y -= 1;
  const domingo0 = (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + t[m - 1]! + f.dia) % 7;
  return (domingo0 + 6) % 7;
}

export function lunesDeSemana(f: FechaCivil): FechaCivil | null {
  return sumarDias(f, -diaSemanaLunes0(f));
}

export function domingoDeSemana(f: FechaCivil): FechaCivil | null {
  const lunes = lunesDeSemana(f);
  if (!lunes) return null;
  return sumarDias(lunes, 6);
}

export function ultimoDiaDelMes(anio: number, mes: number): FechaCivil | null {
  return civil(anio, mes, diasDelMes(anio, mes));
}

export function mesAnterior(anio: number, mes: number): { anio: number; mes: number } | null {
  if (mes === 1) {
    if (anio <= 1) return null;
    return { anio: anio - 1, mes: 12 };
  }
  return { anio, mes: mes - 1 };
}

export function mesSiguiente(anio: number, mes: number): { anio: number; mes: number } | null {
  if (mes === 12) {
    if (anio >= 9999) return null;
    return { anio: anio + 1, mes: 1 };
  }
  return { anio, mes: mes + 1 };
}

/** Viernes más reciente estrictamente anterior a `hoy`. Si hoy es viernes, 7 días atrás. */
export function diaSemanaPasado(hoy: FechaCivil, objetivoLunes0: number): FechaCivil | null {
  const hoyDow = diaSemanaLunes0(hoy);
  const diff = (hoyDow - objetivoLunes0 + 7) % 7;
  const atras = diff === 0 ? 7 : diff;
  return sumarDias(hoy, -atras);
}

/** Próximo día de semana estrictamente posterior a `hoy`. Si hoy coincide, 7 días adelante. */
export function diaSemanaQueViene(hoy: FechaCivil, objetivoLunes0: number): FechaCivil | null {
  const hoyDow = diaSemanaLunes0(hoy);
  const diff = (objetivoLunes0 - hoyDow + 7) % 7;
  const adelante = diff === 0 ? 7 : diff;
  return sumarDias(hoy, adelante);
}

/** Día de semana venidero; si hoy coincide, devuelve `hoy`. */
export function esteDiaSemana(hoy: FechaCivil, objetivoLunes0: number): FechaCivil | null {
  const hoyDow = diaSemanaLunes0(hoy);
  const diff = (objetivoLunes0 - hoyDow + 7) % 7;
  return sumarDias(hoy, diff);
}
