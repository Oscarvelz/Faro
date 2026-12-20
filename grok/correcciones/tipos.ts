/** Idioma del fragmento. Cualquier otro valor devuelve `null`. */
export type Idioma = 'es' | 'en';

/**
 * Un acto de corrección sobre lo recién dicho, leído de un
 * fragmento entero:
 * - `retractacion`: la persona retira la acción anterior
 *   (todo el asiento, o la parte nombrada en `objetivo`
 *   cuando la forma lo trae: «quita lo de la gasolina»).
 *   Sin objetivo, `objetivo` es `null` y se retira lo último.
 * - `sustitucion`: la persona reemplaza el dato anterior;
 *   `nuevo` trae la carga que sigue a la marca de corrección,
 *   en el texto plegado de la casa, para que el asiento que
 *   compone la lea con los demás lectores.
 */
export type Correccion =
  | { tipo: 'retractacion'; objetivo: string | null }
  | { tipo: 'sustitucion'; nuevo: string };
