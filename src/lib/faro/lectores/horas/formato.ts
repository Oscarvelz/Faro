import type { Reloj, ResultadoHora } from './tipos.ts';

/** Formatea un reloj válido como `HH:MM`. Fuera de `00:00`–`23:59` devuelve `null`. */
export function formatear(reloj: Reloj): ResultadoHora | null {
  const { horas, minutos } = reloj;
  if (!Number.isInteger(horas) || !Number.isInteger(minutos)) return null;
  if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) return null;
  const hh = horas < 10 ? `0${horas}` : String(horas);
  const mm = minutos < 10 ? `0${minutos}` : String(minutos);
  return { hora: `${hh}:${mm}` };
}

/** Resta `minutos` a un reloj de 24 h, con vuelco a `23:xx` si cruza medianoche. */
export function restarMinutos(reloj: Reloj, minutos: number): Reloj | null {
  if (!Number.isInteger(minutos) || minutos < 1 || minutos > 59) return null;
  let total = reloj.horas * 60 + reloj.minutos - minutos;
  if (total < 0) total += 24 * 60;
  return { horas: Math.floor(total / 60), minutos: total % 60 };
}

export function reloj(horas: number, minutos: number): Reloj | null {
  if (!Number.isInteger(horas) || !Number.isInteger(minutos)) return null;
  if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) return null;
  return { horas, minutos };
}
