/* EL TIEMPO DICHO · lee un periodo en español o inglés, lo entiende contra la fecha de hoy y lo vuelve a decir en la forma que el motor 1.3.1060 contesta bien.
 * Cada forma de salida fue sondeada antes sobre los libros del piloto (LEEME, «formas sondeadas»). Lo que no tiene forma buena no se inventa: se calla. */
import { pliega, type Lang } from "../tajadas-oido/manos.ts";
export type Clase = "nada" | "mes" | "corto" | "rango" | "quincena" | "tramo" | "dia" | "anio-pasado";
export type Per = { c: Clase; es: string; en: string };
const ES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "), EN = "January February March April May June July August September October November December".split(" ");
const M = `(${[...ES, "setiembre", ...EN.map((x) => (x === "May" ? "may(?! i\\b)" : x.toLowerCase()))].join("|")})`, mesN = (s: string) => { const w = s === "setiembre" ? "septiembre" : s, i = ES.indexOf(w); return i >= 0 ? i : EN.findIndex((x) => x.toLowerCase() === w); };
const NUM: Record<string, number> = { un: 1, a: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6 }, nES = ["", "", "dos", "tres", "cuatro", "cinco", "seis"], nEN = ["", "", "two", "three", "four", "five", "six"]; const cuantos = (s: string) => NUM[s] ?? +s;
const DES = "lunes martes miercoles jueves viernes sabado domingo".split(" "), DEN = "monday tuesday wednesday thursday friday saturday sunday".split(" "), DIA_ES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]; const may = (s: string) => s[0].toUpperCase() + s.slice(1);
const per = (c: Clase, es: string, en: string): Per => ({ c, es, en });
const mesDe = (i: number, a: number, hoyA: number, hoyM: number): Per | null => (a > hoyA || (a === hoyA && i > hoyM) ? null : a === hoyA ? per("mes", `en ${ES[i]}`, `in ${EN[i]}`) : per("mes", `en ${ES[i]} de ${a}`, `in ${EN[i]} ${a}`));
const rango = (a: number, b: number, m: number): Per | null => (a < 0 || b > m || a > b ? null : a === b ? per("mes", `en ${ES[a]}`, `in ${EN[a]}`) : per("rango", `entre ${ES[a]} y ${ES[b]}`, `between ${EN[a]} and ${EN[b]}`));
type Regla = [string, (m: RegExpMatchArray, y: number, mm: number) => Per | null];
const P = "(?:en |de |durante |del |in |for |over |during |on |back in )?";
const ORD: Record<string, number> = { primer: 0, first: 0, segundo: 1, second: 1, tercer: 2, third: 2, cuarto: 3, fourth: 3 };
/** Orden: lo más específico primero. */
const REGLAS: Regla[] = [
  [`(?:entre el|del|desde el) (\\d{1,2}) (?:y el|al|hasta el) (\\d{1,2}) de ${M}`, (m, _y, mm) => (+m[1] < +m[2] && mesN(m[3]) <= mm ? per("tramo", `entre el ${+m[1]} y el ${+m[2]} de ${ES[mesN(m[3])]}`, "") : null)],
  [`(?:from|between) ${M} (\\d{1,2})(?:st|nd|rd|th)? (?:to|and|through) (?:${M} )?(\\d{1,2})(?:st|nd|rd|th)?`, (m, _y, mm) => (+m[2] < +m[4] && mesN(m[1]) <= mm && (!m[3] || m[3] === m[1]) ? per("tramo", `entre el ${+m[2]} y el ${+m[4]} de ${ES[mesN(m[1])]}`, "") : null)],
  [`(?:desde|de|from) (?:el mes de )?${M} (?:a|hasta|to|through|until) ${M}|entre ${M} y ${M}|between ${M} and ${M}`, (m, _y, mm) => { const [a, b] = m.slice(1).filter(Boolean).map(mesN); return rango(a, b, mm); }],
  [`(?:desde|a partir de|de) ${M} (?:para aca|para ahora|hasta hoy|hasta ahora|a la fecha)|(?:desde|a partir de|since|from) (?:el mes de )?${M}(?: on| onwards?| to date| until now)?(?! \\d)`, (m, _y, mm) => rango(mesN(m[1] ?? m[2]), mm, mm)],
  [`${P}(?:la )?primera quincena (?:de |del mes de )${M}|${P}(?:the )?first half of ${M}`, (m, _y, mm) => { const i = mesN(m[1] ?? m[2]); return i <= mm ? per("quincena", `en la primera quincena de ${ES[i]}`, `in the first half of ${EN[i]}`) : null; }],
  [`(?:el (?:dia )?)?(\\d{1,2}) de ${M}(?! (?:de|del) )|(?:on )?${M} (\\d{1,2})(?:st|nd|rd|th)?(?! \\d)\\b|(?:on )?the (\\d{1,2})(?:st|nd|rd|th)? of ${M}`, (m, _y, mm) => { const d = +(m[1] ?? m[4] ?? m[5]), i = mesN(m[2] ?? m[3] ?? m[6]); return i <= mm && d >= 1 && d <= 31 ? per("dia", `el ${d} de ${ES[i]}`, `on ${EN[i]} ${d}`) : null; }],
  [`${P}${M} (?:de |del |of )?(?:(20\\d\\d)|ano pasado|last year)`, (m, y, mm) => mesDe(mesN(m[1]), m[2] ? +m[2] : y - 1, y, mm)],
  [`${P}(?:el |the )?(?:(primer|segundo|tercer|cuarto|first|second|third|fourth) (?:trimestre|quarter)(?: (?:del|de este|of the|of this) (?:ano|year))?)`, (m, _y, mm) => { const q = ORD[m[1]] * 3; return rango(q, q + 2, mm); }],
  [`${P}(?:el |the )?(?:trimestre (?:pasado|anterior)|(?:last|previous) quarter)`, (_m, _y, mm) => { const q = Math.floor(mm / 3) * 3 - 3; return rango(q, q + 2, mm); }],
  [`${P}(?:el |the )?(?:mes antepasado|month before last)`, () => per("mes", "el mes antepasado", "the month before last")],
  [`hace (dos|tres|cuatro|cinco|seis|[2-6]) meses|(two|three|four|five|six|[2-6]) months ago`, (m, y, mm) => { const n = cuantos(m[1] ?? m[2]), k = y * 12 + mm - n; return mesDe(k % 12, Math.floor(k / 12), y, mm); }],
  [`hace un mes|(?:a|one) month ago|${P}(?:el |the )?(?:mes (?:pasado|anterior)|(?:last|previous) month)`, () => per("mes", "el mes pasado", "last month")],
  [`${P}(?:los |the )?(?:ultimos|last|past) (dos|tres|cuatro|cinco|seis|two|three|four|five|six|[2-6]) (?:meses|months)`, (m) => { const n = cuantos(m[1]); return per("mes", `en los últimos ${nES[n]} meses`, `in the last ${nEN[n]} months`); }],
  [`${P}(?:lo que (?:va|llevo|llevamos) (?:del|de este|de) (?:ano)|este ano|this year(?: so far)?|so far this year)`, () => per("mes", "este año", "this year")],
  [`${P}(?:lo que (?:va|llevo|llevamos) (?:del|de este) mes|este mes|el mes (?:actual|en curso)|(?:so far )?this month(?: so far)?)`, () => per("mes", "este mes", "this month")],
  [`${P}(?:el )?ano pasado|${P}last year`, (_m, y) => per("anio-pasado", `en ${y - 1}`, `in ${y - 1}`)],
  [`${P}(?:el ano )?(20\\d\\d)`, (m, y) => (+m[1] === y ? per("mes", "este año", "this year") : +m[1] < y ? per("anio-pasado", `en ${m[1]}`, `in ${m[1]}`) : null)],
  [`antier|anteayer|antes de ayer|the day before yesterday`, () => per("corto", "antier", "the day before yesterday")],
  [`${P}(?:el )?(?:(?:fin de semana|finde) (?:pasado|anterior))|${P}el (?:fin de semana|finde)|(?:last|over the|this past) weekend`, () => per("corto", "el fin de semana pasado", "last weekend")],
  [`(?:el (?:dia )?)?(${DES.join("|")}) (?:pasado|anterior)|el (${DES.join("|")})|(?:last|on) (${DEN.join("|")})`, (m) => { const i = m[3] ? DEN.indexOf(m[3]) : DES.indexOf(m[1] ?? m[2]); return per("corto", `el ${DIA_ES[i]} pasado`, `last ${may(DEN[i])}`); }],
  [`${P}(?:la )?semana (?:pasada|anterior)|last week`, () => per("corto", "la semana pasada", "last week")], [`${P}esta semana|this week`, () => per("corto", "esta semana", "this week")],
  [`(?:el dia de )?ayer|yesterday`, () => per("corto", "ayer", "yesterday")], [`(?:el dia de )?hoy|today`, () => per("corto", "hoy", "today")],
  [`(?:(?:en |de )?lo que va de |so far in |${P.slice(3, -2)}|en el mes de )?${M}`, (m, y, mm) => { const i = mesN(m[1]); return i <= mm ? mesDe(i, y, y, mm) : mesDe(i, y - 1, y, mm); }],
];
const RE = REGLAS.map(([s, f]) => [new RegExp(`(?<![\\w])(?:${s})(?![\\w])`), f] as const);
/** Tiempo suelto que queda sin entender: con uno de estos, se calla. */
const AJENO = /\b(desde|hasta|entre|a partir|since|until|between|trimestre|semestre|quincena|bimestre|quarter|half|dias?|days?|noche|tonight|proxim\w*|next|viene|que entra|antes|ago|before|atras|fin de semana|finde|weekend|lunes|martes|miercoles|jueves|viernes|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|siempre|ever|diari[oa]s?|semanal(?:es)?|mensual(?:es)?|anual(?:es)?|daily|weekly|monthly|yearly|annual|semanas?|weeks?|meses|months?|mes|anos?|years?|ayer|hoy|ahora|navidad|christmas|19\d\d|20\d\d)\b/;
export const limpio = (s: string) => pliega(s).replace(/[¿?¡!.,;:«»"()]+(?=\s|$)|(?<=\s|^)[¿?¡!.,;:«»"()]+/g, " ").replace(/\s+/g, " ").trim();
/** El periodo y la frase sin él; null si hay un tiempo que no sé tratar. hoy = AAAA-MM-DD. */
export function tiempo(texto: string, hoy: string): { per: Per; resto: string } | null {
  let t = limpio(texto).replace(/^(?:ahora|now)\b/, "").trim(), p: Per = per("nada", "", ""); const y = +hoy.slice(0, 4), mm = +hoy.slice(5, 7) - 1;
  for (const [re, f] of RE) { const m = t.match(re); if (!m) continue; const x = f(m, y, mm); if (!x) return null; p = x; t = (t.slice(0, m.index!) + " " + t.slice(m.index! + m[0].length)).replace(/\s+/g, " ").trim(); break; }
  return AJENO.test(t) || RE.some(([re]) => re.test(t)) ? null : { per: p, resto: t };
}
export type { Lang };
