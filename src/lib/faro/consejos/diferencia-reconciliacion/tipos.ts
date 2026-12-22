/**
 * Tipos de la diferencia sin explicar · duet/diferencia-reconciliacion
 *
 * La vista es la que la forma declarada por el asiento del parque
 * manda (FORMA-PROYECCION-RECONCILIACION, 2026-12-21), copiada aqui
 * para que la carpeta se sostenga sola.
 */

/** Una posicion reconciliada tal como la proyeccion la pasa: solo las de efecto no nulo y distinto de cero. */
export interface PosicionReconciliadaVista {
  readonly cuenta: string;
  /** La moneda de la posicion. */
  readonly moneda: string;
  /** El efecto cambiario de la posicion, en la moneda de reporte de la vista. */
  readonly efecto: number;
  /** El saldo al cierre de la posicion, en su moneda nativa. */
  readonly saldoFinal: number;
  readonly tasaApertura: number | null;
  readonly tasaCierre: number | null;
  /** false si algun movimiento de la posicion quedo fuera por una falta. */
  readonly completa: boolean;
  readonly movimientos: number;
}

/** La falta de la posicion cuyo efecto no se pudo medir: le falta su tasa. */
export interface FaltaReconciliacionVista {
  readonly cuenta: string | null;
  readonly moneda: string;
  readonly dato: 'tasa_cierre' | 'tasa_apertura';
}

export interface ReconciliacionVista {
  /** La moneda de reporte: la moneda de cada efecto. */
  readonly moneda: string;
  readonly desde: string;
  readonly hasta: string;
  readonly posiciones: readonly PosicionReconciliadaVista[];
  readonly faltas: readonly FaltaReconciliacionVista[];
}

export interface ConsejoDiferencia {
  readonly tipo: 'diferencia_sin_explicar';
  readonly cuenta: string;
  /** La moneda de la posicion. */
  readonly moneda: string;
  /** El efecto, en la moneda de reporte, con su signo tal como viajo. */
  readonly efecto: number;
  /** La moneda de reporte de la vista: la moneda del efecto. */
  readonly monedaReporte: string;
  /** El saldo al cierre, en la moneda nativa de la posicion. */
  readonly saldoFinal: number;
  readonly completa: boolean;
  readonly movimientos: number;
  readonly desde: string;
  readonly hasta: string;
}

export interface Falta {
  readonly dato: 'tasa_cierre' | 'tasa_apertura';
  readonly cuenta: string | null;
  readonly moneda: string;
  readonly detalle: string;
}

export interface ResultadoDiferencia {
  readonly consejos: readonly ConsejoDiferencia[];
  readonly faltas: readonly Falta[];
  readonly conteos: { readonly disparados: number };
}

/** Un caso del banco de esta pieza: la vista entera (o su ausencia) y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly vista: ReconciliacionVista | undefined;
  readonly esperado: ResultadoDiferencia;
}

/** Un caso de la voz: un consejo de esta pieza y su frase exacta en los dos idiomas. */
export interface CasoVoz {
  readonly id: string;
  readonly consejo: ConsejoDiferencia;
  readonly es: string;
  readonly en: string;
}

export type Idioma = 'es' | 'en';
