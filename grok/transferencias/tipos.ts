/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Código ISO 4217 en mayúsculas de una moneda nombrada sin ambigüedad
 * (`USD`, `EUR`, `NIO`, …).
 */
export type Moneda = string;

/**
 * Lectura limpia de un movimiento entre dos cuentas.
 * `cantidad` es finita y estrictamente `> 0`.
 * `moneda` es obligatoria: si falta o es ambigua, el lector devuelve `null`.
 * `origen` y `destino` ya vienen normalizados y son distintos.
 */
export type TransferenciaLeida = {
  cantidad: number;
  moneda: Moneda;
  origen: string;
  destino: string;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
