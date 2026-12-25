/* LAS MANOS de la mina · conservan periodo, tema y concepto de la frase y la dicen en la forma que el motor contesta. Deterministas; sin codificador.
 * Del libro solo miran nombres. Reutilizan por importación las listas cerradas de las tajadas (../tajadas-oido/manos.ts), sin tocarlas. */
import { cambia, nombra, pliega, residuoEntrada, residuoGasto, residuoVenta, type Lang } from "../tajadas-oido/manos.ts";
import { halla, lengua, type Libro, type Nombre } from "./puente.ts";
import { limpio, tiempo, type Per } from "./tiempo.ts";
export type Tema = "gasto" | "concepto" | "ingreso" | "fuente" | "ventas";
/** La pregunta para el motor, en la lengua de la app; null donde el motor no tiene forma buena (sondeado). */
export function formula(tema: Tema, p: Per, l: Lang, nombre = ""): string | null {
  const e = l === "es", d = e ? p.es : p.en, x = nombre.toLowerCase(), j = (s: string) => `${s}${d ? " " + d : ""}?`; if (p.c !== "nada" && !d) return null;
  if (p.c === "dia") return tema === "gasto" ? j(e ? "¿Cuánto gasté" : "How much did I spend") : null;
  if (p.c === "tramo") return !e ? null : tema === "gasto" ? j("¿Cuánto gasté") : tema === "ingreso" ? j("¿Cuánto me entró") : null;
  if (tema === "gasto") return !e && p.c === "quincena" ? null : j(e ? "¿Cuánto gasté" : "How much did I spend");
  if (tema === "concepto") return e && p.c === "rango" ? `Gastos de ${x} ${d}` : j(e ? `¿Cuánto gasté en ${x}` : `How much did I spend on ${x}`);
  if (tema === "ingreso") return j(e ? "¿Cuánto me entró" : "How much came in"); if (tema === "fuente") return j(e ? `¿Cuánto me entró de ${x}` : `How much came in from ${x}`);
  return p.c === "corto" || p.c === "anio-pasado" ? j(e ? "¿Cuánto gané en ventas" : "How much came in from sales") : j(e ? "¿Cuánto vendí" : "How much did I sell");
}
/* ── de qué habla ── */
const VENTA = /\b(vent(?:a|as)|vend\w*|(?<!\b(?:me|se|que|te) )sales?|sell|selling|sold)\b/, GASTO = /\b(gast\w*|desembols\w*|pague|pagado|pagamos|spen[dt]\w*|expens\w*|outlays?|paid|costs?|costo|costado|se (?:me )?(?:fue|ha ido|va)|went (?:out|on|to))\b/, ENTRA = /\b(entro|entraron|entrado|entradas?|ingres\w*|gane|ganado|ganancias?|recibi\w*|cobre|cobrado|pagaron|came|come in|incomes?|earn\w*|made?|make|receiv\w*|revenue|took in|take in|br(?:ought|ing) in|dejo|dejaron)\b/;
/** Relleno de la pregunta que las listas cerradas no traen. */
const DEMAS = /\b(que cantidad|que monto|la cantidad|cantidad|amount|dinero|plata|money|se|en total|in total|overall)\b/g;
/** Palabras que piden otra cosa aunque nombren el tema. */
const OTRA = /\b(sobr\w+|qued\w+|left|ahorr\w+|sav\w+|mand\w+|envi\w+|sent|send|compr\w+|b(?:uy|ought)\w*|purchas\w*|quien\w*|who\w*|cuant[oa]s|how many|normal\w*|clear\w*|after|voy|van|vas|gonna|going(?! (?:to|into|on) (?:the |my )?cosa)|would|borr\w+|cheap\w*|barat\w+|car[oa]s?|expensive|presupuest\w*|budget\w*|cuentas?|accounts?|fuera de|sin|without|except|menos|salvo|mucho|demasiado|too much|a lot|i (?:need|want|plan) to(?! (?:know|see)))\b/;
const RAIZG = /\b(gast\w*|egres\w*|salidas?|pag(?:ue|ado|amos|os|ando)|desembols\w*|solt\w*|puse|puesto|met[ií]|metido|ech[eé]|echado|usado|use|invert\w*|cost\w*|sal(?:io|e|ido)|(?:fue|ido|va)|spen[dt]\w*|expens\w*|outgoings|outlays?|pa(?:id|y)|payments?|went|gone|put|handed?|laid?|lay|set me back|used?)\b/;
const otra = (t: string) => cambia(t) || OTRA.test(t), sinNombre = (t: string, L: Libro) => halla(t, L)?.resto.replace(/@\w+/, "cosa") ?? t;
export type Mano = { tema: Tema; pregunta: string | null; por?: string };
const no = (por: string, tema: Tema = "gasto"): Mano => ({ tema, pregunta: null, por });
/** VETA 3 · historia sin cabeza: solo contesta si TODAS las palabras de la frase le son conocidas. */
export function historia(q: string, app: Lang, L: Libro, hoy: string): Mano {
  const t = tiempo(q, hoy); if (!t) return no("tiempo"); if (/\d/.test(t.resto)) return no("trae un monto"); if (otra(sinNombre(t.resto, L))) return no("pide otra cosa");
  const v = VENTA.test(t.resto), h = halla(t.resto, L), n: Nombre | null = h?.n ?? null, llano = (h ? h.resto.replace(/@\w+/, " ") : t.resto).replace(/ '?s\b/g, " ").replace(/\s+/g, " ").trim(), g = GASTO.test(llano), i = ENTRA.test(llano), esVenta = !!n && n.lado === "entra" && VENTA.test(pliega(h!.trozo));
  let tema: Tema; if (v && !g && (!n || esVenta)) tema = "ventas"; else if (g && !i && !v) { if (n && n.lado !== "gasto") return no("nombre del otro lado"); tema = n ? "concepto" : "gasto"; } else if (i && !g && !v) { if (n && n.lado !== "entra") return no("nombre del otro lado"); tema = n ? "fuente" : "ingreso"; }
  else if (!g && !i && !v && n) tema = n.lado === "gasto" ? "concepto" : "fuente"; else return no("sin tema claro");
  const r = llano.replace(DEMAS, " ").replace(/\s+/g, " ").trim(), sobra = tema === "ventas" ? residuoVenta(r) : tema === "ingreso" || tema === "fuente" ? residuoEntrada(r) : residuoGasto(r); if (sobra !== "") return no("palabra que no conozco", tema);
  const pregunta = formula(tema, t.per, app, n?.nombre); return pregunta ? { tema, pregunta } : no("sin forma buena en el motor", tema);
}
/** VETA 2 · gastos: la cabeza ya dijo que es un gasto; las manos buscan el concepto en el libro (puente incluido) y no exigen conocer el verbo. lexico = palabras del material. */
export function gasto(q: string, app: Lang, L: Libro, hoy: string, lexico: Set<string>, p = 1): Mano {
  const t = tiempo(q, hoy); if (!t) return no("tiempo"); if (/\d/.test(t.resto)) return no("trae un monto"); if (otra(sinNombre(t.resto, L))) return no("pide otra cosa");
  const h = halla(t.resto, L); if (h && h.n.lado !== "gasto") return no("nombre del otro lado"); const resto = (h ? h.resto.replace(/@\w+/, " ") : t.resto).trim(); if (VENTA.test(resto) || (ENTRA.test(resto) && !GASTO.test(resto))) return no("habla de entradas");
  if (/\b(deb|deud|prest|ow(?:e|ing)|debt|loan|lent|lend)\w*/.test(resto)) return no("habla de deudas"); if (!h && halla(resto, { ...L, nombres: L.nombres.filter((n) => n.lado === "entra") })) return no("nombre del otro lado");
  const raras = resto.replace(/[^\p{L}' ]+/gu, " ").split(/\s+/).filter((w) => w && !lexico.has(w)); const raiz = RAIZG.test(resto);
  if (!h && !raiz) return no("sin tema claro"); /* una sola palabra nueva se tolera si el concepto está en el libro y la frase habla de gastar, o la cabeza está muy segura */
  if (raras.length > (h && (raiz || p >= 0.95) ? 1 : 0)) return no("palabra que no conozco");
  const pregunta = formula(h ? "concepto" : "gasto", t.per, app, h?.n.nombre); return pregunta ? { tema: h ? "concepto" : "gasto", pregunta } : no("sin forma buena en el motor");
}
/* ── VETA 1 · me deben ── */
const YO_DEBO = /\b(?:debo|debemos|adeudo|estoy debiendo|ando debiendo|debiendole\w*|quede debiendo|mis? deudas?|acreedor\w*|por pagar(?!me)|pagarles?|que (?:yo )?(?:le |les )?pague|devolverles?|me (?:ha |han )?prest(?:o|aron|ado)|me di(?:o|eron) prestad\w|estoy en deuda|endeudad\w|i (?:still )?owe|do i (?:still )?owe|am i in debt|am i owing|my debts?|creditors?|i borrow\w*|did i borrow|have i borrowed|(?:lent|loaned|lend|loan) me|i (?:have|need) to (?:pay|give)|waiting for me to pay|who(?:m)? is owed|by me)\b/;
/** La frase tiene que decir que la plata viene hacia mí. */
const A_MI = /\b(a mi favor|in my favor|receivables|devuel\w+|devolv\w+|me (?:tienen?|falta) que (?:me )?d(?:ar|en)|gives? me|coming back to me|behind with me)\b/, HACIA_MI = /\b(me|(?:pagar|devolver|dar|cancelar)me|mi[oa]s?|a mi favor|conmigo|cobr\w+|prest(?:e|ad[oa]s?|amos)|deudor\w*|my|mine|len[dt]\w*|loan\w*|owed|collect|debtors?|receivables)\b/;
const CUANDO = /\b(cuando|when|desde|since|how long|hace cuanto|por que|why|como|how do|how can|how come|mas|menos|most|least|cuant[oa]s|how many|primero|first|interes\w*|interest|vence\w*|due (?:on|date|soon)|should|deberia\w*|conviene|puedo|can i|would|si|if|when|will|va a|van a|voy|going to|already|ya|disculpa|apology|explicacion|un favor|a favor|horas?|hour|abon\w*|pago|pagaron|paid me|gave|borra\w*|delete|remove|perdon\w*|forgive)\b/;
export function mede(clase: string, q: string, app: Lang, L: Libro, lexico: Set<string>): { pregunta: string | null; por?: string } {
  const t = limpio(q), z = pliega(t).replace(/^(?:ya|si) /, ""), sinYa = z.replace(/\b(?:un|el|algun) pago\b/g, " ").replace(/\b(?:should|can|could) i (?=(?:be )?(?:collect|get|expect))|\b(?:puedo|deberia) (?=(?:cobr|recib|recuper))|\bshould (?=(?:\w+ ){0,2}(?:repay|give|pay) me)/g, " ").replace(/\b(?:has|have|hasn't|haven't|did|didn't) paid me\b/g, " "); if (/\d/.test(z)) return { pregunta: null, por: "trae un monto" }; if (YO_DEBO.test(z)) return { pregunta: null, por: "la otra dirección" };
  if (!nombra("deudas", z) && !A_MI.test(z)) return { pregunta: null, por: "sin tema claro" }; if (CUANDO.test(sinYa)) return { pregunta: null, por: "pide otra cosa" };
  if (!HACIA_MI.test(z.replace(/^(?:dame|decime|dime|muestrame|show me|tell me|give me|can you tell me)\b/, " ")) && !L.deben.some((x) => z.includes(pliega(x)))) return { pregunta: null, por: "sin dirección" };
  const quienes = L.deben.filter((x) => new RegExp(`(?<![\\p{L}])${pliega(x)}(?![\\p{L}])`, "u").test(z)), e = app === "es";
  if (quienes.length > 1) return { pregunta: null, por: "dos personas" }; if (quienes.length === 1 && L.debo.some((x) => pliega(x) === pliega(quienes[0])) && !/\b(me|conmigo|owes?|lend|lent|preste|loaned)\b/.test(z)) return { pregunta: null, por: "nos debemos los dos" }; if (quienes.length === 1) return { pregunta: e ? `¿Cuánto me debe ${quienes[0]}?` : `How much does ${quienes[0]} owe me?` };
  const raras = z.replace(/[^\p{L}' ]+/gu, " ").split(/\s+/).filter((w) => w && !lexico.has(w)); if (raras.length) return { pregunta: null, por: clase === "pers" ? "persona que no me debe en el libro" : "palabra que no conozco" };
  return { pregunta: clase === "quien" || (clase === "pers" && /\b(quien\w*|who\w*)\b/.test(z)) ? (e ? "¿Quién me debe?" : "Who owes me?") : e ? "¿Cuánto me deben en total?" : "How much am I owed in total?" };
}
export { lengua };
