/**
 * Lector de saldos de cuenta dictados.
 *
 * Recibe una frase y un idioma. Si la frase entera es un saldo limpio
 * (cuenta nombrada, verbo de tenencia, cantidad y moneda), devuelve
 * `{ cuenta, cantidad, moneda }`. Si hay residuo, duda o una clase del
 * censo, devuelve `null`.
 */

import { normalizarCuenta } from './cuentas.ts';
import { aNumero, esNoNegativo } from './decimal.ts';
import { consumirMoneda, hayMonedaAjena, hayMonedaAmbigua, haySimboloAmbiguo } from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena } from './numeros.ts';
import type { Decimal, Idioma, ResultadoSaldo } from './tipos.ts';

export type { CodigoMoneda, Idioma, ResultadoSaldo } from './tipos.ts';

type Cur = { tokens: string[]; i: number };

const VERBOS_TENENCIA_ES = new Set(['tiene', 'tengo', 'hay', 'queda', 'quedan']);
const VERBOS_TENENCIA_EN = new Set(['has', 'have', 'is', 'are']);

const MOVIMIENTO = new Set([
  'puse', 'pongo', 'puso', 'pusimos', 'pusieron',
  'saque', 'saco', 'sacamos', 'sacaron',
  'deposite', 'deposito', 'depositamos', 'depositaron',
  'retire', 'retiro', 'retiramos', 'retiraron',
  'transferi', 'transfiero', 'transfiro', 'transferimos',
  'envie', 'envio', 'mande', 'mando', 'gaste', 'gasto',
  'pague', 'pago', 'cobre', 'cobro',
  'deposited', 'deposit', 'deposits', 'depositing',
  'withdrew', 'withdraw', 'withdraws', 'withdrawing', 'withdrawn',
  'put', 'puts', 'putting',
  'transferred', 'transfer', 'transfers', 'transferring',
  'sent', 'send', 'sends', 'spent', 'spend', 'paid', 'pay',
]);

const DEUDA = new Set([
  'debo', 'debe', 'debemos', 'deben', 'debes', 'deuda',
  'owe', 'owes', 'owed', 'owing',
]);

const PASADO = new Set([
  'tenia', 'tenias', 'teniamos', 'tenian', 'tuve', 'hubo', 'quedaba', 'quedaban',
  'had', 'held',
]);

const APROX = new Set([
  'como', 'about', 'around', 'roughly', 'approximately', 'aproximadamente',
  'casi', 'unos', 'unas', 'aprox', 'mas', 'menos', 'minus', 'nearly',
  'entre', 'between', 'alrededor',
]);

const RANGO = new Set(['o', 'or']);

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
    if (MOVIMIENTO.has(t) || DEUDA.has(t) || PASADO.has(t) || CAMBIO.has(t)) return true;
    if (APROX.has(t) || RANGO.has(t) || FECHA.has(t) || RELOJ.has(t) || FRECUENCIA.has(t) || DURACION.has(t)) {
      return true;
    }
    if (t === 'las' && i > 0 && tokens[i - 1] === 'a') return true;
  }
  return false;
}

function cantidadValida(d: Decimal): number | null {
  if (!esNoNegativo(d)) return null;
  const n = aNumero(d);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

function consumirMontoYMoneda(
  c: Cur,
  idioma: Idioma,
): { cantidad: number; moneda: string } | null {
  const num = consumirNumero(c.tokens, c.i, idioma);
  if (num === null) return null;
  c.i += num.n;
  // «un millón de dólares»: el `de` es enlace, no residuo.
  if (idioma === 'es') eatIf(c, 'de');
  const mon = consumirMoneda(c.tokens, c.i, idioma);
  if (!mon.ok) return null;
  c.i += mon.n;
  const cantidad = cantidadValida(num.valor);
  if (cantidad === null) return null;
  return { cantidad, moneda: mon.codigo };
}

function armar(cuentaTokens: string[], idioma: Idioma, monto: { cantidad: number; moneda: string }): ResultadoSaldo | null {
  const cuenta = normalizarCuenta(cuentaTokens, idioma);
  if (cuenta === null) return null;
  return { cuenta, cantidad: monto.cantidad, moneda: monto.moneda };
}

function esVerboTenencia(token: string | undefined, idioma: Idioma): boolean {
  if (token === undefined) return false;
  return idioma === 'es' ? VERBOS_TENENCIA_ES.has(token) : VERBOS_TENENCIA_EN.has(token);
}

function indiceVerbo(tokens: string[], desde: number, idioma: Idioma): number {
  for (let i = desde; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (idioma === 'es' && t === 'cuenta' && tokens[i + 1] === 'con') return i;
    if (esVerboTenencia(t, idioma)) return i;
  }
  return -1;
}

/** `<Cuenta> tiene/cuenta con <X> <M>` */
function formaCuentaVerboEs(tokens: string[]): ResultadoSaldo | null {
  const v = indiceVerbo(tokens, 1, 'es');
  if (v <= 0) return null;
  const cuentaTokens = tokens.slice(0, v);
  const c: Cur = { tokens, i: v };
  if (peek(c) === 'cuenta' && tokens[c.i + 1] === 'con') {
    eat(c);
    eat(c);
  } else if (peek(c) === 'tiene') {
    eat(c);
  } else {
    return null;
  }
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null || !done(c)) return null;
  return armar(cuentaTokens, 'es', monto);
}

/** `En <Cuenta> quedan/queda/hay/tengo <X> <M>` */
function formaEnCuentaEs(tokens: string[]): ResultadoSaldo | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'en')) return null;
  const v = indiceVerbo(tokens, c.i + 1, 'es');
  if (v <= c.i) return null;
  const verbo = tokens[v]!;
  if (verbo !== 'quedan' && verbo !== 'queda' && verbo !== 'hay' && verbo !== 'tengo') return null;
  const cuentaTokens = tokens.slice(c.i, v);
  c.i = v + 1;
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null || !done(c)) return null;
  return armar(cuentaTokens, 'es', monto);
}

/** `Quedan/Queda/Hay/Tengo <X> <M> en <Cuenta>` */
function formaMontoEnCuentaEs(tokens: string[]): ResultadoSaldo | null {
  const c: Cur = { tokens, i: 0 };
  const verbo = peek(c);
  if (verbo !== 'quedan' && verbo !== 'queda' && verbo !== 'hay' && verbo !== 'tengo') return null;
  eat(c);
  const monto = consumirMontoYMoneda(c, 'es');
  if (monto === null) return null;
  if (!eatIf(c, 'en')) return null;
  if (done(c)) return null;
  const cuentaTokens = tokens.slice(c.i);
  c.i = tokens.length;
  return armar(cuentaTokens, 'es', monto);
}

/** `<Account> has <X> <M>` */
function formaCuentaHasEn(tokens: string[]): ResultadoSaldo | null {
  const v = tokens.indexOf('has');
  if (v <= 0) return null;
  const cuentaTokens = tokens.slice(0, v);
  const c: Cur = { tokens, i: v + 1 };
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null || !done(c)) return null;
  return armar(cuentaTokens, 'en', monto);
}

/** `There is/are <X> <M> [left] in <Account>` */
function formaThereEn(tokens: string[]): ResultadoSaldo | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'there')) return null;
  if (!eatIf(c, 'is') && !eatIf(c, 'are')) return null;
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null) return null;
  eatIf(c, 'left');
  if (!eatIf(c, 'in')) return null;
  if (done(c)) return null;
  const cuentaTokens = tokens.slice(c.i);
  return armar(cuentaTokens, 'en', monto);
}

/** `<X> <M> is/are left in <Account>` */
function formaLeftEn(tokens: string[]): ResultadoSaldo | null {
  const c: Cur = { tokens, i: 0 };
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null) return null;
  if (!eatIf(c, 'is') && !eatIf(c, 'are')) return null;
  if (!eatIf(c, 'left')) return null;
  if (!eatIf(c, 'in')) return null;
  if (done(c)) return null;
  const cuentaTokens = tokens.slice(c.i);
  return armar(cuentaTokens, 'en', monto);
}

/** `In <Account> there is/are <X> <M> [left]` */
function formaInCuentaEn(tokens: string[]): ResultadoSaldo | null {
  const c: Cur = { tokens, i: 0 };
  if (!eatIf(c, 'in')) return null;
  const there = tokens.indexOf('there', c.i);
  if (there <= c.i) return null;
  const cuentaTokens = tokens.slice(c.i, there);
  c.i = there;
  if (!eatIf(c, 'there')) return null;
  if (!eatIf(c, 'is') && !eatIf(c, 'are')) return null;
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null) return null;
  eatIf(c, 'left');
  if (!done(c)) return null;
  return armar(cuentaTokens, 'en', monto);
}

/** `I have <X> <M> in <Account>` — la cuenta va nombrada; sin ella es `null`. */
function formaIHaveEn(tokens: string[]): ResultadoSaldo | null {
  const c: Cur = { tokens, i: 0 };
  eatIf(c, 'i');
  if (!eatIf(c, 'have')) return null;
  const monto = consumirMontoYMoneda(c, 'en');
  if (monto === null) return null;
  if (!eatIf(c, 'in')) return null;
  if (done(c)) return null;
  const cuentaTokens = tokens.slice(c.i);
  return armar(cuentaTokens, 'en', monto);
}

function intentar(tokens: string[], idioma: Idioma): ResultadoSaldo | null {
  if (idioma === 'es') {
    return (
      formaEnCuentaEs(tokens) ??
      formaMontoEnCuentaEs(tokens) ??
      formaCuentaVerboEs(tokens)
    );
  }
  return (
    formaThereEn(tokens) ??
    formaInCuentaEn(tokens) ??
    formaLeftEn(tokens) ??
    formaIHaveEn(tokens) ??
    formaCuentaHasEn(tokens)
  );
}

/**
 * Lee un saldo de cuenta dictado.
 * La frase entera tiene que consumirse. Cualquier residuo, ambigüedad
 * o dato incompleto produce `null`.
 */
export function leerSaldo(frase: string, idioma: Idioma): ResultadoSaldo | null {
  if (typeof frase !== 'string' || !esIdioma(idioma)) return null;
  const normal = normalizarFrase(frase);
  if (normal.length === 0) return null;
  const tokens = tokenizar(normal);
  if (tokens.length === 0) return null;
  if (haySimboloAmbiguo(tokens) || hayMonedaAmbigua(tokens)) return null;
  if (hayMonedaAjena(tokens, idioma) || hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (hayClaseDeRechazo(tokens)) return null;
  return intentar(tokens, idioma);
}
