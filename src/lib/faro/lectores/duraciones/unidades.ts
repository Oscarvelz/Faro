import type { Idioma, UnidadLeida } from './tipos.ts';

const UNIDADES_ES: Record<string, UnidadLeida> = {
  minuto: { unidad: 'minutos', genero: 'm' },
  minutos: { unidad: 'minutos', genero: 'm' },
  hora: { unidad: 'horas', genero: 'f' },
  horas: { unidad: 'horas', genero: 'f' },
  dia: { unidad: 'dias', genero: 'm' },
  dias: { unidad: 'dias', genero: 'm' },
  semana: { unidad: 'semanas', genero: 'f' },
  semanas: { unidad: 'semanas', genero: 'f' },
  mes: { unidad: 'meses', genero: 'm' },
  meses: { unidad: 'meses', genero: 'm' },
  ano: { unidad: 'anos', genero: 'm' },
  anos: { unidad: 'anos', genero: 'm' },
};

const UNIDADES_EN: Record<string, UnidadLeida> = {
  minute: { unidad: 'minutos', genero: 'm' },
  minutes: { unidad: 'minutos', genero: 'm' },
  hour: { unidad: 'horas', genero: 'f' },
  hours: { unidad: 'horas', genero: 'f' },
  day: { unidad: 'dias', genero: 'm' },
  days: { unidad: 'dias', genero: 'm' },
  week: { unidad: 'semanas', genero: 'f' },
  weeks: { unidad: 'semanas', genero: 'f' },
  month: { unidad: 'meses', genero: 'm' },
  months: { unidad: 'meses', genero: 'm' },
  year: { unidad: 'anos', genero: 'm' },
  years: { unidad: 'anos', genero: 'm' },
};

export function unidadDe(token: string, idioma: Idioma): UnidadLeida | null {
  const tabla = idioma === 'es' ? UNIDADES_ES : UNIDADES_EN;
  return tabla[token] ?? null;
}

/** `medio`/`media` (es) concuerda con el género de la unidad. */
export function mitadEs(token: string, genero: 'm' | 'f'): boolean {
  return genero === 'f' ? token === 'media' : token === 'medio';
}

export function articuloEn(token: string): boolean {
  return token === 'a' || token === 'an';
}
