/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** Código ISO 4217 en mayúsculas (`USD`, `NIO`, `EUR`, …). */
export type CodigoMoneda = string;

/**
 * Lectura limpia de un cambio de moneda dictado.
 * Todas las cantidades y la tasa son finitas y estrictamente `> 0`.
 * `monedaOrigen` y `monedaDestino` siempre difieren.
 */
export type ResultadoCambio = {
  cantidadOrigen: number;
  monedaOrigen: CodigoMoneda;
  cantidadDestino: number;
  monedaDestino: CodigoMoneda;
  tasa: number;
  tasaEsCalculada: boolean;
  cantidadDestinoEsCalculada: boolean;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
