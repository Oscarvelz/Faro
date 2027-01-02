/**
 * LA CIFRA CALCULADA (ley de Oscar del 2 de enero de 2027: «Sí, que lo diga»).
 *
 * Lo que es: el aviso corto de que una cifra calculada entre dos monedas —
 * lo que queda, el promedio, la diferencia, el porcentaje, la proyección,
 * cuánto dura, si alcanza — está hecha con todo convertido.
 *
 * Lo que no es: no calcula nada, no cambia ninguna cifra y no toca lo
 * ASENTADO (eso es moneda-asentada.ts).
 *
 * Cómo sabe cuál cruzó monedas: no lo adivina por familia. La misma
 * pregunta se contesta otra vez con la tasa movida; la cifra que cambia
 * depende de la tasa, y la que no cambia, no. Si la frase ya la nombra como
 * convertida, no se repite. Si ninguna cambia, el texto sale igual.
 */
import { monedaEnPalabra } from "./moneda-asentada.ts";
import type { Currency, Lang, LedgerState } from "./types.ts";

/** Cuánto se mueve la tasa en la segunda vuelta. */
const MOVIDA = 1.13;
const CIFRA = /(?:US\$|C\$\s?|\$)?\d[\d,]*(?:\.\d+)?%?/g;
const NOMBRE = /convertid[oa]s?|converted|\b(?:en|in) (?:c[oó]rdobas|dólares|dollars)\b/i;
const NOMBRE_DETRAS = /^[^.;:()\d]{0,30}(?:convertid[oa]s?|converted|(?:a|con) la tasa|\bat your)/i;
/** La tasa misma, dicha: «(36.7000 córdobas por dólar)», «(C$ 36.6243 por dólar)». No es una cifra del libro. */
const TASA_DICHA = /(?:C\$\s?)?\d[\d.]*(?: c[oó]rdobas)? (?:por dólar|per dollar)|(?<=(?:dólar está a|dollar is at) )(?:C\$\s?)?\d[\d.]*/gi;
/** La frase entera dice que usó la tasa guardada: «…son C$6,790.15, con la tasa de tu libro». */
const CON_LA_TASA = /con la tasa de|a tu tasa anotada|\bat (?:your|the) (?:book|exchange|recorded rate)/i;
/** La frase siguiente nombra la conversión de esta: la pregunta pidió una moneda, o la suma de dos tarjetas va en la mayor. */
const LA_QUE_SIGUE_NOMBRA = /^\s+(?:(?:En|In) (?:c[oó]rdobas|dólares|dollars), (?:los|your)\b|La suma va en |The sum is in )/;

const limpio = (s: string) => s.replace(/,$/, "");

/** ¿Algo del libro, o de la pregunta, vive en la moneda que no es la de la pantalla? Sin eso no hay nada que cruzar. */
export function puedeCruzar(state: LedgerState, raw: string): boolean {
  const { display, rateE4 } = state.settings;
  if (!(rateE4 > 0)) return false;
  const otra: Currency = display === "NIO" ? "USD" : "NIO";
  if (otra === "USD" ? /\$|d[oó]lar|dollar|usd|bucks|verdes|gringos/i.test(raw) : /c\$|c[oó]rdoba|\bcords?\b|\bnio\b|pesos/i.test(raw)) return true;
  const visto = new Set<object>([state.settings]);
  const guarda = (x: unknown): boolean => {
    if (x === otra) return true;
    if (!x || typeof x !== "object" || visto.has(x)) return false;
    visto.add(x);
    for (const v of Object.values(x)) if (guarda(v)) return true;
    return false;
  };
  return guarda(state);
}

export function conTasaMovida(state: LedgerState): LedgerState {
  return { ...state, settings: { ...state.settings, rateE4: Math.round(state.settings.rateE4 * MOVIDA) } };
}

/** La cifra ya se dijo convertida: el nombre va justo delante, sin otro monto ni fin de frase en medio, o justo detrás. */
function yaNombrada(texto: string, desde: number, hasta: number): boolean {
  const fin = finDeFrase(texto, desde);
  const frase = texto.slice(Math.max(texto.lastIndexOf(". ", desde), texto.lastIndexOf("? ", desde)) + 1, fin);
  // «(que son C$3,670 con la tasa de tu Mesa de cambio)» nombra lo que va dentro del paréntesis, no lo de fuera.
  const rel = desde - (fin - frase.length);
  const suya = frase.replace(/\([^()]*\)/g, (p, i: number) => (rel > i && rel < i + p.length ? p : ""));
  if (CON_LA_TASA.test(suya) || LA_QUE_SIGUE_NOMBRA.test(texto.slice(fin))) return true;
  const antes = texto.slice(Math.max(0, desde - 160), desde).replace(TASA_DICHA, "");
  const tramo = antes.slice(Math.max(antes.lastIndexOf(". "), antes.search(/[$%][^$%]*$/)) + 1);
  // «$525.02 (C$19,268.37 en tu moneda de vista, con la tasa de tu libro…)»: el paréntesis pegado la nombra.
  const pegado = /^ \(([^()]*)\)/.exec(texto.slice(hasta));
  return NOMBRE.test(tramo) || NOMBRE_DETRAS.test(texto.slice(hasta, hasta + 60)) || (!!pegado && CON_LA_TASA.test(pegado[1]));
}

/** Dónde cierra la frase que contiene la posición dada. */
function finDeFrase(texto: string, pos: number): number {
  const m = /[.!?](?=\s+(?:[¿¡«"(]?[A-ZÁÉÍÓÚÑ]|$)|$)/.exec(texto.slice(pos));
  return m ? pos + m.index + 1 : texto.length;
}

/** El texto con su aviso, o el mismo texto si ninguna cifra sin nombre cruzó monedas. */
export function avisarCalculada(texto: string, movido: string, display: Currency, lang: Lang): string {
  if (texto === movido) return texto;
  const fijas = new Map<string, number>();
  for (const m of movido.matchAll(CIFRA)) fijas.set(limpio(m[0]), (fijas.get(limpio(m[0])) ?? 0) + 1);
  let ultima = -1;
  const sinTasa = texto.replace(TASA_DICHA, (s) => " ".repeat(s.length));
  for (const m of sinTasa.matchAll(CIFRA)) {
    const k = limpio(m[0]), quedan = fijas.get(k) ?? 0;
    if (quedan > 0) { fijas.set(k, quedan - 1); continue; }
    if (!yaNombrada(texto, m.index, m.index + k.length)) ultima = m.index;
  }
  if (ultima < 0) return texto;
  // La moneda del aviso es la de la cifra; un porcentaje o unos días no traen moneda y llevan la de la pantalla.
  const signo = /^(C\$|US\$|\$)/.exec(texto.slice(ultima));
  const mon = monedaEnPalabra(signo ? (signo[1] === "C$" ? "NIO" : "USD") : display, lang);
  const aviso = lang === "en" ? `Worked out with everything converted to ${mon}.` : `Calculado con todo convertido a ${mon}.`;
  const fin = finDeFrase(texto, ultima);
  const cabeza = texto.slice(0, fin);
  return `${/[.!?]$/.test(cabeza) ? cabeza : `${cabeza}.`} ${aviso}${texto.slice(fin)}`;
}
