/**
 * Lector del programa recurrente dicho.
 *
 * Recibe una frase, un idioma y, opcionalmente, `hoy` (`YYYY-MM-DD`).
 * Si la frase es un programa limpio —verbo declarativo en presente, sujeto,
 * cantidad, moneda nombrada y ritmo— devuelve `ProgramaRecurrenteLeido`.
 * Residuo, duda o clase del censo → `null`.
 *
 * Una fecha de inicio completa con año no necesita `hoy`.
 * Una fecha relativa o parcial sin `hoy` válido devuelve `null` sin reloj.
 */

import { parsearIso, type Civil } from './calendario.ts';
import { aNumero } from './decimal.ts';
import { buscarInicio, resolverInicio } from './inicios.ts';
import {
  consumirMoneda,
  contarMencionesMoneda,
  hayMonedaAjena,
  hayMonedaAmbigua,
  haySimboloAmbiguo,
} from './monedas.ts';
import { normalizarFrase, tokenizar } from './normalizar.ts';
import { consumirNumero, hayPalabraNumericaAjena } from './numeros.ts';
import { buscarRitmo, esDiaSemana, marcasRitmoAjenas } from './ritmos.ts';
import { normalizarSujeto } from './sujetos.ts';
import type {
  AnclaPrograma,
  Idioma,
  ProgramaRecurrenteLeido,
  RitmoPrograma,
} from './tipos.ts';

export type {
  AnclaPrograma,
  DiaSemana,
  Idioma,
  Moneda,
  ProgramaRecurrenteLeido,
  RitmoPrograma,
} from './tipos.ts';

const VERBOS_ES = new Set([
  'pago', 'pongo', 'abono', 'transfiero', 'paso', 'deposito',
  'envio', 'mando', 'ahorro',
]);

const VERBOS_EN = new Set([
  'pay', 'put', 'transfer', 'move', 'deposit', 'send', 'save',
]);

const PASADO = new Set([
  'pague', 'puse', 'abone', 'transferi', 'pase', 'deposite', 'envie', 'mande',
  'ahorre', 'pague', 'pagamos', 'pagaron', 'pusieron',
  'paid', 'transferred', 'moved', 'deposited', 'sent', 'saved',
]);

const META = new Set([
  'quiero', 'quiere', 'queremos', 'quisiera', 'meta', 'metas',
  'want', 'wants', 'goal', 'goals', 'wish',
]);

const FUTURO = new Set([
  'voy', 'vamos', 'ire', 'going', 'gonna', 'will', 'would',
]);

const SALDO_DEUDA = new Set([
  'tengo', 'tiene', 'quedan', 'queda', 'hay', 'debo', 'debe', 'deben',
  'have', 'has', 'owe', 'owes', 'left',
]);

const APROX = new Set([
  'como', 'about', 'around', 'roughly', 'approximately', 'aproximadamente',
  'casi', 'unos', 'unas', 'aprox', 'nearly', 'some', 'alrededor',
]);

const RANGO = new Set(['entre', 'between']);

const PUNTUACION = new Set([',', '.', ';', ':', '!', '?', '¿', '¡']);

const PEGAMENTO_ES = new Set([
  'yo', 'a', 'al', 'en', 'de', 'del',
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
  'mi', 'mis',
]);

const PEGAMENTO_EN = new Set([
  'i', 'to', 'into', 'in', 'on', 'of',
  'the', 'a', 'an', 'my',
]);

const VERBOS_AJENOS_ES = VERBOS_EN;
const VERBOS_AJENOS_EN = VERBOS_ES;

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function verbosDe(idioma: Idioma): Set<string> {
  return idioma === 'es' ? VERBOS_ES : VERBOS_EN;
}

function pegamentoDe(idioma: Idioma): Set<string> {
  return idioma === 'es' ? PEGAMENTO_ES : PEGAMENTO_EN;
}

function hayClaseDeRechazo(tokens: string[], idioma: Idioma): boolean {
  const ajenos = idioma === 'es' ? VERBOS_AJENOS_ES : VERBOS_AJENOS_EN;
  const ritmoAjeno = new Set(marcasRitmoAjenas(idioma));
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.startsWith('+') || (t.startsWith('-') && t !== '-')) return true;
    if (t === '-') {
      const prev = tokens[i - 1];
      const next = tokens[i + 1];
      const iso = prev !== undefined && next !== undefined
        && /^[0-9]{2,4}$/u.test(prev) && /^[0-9]{2}$/u.test(next);
      if (!iso) return true;
      continue;
    }
    if (PASADO.has(t) || META.has(t) || FUTURO.has(t) || SALDO_DEUDA.has(t)) return true;
    if (APROX.has(t) || RANGO.has(t)) return true;
    if (t === 'o' || t === 'or') return true;
    if (ajenos.has(t) || ritmoAjeno.has(t)) return true;
    if (idioma === 'es' && (t === 'starting' || t === 'today' || t === 'tomorrow')) return true;
    if (idioma === 'en' && (t === 'desde' || t === 'hoy' || t === 'manana')) return true;
  }
  return false;
}

function marcar(usado: boolean[], desde: number, hasta: number): void {
  for (let i = desde; i < hasta; i++) usado[i] = true;
}

function hayConflictoDeDias(tokens: string[], idioma: Idioma): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t !== 'y' && t !== 'and') continue;
    const prev = tokens[i - 1];
    const next = tokens[i + 1];
    if (prev !== undefined && next !== undefined) {
      if (esDiaSemana(prev, idioma) && esDiaSemana(next, idioma)) return true;
      if (/^[0-9]+$/u.test(prev) && (next === 'el' || next === 'the' || /^[0-9]+$/u.test(next))) {
        return true;
      }
    }
    // el 15 y el 30
    if (prev !== undefined && /^[0-9]+$/u.test(prev) && (next === 'el' || next === 'the')) return true;
  }
  return false;
}

type CantidadMoneda = { cantidad: number; moneda: string; desde: number; hasta: number };

function leerCantidadMoneda(
  tokens: string[],
  usado: boolean[],
  idioma: Idioma,
): CantidadMoneda | null | 'varias' {
  const hallados: CantidadMoneda[] = [];
  let i = 0;
  while (i < tokens.length) {
    if (usado[i]) {
      i += 1;
      continue;
    }

    const monAntes = consumirMoneda(tokens, i, idioma);
    if (monAntes.ok) {
      let j = i + monAntes.n;
      while (j < tokens.length && usado[j]) j += 1;
      const num = j < tokens.length && !usado[j] ? consumirNumero(tokens, j, idioma) : null;
      if (num !== null) {
        const cantidad = aNumero(num.valor);
        hallados.push({ cantidad, moneda: monAntes.codigo, desde: i, hasta: j + num.n });
        i = j + num.n;
        continue;
      }
    }

    const num = consumirNumero(tokens, i, idioma);
    if (num !== null) {
      let j = i + num.n;
      while (j < tokens.length && usado[j]) j += 1;
      // «un millón de dólares»
      if (idioma === 'es' && tokens[j] === 'de' && !usado[j]) j += 1;
      const mon = j < tokens.length && !usado[j] ? consumirMoneda(tokens, j, idioma) : null;
      if (mon !== null && mon.ok) {
        const cantidad = aNumero(num.valor);
        hallados.push({ cantidad, moneda: mon.codigo, desde: i, hasta: j + mon.n });
        i = j + mon.n;
        continue;
      }
    }

    i += 1;
  }

  if (hallados.length > 1) return 'varias';
  if (hallados.length === 0) return null;
  return hallados[0]!;
}

function contarVerbos(tokens: string[], usado: boolean[], idioma: Idioma): number[] {
  const verbos = verbosDe(idioma);
  const idxs: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (usado[i]) continue;
    if (verbos.has(tokens[i]!)) idxs.push(i);
  }
  return idxs;
}

function extraerSujeto(tokens: string[], usado: boolean[], idioma: Idioma): string | null {
  const pegamento = pegamentoDe(idioma);
  const piezas: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (usado[i]) continue;
    const t = tokens[i]!;
    if (PUNTUACION.has(t)) continue;
    if (t === '-' || t === '+') return null;
    if (/^[0-9.,]+$/u.test(t)) return null;
    if (pegamento.has(t) && piezas.length === 0) continue;
    if (t === 'yo' || t === 'i') continue;
    piezas.push(t);
  }
  // recorta pegamento residual al final
  while (piezas.length > 0 && pegamento.has(piezas[piezas.length - 1]!)) piezas.pop();
  return normalizarSujeto(piezas);
}

function hoyCivil(hoy: string | undefined): Civil | null | 'invalido' {
  if (hoy === undefined) return null;
  if (typeof hoy !== 'string') return 'invalido';
  const c = parsearIso(hoy);
  if (c === null) return 'invalido';
  return c;
}

/**
 * Lee un programa recurrente dicho.
 * Frase incompleta, ambigua o de otra clase → `null`.
 */
export function leerProgramaRecurrente(
  frase: string,
  idioma: 'es' | 'en',
  hoy?: string,
): ProgramaRecurrenteLeido | null {
  if (!esIdioma(idioma)) return null;
  if (typeof frase !== 'string') return null;

  const hoyLeido = hoyCivil(hoy);
  if (hoyLeido === 'invalido') return null;

  const normalizada = normalizarFrase(frase);
  if (normalizada.length === 0) return null;
  const tokens = tokenizar(normalizada).filter((t) => !PUNTUACION.has(t));
  if (tokens.length === 0) return null;

  if (hayClaseDeRechazo(tokens, idioma)) return null;
  if (hayMonedaAmbigua(tokens) || haySimboloAmbiguo(tokens) || hayMonedaAjena(tokens, idioma)) {
    return null;
  }
  if (hayPalabraNumericaAjena(tokens, idioma)) return null;
  if (contarMencionesMoneda(tokens, idioma) > 1) return null;
  if (hayConflictoDeDias(tokens, idioma)) return null;

  const ritmoBusq = buscarRitmo(tokens, idioma);
  if (!ritmoBusq.ok || ritmoBusq.hallazgo === null) return null;
  const ritmoHallado = ritmoBusq.hallazgo;

  const inicioBusq = buscarInicio(tokens, idioma);
  if (!inicioBusq.ok) return null;
  const inicioHallado = inicioBusq.hallazgo;

  if (ritmoHallado.ancla !== null && inicioHallado !== null) return null;

  const usado = tokens.map(() => false);
  marcar(usado, ritmoHallado.desde, ritmoHallado.hasta);
  if (inicioHallado !== null) marcar(usado, inicioHallado.desde, inicioHallado.hasta);

  const verbos = contarVerbos(tokens, usado, idioma);
  if (verbos.length !== 1) return null;
  usado[verbos[0]!] = true;

  const monto = leerCantidadMoneda(tokens, usado, idioma);
  if (monto === null || monto === 'varias') return null;
  if (!Number.isFinite(monto.cantidad) || monto.cantidad <= 0) return null;
  marcar(usado, monto.desde, monto.hasta);

  const sujeto = extraerSujeto(tokens, usado, idioma);
  if (sujeto === null) return null;

  let ancla: AnclaPrograma | null = ritmoHallado.ancla;
  if (inicioHallado !== null) {
    const fecha = resolverInicio(inicioHallado.fecha, hoyLeido);
    if (fecha === null) return null;
    ancla = { tipo: 'fecha_inicio', fecha };
  }

  const ritmo: RitmoPrograma = ritmoHallado.ritmo;
  return {
    sujeto,
    cantidad: monto.cantidad,
    moneda: monto.moneda,
    ritmo,
    ancla,
  };
}
