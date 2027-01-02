/** Pliegue de dictado: minúsculas, sin acentos, espacios simples. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes. Conserva comas internas de listas. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\].!?;:]+$/u, '');
}

/**
 * Normaliza un fragmento de frecuencia dictada.
 * El guion de `twenty-eighth` se trata como espacio.
 * Las comas de lista (`lunes, miércoles y viernes`) pasan a espacio.
 */
export function normalizarFragmento(fragmento: string): string {
  let t = recortar(quitarBordes(plegar(fragmento)));
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  t = t.replace(/,/gu, ' ');
  t = t.replace(/\.(?=\s|$)/gu, '');
  return recortar(t);
}

export function partirPalabras(texto: string): string[] {
  const rec = recortar(texto);
  return rec.length === 0 ? [] : rec.split(' ');
}
