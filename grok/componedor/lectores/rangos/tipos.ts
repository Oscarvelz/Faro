/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Lectura limpia de un rango dictado, bajo el contrato de la
 * casa medido por el banco del Juez · Círculo ❄️.
 * Intervalo cerrado: `{ desde, hasta, moneda }`.
 * Solo techo: `{ hasta, moneda }` (sin campo `desde`).
 * No existe forma de solo piso.
 * `moneda` trae el nombre de la casa: `USD` solo para dólar
 * y dollar; el nombre dicho, en minúsculas, para las demás
 * («pesos», «euros», «rupias»); `null` cuando la frase no
 * nombra moneda. Los extremos pueden ser negativos o cero,
 * y un intervalo de un punto (`desde` igual a `hasta`) vale;
 * el invertido sale `null`, nunca se ordena en silencio.
 */
export type LecturaRango =
  | { desde: number; hasta: number; moneda: string | null }
  | { hasta: number; moneda: string | null };

/** Decimal exacto con signo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
