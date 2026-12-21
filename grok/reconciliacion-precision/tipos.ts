/**
 * Tipos del banco de precisión de la diferencia sin
 * explicar de la reconciliación · grok/reconciliacion-precision
 *
 * Las formas de la vista son las de la forma de la
 * proyección declarada por el asiento del parque
 * (FORMA-PROYECCION-RECONCILIACION.md, 2026-12-21): la
 * vista ReconciliacionVista viaja como campo opcional de
 * la EntradaUniverso, y esta capa consume solo esa vista.
 * La posición cuyo efecto sale distinto de cero es el
 * consejo; la posición de efecto nulo no entra y viaja su
 * falta, para que la capa nombre el dato en vez de
 * inventar el efecto.
 */

/** Una posición reconciliada, como la proyección la pasa. */
export interface PosicionReconciliadaVista {
  readonly cuenta: string;
  readonly moneda: string;
  /** El efecto cambiario de la posición, en la moneda de reporte de la vista. */
  readonly efecto: number;
  /** El saldo al cierre de la posición, en su moneda nativa. */
  readonly saldoFinal: number;
  readonly tasaApertura: number | null;
  readonly tasaCierre: number | null;
  readonly completa: boolean;
  readonly movimientos: number;
}

export interface FaltaReconciliacionVista {
  readonly cuenta: string | null;
  readonly moneda: string;
  readonly dato: 'tasa_cierre' | 'tasa_apertura';
}

export interface ReconciliacionVista {
  /** La moneda de reporte: la moneda de cada `efecto`. */
  readonly moneda: string;
  readonly desde: string;
  readonly hasta: string;
  readonly posiciones: readonly PosicionReconciliadaVista[];
  readonly faltas: readonly FaltaReconciliacionVista[];
}

/** La entrada de esta capa: la vista, cuando el adaptador la junta. */
export interface EntradaReconciliacion {
  readonly reconciliacion?: ReconciliacionVista;
}

/**
 * Una diferencia servida: la posición con su efecto, su
 * saldo nativo y su completitud, en el orden que el
 * consejo sellado declara: por cuenta y, dentro de la
 * cuenta, por moneda de la posición.
 */
export interface Diferencia {
  readonly cuenta: string;
  readonly moneda: string;
  readonly efecto: number;
  readonly saldoFinal: number;
  readonly completa: boolean;
}

/** La falta que esta capa nombra: el dato que falta, por su cuenta y su moneda. */
export interface FaltaNombrada {
  readonly dato: 'tasa_cierre' | 'tasa_apertura';
  readonly cuenta: string | null;
  readonly moneda: string;
}

export interface SalidaReconciliacion {
  readonly diferencias: readonly Diferencia[];
  readonly faltas: readonly FaltaNombrada[];
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: el efecto en la
 * moneda de reporte, citado a la posición en su moneda y
 * su periodo (y con su incompletitud nombrada cuando la
 * posición no quedó completa); el saldo, citado como
 * saldo en su moneda nativa; las tasas aplicadas, cuando
 * la posición las trae.
 */
export interface FiguraServida {
  readonly diferencia: number;
  readonly campo: 'efecto' | 'saldoFinal' | 'tasaApertura' | 'tasaCierre';
  readonly valor: number;
  readonly cita: { readonly fuente: 'reconciliacion'; readonly sujeto: string; readonly detalle: string };
}

export type ClaseProhibida =
  | 'total-inventado'
  | 'cita-ajena'
  | 'aviso-por-consejo'
  | 'cifra-de-falta'
  | 'cifra-ausente'
  | 'valor-distinto'
  | 'disparo-inventado';

export interface AfirmacionProhibida {
  readonly clase: ClaseProhibida;
  readonly descripcion: string;
}

export type ClasePrecision = 'cifra' | 'cita' | 'cerca';

export interface FilaPrecision {
  readonly id: string;
  readonly clase: ClasePrecision;
  readonly idioma: 'es' | 'en';
  readonly entrada: EntradaReconciliacion;
  readonly esperado: SalidaReconciliacion;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
