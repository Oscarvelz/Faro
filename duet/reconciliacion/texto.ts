// Normalización de texto y códigos de moneda.
// Copias declaradas (ver LEEME, «Lo copiado»): `normalizar` y `codigoMoneda` de duet/horizonte/texto.ts
// (rama duet/horizonte-v1, b8a2a10), que a su vez los copia de duet/derivadas/texto.ts. Sin cambios.

/** Minúsculas, sin acentos, sin signos ¿?¡!, comillas tipográficas a rectas, espacios simples. (Copia.) */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u00b4`]/g, "'")
    .replace(/[\u201c\u201d«»"]/g, ' ')
    .replace(/[¿?¡!;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Moneda nombrada en la frase o en una línea → código. (Copia.)
 * 'PESOS' se deja así a propósito: nunca se vuelve otra moneda por sí solo (ley de la casa, 19 dic).
 */
export function codigoMoneda(s: string): string {
  const t = normalizar(s).replace(/\s+/g, '');
  if (['$', 'us$', 'u$s', 'usd', 'dolar', 'dolares', 'dollar', 'dollars', 'bucks'].includes(t)) return 'USD';
  if (['c$', 'nio', 'cordoba', 'cordobas'].includes(t)) return 'NIO';
  if (['€', 'eur', 'euro', 'euros'].includes(t)) return 'EUR';
  if (['peso', 'pesos'].includes(t)) return 'PESOS';
  return s.trim().toUpperCase();
}
