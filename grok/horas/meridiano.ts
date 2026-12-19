import type { Meridiano } from './tipos.ts';

/**
 * Rangos válidos de hora hablada (1–12, o 12 para medianoche/mediodía)
 * por meridiano natural. Fuera de rango → contradicción → `null`.
 *
 * Español
 * - madrugada: 12, 1–5
 * - mañana: 1–11
 * - mediodía: solo 12
 * - tarde: 1–7
 * - noche: 7–12
 *
 * Inglés
 * - morning: 1–11
 * - afternoon: 1–6
 * - evening: 5–9
 * - night: 8–12
 * - noon / midnight: solo 12
 */
const RANGO: Record<Meridiano, { min: number; max: number; doce?: boolean }> = {
  am: { min: 1, max: 12 },
  pm: { min: 1, max: 12 },
  madrugada: { min: 1, max: 5, doce: true },
  manana: { min: 1, max: 11 },
  mediodia: { min: 12, max: 12 },
  tarde: { min: 1, max: 7 },
  noche: { min: 7, max: 12 },
  morning: { min: 1, max: 11 },
  afternoon: { min: 1, max: 6 },
  evening: { min: 5, max: 9 },
  night: { min: 8, max: 12 },
  noon: { min: 12, max: 12 },
  midnight: { min: 12, max: 12 },
};

export function meridianoEs(tokens: string[], i: number): { mer: Meridiano; n: number } | null {
  const a = tokens[i];
  const b = tokens[i + 1];
  const c = tokens[i + 2];
  if (a === 'de' && b === 'la' && c === 'madrugada') return { mer: 'madrugada', n: 3 };
  if (a === 'de' && b === 'la' && c === 'manana') return { mer: 'manana', n: 3 };
  if (a === 'de' && b === 'la' && c === 'tarde') return { mer: 'tarde', n: 3 };
  if (a === 'de' && b === 'la' && c === 'noche') return { mer: 'noche', n: 3 };
  if (a === 'del' && b === 'mediodia') return { mer: 'mediodia', n: 2 };
  if (a === 'de' && b === 'la' && c === 'mediodia') return { mer: 'mediodia', n: 3 };
  if (a === 'am') return { mer: 'am', n: 1 };
  if (a === 'pm') return { mer: 'pm', n: 1 };
  return null;
}

export function meridianoEn(tokens: string[], i: number): { mer: Meridiano; n: number } | null {
  const a = tokens[i];
  const b = tokens[i + 1];
  const c = tokens[i + 2];
  if (a === 'in' && b === 'the' && c === 'morning') return { mer: 'morning', n: 3 };
  if (a === 'in' && b === 'the' && c === 'afternoon') return { mer: 'afternoon', n: 3 };
  if (a === 'in' && b === 'the' && c === 'evening') return { mer: 'evening', n: 3 };
  if (a === 'at' && b === 'night') return { mer: 'night', n: 2 };
  if (a === 'in' && b === 'the' && c === 'night') return { mer: 'night', n: 3 };
  if (a === 'noon') return { mer: 'noon', n: 1 };
  if (a === 'midnight') return { mer: 'midnight', n: 1 };
  if (a === 'am') return { mer: 'am', n: 1 };
  if (a === 'pm') return { mer: 'pm', n: 1 };
  return null;
}

function horaValida(hora12: number, mer: Meridiano): boolean {
  const r = RANGO[mer];
  if (hora12 === 12 && r.doce) return true;
  return hora12 >= r.min && hora12 <= r.max;
}

/**
 * Pasa una hora hablada 0–23 + meridiano a hora 0–23.
 * Horas 0 y 13–23 solo entran sin meridiano AM/PM ni natural de 12 h.
 */
export function aplicarMeridiano(hora: number, mer: Meridiano | null): number | null {
  if (mer === null) {
    if (hora >= 0 && hora <= 23) return hora;
    return null;
  }

  if (mer === 'noon') return hora === 12 ? 12 : null;
  if (mer === 'midnight') return hora === 12 ? 0 : null;
  if (mer === 'mediodia') return hora === 12 ? 12 : null;

  if (hora < 1 || hora > 12) return null;
  if (!horaValida(hora, mer)) return null;

  if (mer === 'am' || mer === 'madrugada' || mer === 'manana' || mer === 'morning') {
    return hora === 12 ? 0 : hora;
  }
  if (mer === 'pm' || mer === 'tarde' || mer === 'afternoon') {
    return hora === 12 ? 12 : hora + 12;
  }
  if (mer === 'noche' || mer === 'evening' || mer === 'night') {
    return hora === 12 ? 0 : hora + 12;
  }
  return null;
}

/** `true` si la hora digital `HH` es 24 h inequívoca (no admite AM/PM). */
export function esHora24Inequivoca(hh: string): boolean {
  if (!/^\d{2}$/u.test(hh)) return false;
  const h = Number(hh);
  return (h >= 0 && h <= 9) || (h >= 13 && h <= 23);
}

/** Hora 0 o 13–23: forma de 24 h, no necesita meridiano. */
export function esValor24Inequivoco(hora: number): boolean {
  return hora === 0 || (hora >= 13 && hora <= 23);
}
