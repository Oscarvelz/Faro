/**
 * Lector del movimiento entre cuentas.
 *
 * Recibe una frase y un idioma. Si la frase entera es una transferencia
 * limpia —verbo declarado, cantidad positiva, moneda inequívoca, origen
 * y destino en orden canónico— devuelve `{ cantidad, moneda, origen, destino }`.
 * Si hay residuo, duda o una clase del censo, devuelve `null`.
 */

import { aNumero } from './decimal.ts';
import { normalizarExtremo } from './extremos.ts';
import {
  consumirMoneda,
  contarMencionesMoneda,
  hayMonedaAjena,
  hayMonedaAmbigua,
  haySimboloAmbiguo,
} from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena, pareceTokenNumerico } from './numeros.ts';
import type { Decimal, Idioma, TransferenciaLeida } from './tipos.ts';

export type { Idioma, Moneda, TransferenciaLeida } from './tipos.ts';

type Cur = { tokens: string[]; i: number };

const VERBOS_ES = new Set([
  'pase', 'movi', 'transferi', 'mande', 'envie', 'traspase', 'gire',
]);

const VERBOS_EN = new Set([
  'moved', 'transferred', 'sent', 'wired', 'shifted',
]);

const ORIGEN_ES = new Set(['de', 'desde', 'del']);
const DESTINO_ES = new Set(['a', 'hacia', 'al']);
const ORIGEN_EN = new Set(['from']);
const DESTINO_EN = new Set(['to', 'into']);

const APROX = new Set([
  'como', 'about', 'around', 'roughly', 'approximately', 'aproximadamente',
  'casi', 'unos', 'unas', 'aprox', 'nearly', 'some',
]);

const METAS = new Set([
  'quiero', 'quiere', 'queremos', 'quisiera', 'voy', 'vamos', 'ira',
  'pasar', 'mover', 'transferir', 'mandar', 'enviar', 'traspasar', 'girar',
  'want', 'wants', 'going', 'gonna', 'will', 'would', 'plan',
  'move', 'transfer', 'send', 'wire', 'shift',
]);

const PROGRAMA = new Set([
  'cada', 'every', 'siempre', 'always', 'mensual', 'monthly',
  'paso', 'muevo', 'transfiero', 'mando', 'envio', 'traspaso', 'giro',
]);

const ABONO_GASTO_CAMBIO = new Set([
  'abone', 'pague', 'gaste', 'compre', 'cambie', 'deposite', 'retire',
  'paid', 'spent', 'bought', 'exchanged', 'changed', 'converted',
  'deposited', 'withdrew',
]);

const SALDO_DEUDA = new Set([
  'tengo', 'tiene', 'quedan', 'queda', 'hay', 'debo', 'debe', 'deben',
  'have', 'has', 'owe', 'owes', 'left',
]);

const MARCAS_AJENAS_ES = new Set(['from', 'to', 'into']);
const MARCAS_AJENAS_EN = new Set(['de', 'desde', 'del', 'hacia', 'al']);

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function peek(c: Cur): string | undefined {
  return c.tokens[c.i];
}

function eat(c: Cur): string | undefined {
  const t = c.tokens[c.i];
  if (t !== undefined) c.i += 1;
  return t;
}

function done(c: Cur): boolean {
  return c.i >= c.tokens.length;
}

function eatIf(c: Cur, token: string): boolean {
  if (peek(c) === token) {
    eat(c);
    return true;
  }
  return false;
}

function origenMarks(idioma: Idioma): Set<string> {
  return idioma === 'es' ? ORIGEN_ES : ORIGEN_EN;
}

function destinoMarks(idioma: Idioma): Set<string> {
  return idioma === 'es' ? DESTINO_ES : DESTINO_EN;
}

function esMarca(token: string, idioma: Idioma): boolean {
  return origenMarks(idioma).has(token) || destinoMarks(idioma).has(token);
}

function hayClaseDeRechazo(tokens: string[], idioma: Idioma): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.startsWith('-') || t.startsWith('+')) return true;
    if (APROX.has(t) || METAS.has(t) || PROGRAMA.has(t)) return true;
    if (ABONO_GASTO_CAMBIO.has(t) || SALDO_DEUDA.has(t)) return true;
    if (t === 'entre' || t === 'between') return true;
    if ((t === 'o' || t === 'or') ) return true;
    if (idioma === 'es' && MARCAS_AJENAS_ES.has(t)) return true;
    if (idioma === 'en' && MARCAS_AJENAS_EN.has(t)) return true;
  }
  return false;
}

function articuloQueNoEsMonto(tokens: string[], i: number, idioma: Idioma): boolean {
  const t = tokens[i];
  const sig = tokens[i + 1];
  if (t === undefined || sig === undefined) return false;
  if (idioma === 'en' && t === 'a') {
    return sig !== 'hundred' && sig !== 'thousand' && sig !== 'million' && !/^[0-9.,]+$/u.test(sig);
  }
  if (idioma === 'es' && (t === 'un' || t === 'una')) {
    return sig !== 'millon' && sig !== 'mil' && consumirMonedaSafe(tokens, i + 1, idioma) === false && !/^[0-9.,]+$/u.test(sig);
  }
  return false;
}

function consumirMonedaSafe(tokens: string[], i: number, idioma: Idioma): boolean {
  return consumirMoneda(tokens, i, idioma).ok;
}

function contarCantidades(tokens: string[], idioma: Idioma): number {
  let n = 0;
  let i = 0;
  while (i < tokens.length) {
    if (articuloQueNoEsMonto(tokens, i, idioma)) {
      i += 1;
      continue;
    }
    const num = consumirNumero(tokens, i, idioma);
    if (num !== null) {
      n += 1;
      i += num.n;
      continue;
    }
    i += 1;
  }
  return n;
}

function hayConjuncionDeMontos(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t !== 'y' && t !== 'and') continue;
    const prev = tokens[i - 1];
    const next = tokens[i + 1];
    if (prev !== undefined && next !== undefined) {
      if (/^[0-9.,]+$/u.test(prev) || /^[0-9.,]+$/u.test(next)) return true;
      if (pareceTokenNumerico(prev, 'es') || pareceTokenNumerico(next, 'es')) return true;
      if (pareceTokenNumerico(prev, 'en') || pareceTokenNumerico(next, 'en')) return true;
    }
  }
  return false;
}

function montoPositivo(d: Decimal): boolean {
  const n = aNumero(d);
  return Number.isFinite(n) && n > 0;
}

type Monto = { cantidad: Decimal; moneda: string; n: number };

function consumirMonto(tokens: string[], i: number, idioma: Idioma): Monto | null {
  // Moneda antes del número: `USD 200`, `US$ 200`, `C$ 500`, `€ 100`.
  const monAntes = consumirMoneda(tokens, i, idioma);
  if (monAntes.ok) {
    const num = consumirNumero(tokens, i + monAntes.n, idioma);
    if (num !== null) {
      return { cantidad: num.valor, moneda: monAntes.codigo, n: monAntes.n + num.n };
    }
  }

  const num = consumirNumero(tokens, i, idioma);
  if (num === null) return null;
  let j = i + num.n;
  // `un millón de dólares`: el `de` de enlace no es marca de origen si sigue moneda.
  if (idioma === 'es' && tokens[j] === 'de') {
    const monTrasDe = consumirMoneda(tokens, j + 1, idioma);
    if (monTrasDe.ok) j += 1;
  }
  const mon = consumirMoneda(tokens, j, idioma);
  if (!mon.ok) return null;
  return { cantidad: num.valor, moneda: mon.codigo, n: j + mon.n - i };
}

function verboTransferencia(c: Cur, idioma: Idioma): boolean {
  if (idioma === 'es') eatIf(c, 'yo');
  else eatIf(c, 'i');
  const t = peek(c);
  const verbos = idioma === 'es' ? VERBOS_ES : VERBOS_EN;
  if (t !== undefined && verbos.has(t)) {
    eat(c);
    return true;
  }
  return false;
}

function leerExtremoHasta(
  c: Cur,
  idioma: Idioma,
  parar: (token: string, idx: number) => boolean,
): string[] | null {
  const inicio = c.i;
  while (!done(c) && !parar(peek(c)!, c.i)) {
    const t = peek(c)!;
    if (esMarca(t, idioma) && c.i !== inicio) return null;
    eat(c);
  }
  if (c.i === inicio) return null;
  return c.tokens.slice(inicio, c.i);
}

function armar(
  cantidad: Decimal,
  moneda: string,
  origenTok: string[],
  destinoTok: string[],
): TransferenciaLeida | null {
  if (!montoPositivo(cantidad)) return null;
  const origen = normalizarExtremo(origenTok);
  const destino = normalizarExtremo(destinoTok);
  if (origen === null || destino === null) return null;
  if (origen === destino) return null;
  const n = aNumero(cantidad);
  if (!Number.isFinite(n) || n <= 0) return null;
  return { cantidad: n, moneda, origen, destino };
}

/**
 * Orden canónico:
 *   [verbo] [cantidad+moneda] [marca-origen] [origen] [marca-destino] [destino]
 * También, con verbo presente y origen antes que destino:
 *   [verbo] [marca-origen] [origen] [marca-destino] [destino] [cantidad+moneda]
 */
function intentar(tokens: string[], idioma: Idioma): TransferenciaLeida | null {
  const c: Cur = { tokens, i: 0 };
  if (!verboTransferencia(c, idioma)) return null;

  const origenSet = origenMarks(idioma);
  const destinoSet = destinoMarks(idioma);

  // Forma A: verbo + monto + origen + destino
  const montoA = consumirMonto(tokens, c.i, idioma);
  if (montoA !== null) {
    c.i += montoA.n;
    const marcaOrigen = peek(c);
    if (marcaOrigen !== undefined && origenSet.has(marcaOrigen)) {
      eat(c);
      const origenTok = leerExtremoHasta(c, idioma, (t) => destinoSet.has(t));
      if (origenTok === null) return null;
      const marcaDestino = peek(c);
      if (marcaDestino === undefined || !destinoSet.has(marcaDestino)) return null;
      eat(c);
      const destinoTok = leerExtremoHasta(c, idioma, () => false);
      if (destinoTok === null || !done(c)) return null;
      if (destinoTok.some((t) => esMarca(t, idioma))) return null;
      return armar(montoA.cantidad, montoA.moneda, origenTok, destinoTok);
    }
    return null;
  }

  // Forma B: verbo + origen + destino + monto (origen precede al destino)
  const marcaOrigen = peek(c);
  if (marcaOrigen === undefined || !origenSet.has(marcaOrigen)) return null;
  eat(c);
  const origenTok = leerExtremoHasta(c, idioma, (t) => destinoSet.has(t));
  if (origenTok === null) return null;
  const marcaDestino = peek(c);
  if (marcaDestino === undefined || !destinoSet.has(marcaDestino)) return null;
  eat(c);

  // El destino llega hasta el inicio del monto final.
  const destInicio = c.i;
  let destFin = -1;
  let montoB: Monto | null = null;
  for (let k = destInicio; k < tokens.length; k++) {
    const m = consumirMonto(tokens, k, idioma);
    if (m !== null && k + m.n === tokens.length) {
      destFin = k;
      montoB = m;
      break;
    }
  }
  if (montoB === null || destFin <= destInicio) return null;
  const destinoTok = tokens.slice(destInicio, destFin);
  if (destinoTok.length === 0) return null;
  if (destinoTok.some((t) => esMarca(t, idioma))) return null;
  c.i = tokens.length;
  return armar(montoB.cantidad, montoB.moneda, origenTok, destinoTok);
}

/**
 * Lee un movimiento entre cuentas.
 * La frase entera tiene que consumirse. Cualquier residuo, ambigüedad
 * o dato incompleto produce `null`.
 */
export function leerTransferencia(frase: string, idioma: Idioma): TransferenciaLeida | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;
  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayMonedaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayClaseDeRechazo(tokens, idioma)) return null;
  if (hayConjuncionDeMontos(tokens)) return null;
  if (contarMencionesMoneda(tokens, idioma) > 1) return null;
  if (contarCantidades(tokens, idioma) > 1) return null;
  return intentar(tokens, idioma);
}
