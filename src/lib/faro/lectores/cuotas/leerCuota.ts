/**
 * Lector de cuotas dictadas.
 *
 * Recibe una frase y un idioma. Si hay marca de cuota del idioma, un importe
 * `> 0` y una moneda inequívoca, devuelve `{ cantidad, moneda, cuotas }`.
 * `cuotas` es el entero `>= 1` cuando se nombra el conteo, o `null` si se omite.
 * Residuo, duda, tasa, interés, deuda total o clase del censo → `null`.
 */

import { aNumero, esEntero } from './decimal.ts';
import {
  esAdjetivoPeriodico,
  esNombreCuota,
  hayDeudaOPrestamo,
  hayInteresOTasa,
  hayMarcaAjena,
  hayMarcaCuotaFuerte,
  hayNegativo,
  hayPago,
  hayPagoPasado,
  hayPeriodico,
  hayRangoOAprox,
  RELLENO_EN,
  RELLENO_ES,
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
import type { Idioma, LecturaCuota } from './tipos.ts';

export type { Idioma, LecturaCuota } from './tipos.ts';

type HallazgoNumero = {
  inicio: number;
  n: number;
  valor: number;
  entero: boolean;
};

type HallazgoMonto = {
  cantidad: number;
  moneda: string;
  inicio: number;
  fin: number;
};

const ARTICULO_NUMERO = new Set(['a', 'un', 'una', 'one']);

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function marcar(usados: Set<number>, desde: number, hasta: number): void {
  for (let i = desde; i < hasta; i++) usados.add(i);
}

function hallarNumeros(tokens: string[], idioma: Idioma): HallazgoNumero[] | null {
  const out: HallazgoNumero[] = [];
  let i = 0;
  while (i < tokens.length) {
    const num = consumirNumero(tokens, i, idioma);
    if (num !== null) {
      const cabeza = tokens[i]!;
      if (num.n === 1 && ARTICULO_NUMERO.has(cabeza)) {
        i += 1;
        continue;
      }
      const valor = aNumero(num.valor);
      if (!Number.isFinite(valor)) return null;
      out.push({ inicio: i, n: num.n, valor, entero: esEntero(num.valor) });
      i += num.n;
      continue;
    }
    if (/^[0-9.,]+$/u.test(tokens[i]!)) return null;
    i += 1;
  }
  return out;
}

function saltarDe(tokens: string[], j: number, idioma: Idioma): number {
  if (idioma === 'es' && tokens[j] === 'de') return j + 1;
  return j;
}

function hallarMontos(
  tokens: string[],
  idioma: Idioma,
  numeros: HallazgoNumero[],
): HallazgoMonto[] | null {
  const montos: HallazgoMonto[] = [];
  const usadosNum = new Set<number>();

  for (let i = 0; i < tokens.length; i++) {
    const mon = consumirMoneda(tokens, i, idioma);
    if (!mon.ok) {
      if (mon.razon === 'ambigua' || mon.razon === 'ajena') return null;
      continue;
    }

    const despues = numeros.find((n) => n.inicio === i + mon.n);
    if (despues !== undefined) {
      montos.push({
        cantidad: despues.valor,
        moneda: mon.codigo,
        inicio: i,
        fin: despues.inicio + despues.n,
      });
      usadosNum.add(despues.inicio);
      i += mon.n + despues.n - 1;
      continue;
    }

    const antes = [...numeros].reverse().find((n) => n.inicio + n.n === i || saltarDe(tokens, n.inicio + n.n, idioma) === i);
    if (antes !== undefined && !usadosNum.has(antes.inicio)) {
      const finNum = antes.inicio + antes.n;
      const inicioMon = saltarDe(tokens, finNum, idioma);
      if (inicioMon === i) {
        montos.push({
          cantidad: antes.valor,
          moneda: mon.codigo,
          inicio: antes.inicio,
          fin: i + mon.n,
        });
        usadosNum.add(antes.inicio);
        i += mon.n - 1;
        continue;
      }
    }

    return null;
  }

  return montos;
}

function hallarConteos(
  tokens: string[],
  idioma: Idioma,
  numeros: HallazgoNumero[],
  montos: HallazgoMonto[],
): { ok: true; conteos: HallazgoNumero[] } | { ok: false } {
  const enMonto = new Set<number>();
  for (const m of montos) {
    for (let i = m.inicio; i < m.fin; i++) enMonto.add(i);
  }

  const conteos: HallazgoNumero[] = [];
  for (const num of numeros) {
    if (enMonto.has(num.inicio)) continue;
    let j = num.inicio + num.n;
    while (j < tokens.length && esAdjetivoPeriodico(tokens[j]!, idioma)) j += 1;
    if (j < tokens.length && esNombreCuota(tokens[j]!, idioma)) {
      conteos.push(num);
      continue;
    }
    return { ok: false };
  }
  return { ok: true, conteos };
}

function hayConstruccionPago(tokens: string[], idioma: Idioma, conteos: HallazgoNumero[]): boolean {
  if (!hayPago(tokens, idioma)) return false;
  if (conteos.length > 0) return true;
  if (hayPeriodico(tokens, idioma)) return true;
  return false;
}

function hayMarcaValida(
  tokens: string[],
  idioma: Idioma,
  conteos: HallazgoNumero[],
): boolean {
  if (hayMarcaCuotaFuerte(tokens, idioma)) return true;
  return hayConstruccionPago(tokens, idioma, conteos);
}

/**
 * Total partido: el importe con moneda va delante de `en`/`in` + conteo + nombre
 * de cuota, sin `de`/`of` que marque el importe de cada cuota.
 * Nunca se divide el total entre el conteo.
 */
function esTotalPartido(
  tokens: string[],
  idioma: Idioma,
  montos: HallazgoMonto[],
  conteos: HallazgoNumero[],
): boolean {
  if (montos.length !== 1 || conteos.length !== 1) return false;
  const monto = montos[0]!;
  const conteo = conteos[0]!;
  if (monto.inicio >= conteo.inicio) return false;

  const entre = tokens.slice(monto.fin, conteo.inicio);
  const tieneEn = entre.includes(idioma === 'es' ? 'en' : 'in') || entre.includes('en') || entre.includes('in');
  if (!tieneEn) return false;

  const despuesConteo = conteo.inicio + conteo.n;
  let j = despuesConteo;
  while (j < tokens.length && esAdjetivoPeriodico(tokens[j]!, idioma)) j += 1;
  if (j >= tokens.length || !esNombreCuota(tokens[j]!, idioma)) return false;

  const trasNombre = tokens[j + 1];
  if (trasNombre === 'de' || trasNombre === 'of') return false;
  return true;
}

function leftoverLimpio(tokens: string[], idioma: Idioma, usados: Set<number>): boolean {
  const relleno = idioma === 'es' ? RELLENO_ES : RELLENO_EN;
  for (let i = 0; i < tokens.length; i++) {
    if (usados.has(i)) continue;
    const t = tokens[i]!;
    if (relleno.has(t)) continue;
    return false;
  }
  return true;
}

function esPalabraPreamble(token: string): boolean {
  return /^[a-z]+$/u.test(token);
}

/**
 * Construcción con conteo delante: `N pagos/cuotas/mensualidades de X`
 * o `N payments/installments of X`, con el importe detrás del nombre.
 */
function esConteoPrimero(
  tokens: string[],
  idioma: Idioma,
  monto: HallazgoMonto,
  conteo: HallazgoNumero,
): boolean {
  if (conteo.inicio >= monto.inicio) return false;
  let j = conteo.inicio + conteo.n;
  while (j < tokens.length && esAdjetivoPeriodico(tokens[j]!, idioma)) j += 1;
  if (j >= tokens.length || !esNombreCuota(tokens[j]!, idioma)) return false;
  return monto.inicio > j;
}

/**
 * Preámbulo admisible: sujeto o verbo **antes** del conteo, sin cifra,
 * sin moneda y sin residuo detrás del importe. El resto de la frase
 * (entre conteo e importe, y después del importe) sigue exigiendo relleno.
 */
function leftoverConPreambulo(
  tokens: string[],
  idioma: Idioma,
  usados: Set<number>,
  conteoInicio: number,
  montoFin: number,
): boolean {
  const relleno = idioma === 'es' ? RELLENO_ES : RELLENO_EN;
  for (let i = 0; i < tokens.length; i++) {
    if (usados.has(i)) continue;
    const t = tokens[i]!;
    if (relleno.has(t)) continue;
    if (i < conteoInicio && esPalabraPreamble(t)) continue;
    if (i >= montoFin) return false;
    return false;
  }
  return true;
}

/**
 * Lee una cuota dictada.
 * Hace falta marca de cuota del idioma, importe `> 0` y moneda inequívoca.
 */
export function leerCuota(frase: string, idioma: Idioma): LecturaCuota | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;

  if (hayInteresOTasa(tokens)) return null;
  if (hayDeudaOPrestamo(tokens)) return null;
  if (hayPagoPasado(tokens)) return null;
  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayMonedaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayMarcaAjena(tokens, idioma)) return null;
  if (hayRangoOAprox(tokens)) return null;
  if (hayNegativo(tokens)) return null;
  if (hayTokenAmbiguoMiles(tokens)) return null;

  const numeros = hallarNumeros(tokens, idioma);
  if (numeros === null) return null;

  const montos = hallarMontos(tokens, idioma, numeros);
  if (montos === null || montos.length !== 1) return null;

  const monto = montos[0]!;
  if (!(monto.cantidad > 0)) return null;

  const conteoHallado = hallarConteos(tokens, idioma, numeros, montos);
  if (!conteoHallado.ok) return null;
  if (conteoHallado.conteos.length > 1) return null;

  if (!hayMarcaValida(tokens, idioma, conteoHallado.conteos)) return null;

  let cuotas: number | null = null;
  if (conteoHallado.conteos.length === 1) {
    const c = conteoHallado.conteos[0]!;
    if (!c.entero || !Number.isInteger(c.valor) || c.valor < 1) return null;
    cuotas = c.valor;
  }

  if (esTotalPartido(tokens, idioma, montos, conteoHallado.conteos)) return null;

  const conteo = conteoHallado.conteos.length === 1 ? conteoHallado.conteos[0]! : null;
  // Un importe delante del conteo es un total, no la cuota. Nunca se divide.
  if (conteo !== null && monto.inicio < conteo.inicio) return null;

  const usados = new Set<number>();
  marcar(usados, monto.inicio, monto.fin);
  if (conteo !== null) {
    marcar(usados, conteo.inicio, conteo.inicio + conteo.n);
  }

  const admitePreambulo = conteo !== null && esConteoPrimero(tokens, idioma, monto, conteo);
  const limpio = admitePreambulo
    ? leftoverConPreambulo(tokens, idioma, usados, conteo!.inicio, monto.fin)
    : leftoverLimpio(tokens, idioma, usados);
  if (!limpio) return null;

  return { cantidad: monto.cantidad, moneda: monto.moneda, cuotas };
}
