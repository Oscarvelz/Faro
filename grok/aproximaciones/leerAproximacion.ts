/**
 * Lector de importes monetarios aproximados dictados.
 *
 * Recibe una frase y un idioma. Si hay marca de aproximación del idioma
 * pegada a un único importe `> 0` con moneda inequívoca, devuelve
 * `{ cantidad, moneda }`. Cifra exacta, rango, hora, duración, tasa,
 * interés, cuota, moneda ambigua o clase del censo → `null`.
 */

import { aNumero } from './decimal.ts';
import {
  hayConteoNoMonetario,
  hayCuotaOPagoPeriodico,
  hayDuracion,
  hayInteresOTasa,
  hayMarcaAjena,
  hayNegativo,
  hayRango,
  hayTiempo,
  marcaPostDesde,
  marcaPreAntes,
} from './marcas.ts';
import {
  consumirMoneda,
  hayMonedaAjena,
  hayMonedaAmbigua,
  haySimboloAmbiguo,
} from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import {
  consumirNumero,
  hayPalabraNumericaAjena,
  hayTokenAmbiguoMiles,
} from './numeros.ts';
import type { Idioma, LecturaAproximacion } from './tipos.ts';

export type { Idioma, LecturaAproximacion } from './tipos.ts';

type HallazgoNumero = {
  inicio: number;
  n: number;
  valor: number;
};

type ClusterMonto = {
  cantidad: number;
  moneda: string;
  inicio: number;
  fin: number;
};

const ARTICULO_NUMERO = new Set(['a', 'un', 'una', 'one']);

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function hallarNumeros(tokens: string[], idioma: Idioma): HallazgoNumero[] | null {
  const out: HallazgoNumero[] = [];
  let i = 0;
  while (i < tokens.length) {
    const num = consumirNumero(tokens, i, idioma);
    if (num !== null) {
      const cabeza = tokens[i]!;
      if (num.n === 1 && ARTICULO_NUMERO.has(cabeza)) {
        const sig = tokens[i + 1];
        const monedaSig = sig !== undefined ? consumirMoneda(tokens, i + 1, idioma) : { ok: false as const, razon: 'ausente' as const };
        const deLuego = (sig === 'de' || sig === 'of') && tokens[i + 2] !== undefined
          ? consumirMoneda(tokens, i + 2, idioma)
          : { ok: false as const, razon: 'ausente' as const };
        if (!monedaSig.ok && !deLuego.ok) {
          i += 1;
          continue;
        }
      }
      const valor = aNumero(num.valor);
      if (!Number.isFinite(valor)) return null;
      out.push({ inicio: i, n: num.n, valor });
      i += num.n;
      continue;
    }
    if (/^[0-9.,]+$/u.test(tokens[i]!)) return null;
    i += 1;
  }
  return out;
}

function saltarDe(tokens: string[], j: number): number {
  if (tokens[j] === 'de' || tokens[j] === 'of') return j + 1;
  return j;
}

function hallarCluster(
  tokens: string[],
  idioma: Idioma,
  numeros: HallazgoNumero[],
): ClusterMonto | null {
  if (numeros.length !== 1) return null;
  const num = numeros[0]!;

  // Moneda delante: USD 50 / US$ 50 / € 50
  const monAntes = buscarMonedaQueTerminaEn(tokens, num.inicio, idioma);
  if (monAntes !== null) {
    return {
      cantidad: num.valor,
      moneda: monAntes.codigo,
      inicio: monAntes.inicio,
      fin: num.inicio + num.n,
    };
  }

  // Moneda detrás: 50 dólares / 50 de dólares / un millón de dólares
  const trasNum = num.inicio + num.n;
  const inicioMon = saltarDe(tokens, trasNum);
  const monDespues = consumirMoneda(tokens, inicioMon, idioma);
  if (!monDespues.ok) return null;

  return {
    cantidad: num.valor,
    moneda: monDespues.codigo,
    inicio: num.inicio,
    fin: inicioMon + monDespues.n,
  };
}

function buscarMonedaQueTerminaEn(
  tokens: string[],
  fin: number,
  idioma: Idioma,
): { codigo: string; inicio: number } | null {
  for (let i = 0; i < fin; i++) {
    const mon = consumirMoneda(tokens, i, idioma);
    if (mon.ok && i + mon.n === fin) {
      return { codigo: mon.codigo, inicio: i };
    }
  }
  return null;
}

function hayOtraMoneda(tokens: string[], idioma: Idioma, cluster: ClusterMonto): boolean {
  for (let i = 0; i < tokens.length; i++) {
    if (i >= cluster.inicio && i < cluster.fin) continue;
    const mon = consumirMoneda(tokens, i, idioma);
    if (mon.ok) return true;
    if (mon.razon === 'ambigua' || mon.razon === 'ajena') return true;
  }
  return false;
}

/**
 * Lee un importe monetario aproximado.
 * Hace falta marca de aproximación del idioma pegada al importe,
 * cantidad `> 0` y moneda inequívoca.
 */
export function leerAproximacion(frase: string, idioma: Idioma): LecturaAproximacion | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;

  if (hayInteresOTasa(tokens)) return null;
  if (hayCuotaOPagoPeriodico(tokens)) return null;
  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayMonedaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayMarcaAjena(tokens, idioma)) return null;
  if (hayRango(tokens)) return null;
  if (hayTiempo(tokens) || hayDuracion(tokens) || hayConteoNoMonetario(tokens)) return null;
  if (hayNegativo(tokens)) return null;
  if (hayTokenAmbiguoMiles(tokens)) return null;

  const numeros = hallarNumeros(tokens, idioma);
  if (numeros === null) return null;
  if (numeros.length !== 1) return null;

  const cluster = hallarCluster(tokens, idioma, numeros);
  if (cluster === null) return null;
  if (!(cluster.cantidad > 0) || !Number.isFinite(cluster.cantidad)) return null;
  if (hayOtraMoneda(tokens, idioma, cluster)) return null;

  const preInicio = marcaPreAntes(tokens, cluster.inicio, idioma);
  const postN = marcaPostDesde(tokens, cluster.fin, idioma);

  if (preInicio === null && postN === null) return null;

  const finNucleo = postN === null ? cluster.fin : cluster.fin + postN;

  // Residuo después del núcleo: no se admite.
  if (finNucleo !== tokens.length) return null;

  // El preámbulo no puede contener otra marca de aproximación suelta.
  if (preInicio !== null) {
    for (let i = 0; i < preInicio; i++) {
      if (marcaPreAntes(tokens, i + 1, idioma) !== null) return null;
      if (marcaPostDesde(tokens, i, idioma) !== null) return null;
    }
  } else {
    for (let i = 0; i < cluster.inicio; i++) {
      if (marcaPreAntes(tokens, i + 1, idioma) !== null) return null;
    }
  }

  return { cantidad: cluster.cantidad, moneda: cluster.moneda };
}
