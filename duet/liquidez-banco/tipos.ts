/**
 * Tipos del banco de liquidez comprometida · duet/liquidez-banco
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
  /** En un movimiento entre cuentas ('mover', 'transferencia'), la cuenta de entrada. */
  readonly hacia?: string;
  readonly nota?: string;
  /** Anadido declarado: las tasas que el libro guarda en este movimiento, como en la reconciliacion. */
  readonly tasas?: readonly Tasa[];
}

export interface OpcionesBanco {
  /** El dia de la pregunta: los saldos se leen a esta fecha y el modulo no lee el reloj. */
  readonly hoy: string;
  /** Fin de la ventana de compromisos, dentro: los programas hasta esta fecha cuentan. */
  readonly hasta: string;
  /** La moneda de reporte: todas las cifras de la salida van en ella. */
  readonly moneda: string;
  /** Tasas dadas para convertir saldos y programas que no traen la suya. Solo pares directos. */
  readonly tasas?: readonly Tasa[];
}

export interface Compromiso {
  /** Indice 0-based de la linea programa en el libro. */
  readonly linea: number;
  readonly fecha: string;
  /** El monto del compromiso, ya convertido a la moneda de reporte. */
  readonly monto: number;
  /** true si su fecha ya paso al dia de hoy: se debe y no se ha asentado. */
  readonly vencido: boolean;
}

export interface EntradaProgramada {
  readonly linea: number;
  readonly fecha: string;
  readonly monto: number;
}

export type EstadoLiquidez = 'cubierta' | 'descubierta';

export interface CuentaLiquidez {
  readonly cuenta: string;
  /** La moneda en la que la cuenta trae sus lineas (la primera que se ve). */
  readonly moneda: string;
  /** Saldo a hoy, convertido a la moneda de reporte. */
  readonly saldo: number;
  /** Suma de los compromisos de la ventana cargados a esta cuenta, en la moneda de reporte. */
  readonly comprometido: number;
  /** saldo - comprometido. Negativo cuando lo comprometido pasa al saldo. */
  readonly libre: number;
  readonly estado: EstadoLiquidez;
  readonly compromisos: readonly Compromiso[];
  /** Entradas programadas de la ventana: se reportan y no suben el libre en esta version. */
  readonly entradasProgramadas: readonly EntradaProgramada[];
}

export type DatoFaltanteBanco =
  /** Un saldo o un programa en otra moneda sin tasa propia ni dada: se nombra. */
  | 'tasa'
  /** Un programa sin cuenta: no se puede cargar a nadie y se nombra por linea. */
  | 'cuenta'
  /** Un programa sin direccion legible en su texto: no se sabe si compromete y se nombra por linea. */
  | 'direccion'
  /** Una fecha con la forma ISO que no es una fecha real del calendario: la linea no entra y se nombra. */
  | 'fecha'
  /** Un monto que no es un numero finito (v1.2, fallo firmado del banco adverso): la linea no entra y se nombra. */
  | 'monto';

export interface FaltaBanco {
  readonly dato: DatoFaltanteBanco;
  /** Indice 0-based de la linea. Solo en las faltas por linea. */
  readonly linea?: number;
  /** La cuenta, en las faltas de cuenta. */
  readonly cuenta?: string;
  readonly detalle: string;
}

export interface ResultadoLiquidez {
  readonly porCuenta: readonly CuentaLiquidez[];
  readonly totales: {
    /** Solo las cuentas que entraron enteras: una cuenta con falta no mezcla sus cifras aqui. */
    readonly saldo: number;
    readonly comprometido: number;
    readonly libre: number;
  };
  readonly faltas: readonly FaltaBanco[];
  readonly conteos: {
    readonly lineasLibro: number;
    /** Lineas que entraron en algun saldo (con fecha hasta hoy y con signo de saldo). */
    readonly enSaldo: number;
    /** Programas de la ventana que quedaron cargados como compromiso. */
    readonly programasEnVentana: number;
    /** Programas con fecha despues de la ventana: no cuentan en nada mas. */
    readonly programasFueraDeVentana: number;
    /** Lineas futuras que no son programa: no son saldo ni compromiso en esta version. */
    readonly futurasNoPrograma: number;
  };
}

/** Un caso del banco: la entrada entera y la salida esperada, fijada a mano al centavo. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaBanco[];
  readonly opciones: OpcionesBanco;
  readonly esperado: ResultadoLiquidez;
}
