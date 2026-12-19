/**
 * Lector de frecuencias dictadas.
 *
 * Recibe un fragmento y un idioma. Si el fragmento entero es una sola
 * frecuencia limpia, devuelve intervalo, veces, semanal o mensual.
 * Si hay duda, basura, cruce de lengua o dos lecturas, devuelve `null`.
 * Nunca extrae una frecuencia de dentro de una oración.
 */

import { diaSemanaEn, diaSemanaEs, esDiaMensualUniversal, leerDiaMes } from './dias.ts';
import { esEnteroPositivo, esCantidadInvalida, leerNumero } from './numeros.ts';
import { normalizarFragmento, partirPalabras } from './normalizar.ts';
import type { Idioma, ResultadoFrecuencia, UnidadFrecuencia } from './tipos.ts';
import { articuloTodosEs, unidadDe } from './unidades.ts';

export type { Idioma, ResultadoFrecuencia, UnidadFrecuencia } from './tipos.ts';

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function intervalo(cantidad: number, unidad: UnidadFrecuencia): ResultadoFrecuencia | null {
  if (!esEnteroPositivo(cantidad)) return null;
  return { tipo: 'intervalo', cantidad, unidad };
}

function veces(n: number, unidad: UnidadFrecuencia): ResultadoFrecuencia | null {
  if (!esEnteroPositivo(n)) return null;
  return { tipo: 'veces', veces: n, unidad };
}

function mensual(dia: number): ResultadoFrecuencia | null {
  if (!esDiaMensualUniversal(dia)) return null;
  return { tipo: 'mensual', dia };
}

function semanal(dias: number[]): ResultadoFrecuencia | null {
  if (dias.length === 0) return null;
  const vistos = new Set<number>();
  for (const d of dias) {
    if (!Number.isInteger(d) || d < 1 || d > 7) return null;
    if (vistos.has(d)) return null;
    vistos.add(d);
  }
  return { tipo: 'semanal', dias: [...dias].sort((a, b) => a - b) };
}

function hayCantidadInvalida(tokens: string[]): boolean {
  return tokens.some((t) => esCantidadInvalida(t));
}

const ASENTADAS_ES: Record<string, ResultadoFrecuencia> = {
  diario: { tipo: 'intervalo', cantidad: 1, unidad: 'dias' },
  diaria: { tipo: 'intervalo', cantidad: 1, unidad: 'dias' },
  diariamente: { tipo: 'intervalo', cantidad: 1, unidad: 'dias' },
  semanal: { tipo: 'intervalo', cantidad: 1, unidad: 'semanas' },
  semanalmente: { tipo: 'intervalo', cantidad: 1, unidad: 'semanas' },
  quincenal: { tipo: 'intervalo', cantidad: 2, unidad: 'semanas' },
  quincenalmente: { tipo: 'intervalo', cantidad: 2, unidad: 'semanas' },
  mensual: { tipo: 'intervalo', cantidad: 1, unidad: 'meses' },
  mensualmente: { tipo: 'intervalo', cantidad: 1, unidad: 'meses' },
  anual: { tipo: 'intervalo', cantidad: 1, unidad: 'anos' },
  anualmente: { tipo: 'intervalo', cantidad: 1, unidad: 'anos' },
};

const ASENTADAS_EN: Record<string, ResultadoFrecuencia> = {
  daily: { tipo: 'intervalo', cantidad: 1, unidad: 'dias' },
  weekly: { tipo: 'intervalo', cantidad: 1, unidad: 'semanas' },
  biweekly: { tipo: 'intervalo', cantidad: 2, unidad: 'semanas' },
  monthly: { tipo: 'intervalo', cantidad: 1, unidad: 'meses' },
  yearly: { tipo: 'intervalo', cantidad: 1, unidad: 'anos' },
  annually: { tipo: 'intervalo', cantidad: 1, unidad: 'anos' },
};

function leerAsentada(tokens: string[], idioma: Idioma): ResultadoFrecuencia | null {
  if (idioma === 'es') {
    if (tokens.length === 2 && tokens[0] === 'a' && tokens[1] === 'diario') {
      return { tipo: 'intervalo', cantidad: 1, unidad: 'dias' };
    }
    if (tokens.length === 1 && tokens[0]! in ASENTADAS_ES) return ASENTADAS_ES[tokens[0]!]!;
    return null;
  }
  if (tokens.length === 1 && tokens[0]! in ASENTADAS_EN) return ASENTADAS_EN[tokens[0]!]!;
  return null;
}

function leerIntervaloEs(tokens: string[]): ResultadoFrecuencia | null {
  if (tokens.length === 0) return null;

  // todos los días / todas las semanas / todos los meses / todos los años
  if (tokens.length === 3 && (tokens[0] === 'todos' || tokens[0] === 'todas')) {
    const uni = unidadDe(tokens[2]!, 'es');
    if (uni === null) return null;
    const art = articuloTodosEs(tokens[2]!);
    if (art === null) return null;
    const [a, b] = art.split(' ');
    if (tokens[0] !== a || tokens[1] !== b) return null;
    return intervalo(1, uni);
  }

  if (tokens[0] !== 'cada') return null;

  // cada día / cada semana / cada mes / cada año
  if (tokens.length === 2) {
    const uni = unidadDe(tokens[1]!, 'es');
    if (uni === null) return null;
    return intervalo(1, uni);
  }

  // cada dos días / cada 2 semanas / cada tres meses
  const num = leerNumero(tokens, 1, 'es');
  if (num === null) return null;
  if (1 + num.n + 1 !== tokens.length) return null;
  const uni = unidadDe(tokens[1 + num.n]!, 'es');
  if (uni === null) return null;
  return intervalo(num.valor, uni);
}

function leerIntervaloEn(tokens: string[]): ResultadoFrecuencia | null {
  if (tokens[0] !== 'every') return null;

  // every day / every week / every month / every year
  if (tokens.length === 2) {
    const uni = unidadDe(tokens[1]!, 'en');
    if (uni === null) return null;
    return intervalo(1, uni);
  }

  // every other day / week / month / year
  if (tokens.length === 3 && tokens[1] === 'other') {
    const uni = unidadDe(tokens[2]!, 'en');
    if (uni === null) return null;
    return intervalo(2, uni);
  }

  const num = leerNumero(tokens, 1, 'en');
  if (num === null) return null;
  if (1 + num.n + 1 !== tokens.length) return null;
  const uni = unidadDe(tokens[1 + num.n]!, 'en');
  if (uni === null) return null;
  return intervalo(num.valor, uni);
}

function prepPeriodoEs(tokens: string[], i: number): { unidad: UnidadFrecuencia; n: number } | null {
  if (i >= tokens.length) return null;
  // al día / al mes / al año
  if (tokens[i] === 'al' && tokens[i + 1] !== undefined) {
    const uni = unidadDe(tokens[i + 1]!, 'es');
    if (uni === 'dias' || uni === 'meses' || uni === 'anos') return { unidad: uni, n: 2 };
    return null;
  }
  // a la semana
  if (tokens[i] === 'a' && tokens[i + 1] === 'la' && tokens[i + 2] !== undefined) {
    const uni = unidadDe(tokens[i + 2]!, 'es');
    if (uni === 'semanas') return { unidad: uni, n: 3 };
    return null;
  }
  // por día / por semana / por mes / por año
  if (tokens[i] === 'por' && tokens[i + 1] !== undefined) {
    const uni = unidadDe(tokens[i + 1]!, 'es');
    if (uni === null) return null;
    return { unidad: uni, n: 2 };
  }
  return null;
}

function leerVecesEs(tokens: string[]): ResultadoFrecuencia | null {
  const num = leerNumero(tokens, 0, 'es');
  if (num === null) return null;
  const vez = tokens[num.n];
  if (vez !== 'vez' && vez !== 'veces') return null;
  const prep = prepPeriodoEs(tokens, num.n + 1);
  if (prep === null) return null;
  if (num.n + 1 + prep.n !== tokens.length) return null;
  return veces(num.valor, prep.unidad);
}

function leerVecesEn(tokens: string[]): ResultadoFrecuencia | null {
  let nVeces: number | null = null;
  let i = 0;

  if (tokens[0] === 'once') {
    nVeces = 1;
    i = 1;
  } else if (tokens[0] === 'twice') {
    nVeces = 2;
    i = 1;
  } else {
    const num = leerNumero(tokens, 0, 'en');
    if (num === null) return null;
    const time = tokens[num.n];
    if (time !== 'time' && time !== 'times') return null;
    nVeces = num.valor;
    i = num.n + 1;
  }

  const prep = tokens[i];
  if (prep !== 'a' && prep !== 'per') return null;
  const uniTok = tokens[i + 1];
  if (uniTok === undefined) return null;
  const uni = unidadDe(uniTok, 'en');
  if (uni === null) return null;
  if (i + 2 !== tokens.length) return null;
  return veces(nVeces, uni);
}

function leerListaDiasEs(tokens: string[], i: number): number[] | null {
  const dias: number[] = [];
  let j = i;
  while (j < tokens.length) {
    const d = diaSemanaEs(tokens[j]!);
    if (d === null) return null;
    dias.push(d);
    j += 1;
    if (j >= tokens.length) break;
    if (tokens[j] === 'y') {
      j += 1;
      if (j >= tokens.length) return null;
      continue;
    }
    // lista por comas ya convertidas a espacio: lunes miercoles y viernes
    if (diaSemanaEs(tokens[j]!) !== null) continue;
    return null;
  }
  return dias.length > 0 ? dias : null;
}

function leerListaDiasEn(
  tokens: string[],
  i: number,
  formaExigida: 'singular' | 'plural' | 'cualquiera',
): number[] | null {
  const dias: number[] = [];
  let j = i;
  while (j < tokens.length) {
    const leido = diaSemanaEn(tokens[j]!);
    if (leido === null) return null;
    if (formaExigida !== 'cualquiera' && leido.forma !== formaExigida) return null;
    dias.push(leido.dia);
    j += 1;
    if (j >= tokens.length) break;
    if (tokens[j] === 'and') {
      j += 1;
      if (j >= tokens.length) return null;
      continue;
    }
    if (diaSemanaEn(tokens[j]!) !== null) continue;
    return null;
  }
  return dias.length > 0 ? dias : null;
}

function leerSemanalEs(tokens: string[]): ResultadoFrecuencia | null {
  // cada lunes / cada lunes y jueves
  if (tokens[0] === 'cada' && tokens.length >= 2 && diaSemanaEs(tokens[1]!) !== null) {
    const dias = leerListaDiasEs(tokens, 1);
    return dias === null ? null : semanal(dias);
  }
  // todos los viernes / todos los lunes y miércoles
  if (
    tokens.length >= 3 &&
    tokens[0] === 'todos' &&
    tokens[1] === 'los' &&
    diaSemanaEs(tokens[2]!) !== null
  ) {
    const dias = leerListaDiasEs(tokens, 2);
    return dias === null ? null : semanal(dias);
  }
  // los lunes / los lunes y jueves
  if (tokens[0] === 'los' && tokens.length >= 2 && diaSemanaEs(tokens[1]!) !== null) {
    const dias = leerListaDiasEs(tokens, 1);
    return dias === null ? null : semanal(dias);
  }
  return null;
}

function leerSemanalEn(tokens: string[]): ResultadoFrecuencia | null {
  // every Monday / every Monday and Thursday
  if (tokens[0] === 'every' && tokens.length >= 2 && diaSemanaEn(tokens[1]!) !== null) {
    const dias = leerListaDiasEn(tokens, 1, 'cualquiera');
    return dias === null ? null : semanal(dias);
  }
  // on Mondays / on Mondays and Thursdays  (singular `on Monday` → null)
  if (tokens[0] === 'on' && tokens.length >= 2) {
    const primero = diaSemanaEn(tokens[1]!);
    if (primero === null || primero.forma !== 'plural') return null;
    const dias = leerListaDiasEn(tokens, 1, 'plural');
    return dias === null ? null : semanal(dias);
  }
  // Mondays / Mondays and Thursdays  (singular desnudo → null)
  const primero = diaSemanaEn(tokens[0]!);
  if (primero !== null && primero.forma === 'plural') {
    const dias = leerListaDiasEn(tokens, 0, 'plural');
    return dias === null ? null : semanal(dias);
  }
  return null;
}

function saltarElDiaEs(tokens: string[], i: number): number {
  let j = i;
  if (tokens[j] === 'el') j += 1;
  if (tokens[j] === 'dia') j += 1;
  return j;
}

function leerMensualEs(tokens: string[]): ResultadoFrecuencia | null {
  // [el] [día] DIA de cada mes
  {
    const i = saltarElDiaEs(tokens, 0);
    const dia = leerDiaMes(tokens, i, 'es');
    if (
      dia !== null &&
      tokens[i + dia.n] === 'de' &&
      tokens[i + dia.n + 1] === 'cada' &&
      tokens[i + dia.n + 2] === 'mes' &&
      i + dia.n + 3 === tokens.length
    ) {
      return mensual(dia.dia);
    }
  }

  // todos los meses [el] [día] DIA
  if (tokens[0] === 'todos' && tokens[1] === 'los' && tokens[2] === 'meses') {
    const i = saltarElDiaEs(tokens, 3);
    const dia = leerDiaMes(tokens, i, 'es');
    if (dia !== null && i + dia.n === tokens.length) return mensual(dia.dia);
  }

  // cada mes [el] [día] DIA
  if (tokens[0] === 'cada' && tokens[1] === 'mes') {
    const i = saltarElDiaEs(tokens, 2);
    if (i === 2) return null;
    const dia = leerDiaMes(tokens, i, 'es');
    if (dia !== null && i + dia.n === tokens.length) return mensual(dia.dia);
  }

  return null;
}

function saltarOnTheEn(tokens: string[], i: number): number {
  let j = i;
  if (tokens[j] === 'on') j += 1;
  if (tokens[j] === 'the') j += 1;
  return j;
}

function leerMensualEn(tokens: string[]): ResultadoFrecuencia | null {
  // [on] [the] DIA of every|each month
  {
    const i = saltarOnTheEn(tokens, 0);
    const dia = leerDiaMes(tokens, i, 'en');
    if (
      dia !== null &&
      tokens[i + dia.n] === 'of' &&
      (tokens[i + dia.n + 1] === 'every' || tokens[i + dia.n + 1] === 'each') &&
      tokens[i + dia.n + 2] === 'month' &&
      i + dia.n + 3 === tokens.length
    ) {
      return mensual(dia.dia);
    }
  }

  // every|each month on [the] DIA
  if ((tokens[0] === 'every' || tokens[0] === 'each') && tokens[1] === 'month' && tokens[2] === 'on') {
    let i = 3;
    if (tokens[i] === 'the') i += 1;
    const dia = leerDiaMes(tokens, i, 'en');
    if (dia !== null && i + dia.n === tokens.length) return mensual(dia.dia);
  }

  return null;
}

function clave(r: ResultadoFrecuencia): string {
  return JSON.stringify(r);
}

function leerNucleo(tokens: string[], idioma: Idioma): ResultadoFrecuencia | null {
  const candidatos: ResultadoFrecuencia[] = [];
  const push = (r: ResultadoFrecuencia | null): void => {
    if (r !== null) candidatos.push(r);
  };

  push(leerAsentada(tokens, idioma));
  if (idioma === 'es') {
    push(leerVecesEs(tokens));
    push(leerMensualEs(tokens));
    push(leerSemanalEs(tokens));
    push(leerIntervaloEs(tokens));
  } else {
    push(leerVecesEn(tokens));
    push(leerMensualEn(tokens));
    push(leerSemanalEn(tokens));
    push(leerIntervaloEn(tokens));
  }

  if (candidatos.length === 0) return null;
  const primera = candidatos[0]!;
  const k = clave(primera);
  if (candidatos.some((c) => clave(c) !== k)) return null;
  return primera;
}

/**
 * Lee una frecuencia dictada.
 * El fragmento entero tiene que ser una sola frecuencia limpia.
 */
export function leerFrecuencia(fragmento: string, idioma: Idioma): ResultadoFrecuencia | null {
  if (!esIdioma(idioma)) return null;
  if (typeof fragmento !== 'string') return null;

  const norm = normalizarFragmento(fragmento);
  if (norm.length === 0) return null;

  const tokens = partirPalabras(norm);
  if (hayCantidadInvalida(tokens)) return null;

  return leerNucleo(tokens, idioma);
}
