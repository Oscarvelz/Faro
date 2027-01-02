/**
 * Espacios declarados: espacio, tab, saltos de línea, retorno, form feed,
 * tab vertical y NBSP (`U+00A0`). Se colapsan a un solo espacio ASCII.
 */
const ESPACIOS = /[ \t\n\r\f\v\u00A0]+/gu;

export function colapsarEspacios(texto: string): string {
  return texto.replace(ESPACIOS, ' ').trim();
}

/** Minúsculas y plegado NFD: `á`→`a`, `ñ`→`n`, `ü`→`u`. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

/** Quita puntuación de dictado en los bordes, sin tocar separadores internos. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\].!?;:,]+$/u, '');
}

/**
 * Normaliza una frase de programa recurrente dictada.
 * El guion de `twenty-five` pasa a espacio. Se conservan `.` `,` `$` `€` y el signo.
 */
export function normalizarFrase(frase: string): string {
  let t = colapsarEspacios(plegar(frase));
  t = quitarBordes(t);
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  return colapsarEspacios(t);
}

/**
 * Parte la frase en tokens.
 * `us$` y `c$` quedan enteros. Los números con separador (`1.200`, `36,5`)
 * quedan en un solo token. `$` y `€` quedan como token propio.
 */
export function tokenizar(fraseNormalizada: string): string[] {
  if (fraseNormalizada.length === 0) return [];
  const re = /us\$|c\$|\$|€|£|[0-9]+(?:[.,][0-9]+)*|[a-z]+(?:'[a-z]+)?|[^\s]/gu;
  return fraseNormalizada.match(re) ?? [];
}
