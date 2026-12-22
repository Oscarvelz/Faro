// Tipos del módulo de reconciliación bimoneda de Faro.
// Objetos planos; ninguna clase, ningún estado.
// `Linea` parte de duet/horizonte/tipos.ts (rama duet/horizonte-v1, b8a2a10), con tres añadidos declarados en el LEEME:
// `tasas` (las tasas que el libro guarda en el propio movimiento), `monedaHacia` (la moneda de entrada de un traspaso
// entre cuentas de distinta moneda) e `id` (para nombrar el movimiento en las faltas). `Tasa` y `Dinero` son copia.
// El resto es nuevo.

/**
 * Una tasa dada: 1 `de` = `tasa` `a`. Nunca se inventa una tasa para un par que el
 * libro no cotiza ni se encadenan dos; cuando el reporte va contra el sentido de la
 * cotización, la conversión divide entre la cotización misma (ver LEEME, D-1). (Copia.)
 */
export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/** Una línea del libro de movimientos, tal como entra al módulo. */
export interface Linea {
  /** Fecha ISO: 'AAAA-MM-DD' o 'AAAA-MM-DDThh:mm…'. Solo se leen los 10 primeros caracteres. */
  readonly fecha: string;
  /** Monto, a lo sumo con dos decimales. Se lee su valor absoluto; el sentido lo da el tipo. */
  readonly monto: number;
  /** Código de moneda del monto: 'USD', 'NIO'… En un traspaso, la moneda de salida. */
  readonly moneda: string;
  readonly tipo: string;
  /** Cuenta de la línea. En un traspaso ('mover', 'transferencia'), la de salida. */
  readonly cuenta?: string;
  /** En un traspaso, la cuenta de entrada. */
  readonly hacia?: string;
  /** Nuevo: en un traspaso entre cuentas de distinta moneda, la moneda de entrada. Sin él, la misma que `moneda`. */
  readonly monedaHacia?: string;
  /** Nuevo: las tasas que el libro guarda en este movimiento (su tasa propia). Solo se usan en la dirección dada. */
  readonly tasas?: readonly Tasa[];
  /** Nuevo, opcional: un identificador del movimiento, solo para nombrarlo en las faltas. */
  readonly id?: string;
  readonly nota?: string;
}

export interface Opciones {
  /** La moneda de reporte: todas las cifras de la salida van en ella, salvo los saldos nativos de cada posición. */
  readonly moneda: string;
  /** Primer día del período, 'AAAA-MM-DD', dentro. */
  readonly desde: string;
  /** Último día del período, 'AAAA-MM-DD', dentro. */
  readonly hasta: string;
  /**
   * Opción explícita: la tasa de cierre de cada moneda que no es la de reporte (moneda → moneda de reporte), con que se
   * valora el saldo al final del período. Se usa solo si el libro no la guarda; este módulo nunca la busca afuera.
   */
  readonly tasasCierre?: readonly Tasa[];
  /**
   * Opción explícita: la tasa de apertura de cada moneda que no es la de reporte, con que se valora el saldo al inicio
   * del período. Solo se pide cuando la posición abre con saldo distinto de cero.
   */
  readonly tasasApertura?: readonly Tasa[];
}

export interface Dinero {
  readonly monto: number;
  readonly moneda: string;
}

export type DatoFaltante =
  /** El movimiento no trae su tasa propia en la dirección necesaria (moneda del movimiento → la que se pide). */
  | 'tasa'
  /** Una posición con saldo final distinto de cero en otra moneda, sin tasa de cierre en la entrada. */
  | 'tasa_cierre'
  /** Una posición con saldo inicial distinto de cero en otra moneda, sin tasa de apertura en la entrada. */
  | 'tasa_apertura'
  /** El movimiento no tiene signo: un tipo que la casa no ha dicho, o una remesa, un préstamo o un mover sin dirección. */
  | 'signo'
  /** El movimiento no nombra su cuenta (o un traspaso no nombra su cuenta de salida). */
  | 'cuenta'
  /** La línea no se puede leer: fecha, monto o moneda inválidos, o un monto con más de dos decimales. */
  | 'linea_ilegible';

export interface Falta {
  readonly dato: DatoFaltante;
  /** Posición del movimiento en el libro, desde 0; null en las faltas de una posición (tasa de cierre o apertura). */
  readonly linea: number | null;
  /** El `id` del movimiento, si lo trae. */
  readonly id: string | null;
  /** La cuenta, si se sabe. */
  readonly cuenta: string | null;
  /** El par de monedas que falta, con su dirección: 'USD→NIO'. Solo en las faltas de tasa. */
  readonly par: string | null;
  readonly detalle: string;
}

/** Una posición: una cuenta en una moneda. Una cuenta con dos monedas tiene dos posiciones. */
export interface Posicion {
  readonly moneda: string;
  /** Saldo al inicio del período, en la moneda de la posición (las líneas con fecha anterior a `desde`). */
  readonly saldoInicial: Dinero;
  /** Saldo al cierre, en la moneda de la posición (las líneas hasta `hasta`). */
  readonly saldoFinal: Dinero;
  /** null si la moneda es la de reporte (vale 1) o si no hizo falta (saldo cero), o si falta. */
  readonly tasaApertura: number | null;
  readonly tasaCierre: number | null;
  /** El saldo inicial valorado a la tasa de apertura, en la moneda de reporte; null si falta su tasa. */
  readonly valorInicial: Dinero | null;
  /** El saldo final valorado a la tasa de cierre, en la moneda de reporte; null si falta su tasa. */
  readonly valorFinal: Dinero | null;
  /** Movimientos externos que entran, a su tasa propia, en la moneda de reporte. */
  readonly entradas: Dinero;
  /** Movimientos externos que salen, a su tasa propia, en la moneda de reporte (positivo). */
  readonly salidas: Dinero;
  /** Traspasos netos con otras cuentas del libro (entran − salen), en la moneda de reporte. */
  readonly traspasos: Dinero;
  /** entradas − salidas + traspasos. */
  readonly netoReal: Dinero;
  /** valorFinal − valorInicial − netoReal; null si falta la tasa de apertura o de cierre. */
  readonly efectoCambiario: Dinero | null;
  /** Movimientos del período que entraron en esta posición. */
  readonly movimientos: number;
  /** false si algún movimiento de la posición quedó fuera por una falta. */
  readonly completa: boolean;
}

export interface CuentaReconciliada {
  readonly cuenta: string;
  readonly posiciones: readonly Posicion[];
  readonly netoReal: Dinero;
  readonly efectoCambiario: Dinero | null;
  readonly valorInicial: Dinero | null;
  readonly valorFinal: Dinero | null;
}

export interface Total {
  readonly entradas: Dinero;
  readonly salidas: Dinero;
  /** Siempre cero: cada traspaso cuenta una sola vez, con un solo valor a sus dos lados (ver LEEME). */
  readonly traspasos: Dinero;
  readonly netoReal: Dinero;
  /** null si alguna posición no tiene efecto (le falta su tasa de cierre o de apertura). */
  readonly efectoCambiario: Dinero | null;
  readonly valorInicial: Dinero | null;
  readonly valorFinal: Dinero | null;
}

export interface Resultado {
  readonly forma: 'reconciliacion';
  readonly moneda: string;
  readonly desde: string;
  readonly hasta: string;
  /** true si alguna línea leída, hasta `hasta`, viene en una moneda distinta de la de reporte. */
  readonly bimoneda: boolean;
  readonly cuentas: readonly CuentaReconciliada[];
  readonly total: Total;
  /** En el orden del libro; las faltas de posición (cierre, apertura) al final, por cuenta y moneda. */
  readonly faltas: readonly Falta[];
  /** Conteos de lectura: líneas del libro, las del período, las posteriores (no se leen), las que no son saldo. */
  readonly lineas: {
    readonly libro: number;
    readonly enPeriodo: number;
    readonly posteriores: number;
    readonly fueraDelSaldo: number;
  };
  readonly declaraciones: readonly string[];
}
