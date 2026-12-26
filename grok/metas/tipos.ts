/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** Código ISO 4217 en mayúsculas (`USD`, `NIO`, `EUR`, …). */
export type CodigoMoneda = string;

/**
 * Lectura limpia de una meta financiera dictada.
 * `cantidad` es finita y `>= 0`. El cero solo entra en formas de baja a cero
 * con sujeto y moneda nombrados.
 * `moneda` es obligatoria: si falta, el lector devuelve `null`.
 * `sujeto` es la cuenta, tarjeta o propósito normalizado, o `null`.
 * `fecha` es el plazo ISO `YYYY-MM-DD`, o `null` si la frase no trae plazo.
 */
export type ResultadoMeta = {
  cantidad: number;
  moneda: CodigoMoneda;
  sujeto: string | null;
  fecha: string | null;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
