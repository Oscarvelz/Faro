/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Lectura limpia de un importe monetario aproximado.
 * `cantidad` es finita y estrictamente `> 0`.
 * `moneda` es un código ISO 4217 inequívoco.
 */
export type LecturaAproximacion = {
  cantidad: number;
  moneda: string;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
