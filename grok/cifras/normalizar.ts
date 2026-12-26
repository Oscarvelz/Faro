/** Quita acentos y pasa a minúsculas. Conserva dígitos, separadores y el signo. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes, sin tocar separadores internos de cifra. */
export function quitarBordes(texto: string): string {
  return texto.replace(/^[¿¡«»"'“”‘’(\[]+/u, '').replace(/[¿¡«»"'“”‘’)\].!?;:]+$/u, '');
}

export function partirPalabras(texto: string): string[] {
  const plano = plegar(texto)
    .replace(/[-‐-‒–—]/gu, ' ')
    .replace(/[¿¡«»"'“”‘’.,;:!?()[\]]/gu, ' ');
  const rec = recortar(plano);
  return rec.length === 0 ? [] : rec.split(' ');
}
