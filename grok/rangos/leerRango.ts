/**
 * Lector de rangos dictados, v2: el contrato de la casa.
 *
 * Recibe UN fragmento entero y un idioma. Si el fragmento es
 * un intervalo cerrado o un techo inclusivo, devuelve
 * `{ desde, hasta, moneda }` o `{ hasta, moneda }`, con la
 * moneda en el nombre de la casa (`USD` solo para dólar y
 * dollar; el nombre dicho en minúsculas para las demás) o
 * `null` cuando la frase no nombra moneda. Los extremos
 * pueden ser negativos o cero y un intervalo de un punto
 * vale; el invertido sale `null`. Sin preámbulos: el
 * fragmento entero casa con la forma o sale `null`. Piso
 * solo, desigualdad estricta, cifra exacta, aproximación,
 * tasa, cuota, hora, fecha, duración, moneda en conflicto o
 * clase del censo → `null`.
 */

import { aNumero, comparar } from './decimal.ts';
import {
  hayAlternancia,
  hayAproximacion,
  hayAproximacionAjena,
  hayCuotaOPagoPeriodico,
  hayDesigualdadEstricta,
  hayDuracion,
  hayFecha,
  hayInteresOTasa,
  hayMarcaAjena,
  hayPiso,
  hayTiempo,
  marcaAperturaDesde,
  marcaTechoDesde,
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
  pareceTokenNumerico,
} from './numeros.ts';
import type { Decimal, Idioma, LecturaRango } from './tipos.ts';

export type { Idioma, LecturaRango } from './tipos.ts';

type Cota = {
  valor: Decimal;
  moneda: string | null;
  inicio: number;
  fin: number;
};

const ARTICULO = new Set(['a', 'un', 'una']);
const ESCALA_EN = new Set(['hundred', 'thousand', 'million', 'millions']);
const ESCALA_ARTICULO = new Set(['mil', 'millon', 'millones', 'hundred', 'thousand', 'million', 'millions']);

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function esArticuloSuelto(tokens: string[], i: number, idioma: Idioma): boolean {
  const t = tokens[i];
  if (t === undefined || !ARTICULO.has(t)) return false;
  const sig = tokens[i + 1];
  if (sig !== undefined && ESCALA_ARTICULO.has(sig)) return false;
  if (sig !== undefined && pareceTokenNumerico(sig, idioma)) return false;
  const mon = sig !== undefined ? consumirMoneda(tokens, i + 1, idioma) : { ok: false as const, razon: 'ausente' as const };
  if (mon.ok) return false;
  return true;
}

const ESCALA_ES_RECORTE = new Set(['mil', 'millon', 'millones']);

/**
 * En un intervalo, el conector no continúa el número si lo que
 * sigue abre una nueva escala: `two hundred and three hundred`
 * en inglés, `mil y dos mil` en español. Se recorta la lectura
 * en el conector y vale la cota izquierda sola.
 */
function consumirNumeroCota(tokens: string[], i: number, idioma: Idioma): { valor: Decimal; n: number } | null {
  const full = consumirNumero(tokens, i, idioma);
  if (full === null) return null;

  const conector = idioma === 'en' ? 'and' : 'y';
  const escalas = idioma === 'en' ? ESCALA_EN : ESCALA_ES_RECORTE;

  let corteAt = -1;
  for (let k = 0; k < full.n; k++) {
    if (tokens[i + k] === conector) corteAt = i + k;
  }
  if (corteAt < 0) return full;

  const despues = tokens[i + full.n];
  if (despues === undefined || !escalas.has(despues)) return full;

  let n = 0;
  while (i + n < corteAt) n += 1;
  if (n === 0) return null;
  const izq = consumirNumero(tokens.slice(i, corteAt), 0, idioma);
  if (izq === null || izq.n !== n) return null;
  return izq;
}

function parseCota(
  tokens: string[],
  i: number,
  idioma: Idioma,
  modo: 'intervalo' | 'techo',
): Cota | null {
  if (i >= tokens.length) return null;
  const inicio = i;
  let moneda: string | null = null;

  const monAntes = consumirMoneda(tokens, i, idioma);
  if (monAntes.ok) {
    moneda = monAntes.nombre;
    i += monAntes.n;
  } else if (monAntes.razon === 'ambigua' || monAntes.razon === 'ajena') {
    return null;
  }

  const num = modo === 'intervalo'
    ? consumirNumeroCota(tokens, i, idioma)
    : consumirNumero(tokens, i, idioma);
  if (num === null) return null;
  i += num.n;

  const monDespues = consumirMoneda(tokens, i, idioma);
  if (monDespues.ok) {
    if (moneda !== null && moneda !== monDespues.nombre) return null;
    moneda = monDespues.nombre;
    i += monDespues.n;
  } else if (monDespues.razon === 'ambigua' || monDespues.razon === 'ajena') {
    return null;
  }

  return { valor: num.valor, moneda, inicio, fin: i };
}

function unirMoneda(a: string | null, b: string | null): string | null | 'conflicto' {
  if (a !== null && b !== null && a !== b) return 'conflicto';
  return a ?? b;
}

function cerrarIntervalo(desde: Decimal, hasta: Decimal, moneda: string | null): LecturaRango | null {
  if (comparar(desde, hasta) > 0) return null; // invertido: nunca se ordena en silencio
  const d = aNumero(desde);
  const h = aNumero(hasta);
  if (!Number.isFinite(d) || !Number.isFinite(h)) return null;
  return { desde: d, hasta: h, moneda };
}

function cerrarTecho(hasta: Decimal, moneda: string | null): LecturaRango | null {
  const h = aNumero(hasta);
  if (!Number.isFinite(h)) return null;
  return { hasta: h, moneda };
}

function conectoresDe(apertura: string | null, idioma: Idioma): readonly string[] {
  if (idioma === 'es') {
    if (apertura === 'entre') return ['y'];
    if (apertura === 'desde') return ['hasta'];
    if (apertura === 'de') return ['a', 'hasta'];
    return ['a', '-'];
  }
  if (apertura === 'between') return ['and'];
  if (apertura === 'from') return ['to'];
  return ['to', '-'];
}

function intentarIntervalo(tokens: string[], idioma: Idioma): LecturaRango | null {
  let i = 0;
  let apertura: string | null = null;
  const marca = marcaAperturaDesde(tokens, i, idioma);
  if (marca !== null) {
    apertura = tokens[i]!;
    i += marca;
  }

  const izq = parseCota(tokens, i, idioma, 'intervalo');
  if (izq === null) return null;
  i = izq.fin;

  const conector = tokens[i];
  if (conector === undefined) return null;
  if (!conectoresDe(apertura, idioma).includes(conector)) return null;
  i += 1;

  const der = parseCota(tokens, i, idioma, 'intervalo');
  if (der === null) return null;
  i = der.fin;

  let moneda = unirMoneda(izq.moneda, der.moneda);
  if (moneda === 'conflicto') return null;

  if (der.moneda === null && i < tokens.length) {
    // Moneda compartida tras el segundo extremo («entre 100 y 200 dólares»
    // ya la trae la cota; esta vía cubre la moneda que cierra el fragmento).
    const compartida = consumirMoneda(tokens, i, idioma);
    if (compartida.ok) {
      const unida = unirMoneda(moneda, compartida.nombre);
      if (unida === 'conflicto') return null;
      moneda = unida;
      i += compartida.n;
    } else if (compartida.razon !== 'ausente') {
      return null;
    }
  }

  if (i !== tokens.length) return null;

  return cerrarIntervalo(izq.valor, der.valor, moneda);
}

function intentarTecho(tokens: string[], idioma: Idioma): LecturaRango | null {
  const n = marcaTechoDesde(tokens, 0, idioma);
  if (n === null) return null;

  const cota = parseCota(tokens, n, idioma, 'techo');
  if (cota === null) return null;
  if (cota.fin !== tokens.length) return null;
  return cerrarTecho(cota.valor, cota.moneda);
}

function contarCifrasReales(tokens: string[], idioma: Idioma): number | null {
  let n = 0;
  let i = 0;
  while (i < tokens.length) {
    if (esArticuloSuelto(tokens, i, idioma)) {
      i += 1;
      continue;
    }
    const num = consumirNumeroCota(tokens, i, idioma);
    if (num !== null) {
      n += 1;
      i += num.n;
      continue;
    }
    if (/^[0-9.,]+$/u.test(tokens[i]!)) return null;
    i += 1;
  }
  return n;
}

/**
 * Lee un rango dictado bajo el contrato de la casa.
 * Intervalo cerrado o techo inclusivo; la moneda, en su
 * nombre de la casa o `null` si la frase no la nombra.
 */
export function leerRango(frase: string, idioma: Idioma): LecturaRango | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;

  if (hayInteresOTasa(tokens)) return null;
  if (hayCuotaOPagoPeriodico(tokens)) return null;
  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayMonedaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayMarcaAjena(tokens, idioma) || hayAproximacionAjena(tokens, idioma)) return null;
  if (hayAproximacion(tokens, idioma)) return null;
  if (hayTiempo(tokens) || hayDuracion(tokens) || hayFecha(tokens)) return null;
  if (hayAlternancia(tokens)) return null;
  if (hayDesigualdadEstricta(tokens)) return null;

  const cifras = contarCifrasReales(tokens, idioma);
  if (cifras === null) return null;
  if (cifras >= 3) return null;

  if (cifras === 2) {
    if (hayPiso(tokens)) return null;
    return intentarIntervalo(tokens, idioma);
  }

  if (cifras === 1) {
    // `desde` / `from` / `al menos` marcan piso, no techo.
    if (tokens.includes('desde') || tokens.includes('from') || hayPiso(tokens)) return null;
    return intentarTecho(tokens, idioma);
  }

  return null;
}
