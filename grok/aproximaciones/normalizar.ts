/** Pliegue de dictado: minúsculas y sin acentos. Conserva dígitos, `%` y separadores. */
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
 * Normaliza una frase de aproximación dictada.
 * El guion de `ninety-five` / `twenty-four` pasa a espacio.
 * `aprox.` / `approx.` quedan como `aprox` / `approx`.
 * `24%` se parte en `24` y `%`.
 * `US$`, `U$S` y `C$` quedan enteros; `$` desnudo, `€` y `£` se separan.
 * `o'clock` queda como `oclock`.
 * Copia interna adaptada de la línea `grok/cuotas` / `grok/intereses`.
 */
export function normalizarFrase(frase: string): string {
  let t = recortar(quitarBordes(plegar(frase)));
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/\bo'clock\b/gu, 'oclock');
  t = t.replace(/\bit's\b/gu, 'it is');
  t = t.replace(/\bthat's\b/gu, 'that is');
  t = t.replace(/\baprox\./gu, 'aprox');
  t = t.replace(/\bapprox\./gu, 'approx');
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  t = t.replace(/([0-9])%/gu, '$1 %');
  t = t.replace(/%([0-9a-z])/gu, '% $1');
  t = t.replace(/u\$s/gu, '\u0001');
  t = t.replace(/us\$/gu, '\u0002');
  t = t.replace(/c\$/gu, '\u0003');
  t = t.replace(/\$/gu, ' $ ');
  t = t.replace(/\u0001/gu, ' u$s ');
  t = t.replace(/\u0002/gu, ' us$ ');
  t = t.replace(/\u0003/gu, ' c$ ');
  t = t.replace(/€/gu, ' € ');
  t = t.replace(/£/gu, ' £ ');
  return recortar(t);
}

/**
 * Parte la frase en tokens.
 * Los números con separador (`80.5`, `80,5`, `1.200`) quedan en un solo token.
 * `us$`, `u$s` y `c$` quedan enteros. `$`, `€` y `£` quedan como token propio.
 */
export function tokenizar(fraseNormalizada: string): string[] {
  if (fraseNormalizada.length === 0) return [];
  const re = /u\$s|us\$|c\$|\$|€|£|%|[0-9]+(?:[.,][0-9]+)*|[a-z]+(?:'[a-z]+)?|[^\s]/gu;
  return fraseNormalizada.match(re) ?? [];
}
