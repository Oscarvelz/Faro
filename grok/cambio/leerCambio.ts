/**
 * Lector de cambios de moneda dictados.
 *
 * Recibe una frase y un idioma. Si la frase entera es un cambio limpio
 * (dos montos, o un monto con tasa nombrada y ambas monedas), devuelve
 * el resultado. Si hay residuo, duda o una clase del censo, devuelve `null`.
 */

import { consumirMoneda, hayMonedaAjena, hayMonedaAmbigua, haySimboloAmbiguo } from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena } from './numeros.ts';
import { aNumero, destinoCalculado, esPositivo, tasaCalculada } from './redondeo.ts';
import type { Decimal, Idioma, ResultadoCambio } from './tipos.ts';

export type { CodigoMoneda, Idioma, ResultadoCambio } from './tipos.ts';

type Cur = { tokens: string[]; i: number };

const VERBOS_ES = new Set(['cambie', 'cambiamos', 'cambiaron', 'cambiaste']);
const VERBOS_EN_FOR = new Set(['exchanged', 'changed', 'converted', 'swapped']);
const VERBOS_EN_TASA = new Set(['exchanged', 'changed', 'converted']);

const APROX = new Set([
  'como', 'about', 'around', 'roughly', 'approximately', 'aproximadamente',
  'casi', 'unos', 'unas', 'aprox', 'mas', 'menos', 'minus', 'nearly',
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
    if (t.startsWith('-') || t.startsWith('+')) return true;
    if (APROX.has(t) || RANGO.has(t) || FECHA.has(t) || RELOJ.has(t) || FRECUENCIA.has(t) || DURACION.has(t)) {
      return true;
    }
    if (t === 'las' && i > 0 && tokens[i - 1] === 'a') return true;
  }
  return false;
}

function montoPositivo(d: Decimal): boolean {
  if (!esPositivo(d)) return false;
  const n = aNumero(d);
  return Number.isFinite(n) && n > 0;
}

function armarForma1(
  origen: Decimal,
  monedaOrigen: string,
  destino: Decimal,
  monedaDestino: string,
): ResultadoCambio | null {
  if (!montoPositivo(origen) || !montoPositivo(destino)) return null;
  if (monedaOrigen === monedaDestino) return null;
  const tasa = tasaCalculada(destino, origen);
  if (tasa === null || !montoPositivo(tasa)) return null;
  const cantidadOrigen = aNumero(origen);
  const cantidadDestino = aNumero(destino);
  const tasaN = aNumero(tasa);
  if (![cantidadOrigen, cantidadDestino, tasaN].every((n) => Number.isFinite(n) && n > 0)) return null;
  return {
    cantidadOrigen,
    monedaOrigen,
    cantidadDestino,
    monedaDestino,
    tasa: tasaN,
    tasaEsCalculada: true,
    cantidadDestinoEsCalculada: false,
  };
}

function armarForma2(
  origen: Decimal,
  monedaOrigen: string,
  monedaDestino: string,
  tasa: Decimal,
): ResultadoCambio | null {
  if (!montoPositivo(origen) || !montoPositivo(tasa)) return null;
  if (monedaOrigen === monedaDestino) return null;
  const destino = destinoCalculado(origen, tasa);
  if (destino === null || !montoPositivo(destino)) return null;
  const cantidadOrigen = aNumero(origen);
  const cantidadDestino = aNumero(destino);
  const tasaN = aNumero(tasa);
  if (![cantidadOrigen, cantidadDestino, tasaN].every((n) => Number.isFinite(n) && n > 0)) return null;
  return {
    cantidadOrigen,
    monedaOrigen,
    cantidadDestino,
    monedaDestino,
    tasa: tasaN,
    tasaEsCalculada: false,
    cantidadDestinoEsCalculada: true,
  };
}

function consumirMontoYMoneda(
  c: Cur,
  idioma: Idioma,
): { cantidad: Decimal; moneda: string } | null {
  const num = consumirNumero(c.tokens, c.i, idioma);
  if (num === null) return null;
  c.i += num.n;
  const mon = consumirMoneda(c.tokens, c.i, idioma);
  if (!mon.ok) return null;
  c.i += mon.n;
  return { cantidad: num.valor, moneda: mon.codigo };
}

function consumirMonedaSola(c: Cur, idioma: Idioma): string | null {
  const mon = consumirMoneda(c.tokens, c.i, idioma);
  if (!mon.ok) return null;
  c.i += mon.n;
  return mon.codigo;
}

function consumirTasa(c: Cur, idioma: Idioma): Decimal | null {
  const num = consumirNumero(c.tokens, c.i, idioma);
  if (num === null) return null;
  c.i += num.n;
  return num.valor;
}

function verboCambioEs(c: Cur): boolean {
  eatIf(c, 'yo');
  const t = peek(c);
  if (t !== undefined && VERBOS_ES.has(t)) {
    eat(c);
    return true;
  }
  return false;
}

/** Forma 1 directa ES: Cambié X M1 (y me dieron | y recibí | por) Y M2 */
function forma1DirectaEs(tokens: string[]): ResultadoCambio | null {
  const c: Cur = { tokens, i: 0 };
  if (!verboCambioEs(c)) return null;
  const orig = consumirMontoYMoneda(c, 'es');
  if (orig === null) return null;

  if (eatIf(c, 'y')) {
    if (eatIf(c, 'me')) {
      if (!eatIf(c, 'dieron')) return null;
    } else if (!eatIf(c, 'recibi')) {
      return null;
    }
  } else if (!eatIf(c, 'por')) {
    return null;
  }

  const dest = consumirMontoYMoneda(c, 'es');
  if (dest === null || !done(c)) return null;
  return armarForma1(orig.cantidad, orig.moneda, dest.cantidad, dest.moneda);
}

/** Forma 1 invertida ES: Me dieron / Recibí Y M2 por X M1 */
function forma1InvertidaEs(tokens: string[]): ResultadoCambio | null {
  const c: Cur = { tokens, i: 0 };
  if (eatIf(c, 'me')) {
    if (!eatIf(c, 'dieron')) return null;
  } else if (!eatIf(c, 'recibi')) {
    return null;
  }
  const dest = consumirMontoYMoneda(c, 'es');
  if (dest === null) return null;
  if (!eatIf(c, 'por')) return null;
  const orig = consumirMontoYMoneda(c, 'es');
  if (orig === null || !done(c)) return null;
  return armarForma1(orig.cantidad, orig.moneda, dest.cantidad, dest.moneda);
}

/** Forma 2 ES */
function forma2Es(tokens: string[]): ResultadoCambio | null {
  const c: Cur = { tokens, i: 0 };
  if (!verboCambioEs(c)) return null;
  const orig = consumirMontoYMoneda(c, 'es');
  if (orig === null) return null;

  // Cambié X M1 a M2 a T
  if (peek(c) === 'a') {
    const save = c.i;
    eat(c);
    const destMon = consumirMonedaSola(c, 'es');
    if (destMon !== null && eatIf(c, 'a')) {
      const tasa = consumirTasa(c, 'es');
      if (tasa !== null && done(c)) return armarForma2(orig.cantidad, orig.moneda, destMon, tasa);
    }
    c.i = save;
    eat(c); // a
    const tasa = consumirTasa(c, 'es');
    if (tasa === null) return null;
    const destMon2 = consumirMonedaSola(c, 'es');
    if (destMon2 === null) return null;
    if (eatIf(c, 'por')) {
      const origenOtraVez = consumirMonedaSola(c, 'es');
      if (origenOtraVez === null || origenOtraVez !== orig.moneda) return null;
    }
    if (!done(c)) return null;
    return armarForma2(orig.cantidad, orig.moneda, destMon2, tasa);
  }

  // Cambié X M1 por M2 a T
  if (eatIf(c, 'por')) {
    const destMon = consumirMonedaSola(c, 'es');
    if (destMon === null) return null;
    if (!eatIf(c, 'a')) return null;
    const tasa = consumirTasa(c, 'es');
    if (tasa === null || !done(c)) return null;
    return armarForma2(orig.cantidad, orig.moneda, destMon, tasa);
  }

  return null;
}

function forma1DirectaEn(tokens: string[]): ResultadoCambio | null {
  const c: Cur = { tokens, i: 0 };
  eatIf(c, 'i');
  const verbo = peek(c);
  if (verbo === undefined) return null;

  if (VERBOS_EN_FOR.has(verbo)) {
    eat(c);
    const orig = consumirMontoYMoneda(c, 'en');
    if (orig === null) return null;

    if (eatIf(c, 'for')) {
      const dest = consumirMontoYMoneda(c, 'en');
      if (dest === null || !done(c)) return null;
      return armarForma1(orig.cantidad, orig.moneda, dest.cantidad, dest.moneda);
    }

    if (verbo !== 'swapped' && eatIf(c, 'and')) {
      if (!eatIf(c, 'got') && !eatIf(c, 'received')) return null;
      const dest = consumirMontoYMoneda(c, 'en');
      if (dest === null || !done(c)) return null;
      return armarForma1(orig.cantidad, orig.moneda, dest.cantidad, dest.moneda);
    }
  }
  return null;
}

function forma1InvertidaEn(tokens: string[]): ResultadoCambio | null {
  const c: Cur = { tokens, i: 0 };
  if (eatIf(c, 'they')) {
    if (!eatIf(c, 'gave') || !eatIf(c, 'me')) return null;
  } else {
    eatIf(c, 'i');
    if (!eatIf(c, 'got') && !eatIf(c, 'received')) return null;
  }
  const dest = consumirMontoYMoneda(c, 'en');
  if (dest === null) return null;
  if (!eatIf(c, 'for')) return null;
  const orig = consumirMontoYMoneda(c, 'en');
  if (orig === null || !done(c)) return null;
  return armarForma1(orig.cantidad, orig.moneda, dest.cantidad, dest.moneda);
}

function forma2En(tokens: string[]): ResultadoCambio | null {
  const c: Cur = { tokens, i: 0 };
  eatIf(c, 'i');
  const verbo = peek(c);
  if (verbo === undefined || !VERBOS_EN_TASA.has(verbo)) return null;
  eat(c);
  const orig = consumirMontoYMoneda(c, 'en');
  if (orig === null) return null;

  // to/into/for M2 at T
  if (eatIf(c, 'to') || eatIf(c, 'into') || eatIf(c, 'for')) {
    const destMon = consumirMonedaSola(c, 'en');
    if (destMon === null) return null;
    if (!eatIf(c, 'at')) return null;
    const tasa = consumirTasa(c, 'en');
    if (tasa === null || !done(c)) return null;
    return armarForma2(orig.cantidad, orig.moneda, destMon, tasa);
  }

  // at T M2 [per M1]
  if (eatIf(c, 'at')) {
    const tasa = consumirTasa(c, 'en');
    if (tasa === null) return null;
    const destMon = consumirMonedaSola(c, 'en');
    if (destMon === null) return null;
    if (eatIf(c, 'per')) {
      const origenOtraVez = consumirMonedaSola(c, 'en');
      if (origenOtraVez === null || origenOtraVez !== orig.moneda) return null;
    }
    if (!done(c)) return null;
    return armarForma2(orig.cantidad, orig.moneda, destMon, tasa);
  }

  return null;
}

function intentar(tokens: string[], idioma: Idioma): ResultadoCambio | null {
  if (idioma === 'es') {
    return (
      forma1InvertidaEs(tokens) ??
      forma1DirectaEs(tokens) ??
      forma2Es(tokens)
    );
  }
  return (
    forma1InvertidaEn(tokens) ??
    forma1DirectaEn(tokens) ??
    forma2En(tokens)
  );
}

/**
 * Lee un cambio de moneda dictado.
 * La frase entera tiene que consumirse. Cualquier residuo, ambigüedad
 * o dato incompleto produce `null`.
 */
export function leerCambio(frase: string, idioma: Idioma): ResultadoCambio | null {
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
