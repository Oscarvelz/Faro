/** Pliegue de dictado: minúsculas y sin acentos. Conserva dígitos, `%`, `/` y separadores. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes, sin tocar `%` ni separadores internos. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\].!?;:]+$/u, '');
}

/**
 * Normaliza una frase de tasa dictada.
 * El guion de `twenty-four` / `interest-free` pasa a espacio.
 * `24%` se parte en `24` y `%`. `/mes` se parte en `/` y `mes`.
 */
export function normalizarFrase(frase: string): string {
  let t = recortar(quitarBordes(plegar(frase)));
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/\bit's\b/gu, 'it is');
  t = t.replace(/\bthat's\b/gu, 'that is');
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  t = t.replace(/([0-9])%/gu, '$1 %');
  t = t.replace(/%([0-9a-z])/gu, '% $1');
  t = t.replace(/\/([a-z])/gu, '/ $1');
  t = t.replace(/([a-z0-9])\//gu, '$1 /');
  t = t.replace(/\$/gu, ' $ ');
  return recortar(t);
}

/**
 * Parte la frase en tokens.
 * Los números con separador (`3.5`, `3,5`, `0.75`) quedan en un solo token.
 */
export function tokenizar(fraseNormalizada: string): string[] {
  if (fraseNormalizada.length === 0) return [];
  const re = /[0-9]+(?:[.,][0-9]+)*|[a-z]+(?:'[a-z]+)?|[^\s]/gu;
  return fraseNormalizada.match(re) ?? [];
}
