/**
 * Resultado discriminado del resolvedor de nombres.
 *
 * `resolverNombre` colapsa `ausente` y `ambiguo` en `null`.
 * `resolverNombreDetallado` conserva la distinción para que quien llama
 * pregunte distinto cuando no hay ninguno que cuando hay dos o más.
 */
export type ResultadoNombre =
  | { estado: 'resuelto'; valor: string; indice: number }
  | { estado: 'ausente'; valor: null }
  | { estado: 'ambiguo'; valor: null; coincidencias: readonly string[] };
