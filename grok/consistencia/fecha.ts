const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
}

function diasDelMes(anio: number, mes: number): number {
  switch (mes) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return esBisiesto(anio) ? 29 : 28;
    default:
      return 0;
  }
}

/**
 * Fecha civil real en forma ISO `YYYY-MM-DD`.
 * Rechaza imposibles (`2026-02-30`, `2025-02-29`, `2026-13-01`) y no-ISO.
 * No usa `Date`.
 */
export function esFechaIsoValida(valor: unknown): valor is string {
  if (typeof valor !== 'string') return false;
  const m = ISO.exec(valor);
  if (!m) return false;
  const anio = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (mes < 1 || mes > 12) return false;
  const max = diasDelMes(anio, mes);
  return dia >= 1 && dia <= max;
}

/** Comparación lexicográfica válida entre dos ISO `YYYY-MM-DD`. */
export function fechaIsoPosterior(fecha: string, hoy: string): boolean {
  return fecha > hoy;
}
