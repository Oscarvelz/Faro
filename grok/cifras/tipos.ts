/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** Resultado de una lectura limpia. `moneda` se omite si el fragmento no la nombra. */
export type CifraLeida = {
  valor: number;
  moneda?: string;
};

/**
 * Decimal exacto: `signo * scaled / 10^scale`.
 * Nunca se usa coma flotante durante el análisis.
 */
export type DecimalExacto = {
  signo: 1 | -1;
  scaled: bigint;
  scale: number;
};
