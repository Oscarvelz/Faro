/**
 * Lector de importes de interés dictados.
 *
 * Recibe una frase y un idioma. Si hay una sola cantidad positiva con moneda
 * inequívoca y la palabra de interés del idioma pedido, devuelve
 * `{ sujeto, cantidad, moneda }`. Tasas, `$` desnudo, `pesos` sin país,
 * cero, negativos, rangos o dato incompleto → `null`.
 */

import { aNumero } from './decimal.ts';
import { hayInteresNoFinanciero, ARTICULOS_SUELTOS, RESIDUO } from './marcas.ts';
import {
  RELLENO_MONTO_EN,
  RELLENO_MONTO_ES,
  esPalabraInteresMonto,
  hayCargoAjeno,
  hayInteresExplicito,
  hayLenguaAjenaMonto,
  hayRangoOConjuncion,
  haySinIntereses,
  hayTasaOPorcentaje,
  marcarPeriodoCobro,
} from './marcasMonto.ts';
import {
  consumirMoneda,
  hayMonedaAjena,
  hayMonedaAmbigua,
  haySimboloAmbiguo,
} from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena } from './numeros.ts';
import { esPronombre, normalizarSujeto, recortarColgantesFinales } from './sujetos.ts';
import type { Idioma, LecturaInteresMonto } from './tipos.ts';

export type { Idioma, LecturaInteresMonto } from './tipos.ts';

type MontoHallado = {
  cantidad: number;
  moneda: string;
  inicio: number;
  fin: number;
};

const ARTICULO_NUMERO = new Set(['a', 'un', 'una', 'one']);
const NEGATIVO = new Set(['-', 'menos', 'minus', 'negative']);

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function marcarRango(usados: Set<number>, desde: number, hasta: number): void {
  for (let i = desde; i < hasta; i++) usados.add(i);
}

function negativoAntes(tokens: string[], i: number): boolean {
  if (i <= 0) return false;
  return NEGATIVO.has(tokens[i - 1]!);
}

function hallarMontos(
  tokens: string[],
  idioma: Idioma,
): { ok: true; montos: MontoHallado[]; usados: Set<number> } | { ok: false } {
  const montos: MontoHallado[] = [];
  const usados = new Set<number>();
  let i = 0;

  while (i < tokens.length) {
    if (usados.has(i)) {
      i += 1;
      continue;
    }

    const monDelante = consumirMoneda(tokens, i, idioma);
    if (monDelante.ok) {
      const num = consumirNumero(tokens, i + monDelante.n, idioma);
      if (num !== null) {
        if (negativoAntes(tokens, i)) return { ok: false };
        const cantidad = aNumero(num.valor);
        if (!Number.isFinite(cantidad)) return { ok: false };
        const inicio = i;
        const fin = i + monDelante.n + num.n;
        montos.push({ cantidad, moneda: monDelante.codigo, inicio, fin });
        marcarRango(usados, inicio, fin);
        i = fin;
        continue;
      }
      i += monDelante.n;
      continue;
    }
    if (monDelante.razon === 'ambigua' || monDelante.razon === 'ajena') return { ok: false };

    const num = consumirNumero(tokens, i, idioma);
    if (num !== null) {
      let j = i + num.n;
      if (idioma === 'es' && tokens[j] === 'de') j += 1;
      const monDetras = consumirMoneda(tokens, j, idioma);
      if (monDetras.ok) {
        if (negativoAntes(tokens, i)) return { ok: false };
        const cantidad = aNumero(num.valor);
        if (!Number.isFinite(cantidad)) return { ok: false };
        const inicio = i;
        const fin = j + monDetras.n;
        montos.push({ cantidad, moneda: monDetras.codigo, inicio, fin });
        marcarRango(usados, inicio, fin);
        if (idioma === 'es' && tokens[i + num.n] === 'de') usados.add(i + num.n);
        i = fin;
        continue;
      }
      if (monDetras.razon === 'ambigua' || monDetras.razon === 'ajena') return { ok: false };

      const cabeza = tokens[i]!;
      if (num.n === 1 && ARTICULO_NUMERO.has(cabeza)) {
        i += 1;
        continue;
      }
      return { ok: false };
    }

    i += 1;
  }

  return { ok: true, montos, usados };
}

function extraerSujeto(
  tokens: string[],
  idioma: Idioma,
  usados: Set<number>,
): { ok: true; sujeto: string | null } | { ok: false } {
  const relleno = idioma === 'es' ? RELLENO_MONTO_ES : RELLENO_MONTO_EN;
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
    if (esPalabraInteresMonto(t, idioma)) {
      usados.add(i);
      if (i > 0 && (tokens[i - 1] === 'el' || tokens[i - 1] === 'la' || tokens[i - 1] === 'los' || tokens[i - 1] === 'the')) {
        usados.add(i - 1);
      }
      if (i > 0 && (tokens[i - 1] === 'de' || tokens[i - 1] === 'of' || tokens[i - 1] === 'del' || tokens[i - 1] === 'in')) {
        usados.add(i - 1);
      }
      if (tokens[i + 1] === 'de' || tokens[i + 1] === 'of' || tokens[i + 1] === 'del') {
        usados.add(i + 1);
      }
    }
  }
}

/**
 * Lee un importe de interés dictado.
 * Hace falta la palabra de interés del idioma, una cantidad `> 0` y una moneda inequívoca.
 */
export function leerInteresMonto(frase: string, idioma: Idioma): LecturaInteresMonto | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;

  if (hayLenguaAjenaMonto(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayMonedaAjena(tokens, idioma)) return null;
  if (hayInteresNoFinanciero(tokens) || haySinIntereses(tokens)) return null;
  if (hayCargoAjeno(tokens, idioma)) return null;
  if (hayTasaOPorcentaje(tokens, idioma)) return null;
  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayRangoOConjuncion(tokens)) return null;
  if (tokens.includes('-') || tokens.some((t) => t.startsWith('-'))) return null;
  if (!hayInteresExplicito(tokens, idioma)) return null;

  const hallados = hallarMontos(tokens, idioma);
  if (!hallados.ok) return null;
  if (hallados.montos.length !== 1) return null;

  const monto = hallados.montos[0]!;
  if (!(monto.cantidad > 0)) return null;

  const usados = new Set<number>(hallados.usados);
  for (const i of marcarPeriodoCobro(tokens, idioma)) usados.add(i);
  marcarContexto(tokens, idioma, usados);

  if (monto.inicio > 0) {
    const prev = tokens[monto.inicio - 1]!;
    if (NEGATIVO.has(prev)) return null;
    if (
      prev === 'el' || prev === 'la' || prev === 'los' || prev === 'las' ||
      prev === 'un' || prev === 'una' || prev === 'the' || prev === 'a' || prev === 'an'
    ) {
      usados.add(monto.inicio - 1);
    }
  }

  const sujeto = extraerSujeto(tokens, idioma, usados);
  if (!sujeto.ok) return null;

  return { sujeto: sujeto.sujeto, cantidad: monto.cantidad, moneda: monto.moneda };
}
