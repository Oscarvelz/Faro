/**
 * LA MONEDA ASENTADA (leyes 39 y 41 de la casa; cura del 2 de enero de 2027).
 *
 * Lo que es: la cara en texto de una cifra ASENTADA — un movimiento, una
 * deuda, o el total de varios — dicha en la moneda en que se asentó. La
 * vista convertida va además, con su moneda y con la palabra «convertido».
 *
 * Lo que no es: no convierte (eso es money.ts), no decide qué líneas
 * entran en una suma (eso es de cada puerta) y no toca la cifra CALCULADA
 * que cruza monedas — la resta del mes, el promedio, la diferencia, el
 * porcentaje, la proyección: esa sigue en la vista y dice que está
 * convertida (moneda-calculada.ts).
 *
 * La garantía: si todo lo asentado vive en la moneda de la pantalla, el
 * texto es byte a byte el de siempre (formatMoney de la cifra de vista).
 */
import { formatMoney, formatRate } from "./money.ts";
import type { Currency, Lang, Line } from "./types.ts";

/** Lo asentado, sumado por moneda, sin convertir. */
export type Asentado = Partial<Record<Currency, number>>;

export type VistaDeMoneda = { display: Currency; lang: Lang; rateE4: number };

const OTRA: Record<Currency, Currency> = { NIO: "USD", USD: "NIO" };

export function sumarAsentado(a: Asentado, cur: Currency, minor: number): Asentado {
  a[cur] = (a[cur] ?? 0) + minor;
  return a;
}

/** Las líneas que cuentan (activas, sin descanso, sin traspaso: la misma puerta que `view`), por moneda. */
export function asentadoDeLineas(lines: readonly Line[]): Asentado {
  const a: Asentado = {};
  for (const l of lines) if (l.active && !l.rest && !l.xfer) sumarAsentado(a, l.currency, l.amountMinor);
  return a;
}

/** Verdadero cuando nada se asentó en la otra moneda: la vista ya es la moneda asentada. */
export function asentadoEnVista(a: Asentado, display: Currency): boolean {
  return !a[OTRA[display]];
}

export function monedaEnPalabra(cur: Currency, lang: Lang): string {
  return cur === "NIO" ? (lang === "en" ? "cordobas" : "córdobas") : lang === "en" ? "dollars" : "dólares";
}

/** «C$16,670 y $9.99»: cada parte en su moneda, la de la pantalla primero. Sin convertir nada. */
export function partesAsentadas(a: Asentado, vistaMinor: number, v: VistaDeMoneda): string {
  const otra = a[OTRA[v.display]];
  if (!otra) return formatMoney(vistaMinor, v.display, v.lang);
  const propia = a[v.display];
  const dicha = formatMoney(otra, OTRA[v.display], v.lang);
  return propia ? `${formatMoney(propia, v.display, v.lang)} ${v.lang === "en" ? "and" : "y"} ${dicha}` : dicha;
}

/** Las partes y, entre paréntesis, la vista convertida con su nombre: para la cifra que va dentro de una frase. */
export function cifraAsentada(a: Asentado, vistaMinor: number, v: VistaDeMoneda): string {
  const partes = partesAsentadas(a, vistaMinor, v);
  if (asentadoEnVista(a, v.display) || !(v.rateE4 > 0)) return partes;
  const vista = formatMoney(vistaMinor, v.display, v.lang);
  const mon = monedaEnPalabra(v.display, v.lang);
  const mezcla = !!a[v.display];
  return v.lang === "en"
    ? `${partes} (${mezcla ? "in total, " : ""}converted to ${mon}, ${vista})`
    : `${partes} (${mezcla ? "en total, " : ""}convertido a ${mon}, ${vista})`;
}

/** La frase que cierra la respuesta cuando la cifra principal ya se dijo por partes. Vacía si no hubo nada que convertir. */
export function colaConvertida(a: Asentado, vistaMinor: number, v: VistaDeMoneda): string {
  if (asentadoEnVista(a, v.display) || !(v.rateE4 > 0)) return "";
  const vista = formatMoney(vistaMinor, v.display, v.lang);
  const mon = monedaEnPalabra(v.display, v.lang);
  // Una sola moneda, y no es la de la pantalla: la frase que la casa ya usaba (corte 4).
  if (!a[v.display]) return v.lang === "en" ? ` In ${mon} that's ${vista}.` : ` En ${mon} son ${vista}.`;
  const tasa = formatRate(v.rateE4);
  return v.lang === "en"
    ? ` In total, converted to ${mon} at your book's rate (${tasa} cordobas per dollar), that's ${vista}.`
    : ` En total, convertido a ${mon} con la tasa de tu libro (${tasa} córdobas por dólar), son ${vista}.`;
}
