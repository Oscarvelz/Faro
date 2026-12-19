/**
 * Pliegue de dictado: minúsculas, sin acentos, espacios simples.
 * Copia interna de `grok/diapago/` (no se importa de otras carpetas `grok/`).
 */

export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes. Conserva `$` y decimales internos. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\].!?;:]+$/u, '');
}

/**
 * Normaliza una frase de día de pago dictada.
 * El guion de `twenty-first` / `thirty-first` se trata como espacio.
 * `pay-day` también se parte. `1º` / `1°` se conservan para el ordinal español.
 */
export function normalizarFrase(frase: string): string {
  let t = recortar(quitarBordes(plegar(frase)));
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  t = t.replace(/,/gu, ' ');
  t = t.replace(/\.(?=\s|$)/gu, '');
  t = t.replace(/[º°]/gu, 'º');
  return recortar(t);
}

export function partirPalabras(texto: string): string[] {
  const rec = recortar(texto);
  return rec.length === 0 ? [] : rec.split(' ');
}
