/** Pliegue de dictado: minúsculas, sin acentos, espacios simples. */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function recortar(texto: string): string {
  return texto.replace(/\s+/gu, ' ').trim();
}

/** Quita puntuación de dictado en los bordes. Conserva `:`, `.` y apóstrofos internos. */
export function quitarBordes(texto: string): string {
  return texto
    .replace(/^[¿¡«»"'“”‘’(\[]+/u, '')
    .replace(/[¿¡«»"'“”‘’)\],!?;]+$/u, '');
}

/**
 * Normaliza un fragmento de hora dictada.
 * Unifica `a.m.` / `p. m.` / `o'clock` y el guion de `forty-five`.
 */
export function normalizarFragmento(fragmento: string): string {
  let t = recortar(quitarBordes(plegar(fragmento)));
  t = t.replace(/[’‘`]/gu, "'");
  t = t.replace(/\bo'\s*clock\b/gu, 'oclock');
  t = t.replace(/\boclock\b/gu, 'oclock');
  t = t.replace(/\b([ap])\s*\.\s*m\s*\.?/gu, '$1m');
  t = t.replace(/\b([ap])\s+m\b/gu, '$1m');
  t = t.replace(/(\d:\d{2})(am|pm)\b/gu, '$1 $2');
  t = t.replace(/(\d)(am|pm)\b/gu, '$1 $2');
  t = t.replace(/([a-z])-([a-z])/gu, '$1 $2');
  t = t.replace(/\.(?=\s|$)/gu, '');
  return recortar(t);
}

export function partirPalabras(texto: string): string[] {
  const rec = recortar(texto);
  return rec.length === 0 ? [] : rec.split(' ');
}

/** `HH:MM` digital estricto, con hora de dos dígitos. */
export function esDigitalHm(token: string): boolean {
  return /^\d{2}:\d{2}$/u.test(token);
}

/** Cualquier reloj digital con segundos u otra precisión extra. */
export function tieneSegundos(texto: string): boolean {
  return /\d{1,2}:\d{2}:\d{2}/u.test(texto);
}
