/* ================================================================== */
/* LA RAMA DEL AGENTE · E4 — LOS VERBOS DE ORDEN                       */
/*                                                                     */
/* La idea de Alvin, tercer filo: el Asesor no solo asienta y          */
/* programa — también obedece órdenes sobre lo que ya existe:          */
/* ARCHIVAR una línea, CORREGIR un asiento (el monto, la fecha), y     */
/* BUSCAR («¿dónde está este dato?») — el verbo más seguro de todos,   */
/* porque no toca nada: solo dice dónde vive cada cosa.                */
/*                                                                     */
/* Como todo en la rama: parseOrden es PURA. Devuelve la orden como    */
/* borrador en datos, con su eco en palabras llanas; el toque que la   */
/* ejecuta en la app viva es la costura de canon al integrar. Cambiar  */
/* ajustes se construyó al final, por orden de Oscar (2026-11-23):     */
/* un conjunto CERRADO de seis ajustes nombrables, cada uno como       */
/* borrador con su antes → después — nada se aplica aquí.              */
/*                                                                     */
/* El eco es la cerca de la ambigüedad: si dos líneas se llaman igual, */
/* la orden nombra la encontrada con su monto y su fecha, y el SÍ del  */
/* usuario confirma ESA, no otra.                                      */
/* ================================================================== */

import { amountsIn, normalizeEs, repairAgentText } from "./ask2.ts";
import type { makeNamer } from "./defaults.ts";
import { foldQ } from "./lexicon.ts";
import { formatMoney, formatRate } from "./money.ts";
import type { Currency, Lang, LedgerState, Line } from "./types.ts";

type Namer = ReturnType<typeof makeNamer>;

const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function fmtDay(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  return L(lang, `${d} de ${MESES_ES[m - 1]} de ${y}`, `${MESES_EN[m - 1]} ${d}, ${y}`);
}
function monthYear(iso: string, lang: Lang): string {
  const [y, m] = iso.split("-").map(Number);
  return L(lang, `${MESES_ES[m - 1]} de ${y}`, `${MESES_EN[m - 1]} ${y}`);
}

const L = (lang: Lang, es: string, en: string) => (lang === "es" ? es : en);

/** Los ajustes que una orden puede cambiar (conjunto cerrado, §3 de
 * la propuesta): cada uno viaja como borrador con su valor máquina
 * y su antes → después en palabras llanas. */
export type AjusteKey = "display" | "lang" | "mode" | "rate" | "notify" | "dueAlerts";

export type OrdenDraft =
  | { op: "archivar"; lineId: string; monthKey: string; concept: string; amountMinor: number; currency: Currency; date: string; alreadyArchived: boolean }
  | { op: "corregir-monto"; lineId: string; monthKey: string; concept: string; fromMinor: number; toMinor: number; currency: Currency }
  | { op: "corregir-fecha"; lineId: string; monthKey: string; concept: string; fromDate: string; toDate: string }
  | { op: "ajuste"; setting: AjusteKey; value: string | number | boolean; fromText: string; toText: string }
  /** C6 (2026-12-22): fijar el tope mensual de una categoría
   * (Category.capMinor/capCurrency, el presupuesto de 1.3.522). */
  | { op: "tope"; categoryId: string; categoryName: string; fromMinor: number | null; fromCurrency: Currency | null; toMinor: number; currency: Currency };

export type DondeHit = {
  where: "linea" | "borrador" | "estructura";
  label: string;
  detail: string;
};

export type OrdenResult =
  | { kind: "order"; order: OrdenDraft; echo: string }
  | { kind: "found"; hits: DondeHit[]; text: string }
  | { kind: "ask"; question: string; missing: "objetivo" | "moneda" | "categoria" }
  | { kind: "note"; text: string }
  | { kind: "unknown" };

type Found = { line: Line; monthKey: string };
/** La línea más reciente cuyo concepto o cuya casa nombra el objetivo. */
function findLine(state: LedgerState, names: Namer, target: string): Found | null {
  const t = foldQ(target).trim();
  if (!t) return null;
  const keys = Object.keys(state.months).sort().reverse();
  let contains: Found | null = null;
  for (const k of keys) {
    for (const l of state.months[k]?.lines ?? []) {
      const conceptF = foldQ(l.concept);
      const subName = l.subId ? foldQ(names.sub(l.subId)) : "";
      if (conceptF === t || (subName && subName === t)) return { line: l, monthKey: k };
      if (!contains && (conceptF.includes(t) || (subName && subName.includes(t)) || (t.length >= 4 && t.includes(conceptF) && conceptF.length >= 3))) {
        contains = { line: l, monthKey: k };
      }
    }
  }
  return contains;
}

function stripWords(text: string, words: string[]): string {
  let out = ` ${text} `;
  for (const w of words) out = out.split(` ${w} `).join(" ");
  return out.trim().replace(/\s+/g, " ");
}

/* ================================================================== */
/* LAS CURAS DEL ASESOR · C3 (2026-12-22) — BORRAR, CAMBIAR Y          */
/* CORREGIR CON REFERENCIA. Ley: contrato 1 de la 1.20 (1.1, fallo de  */
/* la casa) y las marcas de borrar de la 8.0.2 (borra, elimina, quita, */
/* corrige, delete, remove). En el app, borrar una línea es archivarla */
/* (descanso: restaurable desde el Archivo), y la orden sale como el   */
/* borrador de archivar que ya existe, con su eco y su sí.             */
/*  · Con verbo explícito, la referencia puede ser el concepto, el     */
/*    comercio, la persona, el periodo, el tipo, «el último» o el      */
/*    monto que señala un solo movimiento («el de 45»).                */
/*  · En la forma de corrección («era/fue A no B»), el monto viejo no  */
/*    es referencia: sin concepto, fecha o tipo, la frase no toca el   */
/*    libro (aquí: no es orden, sale como antes).                      */
/*  · Dos candidatos que la frase no separa: «¿Cuál?» (AMBIGUO).       */
/*  Lo mío, declarado: «el último»/«last one» = la línea asentada más   */
/*  reciente (del tipo nombrado si lo hay); «undo» = archivar esa       */
/*  línea; sin periodo, entre líneas del mismo concepto en meses        */
/*  distintos manda la más reciente (el eco dice su fecha).             */
/* ================================================================== */
const BORRAR_RE = /\b(borra|borralo|borrala|borrar|borre|borrame|elimina|eliminalo|eliminala|eliminar|elimine|quita|quitalo|quitala|quitar|quite|quitame|delete|remove|undo|deshaz|deshace|deshacer)\b/;
const CAMBIAR_RE = /\b(cambia|cambiala|cambialo|cambiar|cambie|change|edit|edita|editar|modifica|modificar|modify|fix|update|actualiza)\b/;
const CONFIG_NOUN_RE = /\b(presupuesto|presupuestos|budget|budgets|limite|limites|limit|limits|tope|topes|cap|meta|metas|goal|goals|categoria|categorias|category|categories|moneda|idioma|modo|tasa|currency|language|mode|rate|alerta|alertas|aviso|avisos|alert|alerts|recordatorio|reminder)\b/;
const REF_VACIAS = new Set(["el", "la", "los", "las", "lo", "un", "una", "de", "del", "a", "al", "en", "que", "the", "an", "of", "my", "mi", "mis", "to", "on", "for", "y", "and", "por", "favor", "please", "este", "esta", "this", "mes", "month", "gasto", "gastos", "expense", "expenses", "ingreso", "ingresos", "income", "linea", "line", "movimiento", "entry", "one", "uno", "monto", "registro", "anotado", "anote", "ese", "esa", "eso", "it", "that", "hoy", "today", "ayer", "yesterday", "pasado", "last", "ultimo", "ultima", "fue", "era", "eran", "fueron", "was", "were", "no", "not", "sino", "but", "dia", "day", "solo", "only",
  /* EL FRENTE DE LOS LIBROS (2026-12-24): los días de semana son
   * palabras de REFERENCIA (el filtro del día de candidatos los
   * usa), nunca de concepto: dentro de los tokens del concepto
   * rompían el filtro y la referencia entera caía a «¿Cuál?». */
  "lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]);
const REF_SINON: Record<string, string> = { gas: "gasolina", restaurant: "restaurante", coffee: "cafe", rent: "renta", mom: "mama", mother: "mama", madre: "mama", groceries: "super", grocery: "super", water: "agua", light: "luz", electricity: "luz", salary: "salario", paycheck: "salario", brother: "hermano", remittance: "remesa" };
function refToks(text: string): string[] {
  return text.split(/[^a-z0-9ñ]+/).filter((w) => w && !REF_VACIAS.has(w) && !/^\d/.test(w)).map((w) => REF_SINON[w] ?? w);
}
/** Las marcas de editar o borrar que la 8.0.2 nombra, más «cambia X a N». */
export function marcaEditar(raw: string): boolean {
  const f = foldQ(raw);
  if (/[¿?]/.test(raw) || /\b(como|how|puedo|can i|se puede)\b/.test(f)) return false;
  if (CONFIG_NOUN_RE.test(f)) return false;
  if (BORRAR_RE.test(f)) return true;
  if (CAMBIAR_RE.test(f) && /\b(a|al|to|en|por)\s+\$?\d/.test(f)) return true;
  return false;
}
type Cand = { line: Line; monthKey: string };
function candidatos(state: LedgerState, names: Namer, key: string, folded: string, amounts: { minor: number }[], today: string): { cands: Cand[]; porRef: boolean; sinRef?: Cand[] } {
  const keys = Object.keys(state.months).sort().reverse();
  const esteMes = /\b(este mes|this month)\b/.test(folded);
  const mesPasado = /\b(mes pasado|last month|el mes anterior)\b/.test(folded);
  const ayer = /\b(ayer|yesterday)\b/.test(folded);
  const hoy = /\b(hoy|today)\b/.test(folded);
  const prevKey = (() => { const [y, m] = key.split("-").map(Number); const d = new Date(Date.UTC(y, m - 2, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; })();
  const tipoGasto = /\b(gasto|gastos|expense|expenses|compra|purchase)\b/.test(folded);
  const tipoIngreso = /\b(ingreso|ingresos|income|deposito|deposit)\b/.test(folded);
  const toks = refToks(folded);
  const all: Cand[] = [];
  for (const k of keys) {
    if (esteMes && k !== key) continue;
    if (mesPasado && k !== prevKey) continue;
    for (const l of state.months[k]?.lines ?? []) {
      if (!l.active || l.rest || l.xfer) continue;
      if ((l.bookedOn ?? "") > today) continue;
      if (ayer && l.bookedOn !== new Date(Date.parse(today + "T12:00:00Z") - 864e5).toISOString().slice(0, 10)) continue;
      if (hoy && l.bookedOn !== today) continue;
      if (tipoGasto && l.kind.startsWith("income")) continue;
      if (tipoIngreso && !l.kind.startsWith("income")) continue;
      all.push({ line: l, monthKey: k });
    }
  }
  let cands = all;
  let porRef = esteMes || mesPasado || ayer || hoy;
  if (toks.length) {
    const hit = all.filter(({ line }) => {
      const hay = refToks(foldQ(line.concept) + " " + (line.subId ? foldQ(names.sub(line.subId)) : ""));
      return toks.every((t) => hay.some((h) => h === t || (t.length >= 4 && h.startsWith(t)) || (h.length >= 4 && t.startsWith(h))));
    });
    if (!hit.length) return { cands: [], porRef: true };
    cands = hit; porRef = true;
  }
  /* EL FRENTE DE LOS LIBROS (2026-12-24) · LA REFERENCIA ENTERA:
   * el día de la referencia (el numerado tras «del/día» o «on
   * the», y el día de semana nombrado) filtra como filtran el
   * concepto y el monto: la referencia se usa ENTERA. Y cuando un
   * filtro de la referencia (el día o el monto) no casa con
   * ningún candidato del concepto, la falta se DECLARA con lo que
   * sí hay (sinRef): la orden no archiva otra línea en silencio
   * ignorando el pedazo de referencia que no casó. */
  let sinRef: Cand[] | undefined;
  const refNombrada = toks.length > 0;
  const diaNumM = folded.match(/\bdel\s+(\d{1,2})\b/) ?? folded.match(/\bdia\s+(\d{1,2})\b/) ?? folded.match(/\bon the\s+(\d{1,2})(?:st|nd|rd|th)?\b/) ?? folded.match(/\bthe\s+(\d{1,2})(?:st|nd|rd|th)\b/);
  const diaNum = diaNumM ? Number(diaNumM[1]) : null;
  const DIA_SEM: Record<string, number> = { domingo: 0, sunday: 0, lunes: 1, monday: 1, martes: 2, tuesday: 2, miercoles: 3, wednesday: 3, jueves: 4, thursday: 4, viernes: 5, friday: 5, sabado: 6, saturday: 6 };
  const diaSemTok = folded.split(/[^a-zñ]+/).find((t) => t in DIA_SEM);
  const diaSem = diaSemTok ? DIA_SEM[diaSemTok] : null;
  /* El número del día también lo lee el lector de montos como
   * monto («del 9» → 900): cuando es el ÚNICO monto de la frase
   * y trae la forma del día, es el día, no el monto. */
  const amountsRef = diaNum != null && amounts.length === 1 && amounts[0].minor === diaNum * 100 ? [] : amounts;
  if ((diaNum != null && diaNum >= 1 && diaNum <= 31 && !amountsRef.some((a) => a.minor === diaNum * 100)) || diaSem != null) {
    const byDay = cands.filter(({ line }) => {
      const b = line.bookedOn ?? "";
      if (!b) return false;
      if (diaSem != null) return new Date(b + "T12:00:00Z").getUTCDay() === diaSem;
      return Number(b.slice(8, 10)) === diaNum;
    });
    if (byDay.length) { cands = byDay; porRef = true; }
    else if (cands.length) sinRef = cands;
  }
  if (amountsRef.length) {
    const byAmt = cands.filter(({ line }) => amountsRef.some((a) => a.minor === line.amountMinor));
    if (byAmt.length) { cands = byAmt; porRef = true; }
    else if (cands.length && !sinRef && (refNombrada || diaNum != null || diaSem != null)) sinRef = cands;
  }
  cands = [...cands].sort((a, b) => (b.line.bookedOn ?? "").localeCompare(a.line.bookedOn ?? ""));
  return { cands, porRef, sinRef };
}
/** Entre los candidatos, el que la frase señala: el más reciente si
 * los demás son del mismo concepto en otros días; dos del mismo día
 * y concepto que la frase no separa = ambiguo. */
function elegir(cands: Cand[]): Cand | "amb" | null {
  if (!cands.length) return null;
  const top = cands[0];
  const gemelos = cands.filter((c) => c.line.bookedOn === top.line.bookedOn && c !== top);
  if (gemelos.length) return "amb";
  const conceptos = new Set(cands.map((c) => foldQ(c.line.concept)));
  if (conceptos.size > 1 && cands.length > 1 && cands[1].line.bookedOn === top.line.bookedOn) return "amb";
  return top;
}


/* ================================================================== */
/* LAS CURAS DEL ASESOR · C6 (2026-12-22) — CONFIGURAR POR FRASE.      */
/* Ley: el destino decide (presupuesto, categoría, límite o tope =     */
/* CONFIGURA, nunca movimiento) y el contrato 5 en su 5.0.2.2: destino */
/* con forma de orden = fijar; delta = consulta CONFIGURA_RELATIVO en   */
/* cualquier forma; relato en pasado de primera persona con destino =  */
/* consulta; tercera persona en pasado = narración (no configura); el  */
/* deseo (ojalá, quisiera, me gustaría, pudiera; I wish, if only,      */
/* hopefully, I'd like, I would like, I'd love) no configura.          */
/* Lo que el app tiene para fijar: el tope mensual por categoría        */
/* (Category.capMinor). Lo mío, declarado: el tope vive en la categoría */
/* (una subcategoría o un concepto preguntan la categoría); «por        */
/* semana» pregunta, porque el tope del app es mensual; el monto sin    */
/* moneda pregunta la moneda (hueco de ley: moneda de un monto sin      */
/* marca). Metas, avisos con umbral y recordatorios por frase no tienen */
/* objeto en el app: la orden lo dice, no propone nada.                 */
/* ================================================================== */
const TOPE_RE = /\b(presupuesto|presupuestos|budget|budgets|limite|limites|limit|limits|tope|topes|cap|caps)\b/;
const DESEO_RE = /\b(ojala|quisiera|me gustaria|pudiera|i wish|wish i could|if only|hopefully|i'?d like|i would like|i'?d love)\b/;
const CAT_SINON: Record<string, string> = { comida: "f-alimentos", food: "f-alimentos", alimentos: "f-alimentos", alimentacion: "f-alimentos", groceries: "f-alimentos", super: "f-alimentos", supermercado: "f-alimentos", transporte: "", transport: "", gasolina: "f-transporte", ropa: "v-personales", clothes: "v-personales", entretenimiento: "v-entretenimiento", entertainment: "v-entretenimiento", salidas: "v-entretenimiento", "eating out": "v-entretenimiento", restaurante: "v-entretenimiento", restaurantes: "v-entretenimiento", restaurants: "v-entretenimiento", remesas: "", hormiga: "v-hormiga", antojos: "v-hormiga", mascotas: "", pets: "", viajes: "v-viajes", travel: "v-viajes", casa: "", home: "", renta: "f-casa", rent: "f-casa" };
/** La marca de configurar que la cerca del relato respeta. */
export function marcaConfigurar(raw: string): boolean {
  const f = foldQ(raw);
  return TOPE_RE.test(f) && /\d/.test(f);
}
function catResolve(state: LedgerState, names: Namer, text: string): { cats: string[]; sub: { id: string; parent: string } | null } {
  const t = ` ${text.replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim()} `;
  const cats = new Set<string>();
  for (const [w, id] of Object.entries(CAT_SINON)) {
    if (!t.includes(` ${w} `)) continue;
    if (id) cats.add(id);
    else for (const c of state.structure.categories) if (foldQ(names.cat(c.id)).split(" ")[0] === w || foldQ(names.cat(c.id)) === w) cats.add(c.id);
  }
  for (const c of state.structure.categories) {
    const n = foldQ(names.cat(c.id));
    if (n && t.includes(` ${n} `)) cats.add(c.id);
  }
  if (cats.size) return { cats: [...cats].filter((id) => state.structure.categories.some((c) => c.id === id)), sub: null };
  for (const c of state.structure.categories) {
    for (const sb of c.subs) {
      const sn = foldQ(names.sub(sb.id));
      const parts = sn.split(/\s*\/\s*/).map((x) => x.trim()).filter(Boolean);
      if (parts.some((p0) => p0.length >= 3 && (t.includes(` ${p0} `) || (p0.length >= 5 && t.includes(` ${p0.slice(0, -1)}`))))) return { cats: [], sub: { id: sb.id, parent: c.id } };
    }
  }
  return { cats: [], sub: null };
}
function parseConfigurar(state: LedgerState, names: Namer, lang: Lang, raw: string, folded: string): OrdenResult | null {
  const money = (n: number, cur: Currency) => formatMoney(n, cur, lang);
  const note = (text: string): OrdenResult => ({ kind: "note", text });
  const esPregunta = /[¿?]/.test(raw) || /^(cuanto|cuanta|cual|como|que|tengo|hay|how much|how|what|which|do i|is there|am i)\b/.test(folded);
  /* Meta con monto: el app no fija el blanco de una meta por frase;
   * sin meta reconocida (puente de la ley del ahorro: solo la lista
   * cerrada de metas implícitas sella) es consulta «meta no reconocida». */
  if (/\b(meta|goal|objetivo)\b/.test(folded) && /\d/.test(folded) && !esPregunta && !DESEO_RE.test(folded)
    && !/\b(pon|pone|pase|pasa|mete|meti|puse|aparta|aparte|guarda|put|move|moved|moves|transfer|transfiere|transferi|traslada|mueve|movi|mover|deposita|abona)\b/.test(folded)
    && !/\b(?:de|del|desde|from)\s+.+\s+(?:a|al|hacia|to|into)\s+/.test(folded)) {
    const implicitas = /\b(viaje|boda|navidad|vacaciones|estudios|emergencia|emergencias|retiro|mudanza|universidad|trip|wedding|christmas|vacation|school|retirement|move|moving)\b/.test(folded);
    if (!implicitas) return note(L(lang, "¿Para qué meta es? No reconozco la meta en la frase: dime cuál (viaje, boda, navidad, estudios, emergencia, retiro, mudanza…) o créala en Ahorro, y ahí le fijas el blanco y la fecha.", "Which goal is it for? I don't recognize the goal in the sentence: tell me which one (trip, wedding, Christmas, school, emergency, retirement, moving…) or create it under Savings, and set its target and date there."));
    return note(L(lang, "El blanco de una meta todavía no lo fijo desde una frase: ábrela en Ahorro y ahí le pones la cifra y la fecha. No anoté nada.", "I can't set a goal's target from a sentence yet: open it under Savings and set the amount and date there. I didn't record anything."));
  }
  /* Aviso con umbral: sin objeto en el app. */
  if (/\b(avisame|avises|avisa|alertame|alerta|notify me|alert me|let me know|warn me)\b/.test(folded) && /\b(pase|pasando|pasado|paso|pasar|supere|superar|over|exceed|exceeds|more than|mas de)\b/.test(folded) && /\d/.test(folded)) {
    return note(L(lang, "Avisos por umbral todavía no los tengo: no puedo vigilar una cifra y avisarte. Lo que sí puedo es dejar un tope de presupuesto mensual en esa categoría, y el Asesor te dice cuánto te queda. No anoté nada.", "I don't have threshold alerts yet: I can't watch an amount and alert you. What I can do is set a monthly budget cap on that category, and the Advisor tells you how much is left. I didn't record anything."));
  }
  if (!TOPE_RE.test(folded) || !/\d/.test(folded) || esPregunta) return null;
  if (DESEO_RE.test(folded)) return null;
  // narración: tercera persona en pasado antes de todo monto
  const primerMonto = folded.search(/\d/);
  const narr = folded.slice(0, primerMonto).match(/\b(subio|bajo|aumento|disminuyo|cambio|went up|went down|increased|decreased|rose|dropped)\b/);
  if (narr && !/\b(yo|i|we|nosotros)\b/.test(folded.slice(0, primerMonto))) return null;
  const amounts = amountsIn(raw, state.settings.display);
  if (!amounts.length) return null;
  const delta = /\b(subele|subile|sube|bajale|bajile|baja|aumentale|aumenta|agregale|agregale|sumale|anadele|add|raise|increase|lower|reduce|cut)\b[^\d]{0,40}\$?\d/.test(folded) && /\b(\d+(?:[.,]\d+)?)\s*(mas|menos|more|less)\b|\b(subele|subile|bajale|bajile|aumentale|agregale|sumale|anadele|add)\b|\bby\s+\$?\d/.test(folded)
    && !/\b(a|al|to|hasta|en)\s+\$?\d+(?:[.,]\d+)?\s*(dolares|cordobas|pesos|usd|nio)?\s*$/.test(folded);
  if (delta) return { kind: "note", text: L(lang, "¿En cuánto lo dejo? Me dices cuánto sumar o restar, pero un tope se fija con su cifra final («déjalo en 350»). No cambié nada.", "What should I set it to? You're telling me how much to add or take off, but a cap is set with its final amount (\"make it 350\"). I changed nothing.") };
  const reporte = /\b(subi|baje|puse|cambie|fije|deje|aumente|i raised|i lowered|i set|i changed|i put)\b/.test(folded);
  if (reporte) return { kind: "note", text: L(lang, "Me cuentas que ya lo cambiaste: ¿quieres que el tope quede en esa cifra? Dímelo como orden («pon el presupuesto de comida en 350») y lo dejo listo para tu sí.", "You're telling me you already changed it: do you want the cap set to that amount? Say it as an order (\"set the food budget to 350\") and I'll have it ready for your yes.") };
  if (/\b(por semana|semanal|a la semana|weekly|a week|per week|por dia|diario|daily|per day|al ano|anual|yearly|per year)\b/.test(folded)) {
    return note(L(lang, "El presupuesto del app es un tope por mes. ¿Lo dejo como tope mensual? Dime la cifra por mes y lo preparo.", "The app's budget is a monthly cap. Should I set it as a monthly cap? Tell me the monthly amount and I'll prepare it."));
  }
  const a = amounts[amounts.length - 1];
  const marcada = /(\$|us\$|c\$|\b(dolares|dolar|dollars|dollar|bucks|usd|cordobas|cordoba|cords|nio|pesos)\b)/.test(folded) || /[$]/.test(raw);
  if (!marcada) {
    return { kind: "ask", missing: "moneda", question: L(lang, `¿Los ${a.minor / 100} son en dólares o en córdobas? El tope guarda su moneda y no la adivino.`, `Is the ${a.minor / 100} in dollars or cordobas? The cap keeps its currency and I won't guess it.`) };
  }
  const resto = folded.replace(TOPE_RE, " ").replace(/\$?\d+(?:[.,]\d+)?/g, " ");
  const { cats, sub } = catResolve(state, names, resto);
  if (cats.length > 1) return { kind: "ask", missing: "categoria", question: L(lang, `¿En cuál categoría? Hay varias que se llaman así: ${cats.map((id) => names.cat(id)).join(" o ")}.`, `Which category? There are several with that name: ${cats.map((id) => names.cat(id)).join(" or ")}.`) };
  if (!cats.length && sub) return { kind: "ask", missing: "categoria", question: L(lang, `Los topes van por categoría, y «${names.sub(sub.id)}» vive dentro de «${names.cat(sub.parent)}». ¿Pongo el tope en «${names.cat(sub.parent)}»?`, `Caps go by category, and "${names.sub(sub.id)}" lives inside "${names.cat(sub.parent)}". Should I put the cap on "${names.cat(sub.parent)}"?`) };
  if (!cats.length) return { kind: "ask", missing: "categoria", question: L(lang, "¿Para cuál categoría es el tope? Nómbrame la categoría y lo preparo.", "Which category is the cap for? Name the category and I'll prepare it.") };
  const cat = state.structure.categories.find((c) => c.id === cats[0])!;
  const fromMinor = typeof cat.capMinor === "number" && cat.capMinor > 0 ? cat.capMinor : null;
  const fromCurrency = fromMinor != null ? ((cat.capCurrency === "NIO" ? "NIO" : "USD") as Currency) : null;
  const order: OrdenDraft = { op: "tope", categoryId: cat.id, categoryName: names.cat(cat.id), fromMinor, fromCurrency, toMinor: a.minor, currency: a.currency };
  const antes = fromMinor != null && fromCurrency ? money(fromMinor, fromCurrency) : L(lang, "sin tope", "no cap");
  const echo = [
    L(lang, "Esto es lo que entendí:", "Here's what I understood:"),
    "",
    `• ${L(lang, "Presupuesto mensual de", "Monthly budget for")} «${names.cat(cat.id)}»: ${antes} → ${money(a.minor, a.currency)}`,
    "",
    L(lang, "¿Lo dejo así?", "Shall I set it like this?"),
  ].join("\n");
  return { kind: "order", order, echo };
}

export function parseOrden(
  state: LedgerState, key: string, lang: Lang, names: Namer, raw: string, today: string,
): OrdenResult {
  /* LA CAMPAÑA DE MUTACIONES DE LA RAMA (puerto 1.3.457): la
   * orden también oye la escritura imperfecta — la reparación de
   * dos pasadas corre antes de juzgar los verbos («arciva»,
   * «acrhiva», «archiba» volvían la orden en silencio) y la
   * cortesía se retira («¿dónde están los zapatos?, por favor»
   * dejaba el blanco con la cortesía pegada y no encontraba
   * nada). Los nombres del libro se protegen. */
  const protect = new Set<string>();
  const addW = (s: string) => { for (const w of foldQ(s).split(/[^a-zñ]+/)) if (w.length >= 3) protect.add(w); };
  for (const m of Object.values(state.months)) for (const l of m.lines) addW(l.concept);
  for (const d of state.drafts ?? []) addW(d.concept || d.raw);
  for (const cat of state.structure.categories) {
    addW(names.cat(cat.id));
    for (const s of cat.subs) { addW(names.sub(s.id)); if (s.customName) addW(s.customName); }
  }
  const folded0 = repairAgentText(foldQ(raw), protect, lang);
  const folded = (lang === "es" ? normalizeEs(folded0) : folded0)
    .replace(/\b(por favor|please)\b/g, " ")
    .replace(/[¿?¡!]/g, " ").trim();
  if (!folded) return { kind: "unknown" };
  const money = (n: number, cur: Currency) => formatMoney(n, cur, lang);
  const askTarget = (): OrdenResult => ({
    kind: "ask", missing: "objetivo",
    question: L(lang, "¿Cuál? Nómbrame la línea o el dato y lo hago.", "Which one? Name the line or the item and I'll do it."),
  });

  /* ---- BUSCAR: «¿dónde está…?» no toca nada, solo dice dónde vive. */
  const buscarM = folded.match(/^(?:donde (?:esta(?: anotado)?|estan|anote|puse|quedo)|donde lo (?:anote|puse)|where (?:is|are|did i (?:put|note|record)))\s+(.*)$/);
  if (buscarM) {
    const target = stripWords(buscarM[1] ?? "", ["dato", "eso", "item", "data", "that", "la", "el", "los", "las", "the"]).trim().replace(/[.,;\s]+$/, "");
    if (!target) return askTarget();
    const hits: DondeHit[] = [];
    const found = findLine(state, names, target);
    if (found) {
      const l = found.line;
      hits.push({
        where: "linea",
        label: l.concept,
        detail: L(lang,
          `está en el historial, en ${monthYear(found.monthKey, lang)}: ${money(l.amountMinor, l.currency)}${l.bookedOn ? `, asentado el ${fmtDay(l.bookedOn, lang)}` : ""}${!l.active || l.rest ? " (archivado)" : ""}`,
          `it's in the history, in ${monthYear(found.monthKey, lang)}: ${money(l.amountMinor, l.currency)}${l.bookedOn ? `, posted on ${fmtDay(l.bookedOn, lang)}` : ""}${!l.active || l.rest ? " (archived)" : ""}`),
      });
    }
    for (const d of state.drafts ?? []) {
      if (foldQ(d.concept).includes(foldQ(target)) || foldQ(d.raw).includes(foldQ(target))) {
        hits.push({
          where: "borrador", label: d.concept || d.raw,
          detail: L(lang, "está en la Bandeja, todavía sin asentar", "it's in the Inbox, not posted yet"),
        });
      }
    }
    for (const cat of state.structure.categories) {
      if (foldQ(names.cat(cat.id)).includes(foldQ(target))) {
        hits.push({ where: "estructura", label: names.cat(cat.id), detail: L(lang, "es una categoría de tu estructura", "it's a category in your structure") });
      }
      for (const s of cat.subs) {
        if (foldQ(names.sub(s.id)).includes(foldQ(target))) {
          hits.push({ where: "estructura", label: names.sub(s.id), detail: L(lang, `es una subcategoría de ${names.cat(cat.id)}`, `it's a subcategory of ${names.cat(cat.id)}`) });
        }
      }
    }
    if (!hits.length) {
      return {
        kind: "found", hits,
        text: L(lang, `No encuentro «${target}» en tu libro: ni en el historial, ni en la Bandeja, ni en la estructura.`, `I can't find "${target}" in your book: not in the history, not in the Inbox, not in the structure.`),
      };
    }
    const text = hits.map((h) => `• ${h.label}: ${h.detail}`).join("\n");
    return { kind: "found", hits, text };
  }

  /* ---- C3 · BORRAR (2026-12-22): las marcas de la 8.0.2 + undo/deshaz
   * → el borrador de archivar, con la referencia del contrato 1. */
  const archEcho = (l: Line, date: string): string => [
    L(lang, "Esto es lo que entendí:", "Here's what I understood:"),
    "",
    `• ${L(lang, "Archivar (quitar de tus cuentas; se puede recuperar en el Archivo)", "Archive (remove from your totals; it can be restored from the Archive)")} «${l.concept}» - ${money(l.amountMinor, l.currency)}${date ? `, ${fmtDay(date, lang)}` : ""}`,
    "",
    L(lang, "¿Lo hago así?", "Shall I do it like this?"),
  ].join("\n");
  if (BORRAR_RE.test(folded) && !CONFIG_NOUN_RE.test(folded)) {
    const resto = folded.replace(BORRAR_RE, " ");
    const amounts = amountsIn(resto, state.settings.display);
    const { cands, porRef, sinRef } = candidatos(state, names, key, resto, amounts, today);
    const ultimo = /\b(ultimo|ultima|last|lo ultimo)\b/.test(resto) || /\bundo\b/.test(folded) || /\bdeshaz|deshacer\b/.test(folded);
    if (!porRef && !ultimo) return askTarget();
    /* EL FRENTE DE LOS LIBROS (2026-12-24): la referencia entera
     * que no casa se declara, no se sustituye: si el monto o el
     * día nombrados no casan con ningún candidato del concepto,
     * la orden dice lo que sí hay y no archiva otra línea en su
     * lugar. «¿Cuál?» queda para la referencia que de verdad no
     * separa a los que sí casan. */
    if (sinRef && !ultimo) {
      const hay = [...sinRef].sort((a, b) => (b.line.bookedOn ?? "").localeCompare(a.line.bookedOn ?? "")).slice(0, 3).map((c) => `«${c.line.concept}» - ${money(c.line.amountMinor, c.line.currency)}${c.line.bookedOn ? `, ${fmtDay(c.line.bookedOn, lang)}` : ""}`).join("; ");
      return { kind: "note", text: L(lang, `No encuentro en tu libro un movimiento que case con esa referencia entera. Lo que sí hay de eso: ${hay}. No borro otro en su lugar: dime cuál de esos, o revisa el monto o el día.`, `I can't find a movement in your book that matches that whole reference. What does exist for it: ${hay}. I won't delete another one in its place: tell me which of those, or check the amount or the day.`) };
    }
    const pick = ultimo && !refToks(resto).length && !amounts.length ? (cands[0] ?? null) : elegir(cands);
    if (pick === "amb" || pick === null) return askTarget();
    const l = pick.line;
    const order: OrdenDraft = { op: "archivar", lineId: l.id, monthKey: pick.monthKey, concept: l.concept, amountMinor: l.amountMinor, currency: l.currency, date: l.bookedOn || l.nextDue || "", alreadyArchived: !l.active || l.rest === true };
    return { kind: "order", order, echo: archEcho(l, order.date) };
  }

  /* ---- C3 · CAMBIAR Y CORREGIR CON REFERENCIA (2026-12-22): «cambia la
   * gasolina a 90», «change gas to 90» (verbo explícito: el monto nuevo
   * tras a/to), «el gas era 90 not 100», «la gasolina fue el 14 no el
   * 15» (forma de corrección: edita solo con referencia de concepto,
   * fecha o tipo; el monto viejo filtra). */
  {
    const verbo = CAMBIAR_RE.test(folded) && /\b(a|al|to|en|por)\s+\$?\d/.test(folded);
    const contraste = folded.match(/\b(?:era|eran|fue|fueron|was|were|is)\s+(?:el\s+|de\s+|on the\s+|the\s+)?(\$?\d+(?:[.,]\d{1,2})?)(?:\s*(?:dolares|cordobas|pesos))?\s*(?:,\s*)?(?:no|not)\s+(?:el\s+|de\s+|the\s+)?(\$?\d+(?:[.,]\d{1,2})?)/);
    if ((verbo || contraste) && !CONFIG_NOUN_RE.test(folded)) {
      const esFecha = contraste ? /\b(?:fue|era|was)\s+el\s+\d|\bon the\s+\d/.test(folded) && !/\$|dolares|cordobas|pesos/.test(folded) : false;
      let nuevo: number | null = null; let viejo: number | null = null;
      if (verbo) {
        const m = folded.match(/\b(?:a|al|to|en|por)\s+\$?(\d+(?:[.,]\d{1,2})?)\s*(?:dolares|dollars|cordobas|pesos)?\s*$/) ?? folded.match(/\b(?:a|al|to|en|por)\s+\$?(\d+(?:[.,]\d{1,2})?)/);
        if (m) nuevo = Number(m[1].replace(",", "."));
        const mv = folded.match(/\b(?:de|from)\s+\$?(\d+(?:[.,]\d{1,2})?)\s+(?:a|to)\b/);
        if (mv) viejo = Number(mv[1].replace(",", "."));
      } else if (contraste) {
        nuevo = Number(contraste[1].replace("$", "").replace(",", "."));
        viejo = Number(contraste[2].replace("$", "").replace(",", "."));
      }
      if (nuevo != null) {
        const sinCifras = folded.replace(/\$?\d+(?:[.,]\d{1,2})?/g, " ").replace(CAMBIAR_RE, " ");
        const toksRef = refToks(sinCifras);
        const tieneRef = toksRef.length > 0 || /\b(gasto|ingreso|expense|income|transferencia)\b/.test(folded);
        if (!tieneRef) return { kind: "unknown" };
        if (esFecha && contraste) {
          const amounts: { minor: number }[] = [];
          const { cands } = candidatos(state, names, key, sinCifras, amounts, today);
          const conDia = cands.filter((c) => Number((c.line.bookedOn ?? "").slice(8, 10)) === viejo);
          const pick = elegir(conDia.length ? conDia : cands);
          if (pick === "amb" || pick === null) return askTarget();
          const l = pick.line;
          const from = l.bookedOn || l.nextDue || `${key}-01`;
          const [fy, fm] = from.split("-").map(Number);
          const toDate = `${fy}-${String(fm).padStart(2, "0")}-${String(Math.min(31, nuevo)).padStart(2, "0")}`;
          const order: OrdenDraft = { op: "corregir-fecha", lineId: l.id, monthKey: pick.monthKey, concept: l.concept, fromDate: from, toDate };
          const echo = [L(lang, "Esto es lo que entendí:", "Here's what I understood:"), "", `• ${L(lang, "Mover la fecha de", "Move the date of")} «${l.concept}»: ${fmtDay(from, lang)} → ${fmtDay(toDate, lang)}`, "", L(lang, "¿Lo hago así?", "Shall I do it like this?")].join("\n");
          return { kind: "order", order, echo };
        }
        const amounts = viejo != null ? [{ minor: Math.round(viejo * 100) }] : [];
        const { cands } = candidatos(state, names, key, sinCifras, amounts, today);
        const pick = elegir(cands);
        if (pick === "amb" || pick === null) return askTarget();
        const l = pick.line;
        const toMinor = Math.round(nuevo * 100);
        if (toMinor === l.amountMinor) return { kind: "note", text: L(lang, `«${l.concept}» ya está en ${money(l.amountMinor, l.currency)}; no hay cambio que hacer.`, `"${l.concept}" is already ${money(l.amountMinor, l.currency)}; there's no change to make.`) };
        const order: OrdenDraft = { op: "corregir-monto", lineId: l.id, monthKey: pick.monthKey, concept: l.concept, fromMinor: l.amountMinor, toMinor, currency: l.currency };
        const echo = [L(lang, "Esto es lo que entendí:", "Here's what I understood:"), "", `• ${L(lang, "Corregir", "Correct")} «${l.concept}» (${fmtDay(l.bookedOn || l.nextDue || `${key}-01`, lang)}): ${money(l.amountMinor, l.currency)} → ${money(toMinor, l.currency)}`, "", L(lang, "¿Lo hago así?", "Shall I do it like this?")].join("\n");
        return { kind: "order", order, echo };
      }
    }
  }

  /* ---- ARCHIVAR: la orden nombra su línea con monto y fecha. */
  const archM = folded.match(/\b(archiva|archivar|archivalo|archivala|archivame|manda|envia|pasa)\b/);
  const archTail = /\b(a archivos|al archivo|to the archive|archive it)\b/.test(folded);
  if (archM && (archTail || folded.startsWith("archiva"))) {
    let target = stripWords(folded, ["archiva", "archivar", "archivalo", "archivala", "archivame", "manda", "envia", "pasa", "a", "archivos", "al", "archivo", "la", "linea", "el", "gasto", "de", "to", "the", "archive", "it"]);
    target = target.replace(/\s+/g, " ").trim();
    if (!target) return askTarget();
    const found = findLine(state, names, target);
    if (!found) return askTarget();
    const l = found.line;
    const order: OrdenDraft = {
      op: "archivar", lineId: l.id, monthKey: found.monthKey, concept: l.concept,
      amountMinor: l.amountMinor, currency: l.currency, date: l.bookedOn || l.nextDue || "",
      // Enmienda de canon (1.3.447): en el libro vivo, lo archivado es
      // lo apartado por descanso.ts (rest) además de lo inactivo — la
      // rama nació sobre la forma vieja del archivo. Sin esto, el eco
      // ofrecería archivar lo que ya descansa en el Archivo.
      alreadyArchived: !l.active || l.rest === true,
    };
    const echo = order.alreadyArchived
      ? L(lang, `«${l.concept}» ya está archivado; no hay nada que hacer.`, `"${l.concept}" is already archived; there's nothing to do.`)
      : [
          L(lang, "Esto es lo que entendí:", "Here's what I understood:"),
          "",
          `• ${L(lang, "Archivar", "Archive")} «${l.concept}» - ${money(l.amountMinor, l.currency)}${order.date ? `, ${fmtDay(order.date, lang)}` : ""}`,
          "",
          L(lang, "¿Lo hago así?", "Shall I do it like this?"),
        ].join("\n");
    return { kind: "order", order, echo };
  }

  /* ---- C6 · CONFIGURAR (2026-12-22): tope de categoría, meta y aviso. */
  {
    const cfg = parseConfigurar(state, names, lang, raw, folded);
    if (cfg) return cfg;
  }
  /* ---- C6 · LOS AJUSTES QUE LA GENTE DICE SIN EL SUSTANTIVO
   * (2026-12-22): «la tasa es 36.7» (la declaración es fijar,
   * contrato 5), «switch to english», «muéstrame todo en córdobas»,
   * «cambia el modo a dólares» (el modo del app no es una moneda:
   * la moneda nombrada manda la vista). Se reescriben a la forma
   * con su sustantivo y su verbo y corren por la rama de siempre. */
  {
    let re: string | null = null;
    const tasaDecl = folded.match(/^(?:la\s+)?(?:tasa|tipo de cambio|rate|exchange rate)\s+(?:es|esta en|queda en|is|is now|de hoy es)\s+(\d{1,4}(?:[.,]\d{1,4})?)$/);
    if (tasaDecl) re = `cambia la tasa a ${tasaDecl[1]}`;
    else if (/\b(switch|change|cambia|pon|pone|ponme|ponlo|deja|dejame|set)\b/.test(folded) && /\b(to|a|al|en|in)\s+(english|ingles|spanish|espanol)\b/.test(folded) && !/\b(idioma|lenguaje|language)\b/.test(folded)) re = `cambia el idioma a ${/\b(english|ingles)\b/.test(folded) ? "ingles" : "espanol"}`;
    else if (/^(?:muestrame|ensename|show me|ponme|pon|deja|dejame|quiero ver)\s+(?:todo|toda la app|la app|everything|the app|todos los numeros|all)\s+(?:en|in)\s+(cordobas|dolares|dollars|cordobas|nio|usd)$/.test(folded)) re = `cambia la moneda a ${/\b(cordobas|nio)\b/.test(folded) ? "cordobas" : "dolares"}`;
    else if (/\b(modo|mode)\b/.test(folded) && /\b(cordobas|dolares|dollars|nio|usd)\b/.test(folded) && /\b(cambia|cambiar|pon|pone|deja|switch|change|set)\b/.test(folded)) re = `cambia la moneda a ${/\b(cordobas|nio)\b/.test(folded) ? "cordobas" : "dolares"}`;
    if (re && re !== folded) {
      const r2 = parseOrden(state, key, lang, names, re, today);
      if (r2.kind !== "unknown") return r2;
    }
  }

  /* ---- AJUSTE: cambiar un ajuste nombrado, como borrador con su
   * antes → después (orden de Oscar, 2026-11-23 — completa E4). El
   * conjunto es CERRADO: moneda de vista, idioma, modo, tasa,
   * notificaciones y avisos de pagos. Lo que no está en el conjunto
   * no se adivina: se dice, con la lista de lo que sí se puede. El
   * eco resuelve la referencia en voz alta (los «avisos» se nombran
   * enteros: los de pagos dentro de la app), así el SÍ confirma ESTE
   * ajuste y no otro. COSTURA DECLARADA: el modo tiene en canon una
   * cerca de escritores (solo el selector de Ajustes y la pantalla
   * inicial lo escriben); este borrador no escribe nada — cómo lo
   * aplica la superficie al confirmar es decisión de canon. */
  const ajusteNoun = /\b(moneda|idioma|lenguaje|modo|tasa|tipo de cambio|notificaciones|avisos|alertas|tema|ajuste|ajustes|vista|currency|language|mode|rate|notifications|alerts|theme|settings)\b/.test(folded);
  const ajusteVerb = /\b(cambia|cambiar|pone|poner|pon|deja|dejar|switch|change|set|turn|apaga|apagar|enciende|encende|encender|prende|prender|activa|activar|desactiva|desactivar)\b/.test(folded);
  if (ajusteVerb && ajusteNoun) {
    const note = (text: string): OrdenResult => ({ kind: "note", text });
    const mkOrder = (setting: AjusteKey, value: string | number | boolean, name: string, fromText: string, toText: string): OrdenResult => {
      if (fromText === toText) return note(L(lang, `${name} ya está así: ${fromText}. No hay cambio que hacer.`, `${name} is already like that: ${fromText}. There's no change to make.`));
      const draft: OrdenDraft = { op: "ajuste", setting, value, fromText, toText };
      const echo = [
        L(lang, "Esto es lo que entendí:", "Here's what I understood:"),
        "",
        `• ${L(lang, "Cambiar", "Change")} ${name}: ${fromText} → ${toText}`,
        "",
        L(lang, "¿Lo hago así?", "Shall I do it like this?"),
      ].join("\n");
      return { kind: "order", order: draft, echo };
    };
    const s = state.settings;
    if (/\b(moneda|vista|currency)\b/.test(folded)) {
      const to: Currency | null = /\b(cordobas|pesos|nio)\b/.test(folded) ? "NIO" : /\b(dolares|dollars|usd)\b/.test(folded) ? "USD" : null;
      if (!to) return note(L(lang, "¿A cuál moneda dejo la vista? Puedo dejarla en dólares o en córdobas.", "Which currency should the display be? I can set it to dollars or to cordobas."));
      const curName = (cur: Currency) => (cur === "NIO" ? L(lang, "córdobas", "cordobas") : L(lang, "dólares", "dollars"));
      return mkOrder("display", to, L(lang, "la moneda de vista", "the display currency"), curName(s.display), curName(to));
    }
    if (/\b(idioma|lenguaje|language)\b/.test(folded)) {
      const to: Lang | null = /\b(ingles|english)\b/.test(folded) ? "en" : /\b(espanol|spanish)\b/.test(folded) ? "es" : null;
      if (!to) return note(L(lang, "¿A cuál idioma lo dejo? Puedo dejarlo en español o en inglés.", "Which language should it be? I can set it to Spanish or English."));
      const langName = (x: Lang) => (x === "en" ? L(lang, "inglés", "English") : L(lang, "español", "Spanish"));
      return mkOrder("lang", to, L(lang, "el idioma", "the language"), langName(s.lang), langName(to));
    }
    if (/\b(modo|mode)\b/.test(folded)) {
      const to = /\b(esencial|essential)\b/.test(folded) ? "esencial" : /\b(ritmo|rhythm)\b/.test(folded) ? "ritmo" : /\b(completo|complete|full)\b/.test(folded) ? "completo" : null;
      if (!to) return note(L(lang, "¿A cuál modo lo dejo? Esencial, Ritmo o Completo.", "Which mode should it be? Essential, Rhythm or Complete."));
      const modeName = (m: string) => L(lang, m, m === "esencial" ? "Essential" : m === "ritmo" ? "Rhythm" : "Complete");
      return mkOrder("mode", to, L(lang, "el modo", "the mode"), modeName(s.mode ?? "completo"), modeName(to));
    }
    if (/\b(tasa|tipo de cambio|rate)\b/.test(folded)) {
      const numM = folded.match(/\b(\d{1,4})(?:[.,](\d{1,4}))?\b/);
      if (!numM) return note(L(lang, "¿En cuánto dejo la tasa? Dime el número, como «36.80».", "What should the rate be? Tell me the number, like \"36.80\"."));
      const val = Number(`${numM[1]}.${numM[2] ?? "0"}`);
      if (!(val > 0) || val > 100000) return note(L(lang, "Esa tasa no me cierra: dime un número como «36.80».", "That rate doesn't parse for me: give me a number like \"36.80\"."));
      const e4 = Math.round(val * 10000);
      return mkOrder("rate", e4, L(lang, "la tasa", "the rate"), `${formatRate(s.rateE4)} por dólar`, `${formatRate(e4)} por dólar`);
    }
    if (/\b(notificaciones|avisos|alertas|notifications|alerts)\b/.test(folded)) {
      const isNotify = /\b(notificaciones|notifications)\b/.test(folded);
      const off = /\b(apaga|apagar|apagadas|apagados|desactiva|desactivar|quita|quitar|off)\b/.test(folded);
      const on = /\b(encende|enciende|encender|prende|prender|activa|activar|activadas|activados|on)\b/.test(folded);
      if (!off && !on) return note(L(lang, "¿Los dejo encendidos o apagados?", "Should I turn them on or off?"));
      const to = on && !off;
      const name = isNotify ? L(lang, "las notificaciones del teléfono", "the phone notifications") : L(lang, "los avisos de pagos dentro de la app", "the in-app payment alerts");
      const cur = isNotify ? s.notify !== false : s.dueAlerts !== false;
      const stateName = (b: boolean) => (isNotify
        ? (b ? L(lang, "activadas", "on") : L(lang, "desactivadas", "off"))
        : (b ? L(lang, "activados", "on") : L(lang, "desactivados", "off")));
      return mkOrder(isNotify ? "notify" : "dueAlerts", to, name, stateName(cur), stateName(to));
    }
    return note(L(lang, "Ese ajuste no lo sé cambiar por aquí. Los que sí te puedo dejar en borrador: la moneda de vista, el idioma, el modo, la tasa, las notificaciones y los avisos de pagos.", "I can't change that setting from here. The ones I can draft for you: the display currency, the language, the mode, the rate, the notifications and the payment alerts."));
  }

  /* ---- LA CESIÓN DEL IMPERATIVO (caza de Oscar, 2026-11-25;
   * puerto 1.3.460): «mueve 200 pesos de meta a emergencia» es un
   * MOVIMIENTO DE DINERO entre dos lugares del libro, no la
   * corrección de una línea: con monto y con el par
   * origen-destino dicho, la orden CEDE al relato, que lo oye
   * como borrador de mover (con su confirmación). La corrección
   * conserva su forma: una línea nombrada con su día o su monto
   * nuevo — por eso un día de la semana o un «al día» en el texto
   * anulan la cesión. */
  if (/\b(mueve|mueva|pasa|transfiere|traslada|move|transfer)\b/.test(folded)
    && amountsIn(raw, state.settings.display).length >= 1
    && /(?:de|del|desde|from)\s+.+\s+(?:a|al|hacia|para|to|into)\s+/.test(folded)
    && !/\b(linea|dia|lunes|martes|miercoles|jueves|viernes|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|manana|ayer|hoy)\b/.test(folded)) {
    return { kind: "unknown" };
  }

  /* ---- CORREGIR: el monto o la fecha de una línea nombrada. */
  const corrM = /\b(corrige|corregir|corregilo|corregila|no fueron|no fue|eran|en realidad|actually|correct)\b/.test(folded);
  if (corrM || /\b(pasala|pasalo|pasa|muevela|muevelo|mueve|cambiala|cambialo|cambia)\b/.test(folded)) {
    const dayM = folded.match(/\b(?:al dia|para el dia|al|para el)\s*(\d{1,2})\b/);
    const amounts = amountsIn(raw, state.settings.display);
    let target = stripWords(folded, ["corrige", "corregir", "corregilo", "corregila", "no", "fueron", "fue", "eran", "en", "realidad", "son", "pasala", "pasalo", "pasa", "muevela", "muevelo", "mueve", "cambiala", "cambialo", "cambia", "la", "el", "linea", "gasto", "al", "dia", "para", "actually", "correct", "the"]);
    target = target.replace(/\d+(?:[.,]\d+)?/g, " ").replace(/\s+/g, " ").trim();
    if (!target) return askTarget();
    const found = findLine(state, names, target);
    if (!found) return askTarget();
    const l = found.line;
    if (amounts.length && !dayM) {
      const to = amounts[amounts.length - 1];
      const order: OrdenDraft = {
        op: "corregir-monto", lineId: l.id, monthKey: found.monthKey, concept: l.concept,
        fromMinor: l.amountMinor, toMinor: to.minor, currency: l.currency,
      };
      const echo = [
        L(lang, "Esto es lo que entendí:", "Here's what I understood:"),
        "",
        `• ${L(lang, "Corregir", "Correct")} «${l.concept}»: ${money(l.amountMinor, l.currency)} → ${money(to.minor, l.currency)}`,
        "",
        L(lang, "¿Lo hago así?", "Shall I do it like this?"),
      ].join("\n");
      return { kind: "order", order, echo };
    }
    if (dayM) {
      const from = l.bookedOn || l.nextDue || `${key}-01`;
      const [fy, fm] = from.split("-").map(Number);
      const toDate = `${fy}-${String(fm).padStart(2, "0")}-${String(Math.min(31, Number(dayM[1]))).padStart(2, "0")}`;
      const order: OrdenDraft = { op: "corregir-fecha", lineId: l.id, monthKey: found.monthKey, concept: l.concept, fromDate: from, toDate };
      const echo = [
        L(lang, "Esto es lo que entendí:", "Here's what I understood:"),
        "",
        `• ${L(lang, "Mover la fecha de", "Move the date of")} «${l.concept}»: ${fmtDay(from, lang)} → ${fmtDay(toDate, lang)}`,
        "",
        L(lang, "¿Lo hago así?", "Shall I do it like this?"),
      ].join("\n");
      return { kind: "order", order, echo };
    }
    return askTarget();
  }

  void today;
  return { kind: "unknown" };
}

/* LA CONTINUACIÓN DEL OBJETIVO (tanda del traslado, 2026-12-13):
 * la pregunta «¿Cuál?» de la orden también tiene puerta, como
 * las del relato desde la ola 702. La pregunta nace de las
 * ramas de buscar y archivar — y de corregir, que la
 * decimoquinta pieza sumó a la continuación — cuando la
 * orden no nombra su línea o la nombra y no se encuentra. La continuación lee la
 * familia de la orden original por sus mismos patrones y la
 * reconstruye con el objetivo que la respuesta nombra; si la
 * reconstrucción vuelve a preguntar el objetivo, intenta la
 * frase completada (la original con la respuesta al final); si
 * ninguna lectura cierra, devuelve la pregunta: nada se hace a
 * medias ni sobre una línea adivinada. parseOrden sin
 * continuación queda idéntico: esta función solo corre cuando
 * la caja la llama contra una pregunta guardada. */
/** C3 (2026-12-22): «el de este mes», «la de ayer», «the one from
 * last month» tras un borrador de orden ya presentado: afina la misma
 * orden (la caja vuelve a correr la original con la afinación). */
export function esRefinamientoOrden(raw: string): boolean {
  const f = foldQ(raw).trim();
  return /^(no,?\s+)?(el|la|lo|the one|that one)\s+(de|del|from|of|that)\b/.test(f) && f.split(/\s+/).length <= 7 && !/[?]/.test(raw);
}
export function parseOrdenRespuesta(
  state: LedgerState, key: string, lang: Lang, names: Namer, rawOriginal: string, respuesta: string, today: string,
): OrdenResult {
  const resp = (respuesta ?? "").trim();
  if (!resp) return { kind: "unknown" };
  const orig = (rawOriginal ?? "").trim();
  const fo = foldQ(orig);
  /* C6 (2026-12-22): el «sí» a «¿Pongo el tope en X?» completa la
   * orden de configurar con la categoría que la pregunta nombró. */
  if (/^(si|yes|ok|okay|dale|claro|va|sure|correcto|eso)\b/.test(foldQ(resp)) && marcaConfigurar(orig)) {
    const { cats, sub } = catResolve(state, names, fo);
    if (!cats.length && sub) {
      const r = parseOrden(state, key, lang, names, `${orig} ${names.cat(sub.parent)}`, today);
      if (r.kind !== "unknown") return r;
    }
  }
  if (/\b(donde (?:esta|estan|anote|puse|quedo)|where (?:is|are|did i))\b/.test(fo)) {
    const r = parseOrden(state, key, lang, names, `${lang === "es" ? "¿dónde está" : "where is"} ${resp}`, today);
    if (r.kind !== "ask") return r;
  } else if (/\b(archiva|archivar|archivalo|archivala|archivame|manda|envia|pasa)\b/.test(fo)) {
    const r = parseOrden(state, key, lang, names, `${lang === "es" ? "archiva" : "archive"} ${resp}`, today);
    if (r.kind !== "ask") return r;
  } else if (/\b(corrige|corregir|corregilo|corregila|no fueron|no fue|en realidad|actually|correct)\b/.test(fo)
    || /\b(pasala|pasalo|muevela|muevelo|cambiala|cambialo)\b/.test(fo)) {
    /* LA DECIMOQUINTA PIEZA (2026-12-13) · LA FAMILIA DE
     * CORREGIR: la tanda no la leía y su continuación
     * devolvía la pregunta sin cerrar, aunque en canon la
     * orden de corregir presenta su «¿Cuál?» cuando el
     * nombre no se encuentra. La reconstrucción pone el
     * objetivo que la respuesta nombra en el sitio del
     * nombre vago de la original («eso», «it»), conservando
     * el monto o el día que la original traía, que es lo
     * que la corrección necesita para cerrar; sin nombre
     * vago, corre la frase completada de siempre. */
    const conNombre = orig.replace(/\b(eso|esa|ese|esto|esta|it|that)\b/i, resp);
    if (conNombre !== orig) {
      const r = parseOrden(state, key, lang, names, conNombre, today);
      if (r.kind !== "ask") return r;
    }
  }
  return parseOrden(state, key, lang, names, `${orig} ${resp}`, today);
}
