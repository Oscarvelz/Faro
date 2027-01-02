/**
 * Aritmética civil gregoriana pura (Howard Hinnant).
 * Sin reloj: todas las operaciones parten de enteros año/mes/día.
 */

export type Civil = { y: number; m: number; d: number };

const DIAS_MES = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function esBisiesto(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function diasEnMes(y: number, m: number): number {
  if (m === 2) return esBisiesto(y) ? 29 : 28;
  return DIAS_MES[m] ?? 0;
}

export function fechaValida(y: number, m: number, d: number): boolean {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (y < 1 || y > 9999) return false;
  if (m < 1 || m > 12) return false;
  return d >= 1 && d <= diasEnMes(y, m);
}

function divEntero(a: number, b: number): number {
  return Math.trunc(a / b);
}

/** Días desde 1970-01-01. */
export function diasDesdeCivil(y: number, m: number, d: number): number {
  let yy = y;
  yy -= m <= 2 ? 1 : 0;
  const era = divEntero(yy >= 0 ? yy : yy - 399, 400);
  const yoe = yy - era * 400;
  const doy = divEntero(153 * (m + (m > 2 ? -3 : 9)) + 2, 5) + d - 1;
  const doe = yoe * 365 + divEntero(yoe, 4) - divEntero(yoe, 100) + doy;
  return era * 146097 + doe - 719468;
}

export function civilDesdeDias(z0: number): Civil {
  const z = z0 + 719468;
  const era = divEntero(z >= 0 ? z : z - 146096, 146097);
  const doe = z - era * 146097;
  const yoe = divEntero(doe - divEntero(doe, 1460) + divEntero(doe, 36524) - divEntero(doe, 146096), 365);
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + divEntero(yoe, 4) - divEntero(yoe, 100));
  const mp = divEntero(5 * doy + 2, 153);
  const d = doy - divEntero(153 * mp + 2, 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return { y: y + (m <= 2 ? 1 : 0), m, d };
}

export function isoDeCivil(c: Civil): string {
  const y = String(c.y).padStart(4, '0');
  const m = String(c.m).padStart(2, '0');
  const d = String(c.d).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function compararCivil(a: Civil, b: Civil): number {
  if (a.y !== b.y) return a.y - b.y;
  if (a.m !== b.m) return a.m - b.m;
  return a.d - b.d;
}

export function sumarDias(c: Civil, n: number): Civil {
  return civilDesdeDias(diasDesdeCivil(c.y, c.m, c.d) + n);
}

/** 0 = lunes … 6 = domingo. */
export function diaSemanaLunes0(c: Civil): number {
  const z = diasDesdeCivil(c.y, c.m, c.d);
  // 1970-01-01 fue jueves (= 3 si lunes = 0).
  return ((z % 7) + 7 + 3) % 7;
}

export function ultimoDiaDelMes(y: number, m: number): Civil | null {
  const d = diasEnMes(y, m);
  if (d === 0) return null;
  return { y, m, d };
}

export function mesSiguiente(y: number, m: number): { y: number; m: number } | null {
  if (m === 12) {
    if (y >= 9999) return null;
    return { y: y + 1, m: 1 };
  }
  return { y, m: m + 1 };
}

export function mesAnterior(y: number, m: number): { y: number; m: number } | null {
  if (m === 1) {
    if (y <= 1) return null;
    return { y: y - 1, m: 12 };
  }
  return { y, m: m - 1 };
}

/** Domingo de la semana lunes–domingo siguiente. */
export function domingoSemanaSiguiente(hoy: Civil): Civil {
  const lunes0 = diaSemanaLunes0(hoy);
  return sumarDias(hoy, 6 - lunes0 + 7);
}

/** Domingo de la semana lunes–domingo anterior. */
export function domingoSemanaAnterior(hoy: Civil): Civil {
  const lunes0 = diaSemanaLunes0(hoy);
  return sumarDias(hoy, -(lunes0 + 1));
}

/** Valida `YYYY-MM-DD` gregoriano real, incluidos bisiestos. */
export function parsearIso(texto: string): Civil | null {
  if (typeof texto !== 'string') return null;
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/u.test(texto)) return null;
  const y = Number(texto.slice(0, 4));
  const m = Number(texto.slice(5, 7));
  const d = Number(texto.slice(8, 10));
  if (!fechaValida(y, m, d)) return null;
  return { y, m, d };
}

/**
 * Fecha nombrada sin año explícito, lectura de plazo futuro.
 * Si `hoy.y-MM-DD` es válida y `>= hoy`, se usa el año de `hoy`.
 * Si ese día ya pasó (o el 29 de febrero no existe ese año),
 * se prueba `(hoy.y + 1)-MM-DD`, exigiendo validez de bisiesto.
 */
export function resolverNombradaFuturaSinAnio(hoy: Civil, m: number, d: number): Civil | null {
  if (fechaValida(hoy.y, m, d)) {
    const este: Civil = { y: hoy.y, m, d };
    if (compararCivil(este, hoy) >= 0) return este;
  }
  const nextY = hoy.y + 1;
  if (!fechaValida(nextY, m, d)) return null;
  return { y: nextY, m, d };
}

/**
 * Mes nombrado sin año: último día civil de ese mes.
 * Si ese cierre en el año de `hoy` es `>= hoy`, se usa el año de `hoy`.
 * Si el mes ya cerró (`último día < hoy`), se usa `hoy.y + 1`.
 */
export function resolverMesFuturoSinAnio(hoy: Civil, m: number): Civil | null {
  const este = ultimoDiaDelMes(hoy.y, m);
  if (este !== null && compararCivil(este, hoy) >= 0) return este;
  return ultimoDiaDelMes(hoy.y + 1, m);
}

/** Año explícito: fecha inválida → `null`. El llamador rechaza si queda `< hoy`. */
export function resolverNombradaConAnio(y: number, m: number, d: number): Civil | null {
  if (!fechaValida(y, m, d)) return null;
  return { y, m, d };
}

export function resolverMesConAnio(y: number, m: number): Civil | null {
  return ultimoDiaDelMes(y, m);
}

/** Próximo día de semana estrictamente posterior a `hoy`. Si hoy coincide, 7 días adelante. */
export function diaSemanaQueViene(hoy: Civil, objetivoLunes0: number): Civil {
  const hoyDow = diaSemanaLunes0(hoy);
  const diff = (objetivoLunes0 - hoyDow + 7) % 7;
  const adelante = diff === 0 ? 7 : diff;
  return sumarDias(hoy, adelante);
}

/** Lunes de la semana lunes–domingo siguiente. */
export function lunesSemanaSiguiente(hoy: Civil): Civil {
  const lunes0 = diaSemanaLunes0(hoy);
  return sumarDias(hoy, 7 - lunes0);
}
