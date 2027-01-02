import type { Idioma, UnidadFrecuencia } from './tipos.ts';

const UNIDADES_ES: Record<string, UnidadFrecuencia> = {
  dia: 'dias',
  dias: 'dias',
  semana: 'semanas',
  semanas: 'semanas',
  mes: 'meses',
  meses: 'meses',
  ano: 'anos',
  anos: 'anos',
};

const UNIDADES_EN: Record<string, UnidadFrecuencia> = {
  day: 'dias',
  days: 'dias',
  week: 'semanas',
  weeks: 'semanas',
  month: 'meses',
  months: 'meses',
  year: 'anos',
  years: 'anos',
};

export function unidadDe(token: string, idioma: Idioma): UnidadFrecuencia | null {
  const tabla = idioma === 'es' ? UNIDADES_ES : UNIDADES_EN;
  return tabla[token] ?? null;
}

/** Concordancia de `todos los` / `todas las` con la unidad. */
export function articuloTodosEs(unidadTok: string): 'todos los' | 'todas las' | null {
  const u = unidadDe(unidadTok, 'es');
  if (u === 'semanas') return 'todas las';
  if (u === 'dias' || u === 'meses' || u === 'anos') return 'todos los';
  return null;
}
