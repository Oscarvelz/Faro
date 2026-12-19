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

/**
 * Lectura de un importe de interés dictado.
 * `cantidad` es el número tal como se dijo, estrictamente `> 0`.
 * `moneda` es un código ISO 4217 inequívoco.
 * `sujeto` es la tarjeta, cuenta, préstamo, banco o persona, ya normalizado, o `null`.
 * El periodo del cobro no viaja en este objeto.
 */
export type LecturaInteresMonto = {
  sujeto: string | null;
  cantidad: number;
  moneda: string;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
