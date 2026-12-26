/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Lectura limpia de un rango monetario dictado.
 * Intervalo cerrado: `{ desde, hasta, moneda }` con `desde > 0`, `hasta > 0` y `desde < hasta`.
 * Solo techo: `{ hasta, moneda }` con `hasta > 0`.
 * No existe forma de solo piso `{ desde, moneda }`.
 * `moneda` es un código ISO 4217 inequívoco.
 */
export type LecturaRango =
  | { desde: number; hasta: number; moneda: string }
  | { hasta: number; moneda: string };

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
