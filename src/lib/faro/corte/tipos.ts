/**
 * Tipos del lector del dia de corte y de deudas de tarjeta · duet/corte
 *
 * La especificacion vive en ESPECIFICACION.md de esta carpeta; el banco
 * que la fija esta en banco.ts y el modulo en corte.ts. Las formas son
 * las mismas para el banco y para el modulo.
 */

/** Una tasa dada: 1 `de` = `tasa` `a`. Nunca se invierte ni se encadena. */
export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/** Una linea del libro, con la forma plana de los modulos hermanos y un anadido declarado. */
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
  /** Anadido declarado: el dia de corte del mes (1 a 31), solo en la linea que declara la tarjeta. */
  readonly corte?: number;
}

/** Una tarjeta leida del libro: la forma que el banco de consejos espera. */
export interface Tarjeta {
  /** El nombre de la tarjeta, como lo escribio su declaracion, recortado. */
  readonly nombre: string;
  /** Lo que se debe en la tarjeta a hoy: compras y deudas menos abonos, en su moneda. Puede salir negativo si se abono de mas. */
  readonly saldo: number;
  /** El dia de corte guardado, de 1 a 31. */
  readonly corte: number;
  readonly moneda: string;
}

export type DatoFaltante =
  /** Una declaracion o un movimiento de tarjeta que no nombra su tarjeta en la cuenta. */
  | 'cuenta'
  /** Una declaracion sin dia de corte valido, o una tarjeta con deuda y sin declaracion: sin corte guardado no hay consejo posible. */
  | 'corte'
  /** Dos declaraciones de la misma tarjeta: vale la primera y la segunda se nombra. */
  | 'tarjeta_duplicada'
  /** Una fecha con la forma ISO que no es una fecha real del calendario. */
  | 'fecha'
  /** Un monto que no es un numero finito: la linea no entra y se nombra. */
  | 'monto'
  /** Un movimiento en otra moneda sin su tasa propia a la moneda de la tarjeta. */
  | 'tasa';

export interface Falta {
  readonly dato: DatoFaltante;
  /** Indice 0-based de la linea en el libro, cuando la falta es de una linea. */
  readonly linea?: number;
  /** La tarjeta de la falta, cuando la falta es de una tarjeta entera. */
  readonly cuenta?: string;
  readonly detalle: string;
}

export interface Opciones {
  /** El dia de la pregunta: el saldo se lee a hoy y el modulo no lee el reloj. */
  readonly hoy: string;
}

export interface ResultadoCorte {
  /** Las tarjetas declaradas con su corte valido, en el orden de su declaracion. */
  readonly tarjetas: readonly Tarjeta[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    /** Tarjetas que entraron en la salida. */
    readonly tarjetas: number;
    /** Lineas que entraron en algun saldo: compras, abonos y deudas de tarjeta declarada. */
    readonly lineasDeuda: number;
  };
}

/** Un caso del banco: la entrada entera y la salida esperada, fijada a mano al centavo. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly Linea[];
  readonly opciones: Opciones;
  readonly esperado: ResultadoCorte;
}
