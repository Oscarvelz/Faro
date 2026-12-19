const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
}

export function diasDelMes(anio: number, mes: number): number {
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

function dosDigitos(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Suma `dias` civiles a una fecha ISO `YYYY-MM-DD` ya válida.
 * Aritmética entera de calendario: no usa `Date`.
 */
export function sumarDiasIso(fecha: string, dias: number): string {
  const m = ISO.exec(fecha);
  if (!m) return fecha;
  let anio = Number(m[1]);
  let mes = Number(m[2]);
  let dia = Number(m[3]);
  let restante = dias;
  if (restante >= 0) {
    while (restante > 0) {
      const max = diasDelMes(anio, mes);
      const hueco = max - dia;
      if (restante <= hueco) {
        dia += restante;
        restante = 0;
      } else {
        restante -= hueco + 1;
        dia = 1;
        mes += 1;
        if (mes > 12) {
          mes = 1;
          anio += 1;
        }
      }
    }
  } else {
    while (restante < 0) {
      if (dia + restante >= 1) {
        dia += restante;
        restante = 0;
      } else {
        restante += dia;
        mes -= 1;
        if (mes < 1) {
          mes = 12;
          anio -= 1;
        }
        dia = diasDelMes(anio, mes);
      }
    }
  }
  return `${String(anio).padStart(4, '0')}-${dosDigitos(mes)}-${dosDigitos(dia)}`;
}

export type PartesFechaIso = {
  anio: number;
  mes: number;
  dia: number;
};

/** Parte una fecha ISO ya válida. No usa reloj. */
export function partesIso(fecha: string): PartesFechaIso | null {
  const m = ISO.exec(fecha);
  if (!m) return null;
  return { anio: Number(m[1]), mes: Number(m[2]), dia: Number(m[3]) };
}

export function formatearIso(anio: number, mes: number, dia: number): string {
  return `${String(anio).padStart(4, '0')}-${dosDigitos(mes)}-${dosDigitos(dia)}`;
}

/**
 * Fecha civil con día `min(diaAncla, diasDelMes)`.
 * `diaAncla` es el día de origen de la serie, no el día ya recortado.
 */
export function fechaEnMesIso(anio: number, mes: number, diaAncla: number): string {
  const max = diasDelMes(anio, mes);
  const dia = diaAncla < max ? diaAncla : max;
  return formatearIso(anio, mes, dia < 1 ? 1 : dia);
}

/** Avanza `meses` meses civiles. El día usa la regla del mes corto sobre `diaAncla`. */
export function avanzarMeses(
  anio: number,
  mes: number,
  meses: number,
): { anio: number; mes: number } {
  const total = anio * 12 + (mes - 1) + meses;
  const anioOut = Math.floor(total / 12);
  const mesOut = (total % 12) + 1;
  return { anio: anioOut, mes: mesOut };
}

/**
 * Día de la semana civil: 0 domingo … 6 sábado.
 * Aritmética de Sakamoto; no usa reloj.
 */
export function diaSemanaNumero(fecha: string): number {
  const p = partesIso(fecha);
  if (!p) return -1;
  const tabla = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  let anio = p.anio;
  if (p.mes < 3) anio -= 1;
  return (anio + Math.floor(anio / 4) - Math.floor(anio / 100) + Math.floor(anio / 400) + tabla[p.mes - 1] + p.dia) % 7;
}
