/**
 * Pliegue de dictado, el mismo criterio que los demás
 * lectores de la casa: minúsculas, acentos plegados,
 * espacios simples y puntuación de borde fuera. El interior
 * no se toca: cualquier residuo hace fallar la lectura.
 */
export function normalizar(texto: string): string {
  let s = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  s = s.toLowerCase();
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/^[.,;:!?¿¡()"']+|[.,;:!?¿¡()"']+$/g, '').trim();
  return s;
}

export function tokensDe(texto: string): string[] {
  const s = normalizar(texto);
  return s.length === 0 ? [] : s.split(' ');
}
