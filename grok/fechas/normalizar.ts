/** Pliegue de dictado: minúsculas, sin acentos, espacios simples. Conserva `/`, `-`, `,`, `.` y `:`. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes. No toca separadores internos de fecha. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\].!?;:]+$/u, '');
}

export function normalizarFragmento(fragmento: string): string {
  return recortar(quitarBordes(plegar(fragmento)));
}

export function partirPalabras(texto: string): string[] {
  const rec = recortar(texto);
  return rec.length === 0 ? [] : rec.split(' ');
}
