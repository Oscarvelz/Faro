/**
 * Tipos del lector de metas · duet/metas
 *
 * La especificacion vive en ESPECIFICACION.md de esta carpeta; el banco
 * que la fija esta en banco.ts y el modulo en metas.ts. Las formas son
 * las mismas para el banco y para el modulo.
 */

/** Una tasa dada: 1 `de` = `tasa` `a`. Nunca se invierte ni se encadena. */
export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/** Una linea del libro, con la forma plana de los modulos hermanos y dos anadidos declarados. */
export interface Linea {
  readonly fecha: string;
  /** Monto. Se lee su valor absoluto; el sentido lo da el tipo. */
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly nota?: string;
  readonly tasas?: readonly Tasa[];
  /** Anadido declarado: el nombre de la meta que esta linea declara (tipo 'meta') o a la que aparta (tipo 'ahorro'). */
  readonly meta?: string;
  /** Anadido declarado: el plazo de la meta, solo en su linea de declaracion. */
  readonly plazo?: string;
}

/** Una meta leida del libro: la forma que el banco de consejos espera. */
export interface Meta {
  /** El nombre de la meta, como lo escribio su primera declaracion, recortado. */
  readonly nombre: string;
  /** El monto que la persona se propuso juntar. */
  readonly objetivo: number;
  /** Lo apartado hacia ella por sus lineas de ahorro nombradas, en su moneda. */
  readonly apartado: number;
  /** La fecha de su declaracion. */
  readonly inicio: string;
  /** Su fecha limite. */
  readonly plazo: string;
  readonly moneda: string;
}

export type DatoFaltante =
  /** Una declaracion sin nombre de meta, o vacio. */
  | 'nombre'
  /** Una declaracion cuya fecha de inicio no tiene la forma o no es una fecha real, o un apartado cuya fecha tiene la forma y no es una fecha real (cerca 8). */
  | 'fecha'
  /** Una declaracion sin plazo, con un plazo que no es fecha real, o con un plazo que no es posterior al inicio. */
  | 'plazo'
  /** Un objetivo o un apartado cuyo monto no es un numero finito, o un objetivo que no es mayor que cero. */
  | 'monto'
  /** Dos declaraciones de la misma meta: vale la primera y la segunda se nombra. */
  | 'meta_duplicada'
  /** Un apartado que nombra una meta que el libro no declara: no crea la meta y se nombra. */
  | 'meta'
  /** Un apartado en otra moneda sin su tasa propia a la moneda de la meta. */
  | 'tasa';

export interface Falta {
  readonly dato: DatoFaltante;
  /** Indice 0-based de la linea en el libro. */
  readonly linea: number;
  readonly detalle: string;
}

export interface ResultadoMetas {
  /** Las metas declaradas y validas, en el orden de su declaracion. */
  readonly metas: readonly Meta[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    /** Declaraciones que entraron como meta. */
    readonly metas: number;
    /** Lineas de ahorro que quedaron apartadas a su meta. */
    readonly apartadosAplicados: number;
  };
}

/** Un caso del banco: la entrada entera y la salida esperada, fijada a mano al centavo. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly Linea[];
  readonly esperado: ResultadoMetas;
}
