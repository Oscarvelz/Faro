/**
 * Lector de deudas presentes dictadas.
 *
 * Recibe una frase y un idioma. Si la frase es una deuda limpia en presente
 * —verbo `debo`/`debe`/`deben`/`owe`/`owes`, cantidad > 0 y moneda nombrada—
 * devuelve `{ direccion, sujeto, cantidad, moneda }`.
 * Residuo, duda o clase del censo → `null`.
 */

import { aNumero } from './decimal.ts';
import { consumirMoneda, hayMonedaAjena, hayMonedaAmbigua, haySimboloAmbiguo } from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena, pareceTokenNumerico } from './numeros.ts';
import { normalizarSujeto } from './sujetos.ts';
import type { Decimal, DireccionDeuda, Idioma, ResultadoDeuda } from './tipos.ts';

export type { CodigoMoneda, DireccionDeuda, Idioma, ResultadoDeuda } from './tipos.ts';

type Cur = { tokens: string[]; i: number };

const VERBOS_DEUDA_ES = new Set(['debo', 'debe', 'deben']);
const VERBOS_DEUDA_EN = new Set(['owe', 'owes']);

const PASADO = new Set([
  'debia', 'debias', 'debiamos', 'debian', 'debi', 'debio',
  'owed', 'owing',
  'tenia', 'tenias', 'teniamos', 'tenian', 'tuve',
  'had', 'held',
]);

const TENENCIA = new Set([
  'tiene', 'tengo', 'hay', 'queda', 'quedan',
  'has', 'have', 'is', 'are',
]);

const MOVIMIENTO = new Set([
  'puse', 'pongo', 'puso', 'pusimos', 'pusieron',
  'saque', 'saco', 'sacamos', 'sacaron',
  'deposite', 'deposito', 'depositamos', 'depositaron',
  'retire', 'retiro', 'retiramos', 'retiraron',
  'transferi', 'transfiero', 'transfiro', 'transferimos',
  'envie', 'envio', 'mande', 'mando', 'gaste', 'gasto',
  'pague', 'pago', 'pagamos', 'pagaron', 'pagaste',
  'abone', 'abono', 'abonamos', 'abonaron',
  'cobre', 'cobro',
  'deposited', 'deposit', 'deposits', 'depositing',
  'withdrew', 'withdraw', 'withdraws', 'withdrawing', 'withdrawn',
  'put', 'puts', 'putting',
  'transferred', 'transfer', 'transfers', 'transferring',
  'sent', 'send', 'sends', 'spent', 'spend',
  'paid', 'pay', 'pays', 'paying',
]);

const APROX = new Set([
  'como', 'about', 'around', 'roughly', 'approximately', 'aproximadamente',
  'casi', 'unos', 'unas', 'aprox', 'nearly', 'alrededor',
]);

const RANGO = new Set(['o', 'or', 'entre', 'between']);

const FECHA = new Set([
  'ayer', 'hoy', 'manana', 'anteayer', 'anoche', 'yesterday', 'today', 'tomorrow',
  'tonight', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
  'september', 'october', 'november', 'december',
]);

const RELOJ = new Set(['pm', 'am', 'mediodia', 'medianoche', 'noon', 'midnight', 'oclock']);

const FRECUENCIA = new Set([
  'cada', 'every', 'diario', 'diaria', 'diariamente', 'semanal', 'semanalmente',
  'mensual', 'mensualmente', 'anual', 'anualmente', 'daily', 'weekly', 'monthly',
  'yearly', 'annually', 'biweekly',
]);

const DURACION = new Set([
  'durante', 'hora', 'horas', 'minuto', 'minutos', 'segundo', 'segundos',
  'hour', 'hours', 'minute', 'minutes', 'second', 'seconds', 'rato',
  'semana', 'semanas', 'week', 'weeks', 'mes', 'meses', 'month', 'months',
]);

const CAMBIO = new Set([
  'cambie', 'cambiamos', 'cambiaron', 'cambiaste', 'cambio',
  'exchanged', 'converted', 'swapped',
]);

const RESIDUO = new Set([
  'desde', 'hasta', 'por', 'para', 'porque',
  'for', 'since', 'until', 'because',
  'ya', 'already',
]);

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

function hayClaseDeRechazo(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.startsWith('-') || t.startsWith('+') || t === '-') return true;
    if (MOVIMIENTO.has(t) || CAMBIO.has(t) || PASADO.has(t) || TENENCIA.has(t)) return true;
    if (APROX.has(t) || RANGO.has(t) || RELOJ.has(t) || FRECUENCIA.has(t) || DURACION.has(t)) {
      return true;
    }
    if (FECHA.has(t) || RESIDUO.has(t)) return true;
    if (t === 'las' && i > 0 && tokens[i - 1] === 'a') return true;
    if (t === 'cuenta' && tokens[i + 1] === 'con') return true;
    if (t === 'quedan' || t === 'queda') return true;
  }
  return false;
}

function contarVerbosDeuda(tokens: string[], idioma: Idioma): number {
  const tabla = idioma === 'es' ? VERBOS_DEUDA_ES : VERBOS_DEUDA_EN;
  let n = 0;
  for (const t of tokens) {
    if (tabla.has(t)) n += 1;
  }
  return n;
}

function cantidadValida(d: Decimal): number | null {
  const n = aNumero(d);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

function consumirMontoYMoneda(
  c: Cur,
  idioma: Idioma,
): { cantidad: number; moneda: string } | null {
  const num = consumirNumero(c.tokens, c.i, idioma);
  if (num === null) return null;
  c.i += num.n;
  if (idioma === 'es') eatIf(c, 'de');
  const mon = consumirMoneda(c.tokens, c.i, idioma);
  if (!mon.ok) return null;
  c.i += mon.n;
  const cantidad = cantidadValida(num.valor);
  if (cantidad === null) return null;
  return { cantidad, moneda: mon.codigo };
}

function armar(
  direccion: DireccionDeuda,
  sujetoTokens: string[] | null,
  idioma: Idioma,
  monto: { cantidad: number; moneda: string },
): ResultadoDeuda | null {
  if (sujetoTokens === null) {
    return { direccion, sujeto: null, cantidad: monto.cantidad, moneda: monto.moneda };
  }
  const sujeto = normalizarSujeto(sujetoTokens, idioma);
  if (sujeto === null) return null;
  return { direccion, sujeto, cantidad: monto.cantidad, moneda: monto.moneda };
}

function empiezaNumero(tokens: string[], i: number, idioma: Idioma): boolean {
  if (i >= tokens.length) return false;
  if (consumirNumero(tokens, i, idioma) !== null) return true;
  return pareceTokenNumerico(tokens[i]!, idioma);
}

function indiceNumero(tokens: string[], desde: number, idioma: Idioma): number {
  for (let i = desde; i < tokens.length; i++) {
    if (empiezaNumero(tokens, i, idioma)) return i;
  }
  return -1;
}

/** `Debo <X> <M>` / `Debo <X> <M> en|a <Sujeto>` / `Le debo <X> <M> a <Sujeto>` */
function formaDeboEs(tokens: string[]): ResultadoDeuda | null {
  const c: Cur = { tokens, i: 0 };
  eatIf(c, 'yo');
  const conLe = eatIf(c, 'le');
  if (!eatIf(c, 'debo')) return null;
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null) return null;

  if (done(c)) {
    // `Le debo 300 dólares`: el `le` apunta a un referente no nombrado.
    if (conLe) return null;
    return armar('debo', null, 'es', monto);
  }

  if (eatIf(c, 'en') || eatIf(c, 'a')) {
    if (done(c)) return null;
    const sujetoTokens = tokens.slice(c.i);
    c.i = tokens.length;
    return armar('debo', sujetoTokens, 'es', monto);
  }

  return null;
}

/** `En <Sujeto> debo <X> <M>` */
function formaEnDeboEs(tokens: string[]): ResultadoDeuda | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'en')) return null;
  const v = tokens.indexOf('debo', c.i);
  if (v <= c.i) return null;
  const sujetoTokens = tokens.slice(c.i, v);
  c.i = v;
  eatIf(c, 'yo');
  if (!eatIf(c, 'debo')) return null;
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null || !done(c)) return null;
  return armar('debo', sujetoTokens, 'es', monto);
}

/** `A <Sujeto> le debo <X> <M>` */
function formaASujetoLeDeboEs(tokens: string[]): ResultadoDeuda | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'a')) return null;
  const le = tokens.indexOf('le', c.i);
  if (le <= c.i) return null;
  const sujetoTokens = tokens.slice(c.i, le);
  c.i = le;
  if (!eatIf(c, 'le')) return null;
  eatIf(c, 'yo');
  if (!eatIf(c, 'debo')) return null;
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null || !done(c)) return null;
  return armar('debo', sujetoTokens, 'es', monto);
}

/** `<Sujeto> me debe <X> <M>` */
function formaSujetoMeDebeEs(tokens: string[]): ResultadoDeuda | null {
  const me = tokens.indexOf('me');
  if (me <= 0) return null;
  if (tokens[me + 1] !== 'debe') return null;
  const sujetoTokens = tokens.slice(0, me);
  const c: Cur = { tokens, i: me + 2 };
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null || !done(c)) return null;
  return armar('me_deben', sujetoTokens, 'es', monto);
}

/** `Me debe <X> <M> <Sujeto>` */
function formaMeDebeSujetoEs(tokens: string[]): ResultadoDeuda | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'me')) return null;
  if (!eatIf(c, 'debe')) return null;
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null || done(c)) return null;
  const sujetoTokens = tokens.slice(c.i);
  c.i = tokens.length;
  return armar('me_deben', sujetoTokens, 'es', monto);
}

/** `Me deben <X> <M>` — plural impersonal, sin deudor nombrado. */
function formaMeDebenEs(tokens: string[]): ResultadoDeuda | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'me')) return null;
  if (!eatIf(c, 'deben')) return null;
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null || !done(c)) return null;
  return armar('me_deben', null, 'es', monto);
}

/** `I owe <X> <M>` / `I owe <X> <M> on|to <Subject>` / `I owe <Subject> <X> <M>` */
function formaIOweEn(tokens: string[]): ResultadoDeuda | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'i')) return null;
  if (!eatIf(c, 'owe')) return null;

  if (empiezaNumero(tokens, c.i, 'en')) {
    const monto = consumirMontoYMoneda(c, 'en');
    if (monto === null) return null;
    if (done(c)) return armar('debo', null, 'en', monto);
    if (eatIf(c, 'on') || eatIf(c, 'to')) {
      if (done(c)) return null;
      const sujetoTokens = tokens.slice(c.i);
      return armar('debo', sujetoTokens, 'en', monto);
    }
    return null;
  }

  const n = indiceNumero(tokens, c.i, 'en');
  if (n <= c.i) return null;
  const sujetoTokens = tokens.slice(c.i, n);
  c.i = n;
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null || !done(c)) return null;
  return armar('debo', sujetoTokens, 'en', monto);
}

/** `On <Subject> I owe <X> <M>` */
function formaOnIOweEn(tokens: string[]): ResultadoDeuda | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'on')) return null;
  let iIdx = -1;
  for (let i = c.i; i < tokens.length - 1; i++) {
    if (tokens[i] === 'i' && tokens[i + 1] === 'owe') {
      iIdx = i;
      break;
    }
  }
  if (iIdx <= c.i) return null;
  const sujetoTokens = tokens.slice(c.i, iIdx);
  c.i = iIdx;
  if (!eatIf(c, 'i')) return null;
  if (!eatIf(c, 'owe')) return null;
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null || !done(c)) return null;
  return armar('debo', sujetoTokens, 'en', monto);
}

/** `<Subject> owes me <X> <M>` */
function formaOwesMeEn(tokens: string[]): ResultadoDeuda | null {
  let owes = -1;
  for (let i = 1; i < tokens.length - 1; i++) {
    if (tokens[i] === 'owes' && tokens[i + 1] === 'me') {
      owes = i;
      break;
    }
  }
  if (owes <= 0) return null;
  const sujetoTokens = tokens.slice(0, owes);
  const c: Cur = { tokens, i: owes + 2 };
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null || !done(c)) return null;
  return armar('me_deben', sujetoTokens, 'en', monto);
}

function intentar(tokens: string[], idioma: Idioma): ResultadoDeuda | null {
  if (idioma === 'es') {
    return (
      formaEnDeboEs(tokens) ??
      formaASujetoLeDeboEs(tokens) ??
      formaDeboEs(tokens) ??
      formaMeDebenEs(tokens) ??
      formaMeDebeSujetoEs(tokens) ??
      formaSujetoMeDebeEs(tokens)
    );
  }
  return (
    formaOnIOweEn(tokens) ??
    formaIOweEn(tokens) ??
    formaOwesMeEn(tokens)
  );
}

/**
 * Lee una deuda presente dictada.
 * La frase entera tiene que consumirse. Cualquier residuo, ambigüedad
 * o dato incompleto produce `null`.
 */
export function leerDeuda(frase: string, idioma: Idioma): ResultadoDeuda | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;

  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayMonedaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayClaseDeRechazo(tokens)) return null;
  if (contarVerbosDeuda(tokens, idioma) !== 1) return null;

  return intentar(tokens, idioma);
}
