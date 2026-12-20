/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Lectura limpia de una cuota o mensualidad dictada.
 * `cantidad` es el importe de cada cuota, finito y estrictamente `> 0`.
 * `moneda` es un código ISO 4217 inequívoco.
 * `cuotas` es el entero `>= 1` cuando la frase nombra cuántos pagos hay,
 * o `null` cuando el importe de la cuota está dicho y el conteo se omite.
 */
export type LecturaCuota = {
  cantidad: number;
  moneda: string;
  cuotas: number | null;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
