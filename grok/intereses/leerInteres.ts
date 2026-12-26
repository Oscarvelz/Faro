/**
 * Lector de tasas de interés dictadas.
 *
 * Recibe una frase y un idioma. Si hay una sola tasa con marca de tanto
 * (`%`, `por ciento`, `percent`, …) y contexto de interés, tasa o periodo,
 * devuelve `{ sujeto, tasa, periodo }`. Cercas del censo, duda o dato
 * incompleto → `null`. Nunca divide entre 100 ni convierte mes ↔ año.
 */

import { aNumero } from './decimal.ts';
import {
  RELLENO_EN,
  RELLENO_ES,
  ARTICULOS_SUELTOS,
  RESIDUO,
  esPalabraDeInteres,
  esVerboDeCobro,
  hallarMarcasPorcentaje,
  hallarPeriodo,
  hayContextoDeTasa,
  hayInteresNoFinanciero,
  hayLenguaAjena,
  hayMoneda,
  hayPorcentajeAjeno,
  hayRangoOConjuncionDeTasas,
} from './marcas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena } from './numeros.ts';
import { esPronombre, normalizarSujeto, recortarColgantesFinales } from './sujetos.ts';
import type { Idioma, LecturaInteres } from './tipos.ts';

export type { Idioma, LecturaInteres, PeriodoInteres } from './tipos.ts';

type TasaHallada = { tasa: number; inicio: number; fin: number; negativo: boolean };

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function hallarTasaAntesDeMarca(
  tokens: string[],
  marcaInicio: number,
  idioma: Idioma,
): TasaHallada | null {
  let mejor: TasaHallada | null = null;
  for (let j = 0; j < marcaInicio; j++) {
    const num = consumirNumero(tokens, j, idioma);
    if (num === null) continue;
    if (j + num.n !== marcaInicio) continue;
    const tasa = aNumero(num.valor);
    if (!Number.isFinite(tasa)) continue;
    const prev = j > 0 ? tokens[j - 1] : undefined;
    const negativo = prev === '-' || prev === 'menos' || prev === 'negative' || prev === 'minus';
    const candidato: TasaHallada = { tasa, inicio: j, fin: marcaInicio, negativo };
    if (mejor === null || candidato.inicio < mejor.inicio) mejor = candidato;
  }
  return mejor;
}

function extraerSujeto(
  tokens: string[],
  idioma: Idioma,
  usados: Set<number>,
): { ok: true; sujeto: string | null } | { ok: false } {
  const relleno = idioma === 'es' ? RELLENO_ES : RELLENO_EN;
  const resto: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (usados.has(i)) continue;
    const t = tokens[i]!;
    if (relleno.has(t)) continue;
    if (t === '%' || t === '/') continue;
    if (RESIDUO.has(t)) return { ok: false };
    resto.push(t);
  }

  const limpio = recortarColgantesFinales(resto, idioma);
  if (limpio.length === 0) return { ok: true, sujeto: null };
  if (limpio.every((t) => esPronombre(t) || ARTICULOS_SUELTOS.has(t))) {
    return { ok: true, sujeto: null };
  }

  const sujeto = normalizarSujeto(limpio, idioma);
  if (sujeto === null) return { ok: false };
  return { ok: true, sujeto };
}

function marcarContexto(tokens: string[], idioma: Idioma, usados: Set<number>): void {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (esPalabraDeInteres(t, idioma) || esVerboDeCobro(t, idioma)) {
      usados.add(i);
      if (i > 0 && (tokens[i - 1] === 'el' || tokens[i - 1] === 'la' || tokens[i - 1] === 'los' || tokens[i - 1] === 'the')) {
        usados.add(i - 1);
      }
      if (i > 0 && (tokens[i - 1] === 'de' || tokens[i - 1] === 'of' || tokens[i - 1] === 'del')) {
        usados.add(i - 1);
      }
      if (tokens[i + 1] === 'de' || tokens[i + 1] === 'of' || tokens[i + 1] === 'del') {
        usados.add(i + 1);
      }
    }
    if ((t === 'de' || t === 'of' || t === 'del' || t === 'al' || t === 'at') && i + 1 < tokens.length) {
      const sig = tokens[i + 1]!;
      if (sig === '%' || /^[0-9.,]+$/u.test(sig) || esPalabraDeInteres(sig, idioma)) {
        usados.add(i);
      }
    }
  }
}

/**
 * Lee una tasa de interés dictada.
 * Hace falta la cifra con su marca de tanto. Un número sin esa marca → `null`.
 */
export function leerInteres(frase: string, idioma: Idioma): LecturaInteres | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;

  if (hayLenguaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayInteresNoFinanciero(tokens)) return null;
  if (hayPorcentajeAjeno(tokens, idioma)) return null;
  if (hayMoneda(tokens)) return null;
  if (hayRangoOConjuncionDeTasas(tokens)) return null;
  if (tokens.includes('-') || tokens.some((t) => t.startsWith('-'))) return null;

  const periodo = hallarPeriodo(tokens, idioma);
  if (periodo.noSoportado || periodo.contradictorio) return null;

  const marcas = hallarMarcasPorcentaje(tokens, idioma);
  if (marcas.length !== 1) return null;

  const marca = marcas[0]!;
  const hallada = hallarTasaAntesDeMarca(tokens, marca.inicio, idioma);
  if (hallada === null) return null;
  if (hallada.negativo || hallada.tasa < 0) return null;

  if (!hayContextoDeTasa(tokens, idioma, periodo)) return null;

  const usados = new Set<number>(periodo.usados);
  for (let i = hallada.inicio; i < marca.fin; i++) usados.add(i);
  if (hallada.inicio > 0) {
    const prev = tokens[hallada.inicio - 1]!;
    if (
      prev === 'al' || prev === 'at' || prev === 'del' ||
      prev === 'el' || prev === 'la' || prev === 'los' || prev === 'las' ||
      prev === 'un' || prev === 'una' || prev === 'the' || prev === 'a' || prev === 'an'
    ) {
      usados.add(hallada.inicio - 1);
    }
  }
  marcarContexto(tokens, idioma, usados);

  const sujeto = extraerSujeto(tokens, idioma, usados);
  if (!sujeto.ok) return null;

  return { sujeto: sujeto.sujeto, tasa: hallada.tasa, periodo: periodo.periodo };
}
