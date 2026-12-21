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

/**
 * Un caso sembrado: el caso que faltaba en la suite de un
 * lector, sembrado como archivo de pruebas adicional en la
 * copia de rasguño al correr. Fija la conducta verdadera del
 * contrato que su fallo rompe, verificada a mano contra el
 * lector cerrado antes de sembrar: sobre el lector sin mutar
 * el caso pasa, y sobre el mutante de su fallo, cae.
 */
export interface CasoSembrado {
  /** El fallo del censo al que este caso caza. */
  id: string;
  lector: LectorId;
  /** El nombre del archivo de pruebas que se siembra en la copia del lector. */
  archivo: string;
  /** El contenido entero del archivo sembrado. */
  contenido: string;
  /** La conducta que el caso fija, en una línea. */
  fija: string;
}

/** El resultado de correr un fallo contra los bancos. */
export interface ResultadoFallo {
  id: string;
  lector: LectorId;
  /** El ancla se encontró una sola vez y el fallo se aplicó. */
  aplicado: boolean;
  /** La suite del lector mutante (con su caso sembrado, si lo trae) salió en rojo. */
  cazadoPorSuite: boolean;
  /** La medida del banco de compuestas bajó de la base. */
  cazadoPorBanco: boolean;
  /** Aciertos del mutante en el banco (la base es el total). */
  aciertosBanco: number;
}

/** El resultado entero de la corrida del censo. */
export interface ResultadoCenso {
  /**
   * La base sin mutar: suites en verde, casos sembrados en
   * verde sobre los lectores cerrados y banco entero.
   */
  baseIntegra: boolean;
  aciertosBase: number;
  totalBanco: number;
  resultados: ResultadoFallo[];
  /** Fallos que ningún banco cazó. */
  escapes: string[];
}
