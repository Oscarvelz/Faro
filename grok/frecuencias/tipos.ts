/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Unidad de frecuencia. Los valores son ASCII: `dias` y `anos` van sin tilde ni eñe.
 */
export type UnidadFrecuencia = 'dias' | 'semanas' | 'meses' | 'anos';

/**
 * Lectura limpia de una sola frecuencia.
 * `cantidad` y `veces` son enteros `>= 1`.
 * `dias` usa 1 = lunes … 7 = domingo, ordenados y sin duplicados.
 * `dia` mensual solo vale 1–28.
 */
export type ResultadoFrecuencia =
  | { tipo: 'intervalo'; cantidad: number; unidad: UnidadFrecuencia }
  | { tipo: 'veces'; veces: number; unidad: UnidadFrecuencia }
  | { tipo: 'semanal'; dias: number[] }
  | { tipo: 'mensual'; dia: number };
