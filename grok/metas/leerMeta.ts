/**
 * Lector de metas financieras dictadas.
 *
 * Recibe una frase, un idioma y, opcionalmente, `hoy` (`YYYY-MM-DD`).
 * Si la frase es una meta limpia —marcador de meta, cantidad, moneda nombrada
 * y, si hay plazo, un `hoy` válido— devuelve `{ cantidad, moneda, sujeto, fecha }`.
 * Residuo, duda o clase del censo → `null`.
 *
 * Sin `hoy` no se lee el reloj: cualquier ancla de plazo produce `null`.
 */

import { parsearIso, type Civil } from './calendario.ts';
import { aNumero } from './decimal.ts';
import { consumirMoneda, hayMonedaAjena, hayMonedaAmbigua, haySimboloAmbiguo } from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena, pareceTokenNumerico } from './numeros.ts';
import {
  consumirPlazo,
  hayAnclaDePlazo,
  pareceInicioDePlazo,
  resolverPlazoVivo,
  type PlazoPendiente,
} from './plazos.ts';
import { normalizarSujeto } from './sujetos.ts';
import type { Decimal, Idioma, ResultadoMeta } from './tipos.ts';

export type { CodigoMoneda, Idioma, ResultadoMeta } from './tipos.ts';

type Cur = { tokens: string[]; i: number };

type Nucleo = {
  cantidad: number;
  moneda: string;
  sujetoTokens: string[] | null;
  bajaACero: boolean;
};

const TENENCIA = new Set([
  'tiene', 'tengo', 'hay', 'queda', 'quedan', 'tenia',
  'has', 'had',
]);

const DEUDA = new Set([
  'debo', 'debe', 'deben', 'debia', 'owe', 'owes', 'owed',
]);

const MOVIMIENTO = new Set([
  'puse', 'pongo', 'puso', 'pusimos', 'pusieron',
  'saque', 'saco', 'sacamos', 'sacaron',
  'deposite', 'deposito', 'depositamos', 'depositaron',
  'retire', 'retiro', 'retiramos', 'retiraron',
  'transferi', 'transfiero', 'transfiro', 'transferimos', 'transferir',
  'envie', 'envio', 'mande', 'mando', 'gaste', 'gasto',
  'pague', 'pago', 'pagamos', 'pagaron',
  'abone', 'abono',
  'voy', 'vamos', 'van',
  'going',
  'deposited', 'deposit', 'deposits', 'depositing',
  'withdrew', 'withdraw', 'withdraws',
  'put', 'puts', 'putting',
  'transferred', 'transfer', 'transfers',
  'sent', 'send', 'spent', 'spend',
  'paid', 'pay',
]);

const APROX = new Set([
  'como', 'about', 'around', 'roughly', 'approximately', 'aproximadamente',
  'casi', 'unos', 'unas', 'aprox', 'nearly', 'alrededor', 'mas', 'more',
]);

const RANGO = new Set(['o', 'or', 'entre', 'between']);

const RELOJ = new Set(['pm', 'am', 'mediodia', 'medianoche', 'noon', 'midnight', 'oclock']);

const FRECUENCIA = new Set([
  'cada', 'every', 'diario', 'diaria', 'diariamente', 'semanal', 'semanalmente',
  'mensual', 'mensualmente', 'anual', 'anualmente', 'daily', 'weekly', 'monthly',
  'yearly', 'annually', 'biweekly',
]);

const DURACION = new Set([
  'durante', 'hora', 'horas', 'minuto', 'minutos',
  'hour', 'hours', 'minute', 'minutes',
]);

const CAMBIO = new Set([
  'cambie', 'cambiamos', 'cambiaron', 'cambiaste',
  'exchanged', 'converted', 'swapped',
]);

const RESIDUO_DURO = new Set([
  'porque', 'because', 'desde', 'since',
]);

const DIA_SEMANA = new Set([
  'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]);

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function peek(c: Cur): string | undefined {
  while (c.tokens[c.i] === ',' || c.tokens[c.i] === '.') c.i += 1;
  return c.tokens[c.i];
}

function eat(c: Cur): string | undefined {
  peek(c);
  const t = c.tokens[c.i];
  if (t !== undefined) c.i += 1;
  return t;
}

function done(c: Cur): boolean {
  peek(c);
  return c.i >= c.tokens.length;
}

function eatIf(c: Cur, token: string): boolean {
  if (peek(c) === token) {
    eat(c);
    return true;
  }
  return false;
}

function hayClaseDeRechazo(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.startsWith('-') || t.startsWith('+') || t === '-') return true;
    if (MOVIMIENTO.has(t) || CAMBIO.has(t) || DEUDA.has(t) || TENENCIA.has(t)) return true;
    if (APROX.has(t) || RANGO.has(t) || RELOJ.has(t) || FRECUENCIA.has(t) || DURACION.has(t)) {
      return true;
    }
    if (RESIDUO_DURO.has(t) || DIA_SEMANA.has(t)) return true;
    if (t === 'las' && i > 0 && tokens[i - 1] === 'a') return true;
    if (t === 'por' && tokens[i + 1] !== undefined) {
      // `por dos semanas` es duración; `por` suelto también es residuo.
      return true;
    }
  }
  return false;
}

function cantidadDe(d: Decimal, bajaACero: boolean): number | null {
  const n = aNumero(d);
  if (!Number.isFinite(n) || n < 0) return null;
  if (n === 0 && !bajaACero) return null;
  if (n === 0 && bajaACero) return 0;
  if (n <= 0) return null;
  return n;
}

function empiezaNumero(tokens: string[], i: number, idioma: Idioma): boolean {
  if (i >= tokens.length) return false;
  if (consumirNumero(tokens, i, idioma) !== null) return true;
  return pareceTokenNumerico(tokens[i]!, idioma);
}

function saltarPuntuacion(tokens: string[], i: number): number {
  let p = i;
  while (tokens[p] === ',' || tokens[p] === '.') p += 1;
  return p;
}

function consumirMontoYMoneda(
  c: Cur,
  idioma: Idioma,
  bajaACero: boolean,
): { cantidad: number; moneda: string } | null {
  peek(c);
  const num = consumirNumero(c.tokens, c.i, idioma);
  if (num === null) return null;
  c.i += num.n;
  if (idioma === 'es') eatIf(c, 'de');
  peek(c);
  const mon = consumirMoneda(c.tokens, c.i, idioma);
  if (!mon.ok) return null;
  c.i += mon.n;
  const cantidad = cantidadDe(num.valor, bajaACero);
  if (cantidad === null) return null;
  return { cantidad, moneda: mon.codigo };
}

function indiceNumero(tokens: string[], desde: number, idioma: Idioma): number {
  for (let i = desde; i < tokens.length; i++) {
    if (tokens[i] === ',' || tokens[i] === '.') continue;
    if (empiezaNumero(tokens, i, idioma)) return i;
  }
  return -1;
}

function contarMontos(tokens: string[], idioma: Idioma): number {
  let n = 0;
  let i = 0;
  while (i < tokens.length) {
    if (tokens[i] === ',' || tokens[i] === '.') {
      i += 1;
      continue;
    }
    const num = consumirNumero(tokens, i, idioma);
    if (num !== null) {
      // Un día de fecha (`15 de marzo`, `March 15`) no es un monto.
      const despues = tokens[i + num.n];
      const antes = i > 0 ? tokens[i - 1] : undefined;
      const esDiaEs = idioma === 'es' && despues === 'de';
      const esDiaEn = idioma === 'en' && (
        (antes !== undefined && antes in { january: 1, february: 1, march: 1, april: 1, may: 1, june: 1, july: 1, august: 1, september: 1, october: 1, november: 1, december: 1 }) ||
        (despues !== undefined && despues in { january: 1, february: 1, march: 1, april: 1, may: 1, june: 1, july: 1, august: 1, september: 1, october: 1, november: 1, december: 1 })
      );
      const mesAntes = antes !== undefined && /^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)$/u.test(antes);
      const anioTrasComa = antes === ',' && i >= 2 && /^[0-9]{1,2}(?:st|nd|rd|th)?$/u.test(tokens[i - 2] ?? '');
      const esAnio = /^[0-9]{4}$/u.test(tokens[i]!) && (antes === 'de' || antes === 'del' || mesAntes || anioTrasComa);
      if (!esDiaEs && !esDiaEn && !esAnio) n += 1;
      i += num.n;
      continue;
    }
    i += 1;
  }
  return n;
}

function tomarSujetoHasta(
  tokens: string[],
  desde: number,
  hasta: number,
): string[] | null {
  if (hasta <= desde) return null;
  const slice = tokens.slice(desde, hasta).filter((t) => t !== ',' && t !== '.');
  if (slice.length === 0) return null;
  return slice;
}

/** Núcleo español a partir de `c`. */
function nucleoEs(c: Cur): Nucleo | null {
  eatIf(c, 'yo');

  if (eatIf(c, 'mi')) {
    if (!eatIf(c, 'meta') || !eatIf(c, 'es')) return null;
    if (eatIf(c, 'ahorrar') || eatIf(c, 'juntar') || eatIf(c, 'tener')) {
      const monto = consumirMontoYMoneda(c, 'es', false);
      if (monto === null) return null;
      return { ...monto, sujetoTokens: null, bajaACero: false };
    }
    if (eatIf(c, 'llegar')) {
      if (!eatIf(c, 'a')) return null;
      const monto = consumirMontoYMoneda(c, 'es', false);
      if (monto === null) return null;
      return { ...monto, sujetoTokens: null, bajaACero: false };
    }
    if (eatIf(c, 'bajar') || eatIf(c, 'llevar')) {
      return nucleoBajaEs(c);
    }
    const monto = consumirMontoYMoneda(c, 'es', false);
    if (monto === null) return null;
    return { ...monto, sujetoTokens: null, bajaACero: false };
  }

  if (!eatIf(c, 'quiero')) return null;
  if (eatIf(c, 'ahorrar') || eatIf(c, 'juntar') || eatIf(c, 'tener')) {
    const monto = consumirMontoYMoneda(c, 'es', false);
    if (monto === null) return null;
    return { ...monto, sujetoTokens: null, bajaACero: false };
  }
  if (eatIf(c, 'llegar')) {
    if (!eatIf(c, 'a')) return null;
    const monto = consumirMontoYMoneda(c, 'es', false);
    if (monto === null) return null;
    return { ...monto, sujetoTokens: null, bajaACero: false };
  }
  if (eatIf(c, 'bajar') || eatIf(c, 'llevar')) {
    return nucleoBajaEs(c);
  }
  return null;
}

function nucleoBajaEs(c: Cur): Nucleo | null {
  const desde = saltarPuntuacion(c.tokens, c.i);
  let aIdx = -1;
  for (let i = desde; i < c.tokens.length; i++) {
    if (c.tokens[i] === 'a' && empiezaNumero(c.tokens, saltarPuntuacion(c.tokens, i + 1), 'es')) {
      aIdx = i;
      break;
    }
  }
  if (aIdx < 0) return null;
  const sujetoTokens = tomarSujetoHasta(c.tokens, desde, aIdx);
  if (sujetoTokens === null) return null;
  c.i = aIdx;
  if (!eatIf(c, 'a')) return null;
  const monto = consumirMontoYMoneda(c, 'es', true);
  if (monto === null) return null;
  return { ...monto, sujetoTokens, bajaACero: true };
}

function nucleoEn(c: Cur): Nucleo | null {
  if (eatIf(c, 'i')) {
    if (!eatIf(c, 'want') || !eatIf(c, 'to')) return null;
    return nucleoVerboEn(c);
  }
  if (eatIf(c, 'my')) {
    if (!eatIf(c, 'goal') || !eatIf(c, 'is')) return null;
    if (eatIf(c, 'to')) return nucleoVerboEn(c);
    const monto = consumirMontoYMoneda(c, 'en', false);
    if (monto === null) return null;
    return { ...monto, sujetoTokens: null, bajaACero: false };
  }
  return null;
}

function nucleoVerboEn(c: Cur): Nucleo | null {
  if (eatIf(c, 'save') || eatIf(c, 'reach') || eatIf(c, 'have')) {
    const monto = consumirMontoYMoneda(c, 'en', false);
    if (monto === null) return null;
    return { ...monto, sujetoTokens: null, bajaACero: false };
  }
  if (eatIf(c, 'bring') || eatIf(c, 'get')) {
    return nucleoBajaEn(c);
  }
  return null;
}

function nucleoBajaEn(c: Cur): Nucleo | null {
  const desde = saltarPuntuacion(c.tokens, c.i);
  let toIdx = -1;
  for (let i = desde; i < c.tokens.length; i++) {
    if (c.tokens[i] === 'to' && empiezaNumero(c.tokens, saltarPuntuacion(c.tokens, i + 1), 'en')) {
      toIdx = i;
      break;
    }
  }
  if (toIdx < 0) return null;
  let sujetoHasta = toIdx;
  if (sujetoHasta > desde && c.tokens[sujetoHasta - 1] === 'down') sujetoHasta -= 1;
  const sujetoTokens = tomarSujetoHasta(c.tokens, desde, sujetoHasta);
  if (sujetoTokens === null) return null;
  c.i = toIdx;
  if (!eatIf(c, 'to')) return null;
  const monto = consumirMontoYMoneda(c, 'en', true);
  if (monto === null) return null;
  return { ...monto, sujetoTokens, bajaACero: true };
}

type Cola = {
  sujetoTokens: string[] | null;
  plazo: PlazoPendiente | null;
};

function recogerCola(c: Cur, idioma: Idioma, sujetoYa: string[] | null): Cola | null {
  let sujetoTokens = sujetoYa;
  let plazo: PlazoPendiente | null = null;

  while (!done(c)) {
    peek(c);
    const i0 = c.i;

    const plazoAqui = consumirPlazo(c.tokens, c.i, idioma, { permitirElSinPara: true });
    if (plazoAqui !== null) {
      if (plazo !== null) return null;
      plazo = plazoAqui;
      c.i += plazoAqui.n;
      continue;
    }

    if (idioma === 'es') {
      if (peek(c) === 'en') {
        if (sujetoTokens !== null) return null;
        eat(c);
        const desde = c.i;
        while (!done(c) && peek(c) !== 'para' && peek(c) !== 'antes' && peek(c) !== 'el' && peek(c) !== 'en') {
          eat(c);
        }
        const slice = tomarSujetoHasta(c.tokens, desde, c.i);
        if (slice === null) return null;
        sujetoTokens = slice;
        continue;
      }
      if (peek(c) === 'para') {
        // Si no era plazo, es propósito.
        if (pareceInicioDePlazo(c.tokens, c.i, 'es')) return null;
        if (sujetoTokens !== null) return null;
        eat(c);
        const desde = c.i;
        while (!done(c) && peek(c) !== 'para' && peek(c) !== 'antes' && peek(c) !== 'en') {
          // `el 15 de marzo` habría sido plazo; un `el` de propósito (`el viaje`) se come.
          if (pareceInicioDePlazo(c.tokens, c.i, 'es')) break;
          eat(c);
        }
        const slice = tomarSujetoHasta(c.tokens, desde, c.i);
        if (slice === null) return null;
        sujetoTokens = slice;
        continue;
      }
    } else {
      if (peek(c) === 'in') {
        if (sujetoTokens !== null) return null;
        eat(c);
        const desde = c.i;
        while (!done(c) && peek(c) !== 'by' && peek(c) !== 'for' && peek(c) !== 'in') {
          eat(c);
        }
        const slice = tomarSujetoHasta(c.tokens, desde, c.i);
        if (slice === null) return null;
        sujetoTokens = slice;
        continue;
      }
      if (peek(c) === 'for') {
        if (sujetoTokens !== null) return null;
        eat(c);
        const desde = c.i;
        while (!done(c) && peek(c) !== 'by' && peek(c) !== 'in' && peek(c) !== 'for') {
          eat(c);
        }
        const slice = tomarSujetoHasta(c.tokens, desde, c.i);
        if (slice === null) return null;
        sujetoTokens = slice;
        continue;
      }
    }

    if (c.i === i0) return null;
  }

  return { sujetoTokens, plazo };
}

function armar(
  nucleo: Nucleo,
  cola: Cola,
  idioma: Idioma,
  hoyCivil: Civil | null,
): ResultadoMeta | null {
  let sujeto: string | null = null;
  if (cola.sujetoTokens !== null) {
    sujeto = normalizarSujeto(cola.sujetoTokens, idioma);
    if (sujeto === null) return null;
  }
  if (nucleo.cantidad === 0) {
    if (!nucleo.bajaACero || sujeto === null) return null;
  }

  let fecha: string | null = null;
  if (cola.plazo !== null) {
    if (hoyCivil === null) return null;
    fecha = resolverPlazoVivo(cola.plazo, hoyCivil);
    if (fecha === null) return null;
  }

  return {
    cantidad: nucleo.cantidad,
    moneda: nucleo.moneda,
    sujeto,
    fecha,
  };
}

function intentar(tokens: string[], idioma: Idioma, hoyCivil: Civil | null): ResultadoMeta | null {
  const c: Cur = { tokens, i: 0 };

  let plazoCabeza: PlazoPendiente | null = null;
  const cabeza = consumirPlazo(tokens, 0, idioma, { permitirElSinPara: false });
  if (cabeza !== null) {
    plazoCabeza = cabeza;
    c.i = cabeza.n;
    peek(c);
  }

  const nucleo = idioma === 'es' ? nucleoEs(c) : nucleoEn(c);
  if (nucleo === null) return null;

  const cola = recogerCola(c, idioma, nucleo.sujetoTokens);
  if (cola === null) return null;
  if (!done(c)) return null;

  if (plazoCabeza !== null) {
    if (cola.plazo !== null) return null;
    cola.plazo = plazoCabeza;
  }

  return armar(nucleo, cola, idioma, hoyCivil);
}

/**
 * Lee una meta financiera dictada.
 * La frase entera tiene que consumirse. Cualquier residuo, ambigüedad
 * o dato incompleto produce `null`.
 */
export function leerMeta(frase: string, idioma: Idioma, hoy?: string): ResultadoMeta | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;

  let hoyCivil: Civil | null = null;
  if (hoy !== undefined) {
    hoyCivil = parsearIso(hoy);
    if (hoyCivil === null) return null;
  }

  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;

  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayMonedaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayClaseDeRechazo(tokens)) return null;
  if (contarMontos(tokens, idioma) > 1) return null;

  // Sin `hoy` no hay reloj de respaldo: cualquier ancla de plazo sale `null`.
  if (hoy === undefined && hayAnclaDePlazo(tokens)) return null;

  return intentar(tokens, idioma, hoyCivil);
}
