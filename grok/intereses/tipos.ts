/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** Periodo de la tasa. `anio` va en ASCII, sin eñe. */
export type PeriodoInteres = 'mes' | 'anio';

/**
 * Lectura de una tasa de interés dictada.
 * `tasa` es el número tal como se dijo, sin dividir entre 100 y sin convertir periodo.
 * `periodo` es `null` cuando la frase no nombra mes ni año.
 * `sujeto` es la tarjeta, cuenta, préstamo, banco o persona, ya normalizado, o `null`.
 */
export type LecturaInteres = {
  sujeto: string | null;
  tasa: number;
  periodo: PeriodoInteres | null;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
