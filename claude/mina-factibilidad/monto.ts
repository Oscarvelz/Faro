/* EL MONTO Y EL DÍA DICHOS · leen «C$1,250.50», «2 mil», «5k», «mil quinientos», «fifteen hundred» y «el viernes», y los dicen en la forma que el motor 1.3.1060 lee bien.
 * Sin coma de miles: a «Can I spend 1,250.50?» el motor le resta 250.50. Lo que no es claro (dos cifras, «1.250», pesos) no se adivina: se calla. */
import { pliega, type Lang } from "../tajadas-oido/manos.ts";
export type Monto = { n: number; cur: "NIO" | "USD" | null }; export type Leido = { m: Monto; dia: number | null; resto: string } | { por: string };
const tabla = (s: string): Record<string, number> => Object.fromEntries(s.split(" ").map((x) => x.split(":")).map(([a, b]) => [a, +b]));
const ES = tabla("dos:2 tres:3 cuatro:4 cinco:5 seis:6 siete:7 ocho:8 nueve:9 diez:10 once:11 doce:12 trece:13 catorce:14 quince:15 dieciseis:16 diecisiete:17 dieciocho:18 diecinueve:19 veinte:20 veintiun:21 veintiuno:21 veintidos:22 veintitres:23 veinticuatro:24 veinticinco:25 veintiseis:26 veintisiete:27 veintiocho:28 veintinueve:29 treinta:30 cuarenta:40 cincuenta:50 sesenta:60 setenta:70 ochenta:80 noventa:90 cien:100 ciento:100 doscientos:200 doscientas:200 trescientos:300 trescientas:300 cuatrocientos:400 cuatrocientas:400 quinientos:500 quinientas:500 seiscientos:600 setecientos:700 ochocientos:800 novecientos:900 mil:1000");
const EN = tabla("one:1 two:2 three:3 four:4 five:5 six:6 seven:7 eight:8 nine:9 ten:10 eleven:11 twelve:12 thirteen:13 fourteen:14 fifteen:15 sixteen:16 seventeen:17 eighteen:18 nineteen:19 twenty:20 thirty:30 forty:40 fifty:50 sixty:60 seventy:70 eighty:80 ninety:90 hundred:100 thousand:1000 grand:1000");
const LETRA: Record<string, number> = { ...ES, ...EN }, NUMS = Object.keys(LETRA).sort((a, b) => b.length - a.length).join("|");
/** Suma una corrida de números en letras; null si el orden no es el de un número. */
export function letras(ws: string[]): number | null {
  let tot = 0, g = 0, ult = Infinity; for (const w of ws) { if (w === "y" || w === "and") continue; if (w === "un" || w === "uno" || w === "a") { g += 1; continue; } const x = LETRA[w]; if (x === undefined) return null;
    if (x === 1000) { if (tot) return null; tot = (g || 1) * 1000; g = 0; ult = Infinity; } else if (w === "hundred") { if (!g || g > 99) return null; g *= 100; ult = 100; } else { if (x >= ult) return null; g += x; ult = x >= 100 ? 100 : x >= 20 && x % 10 === 0 ? 10 : 1; } }
  return tot + g || null;
}
const MON = "(?:\\s*(cordobas?|cords?|nio|dolares|dolar|dollars?|bucks|usd))?", CIFRA = new RegExp(`(?<![\\w.,])(c\\$|us\\$|\\$)?\\s?(\\d{1,3}(?:,\\d{3})+(?:\\.\\d{1,2})?|\\d+(?:\\.\\d{1,3})?)(?:\\s?(k|mil|thousand|grand)\\b)?(?![\\w,.]*\\d)${MON}(?![\\w])`, "g"), PALABRA = new RegExp(`(?<![\\w])((?:(?:un |a )(?=mil |hundred|thousand|grand))?(?:${NUMS})(?:(?:[ -]|(?: y | and ))(?:(?:${NUMS})|un(?=o? ?mil)|uno))*)(?![\\w])${MON}(?![\\w])`, "g");
const cur = (s?: string, w?: string): Monto["cur"] => (s === "c$" || /^(cord|nio)/.test(w ?? "") ? "NIO" : s || w ? "USD" : null);
const DES = "domingo lunes martes miercoles jueves viernes sabado".split(" "), DEN = "sunday monday tuesday wednesday thursday friday saturday".split(" "), MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "), MEN = "january february march april may june july august september october november december".split(" ");
/** El día dicho, si cae en lo que queda de este mes. {dia:0} = hoy o sin día; null = un día que no sé tratar. */
export function dia(t: string, hoy: string): { dia: number; resto: string } | null {
  const [y, m, d] = hoy.split("-").map(Number), fin = new Date(Date.UTC(y, m, 0)).getUTCDate(), sem = new Date(Date.UTC(y, m - 1, d)).getUTCDay(), mes = `(?:${MES[m - 1]}|este mes)`, men = MEN[m - 1]; let n = -1, r = t;
  const quita = (re: RegExp, f: (x: RegExpMatchArray) => number) => { if (n >= 0) return; const x = r.match(re); if (x) { n = f(x); r = (r.slice(0, x.index!) + " @dia " + r.slice(x.index! + x[0].length)).replace(/\s+/g, " ").trim(); } };
  quita(/(?<!\w)(?:el dia de )?(?:pasado manana|the day after tomorrow)(?!\w)/, () => d + 2); quita(/(?<!\w)(?:(?:el dia de |para )?manana|tomorrow)(?!\w)/, () => d + 1); quita(/(?<!\w)(?:el dia de hoy|hoy(?: mismo| dia)?|ahorita|ahora(?: mismo)?|today|right now|now)(?!\w)/, () => 0);
  quita(new RegExp(`(?<!\\w)(?:el |para el |este )(?:dia )?(\\d{1,2})(?: de ${mes})?(?! de \\w)(?!\\w)`), (x) => +x[1]); quita(new RegExp(`(?<!\\w)(?:on |by )?(?:the (\\d{1,2})(?:st|nd|rd|th)(?: of ${men})?|${men} (\\d{1,2})(?:st|nd|rd|th)?)(?!\\w)`), (x) => +(x[1] ?? x[2]));
  quita(new RegExp(`(?<!\\w)(?:el |este )(?:proximo )?(${DES.join("|")})(?!\\w)|(?<!\\w)(?:on |this |by )+(${DEN.join("|")})(?!\\w)`), (x) => d + ((((x[1] ? DES.indexOf(x[1]) : DEN.indexOf(x[2])) - sem + 7) % 7) || 7));
  if (n === 0) n = 0; else if (n > 0 && (n <= d || n > fin)) return null; if (n < 0) n = 0; return { dia: n, resto: r };
}
export const limpio = (s: string) => pliega(s).replace(/\bpa['’](?=\s|$)/g, "pa").replace(/[¿?¡!;:«»"()]+/g, " ").replace(/[.,]+(?=\s|$)|(?<=\s|^)[.,]+/g, " ").replace(/\s+/g, " ").trim();
/** Un solo monto y, si lo hay, un solo día. resto lleva @num y @dia en su sitio. */
export function lee(q: string, hoy: string): Leido {
  const h = dia(limpio(q), hoy); if (!h) return { por: "un día que no sé tratar" }; const vistos: Monto[] = []; let mal = "";
  let t = h.resto.replace(CIFRA, (_, s, n, k, w) => { if (/^\d{1,3}\.\d{3}$/.test(n) && !k) mal = "punto de miles o de decimales"; vistos.push({ n: Math.round(+n.replace(/,/g, "") * (k ? 1000 : 1) * 100) / 100, cur: cur(s, w) }); return " @num "; });
  t = t.replace(PALABRA, (x, ws, w) => { const n = letras(ws.split(/[ -]/)); if (n === null) { mal = "número que no entiendo"; return x; } vistos.push({ n, cur: cur(undefined, w) }); return " @num "; }).replace(/\s+/g, " ").trim();
  if (mal) return { por: mal }; if (/\d/.test(t)) return { por: "número que no entiendo" }; if (!vistos.length) return { por: "sin monto" }; if (vistos.length > 1) return { por: "más de una cifra" }; if (/\b(pesos|varas|bolas|euros?|libras|pounds)\b/.test(t)) return { por: "moneda que no sé" };
  if (!(vistos[0].n > 0) || vistos[0].n > 1e9) return { por: "monto sin sentido" }; return { m: vistos[0], dia: h.dia || null, resto: t };
}
const ord = (n: number) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
/** La pregunta para el motor, en la lengua de la app. Sin moneda dicha no se inventa: el motor toma la del libro. */
export function formula(m: Monto, d: number | null, l: Lang): string { const x = (m.cur === "NIO" ? "C$" : m.cur === "USD" ? "$" : "") + (Number.isInteger(m.n) ? m.n : m.n.toFixed(2)); return l === "es" ? (d ? `¿Puedo pagar ${x} el día ${d}?` : `¿Puedo gastar ${x}?`) : d ? `Can I pay ${x} on the ${ord(d)}?` : `Can I spend ${x}?`; }
