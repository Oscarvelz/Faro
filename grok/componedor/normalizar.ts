/**
 * Pliegue de dictado, el mismo criterio que los lectores de
 * la casa: minúsculas, acentos plegados, apóstrofos fuera,
 * espacios simples. A diferencia de los lectores sueltos,
 * aquí la coma se conserva en el plegado: es la frontera de
 * cláusula sobre la que el componedor corta.
 */
export function plegar(texto: string): string {
  let s = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  s = s.toLowerCase().replace(/['’]/g, '');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/^[.,;:!?¿¡()""]+|[.,;:!?¿¡()""]+$/g, '').trim();
  return s;
}

/**
 * Las cláusulas del fragmento: el plegado partido por la
 * coma de pausa (coma seguida de espacio). La coma de miles
 * de las cifras («1,250») no parte: no trae espacio detrás.
 */
export function clausulasDe(texto: string): string[] {
  const s = plegar(texto);
  if (s.length === 0) return [];
  return s
    .split(/,(?=\s|$)/)
    .map((c) => c.replace(/^[.;:!?¿¡()""]+|[.;:!?¿¡()""]+$/g, '').trim())
    .filter((c) => c.length > 0);
}

export function tokensDe(clausula: string): string[] {
  if (clausula.length === 0) return [];
  return clausula
    .split(' ')
    .map((tok) => tok.replace(/^[.;:!?¿¡()"]+|[.;:!?¿¡()"]+$/g, ''))
    .filter((tok) => tok.length > 0);
}
