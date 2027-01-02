/**
 * Lector de duraciones dictadas.
 *
 * Recibe un fragmento y un idioma. Si el fragmento entero es una sola
 * duración limpia (con envoltorio opcional), devuelve `{ cantidad, unidad }`.
 * Si hay duda, basura, cruce de lengua o dos lecturas, devuelve `null`.
 * Nunca convierte unidades ni extrae una duración de dentro de una oración.
 */

import { decimalCruzado, esCantidadEnteraPositiva, leerNumero } from './numeros.ts';
import { normalizarFragmento, partirPalabras } from './normalizar.ts';
import type { Idioma, ResultadoDuracion, UnidadDuracion } from './tipos.ts';
import { articuloEn, mitadEs, unidadDe } from './unidades.ts';

export type { Idioma, ResultadoDuracion, UnidadDuracion } from './tipos.ts';

const ENVOLTORIOS_ES = new Set(['por', 'durante', 'en']);
const ENVOLTORIOS_EN = new Set(['for', 'during', 'in']);

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function armar(cantidad: number, unidad: UnidadDuracion): ResultadoDuracion | null {
  if (!(cantidad > 0) || !Number.isFinite(cantidad)) return null;
  return { cantidad, unidad };
}

function pelarEnvoltorio(
  tokens: string[],
  idioma: Idioma,
): { nucleo: string[]; conEnvoltorio: boolean } | null {
  if (tokens.length === 0) return null;
  const tabla = idioma === 'es' ? ENVOLTORIOS_ES : ENVOLTORIOS_EN;
  if (tabla.has(tokens[0]!)) {
    if (tokens.length === 1) return null;
    return { nucleo: tokens.slice(1), conEnvoltorio: true };
  }
  return { nucleo: tokens, conEnvoltorio: false };
}

function hayDecimalCruzado(tokens: string[], idioma: Idioma): boolean {
  return tokens.some((t) => decimalCruzado(t, idioma));
}

function cuartoDeHoraEs(tokens: string[]): ResultadoDuracion | null {
  // un cuarto de hora / cuarto de hora
  if (
    (tokens.length === 4 &&
      tokens[0] === 'un' &&
      tokens[1] === 'cuarto' &&
      tokens[2] === 'de' &&
      tokens[3] === 'hora') ||
    (tokens.length === 3 && tokens[0] === 'cuarto' && tokens[1] === 'de' && tokens[2] === 'hora')
  ) {
    return armar(0.25, 'horas');
  }
  // tres cuartos de hora
  if (
    tokens.length === 4 &&
    tokens[0] === 'tres' &&
    tokens[1] === 'cuartos' &&
    tokens[2] === 'de' &&
    tokens[3] === 'hora'
  ) {
    return armar(0.75, 'horas');
  }
  return null;
}

function cuartoDeHoraEn(tokens: string[]): ResultadoDuracion | null {
  // a quarter of an hour / quarter of an hour / quarter of a hour
  const ofHour = (i: number): boolean =>
    tokens[i] === 'of' &&
    (tokens[i + 1] === 'an' || tokens[i + 1] === 'a') &&
    tokens[i + 2] === 'hour' &&
    i + 3 === tokens.length;

  if (tokens[0] === 'a' && tokens[1] === 'quarter' && ofHour(2)) {
    return armar(0.25, 'horas');
  }
  if (tokens[0] === 'quarter' && ofHour(1)) {
    return armar(0.25, 'horas');
  }
  if (tokens[0] === 'three' && tokens[1] === 'quarters' && ofHour(2)) {
    return armar(0.75, 'horas');
  }
  return null;
}

function mediaUnidadEs(tokens: string[]): ResultadoDuracion | null {
  if (tokens.length !== 2) return null;
  const uni = unidadDe(tokens[1]!, 'es');
  if (uni === null) return null;
  if (!mitadEs(tokens[0]!, uni.genero)) return null;
  return armar(0.5, uni.unidad);
}

function mediaUnidadEn(tokens: string[]): ResultadoDuracion | null {
  // half hour / half an hour / half a day / a half hour / a half day
  if (tokens.length === 2 && tokens[0] === 'half') {
    const uni = unidadDe(tokens[1]!, 'en');
    if (uni === null) return null;
    return armar(0.5, uni.unidad);
  }
  if (tokens.length === 3 && tokens[0] === 'half' && articuloEn(tokens[1]!)) {
    const uni = unidadDe(tokens[2]!, 'en');
    if (uni === null) return null;
    return armar(0.5, uni.unidad);
  }
  if (tokens.length === 3 && tokens[0] === 'a' && tokens[1] === 'half') {
    const uni = unidadDe(tokens[2]!, 'en');
    if (uni === null) return null;
    return armar(0.5, uni.unidad);
  }
  return null;
}

/**
 * `hora y media`, `un día y medio`, `dos horas y media`.
 * La cantidad, si aparece, tiene que ser un entero positivo.
 */
function unidadYMediaEs(tokens: string[]): ResultadoDuracion | null {
  if (tokens.length < 3) return null;
  if (tokens[tokens.length - 2] !== 'y') return null;
  const mitad = tokens[tokens.length - 1]!;
  const uniTok = tokens[tokens.length - 3]!;
  const uni = unidadDe(uniTok, 'es');
  if (uni === null) return null;
  if (!mitadEs(mitad, uni.genero)) return null;

  const cabeza = tokens.slice(0, tokens.length - 3);
  if (cabeza.length === 0) return armar(1.5, uni.unidad);

  const num = leerNumero(cabeza, 0, 'es');
  if (num === null || num.n !== cabeza.length) return null;
  if (!esCantidadEnteraPositiva(num.valor)) return null;
  return armar(num.valor + 0.5, uni.unidad);
}

/**
 * `an hour and a half`, `two hours and a half`,
 * `one and a half hours`, `two and a half hours`.
 */
function unidadYMediaEn(tokens: string[]): ResultadoDuracion | null {
  // ... and a half
  if (
    tokens.length >= 4 &&
    tokens[tokens.length - 3] === 'and' &&
    tokens[tokens.length - 2] === 'a' &&
    tokens[tokens.length - 1] === 'half'
  ) {
    const uniTok = tokens[tokens.length - 4]!;
    const uni = unidadDe(uniTok, 'en');
    if (uni === null) return null;
    const cabeza = tokens.slice(0, tokens.length - 4);
    if (cabeza.length === 0) return armar(1.5, uni.unidad);
    const num = leerNumero(cabeza, 0, 'en');
    if (num === null || num.n !== cabeza.length) return null;
    if (!esCantidadEnteraPositiva(num.valor)) return null;
    return armar(num.valor + 0.5, uni.unidad);
  }

  // ... and a half <unidad>
  if (
    tokens.length >= 5 &&
    tokens[tokens.length - 4] === 'and' &&
    tokens[tokens.length - 3] === 'a' &&
    tokens[tokens.length - 2] === 'half'
  ) {
    const uni = unidadDe(tokens[tokens.length - 1]!, 'en');
    if (uni === null) return null;
    const cabeza = tokens.slice(0, tokens.length - 4);
    if (cabeza.length === 0) return null;
    const num = leerNumero(cabeza, 0, 'en');
    if (num === null || num.n !== cabeza.length) return null;
    if (!esCantidadEnteraPositiva(num.valor)) return null;
    return armar(num.valor + 0.5, uni.unidad);
  }

  return null;
}

function cantidadYUnidad(tokens: string[], idioma: Idioma): ResultadoDuracion | null {
  if (tokens.length < 2) return null;
  const uni = unidadDe(tokens[tokens.length - 1]!, idioma);
  if (uni === null) return null;
  const cabeza = tokens.slice(0, tokens.length - 1);
  const num = leerNumero(cabeza, 0, idioma);
  if (num === null || num.n !== cabeza.length) return null;
  return armar(num.valor, uni.unidad);
}

function leerNucleo(tokens: string[], idioma: Idioma): ResultadoDuracion | null {
  if (tokens.length === 0) return null;
  if (hayDecimalCruzado(tokens, idioma)) return null;

  if (idioma === 'es') {
    return (
      cuartoDeHoraEs(tokens) ??
      mediaUnidadEs(tokens) ??
      unidadYMediaEs(tokens) ??
      cantidadYUnidad(tokens, 'es')
    );
  }
  return (
    cuartoDeHoraEn(tokens) ??
    mediaUnidadEn(tokens) ??
    unidadYMediaEn(tokens) ??
    cantidadYUnidad(tokens, 'en')
  );
}

function esUnMesDesnudo(resultado: ResultadoDuracion, conEnvoltorio: boolean): boolean {
  return !conEnvoltorio && resultado.unidad === 'meses' && resultado.cantidad === 1;
}

/**
 * Lee una duración dictada.
 * El fragmento entero tiene que ser una sola duración (más envoltorio opcional).
 */
export function leerDuracion(fragmento: string, idioma: Idioma): ResultadoDuracion | null {
  if (!esIdioma(idioma)) return null;
  if (typeof fragmento !== 'string') return null;

  const norm = normalizarFragmento(fragmento);
  if (norm.length === 0) return null;

  const tokens = partirPalabras(norm);
  const pelado = pelarEnvoltorio(tokens, idioma);
  if (pelado === null) return null;

  const leido = leerNucleo(pelado.nucleo, idioma);
  if (leido === null) return null;
  if (esUnMesDesnudo(leido, pelado.conEnvoltorio)) return null;
  return leido;
}
