/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** Dirección de la deuda presente: el hablante debe, o le deben al hablante. */
export type DireccionDeuda = 'debo' | 'me_deben';

/** Código ISO 4217 en mayúsculas (`USD`, `NIO`, `EUR`, …). */
export type CodigoMoneda = string;

/**
 * Lectura limpia de una deuda presente dictada.
 * `sujeto` es el acreedor o el deudor normalizado, o `null` si la frase
 * no nombra a la contraparte.
 * `cantidad` es finita y estrictamente `> 0`.
 * `moneda` es obligatoria: si falta, el lector devuelve `null`.
 */
export type ResultadoDeuda = {
  direccion: DireccionDeuda;
  sujeto: string | null;
  cantidad: number;
  moneda: CodigoMoneda;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
