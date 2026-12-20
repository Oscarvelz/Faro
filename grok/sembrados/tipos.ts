/** Los lectores cerrados sobre los que se siembran fallos. */
export type LectorId = 'cifras' | 'fechas' | 'rangos' | 'relativas' | 'correcciones' | 'modalidad';

/**
 * Un fallo sembrado: un cambio pequeño y conocido sobre un
 * archivo de un lector cerrado, declarado antes de correr.
 * `buscar` es el ancla exacta en la fuente cerrada (debe
 * aparecer una sola vez) y `reemplazar` el texto que la
 * sustituye en la copia mutante. `rompe` nombra la conducta
 * del contrato que el fallo rompe.
 */
export interface FalloSembrado {
  id: string;
  lector: LectorId;
  archivo: string;
  buscar: string;
  reemplazar: string;
  rompe: string;
}

/** El resultado de correr un fallo contra los bancos. */
export interface ResultadoFallo {
  id: string;
  lector: LectorId;
  /** El ancla se encontró una sola vez y el fallo se aplicó. */
  aplicado: boolean;
  /** La suite del lector mutante salió en rojo. */
  cazadoPorSuite: boolean;
  /** La medida del banco de compuestas bajó de la base. */
  cazadoPorBanco: boolean;
  /** Aciertos del mutante en el banco (la base es el total). */
  aciertosBanco: number;
}

/** El resultado entero de la corrida del censo. */
export interface ResultadoCenso {
  /** La base sin mutar: suites en verde y banco entero. */
  baseIntegra: boolean;
  aciertosBase: number;
  totalBanco: number;
  resultados: ResultadoFallo[];
  /** Fallos que ningún banco cazó. */
  escapes: string[];
}
