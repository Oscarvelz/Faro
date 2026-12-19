/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** Código ISO 4217 en mayúsculas (`USD`, `NIO`, `EUR`, …). */
export type CodigoMoneda = string;

/**
 * Lectura limpia de un saldo de cuenta dictado.
 * `cantidad` es finita y `>= 0` (el cero es un saldo válido).
 * `moneda` es obligatoria: si falta, el lector devuelve `null`.
 * `fecha` es `YYYY-MM-DD` si la frase trae ancla y `hoy` es válido;
 * sin ancla, `fecha` es `null`.
 */
export type ResultadoSaldo = {
  cuenta: string;
  cantidad: number;
  moneda: CodigoMoneda;
  fecha: string | null;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
