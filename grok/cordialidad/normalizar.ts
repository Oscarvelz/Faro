/**
 * Normalización para dictado y escritura informal:
 * minúsculas, sin acentos, sin ¿¡ ni puntuación, apóstrofos fuera,
 * espacios simples. Las letras alargadas (3+) se exprimen a una
 * («holaaa» → «hola», «heyyy» → «hey»); los dobles se conservan
 * para no romper «hello».
 */
export function normalizar(texto: string): string {
  const base = texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[''`´’]/g, '')
    .replace(/[¿?¡!.,;:…·"«»“”()[\]{}]/g, ' ')
    .replace(/[-_/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return base.replace(/([a-z])\1{2,}/g, '$1');
}

/** Nombre usable: recortado, no vacío, y sin dígitos (cerca 6). */
export function nombreUsable(nombre: string | null | undefined): string | null {
  if (nombre == null) return null;
  const t = nombre.trim();
  if (!t) return null;
  if (/\d/.test(t)) return null;
  return t;
}

/** Índice entero seguro, también con negativos. */
export function indiceEntero(indice: number): number {
  if (!Number.isFinite(indice)) return 0;
  return Math.trunc(indice);
}
