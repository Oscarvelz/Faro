/**
 * EL OÍDO DE «LO QUE ME QUEDA» (cura del 2 de enero de 2027).
 *
 * Lo que es: el reconocedor de una sola pregunta, cuánto queda del mes en
 * curso, en español, en inglés y en la mezcla de los dos. Devuelve su forma
 * canónica, que corre por la misma puerta de siempre.
 *
 * Lo que no es: no calcula nada, no oye el año, el mes pasado, el que viene
 * ni otro mes nombrado, y no oye lo que queda DE algo (una tarjeta, una
 * meta, un préstamo, un presupuesto, una cuenta): eso es de su propia casa.
 *
 * Cómo oye: por partes, no por lista de frases. Cada trozo conocido se
 * reduce a su papel (cantidad, lo que queda, el mes, un adorno) y la
 * frase solo pasa si NO sobra ninguna palabra sin papel. Una palabra que
 * nombra otra cosa («de la tarjeta», «para pagar», «a mi hermana») no tiene
 * papel, así que la frase cede entera a su puerta.
 */
import { foldQ } from "./lexicon.ts";
import type { Lang } from "./types.ts";

const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** Adornos que pueden abrir o cerrar la pregunta sin cambiarla. */
const ADORNO = new Set((
  ", . y e o ok okay okey pues bueno buenas buenos buena buen dias tardes noches hola oye oiga mira fijate ey hey hi hello eh este a ver ya por favor porfa porfis xfa plis pls plus please "
  + "gracias thanks thank you thx dime digame decime diga cuentame and so well sorry disculpa disculpe perdon una pregunta quick question real rapido rapidito amor babe bro mijo mija profe man dude jaja jeje lol "
  + "nada mas eso ahi ayuda urgente seguro de verdad para saber just wondering curious entonces aqui faro"
).split(" "));
/** La voz que pide saber: lo que va delante es quién pregunta. */
const PIDE_SABER = /\b(saber|sepa|dime|diga|digame|decirme|decime|cuentame|pregunta|preguntan|preguntando|pregunto|ver|know|tell me|tell us|asks?|asking|wondering|wonder|see|curious|show me)$/;
/** Lo que delante de la pregunta la vuelve otra: una condición, un hecho, un sujeto de otra casa. */
const PREFIJO_AJENO = /\d|\b(si|if|cuando|when|despues|after|antes|before|sin|without|con|with|del?|of|from|en|in|on|tarjetas?|cards?|prestamos?|loans?|deudas?|debts?|debo|owe|cuentas?|accounts?|ahorros?|savings?|metas?|goals?|fondos?|funds?|presupuestos?|budgets?|sobres?|envelopes?|cuotas?|creditos?|credits?|pague|pago|paid|pay|gaste|gasto|spent|spend|compre|bought|cobre)\b/;

const VOCABULARIO = (
  "cuanto cuanta tanto queda quedan quedar quedara quedaran quedando sobrar sobrara sobraran sobra sobran sobrando resta restan resto plata dinero money este para terminar termine acabar acabe cerrar hasta ahora todavia diciembre "
  + "what much have left over month this rest until till finish remaining remains falta"
).split(" ");
/** Palabras de verdad que están a una letra de las de arriba: no son un error de dedo. */
const DE_VERDAD = new Set((
  "cuantos cuantas quedo quede queden quema queja cobra cobran sobre sobro sobren obra sombra cuento cuenta cuentas cuente cuantos reste restar gesto texto reto plaza planta planeta pagar pasar basta salta falte alta "
  + "lift felt lent loft melt lefts rent best test nest west rests save gave cave hate hive such mouth months honey monet than that then they them when whet wheat ever oven overs rested cover hour hora "
  + "esta estes ester peste parar parte pare paro termino terminal cerro cerca tell tilt tall tile will mill fill kill bill bills"
).split(" "));

/** Distancia de un error de dedo: una letra de más, de menos, cambiada, o dos vecinas trocadas. */
function aUnDedo(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** La frase plegada, con los signos sueltos como comas y las contracciones abiertas. */
function palabras(raw: string): string[] {
  return foldQ(raw)
    .replace(/[’‘`´]/g, "'")
    .replace(/\b(what|wht|wat|how|that)'?s\b/g, "$1 is").replace(/\bwht\b|\bwat\b/g, "what")
    .replace(/\b(i|we)'ve\b/g, "$1 have").replace(/\bi'm\b/g, "i am").replace(/\bwe're\b/g, "we are").replace(/\b(i|we)'ll\b/g, "$1 will")
    .replace(/[¿?¡!]+/g, " ").replace(/[,.;:…–—-]+/g, " , ").replace(/[^a-z0-9ñ$%, ]+/g, " ")
    .split(/\s+/).filter(Boolean);
}

/** Cada trozo a su papel. Lo que no tiene papel se queda como está y tumba la frase. */
function papeles(ws: string[], ultimoDia: number): string {
  let s = ` ${ws.filter((w) => w !== ",").join(" ")} `;
  const r = (re: RegExp, por: string) => { let antes; do { antes = s; s = s.replace(re, por); } while (s !== antes); };
  // «lo que queda/resta/falta del mes» es un plazo, no la pregunta.
  const MES = "(?:(?:el|este|the|this|lo del|del) )?(?:mes|month)(?: (?:en curso|actual))?";
  r(new RegExp(` (?:(?:de|of|para|for) )?(?:the )?(?:mes|month) (?:de|of) (?:mes|month) `, "g"), " mes ");
  r(new RegExp(` (?:(?:el|lo|the|all) )?(?:resto|rest|remainder|ultimo) (?:(?:de|del|of|en|in|for) )?${MES} `, "g"), " <FIN> ");
  r(new RegExp(` (?:lo que (?:(?:me |nos )?(?:queda|resta|falta)|va)|what is left) (?:de|del|of|en|in) ${MES} (?=\\S)`, "g"), " <FIN> ");
  r(new RegExp(` (?<=\\S )(?:lo que (?:(?:me |nos )?(?:queda|resta|falta)|va)) (?:de|del|of|en|in) ${MES} `, "g"), " <FIN> ");
  r(new RegExp(` (?:(?:el|the) )?(?:fin|final|finales|cierre|ultimo|ultimos|end|close) (?:de|del|of|al|a) (?:${MES}) `, "g"), " <FIN> ");
  r(new RegExp(` (?:the )?(?:month end|end month|eom) `, "g"), " <FIN> ");
  r(new RegExp(` (?:(?:el|dia|the) )*${ultimoDia}(?:st|th|nd)? (?:(?:de|of) ${MES} )?`, "g"), " <FIN> ");
  const TERMINAR = "(?:terminar|termina|termine|terminando|acabar|acaba|acabe|cerrar|cierra|cierre|pasar|completar|llegar|aguantar|sobrevivir|vivir|finish|finishes|end|ends|close|closes|complete|survive|(?:get|make it) (?:through|to|by))";
  r(new RegExp(` (?:que |se |to |me |nos )*${TERMINAR} (?:a |al |de |with |out )?(?:<FIN>|${MES}) `, "g"), " <FIN> ");
  r(new RegExp(` ${MES} (?:termina|termine|acaba|acabe|cierra|cierre|ends?|is over|is done|closes|runs out|se acaba|se acabe|se termine) `, "g"), " <FIN> ");
  r(new RegExp(` to last (?:me |us )?${MES} `, "g"), " <FIN> ");
  const LAZO = "(?:para|pa|pal|por|for|de|del|of|en|in|on|a|al|hasta|until|till|til|through|thru|to|before|antes de|antes|de aqui|from now|from here|between now and|between today and|entre hoy y|y|que|lo)";
  r(new RegExp(` (?:${LAZO} )+<FIN> `, "g"), " <FIN> ");
  r(new RegExp(` (?:${LAZO} )*${MES} `, "g"), " <MES> ");
  r(/ (?:hasta ahora|hasta hoy|hasta el momento|hasta este momento|por ahora|por el momento|a estas alturas|ahora mismo|ahora|ahorita|hoy|ya|todavia|aun|so far|right now|now|still|today|as of (?:now|today)|up to now|actualmente|al dia de hoy|para gastar|por gastar|pa gastar|to spend|mas o menos|more or less|roughly|about|como) /g, " ");
  // lo que queda, con su dueño: yo o nosotros. «le queda» no tiene papel.
  r(/ (?:me|nos) (?:va a|van a|va|van|esta|estan|sigue|siguen|viene) (?:quedar|sobrar|restar|quedando|sobrando|restando) /g, " <QMIO> ");
  r(/ (?:me|nos) (?:quedan?|sobran?|restan?|quedara|quedaran|sobrara|sobraran) /g, " <QMIO> ");
  r(/ (?:sobran?|restan?) /g, " <QMIO> ");
  r(/ quedan? /g, " <QUEDA> ");
  // el dinero nombrado no cambia la pregunta.
  const PLATA = "(?:(?:de|of|my|our|mi|nuestra|nuestro|the|la|el) )*(?:plata|platita|dinero|money|cash|billete|billetes|lana|pisto|reales|feria)";
  const YO = "(?:i|we)", TENER = "(?:have|got|have got|still have|will have|be having)";
  r(new RegExp(` (?:do|will|have|am|are) ${YO} (?:(?:${TENER}) )?(?:${PLATA} |anything |any |algo )*(?:left over|leftover|left|remaining)(?: with)? `, "g"), " <QMIO> ");
  r(new RegExp(` ${YO} (?:am|are|${TENER}) (?:${PLATA} )?(?:left over|leftover|left|remaining)(?: with)? `, "g"), " <QMIO> ");
  r(new RegExp(` (?:is|will be|are)(?: there)? (?:${PLATA} |anything |any |going to be )*(?:left over|leftover|left|remaining|remains?) `, "g"), " <QMIO> ");
  r(/ (?:tengo|tenemos) (?:left|remaining) /g, " <QMIO> ");
  r(/ (?:left|remaining|leftover|remains) (?:tengo|tenemos|i have|we have|do i have|do we have) /g, " <QMIO> ");
  r(/ (?:tengo|tenemos|cuento|contamos|do i have|do we have|have i got|have we got) /g, " <TENGO> ");
  r(/ (?:<QMIO> ?)?(?:left over|leftover|left|remaining) /g, " <QMIO> ");
  r(new RegExp(` ${PLATA} `, "g"), " <$> ");
  r(/ (?:mas|more|o menos) /g, " ");
  r(/ (?:con |que |que tanto |how |lo )?(?:cuanto|cuanta|que tanto|que tanta|how much|what) (?:is |es )?/g, " <C> ");
  r(/ (?:lo que|que|that which|how) /g, " <C> ");
  r(/ (?:algo|anything|any|nada) (?:de )?/g, " <ALGO> ");
  r(/ (?:<\$> )/g, " ");
  r(/ (<[A-Z]+>) \1 /g, " $1 ");
  return s.trim().replace(/\s+/g, " ");
}

const PLAZO = "(?:<FIN>|<MES>)(?: (?:<FIN>|<MES>))?";
/** Las formas completas de la pregunta. «Cuánto queda para fin de mes», sin dueño ni dinero, pregunta días y es del calendario. */
const FORMAS = [
  new RegExp(`^<C> <QMIO> ${PLAZO}$`), new RegExp(`^${PLAZO} <C> <QMIO>$`), new RegExp(`^<C> ${PLAZO} <QMIO>$`),
  new RegExp(`^<C> <QUEDA> <MES>$`), new RegExp(`^<MES> <C> <QUEDA>$`),
  new RegExp(`^<QMIO> <ALGO> ${PLAZO}$`), new RegExp(`^<ALGO> <QMIO> ${PLAZO}$`),
  // el telegrama: «queda mes», «left this month».
  new RegExp(`^(?:<QUEDA>|<QMIO>) ${PLAZO}$`),
  new RegExp(`^<C> <TENGO> <FIN>$`), new RegExp(`^<FIN> <C> <TENGO>$`),
];

/** ¿Este trozo es, entero, la pregunta? */
function esLaPregunta(ws: string[], ultimoDia: number): boolean {
  const p = papeles(ws, ultimoDia);
  return FORMAS.some((f) => f.test(p));
}

/**
 * La forma canónica de «¿cuánto me queda este mes?», o null si la frase
 * pregunta otra cosa o ya viene en su forma canónica.
 * `ajenas`: las palabras con que el libro nombra lo suyo (categorías,
 * conceptos, tarjetas, prestamistas); delante de la pregunta la vuelven otra.
 */
export function canonQueda(raw: string, lang: Lang, hoy: string, ajenas: () => ReadonlySet<string>): string | null {
  if (raw.length > 160 || /\n/.test(raw)) return null;
  let ws = palabras(raw);
  if (ws.length < 2 || ws.length > 26) return null;
  const mes = Number(hoy.slice(5, 7));
  const vocab = [...VOCABULARIO, MESES_ES[mes - 1], MESES_EN[mes - 1]];
  let dedos = 0;
  ws = ws.map((w) => {
    if (w.length < 4 || vocab.includes(w) || DE_VERDAD.has(w) || ADORNO.has(w) || MESES_ES.includes(w) || MESES_EN.includes(w)) return w;
    const c = vocab.find((v) => v.length >= 4 && aUnDedo(w, v));
    if (!c || ajenas().has(w)) return w;
    dedos++;
    return c;
  });
  if (dedos > 3) return null;
  ws = ws.map((w) => (w === MESES_ES[mes - 1] || w === MESES_EN[mes - 1] ? "mes" : w));
  const junto = ` ${ws.join(" ")} `;
  if (!/ (quedan?|quedando|quedar|quedaran?|sobran?|sobrando|sobrar|sobraran?|restan?|left|leftover|remaining|remains|tengo|tenemos|cuento|contamos|have|got) /.test(junto)) return null;
  const canon = lang === "en" ? "How much do I have left this month?" : "¿Cuánto me queda este mes?";
  const ultimoDia = new Date(Number(hoy.slice(0, 4)), mes, 0).getDate();
  const n = ws.length;
  // «¿cuánto nos queda?», a secas: la misma pregunta de «¿cuánto me queda?», con su contexto de siempre.
  if (/^(?:, )*cuanto nos queda(?: ,)*$/.test(junto.trim())) return lang === "en" ? "How much do I have left?" : "¿Cuánto me queda?";
  if (!/ (mes|month|eom) /.test(junto) && !junto.includes(` ${ultimoDia} `)) return null;
  for (let fin = n; fin > 1; fin--) {
    if (fin < n && !ADORNO.has(ws[fin])) break;
    for (let ini = 0; ini < fin - 1 && ini <= 9; ini++) {
      if (!esLaPregunta(ws.slice(ini, fin), ultimoDia)) continue;
      const pre = ws.slice(0, ini);
      if (!pre.every((w) => ADORNO.has(w))) {
        const txt = pre.join(" ").replace(/(?: ,)+$/, "");
        const llama = pre[pre.length - 1] === "," && pre.length <= 5;
        if (!llama && !PIDE_SABER.test(txt)) continue;
        if (PREFIJO_AJENO.test(txt.replace(/\b(?:to|de|a) (?=saber|know|see|ver)/g, ""))) continue;
        const suyas = ajenas();
        if (pre.some((w) => w.length >= 4 && suyas.has(w) && !ADORNO.has(w))) continue;
      }
      if (ini === 0 && fin === n && dedos === 0 && foldQ(raw).replace(/[^a-z ]/g, "").trim() === foldQ(canon).replace(/[^a-z ]/g, "").trim()) return null;
      return canon;
    }
  }
  return null;
}
