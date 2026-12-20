/** Idioma del fragmento. Cualquier otro valor devuelve `null`. */
export type Idioma = 'es' | 'en';

/**
 * Una cantidad relativa exacta: la fracción reducida
 * `numerador / denominador`, siempre positiva, con
 * `denominador >= 1`. Los multiplicadores enteros llevan
 * denominador 1 (`el doble` = 2/1). La fracción se devuelve
 * reducida: `dos cuartos` se lee 1/2, no 2/4.
 */
export interface CantidadRelativa {
  numerador: number;
  denominador: number;
}
