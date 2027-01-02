/** Pliegue de dictado: minúsculas y sin acentos. Conserva dígitos y separadores. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes, sin tocar separadores internos. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\].!?;:]+$/u, '');
}

/**
 * Normaliza una frase de cambio dictada.
 * El guion de `thirty-six` pasa a espacio. Se conservan `.` `,` `$` y el signo.
 */
export function normalizarFrase(frase: string): string {
  let t = recortar(quitarBordes(plegar(frase)));
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  return recortar(t);
}

/**
 * Parte la frase en tokens.
 * Los números con separador (`3.650`, `36,5`, `7,300`, `36.5`) quedan en un solo token.
 * La coma o el punto sueltos (p. ej. `dólares, 36`) quedan como token propio.
 */
export function tokenizar(fraseNormalizada: string): string[] {
  if (fraseNormalizada.length === 0) return [];
  const re = /\$|[0-9]+(?:[.,][0-9]+)*|[a-z]+(?:'[a-z]+)?|[^\s]/gu;
  return fraseNormalizada.match(re) ?? [];
}
