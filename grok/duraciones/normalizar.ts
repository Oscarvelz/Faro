/** Pliegue de dictado: minúsculas, sin acentos, espacios simples. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes. Conserva `,` `.` y `-` internos. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\].!?;:]+$/u, '');
}

/**
 * Normaliza un fragmento de duración dictada.
 * El guion de `twenty-five` se trata como espacio; `2-3` se conserva.
 */
export function normalizarFragmento(fragmento: string): string {
  let t = recortar(quitarBordes(plegar(fragmento)));
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  t = t.replace(/\.(?=\s|$)/gu, '');
  return recortar(t);
}

export function partirPalabras(texto: string): string[] {
  const rec = recortar(texto);
  return rec.length === 0 ? [] : rec.split(' ');
}
