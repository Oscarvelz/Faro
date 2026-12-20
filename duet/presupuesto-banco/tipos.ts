/**
 * Tipos del banco de presupuesto por categoria · duet/presupuesto-banco
 *
 * Esto es un banco sin codigo: la especificacion de una pieza futura y el
 * banco de pruebas ejecutable que fija su comportamiento al centavo.
 * No es el modulo. La especificacion completa vive en ESPECIFICACION.md.
 */

/** Una tasa dada: 1 `de` = `tasa` `a`. Nunca se invierte ni se encadena. */
export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/** Una linea del libro, con la forma plana de los modulos hermanos y dos anadidos declarados. */
export interface LineaBanco {
  readonly fecha: string;
  /** Monto. Se lee su valor absoluto; el sentido lo da el tipo. */
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly nota?: string;
  /** Anadido declarado: la categoria de gasto de la linea. Sin ella, la linea va a '(sin categoria)'. */
  readonly categoria?: string;
  /** Anadido declarado: las tasas que el libro guarda en este movimiento, como en la reconciliacion. */
  readonly tasas?: readonly Tasa[];
}

/** Un presupuesto: el tope de una categoria para el periodo, en la moneda de reporte. */
export interface Presupuesto {
  readonly categoria: string;
  readonly tope: number;
  readonly moneda: string;
}

export interface OpcionesBanco {
  /** La moneda de reporte: los presupuestos y todas las cifras van en ella. */
  readonly moneda: string;
  readonly desde: string;
  readonly hasta: string;
}

export type EstadoCategoria = 'en_rango' | 'cerca_del_tope' | 'en_el_tope' | 'pasado';

export interface CategoriaResultado {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  /** tope - gastado. Negativo cuando la categoria se paso. */
  readonly restante: number;
  /** gastado / tope * 100, a dos decimales. `null` cuando el tope es cero. */
  readonly porcentaje: number | null;
  readonly estado: EstadoCategoria;
}

export type DatoFaltanteBanco =
  /** Un gasto en otra moneda sin su tasa propia ni dada: se nombra por movimiento. */
  | 'tasa'
  /** Dos presupuestos para la misma categoria: el segundo no entra y se nombra. */
  | 'presupuesto_duplicado'
  /** Un tope que no es un numero finito o es negativo: ese presupuesto no entra y se nombra. */
  | 'tope_invalido'
  /** Un presupuesto en una moneda distinta de la de reporte: no entra y se nombra. */
  | 'moneda_presupuesto'
  /** Una fecha con la forma ISO que no es una fecha real del calendario: la linea no entra y se nombra. */
  | 'fecha'
  /** Un monto que no es un numero finito (v1.2, fallo firmado del banco adverso): la linea no entra y se nombra. */
  | 'monto';

export interface FaltaBanco {
  readonly dato: DatoFaltanteBanco;
  /** Indice 0-based de la linea en el libro. Solo en las faltas por linea. */
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoPresupuesto {
  readonly porCategoria: readonly CategoriaResultado[];
  /** El gasto del periodo en categorias sin presupuesto vigente, por categoria. */
  readonly sinPresupuesto: readonly { readonly categoria: string; readonly gastado: number }[];
  readonly totales: {
    readonly tope: number;
    /** Solo el gasto en categorias con presupuesto vigente. */
    readonly gastado: number;
    readonly restante: number;
    /** El gasto en categorias sin presupuesto, aparte: no se mezcla con el gastado contra tope. */
    readonly gastadoSinPresupuesto: number;
  };
  readonly faltas: readonly FaltaBanco[];
  readonly conteos: {
    /** Lineas con fecha dentro del periodo. Las de fuera no se cuentan en nada. */
    readonly enPeriodo: number;
    /** Lineas que entraron como gasto de una categoria. */
    readonly aplicadas: number;
    /** Lineas del periodo que no son gasto de categoria (ingresos, abonos, traspasos y demas). */
    readonly noAplican: number;
  };
}

/** Un caso del banco: la entrada entera y la salida esperada, fijada a mano al centavo. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaBanco[];
  readonly presupuestos: readonly Presupuesto[];
  readonly opciones: OpcionesBanco;
  readonly esperado: ResultadoPresupuesto;
}
