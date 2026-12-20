/**
 * Días de semana. La salida es siempre el enumerado canónico español,
 * tanto si la frase vino en `es` como en `en`.
 * Copia interna de `grok/diapago/`.
 */

import type { DiaDeSemana, Idioma } from './tipos.ts';

const DIA_ES: Record<string, DiaDeSemana> = {
  lunes: 'lunes',
  martes: 'martes',
  miercoles: 'miércoles',
  jueves: 'jueves',
  viernes: 'viernes',
  sabado: 'sábado',
  sabados: 'sábado',
  domingo: 'domingo',
  domingos: 'domingo',
};

const DIA_EN: Record<string, DiaDeSemana> = {
  monday: 'lunes',
  mondays: 'lunes',
  tuesday: 'martes',
  tuesdays: 'martes',
  wednesday: 'miércoles',
  wednesdays: 'miércoles',
  thursday: 'jueves',
  thursdays: 'jueves',
  friday: 'viernes',
  fridays: 'viernes',
  saturday: 'sábado',
  saturdays: 'sábado',
  sunday: 'domingo',
  sundays: 'domingo',
};

export function diaSemana(token: string, idioma: Idioma): DiaDeSemana | null {
  if (idioma === 'es') return DIA_ES[token] ?? null;
  return DIA_EN[token] ?? null;
}

export function esTokenDiaSemanaEs(token: string): boolean {
  return token in DIA_ES;
}

export function esTokenDiaSemanaEn(token: string): boolean {
  return token in DIA_EN;
}
