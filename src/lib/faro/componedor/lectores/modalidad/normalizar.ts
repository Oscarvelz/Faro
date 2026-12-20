/**
 * Pliegue de dictado, el mismo criterio que los demás
 * lectores de la casa: minúsculas, acentos plegados,
 * apóstrofos fuera (`don't` → `dont`), espacios simples y
 * puntuación de borde fuera. El signo de pregunta se busca
 * en el texto crudo antes de plegar, porque el pliegue lo
 * retira de los bordes.
 */
export function normalizar(texto: string): string {
  let s = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  s = s.toLowerCase().replace(/['’]/g, '');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/^[.,;:!?¿¡()""]+|[.,;:!?¿¡()""]+$/g, '').trim();
  return s;
}

export function tokensDe(texto: string): string[] {
  const s = normalizar(texto);
  if (s.length === 0) return [];
  return s
    .split(' ')
    .map((tok) => tok.replace(/^[.,;:!?¿¡]+|[.,;:!?¿¡]+$/g, ''))
    .filter((tok) => tok.length > 0);
}
