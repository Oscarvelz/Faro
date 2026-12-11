/* EL EXPEDIENTE EN EL CANON (integración 1.3.839, acta 2026-12-04).
 * La rama midió la lengua y los modelos; aquí la entrega se ata al
 * libro vivo SIN un segundo motor: los totales salen de summarize
 * (el mismo que contesta el Asesor, así que el cuadre es por
 * construcción y su cerca lo prueba al centavo) y las salidas son
 * el Excel y el PDF que Faro ya tiene, con la elección que la frase
 * nombró. Lo que el motor de exportación no corta (la semana, hoy,
 * los últimos veinte) no se promete: se pregunta el corte con
 * botones cerrados. «Todo» nunca va solo: todo lo anotado y vigente. */
import { inView, isSpendLine, monthLines, roleOf, summarize } from "../engine.ts";
import { totalDebt } from "../debts.ts";
import type { ExportPick, ExportScope } from "../export-docs.ts";
import type { Lang, LedgerState, Line, LineKind } from "../types.ts";
import type { AnalisisEntrega } from "./mapa-entrega.ts";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const INGRESO: LineKind[] = ["income-fixed", "income-variable"];
const SALIDA: LineKind[] = ["expense-fixed", "expense-variable", "purchase", "subscription"];

export type Territorio = "ingresos" | "gastos" | "ahorros" | "deudas";

export interface PlanExpediente {
  scope: ExportScope;
  /** La clave que el motor de exportación lee (mes, o un mes del año). */
  key: string;
  territorios: Territorio[];
  /** Lo que la frase pidió y esta entrega no lleva, dicho en la tarjeta. */
  fuera: string[];
  formaPedida: string | null;
  sinNombres: boolean;
  montoMin?: number;
}

export type PlanResultado =
  | { ok: true; plan: PlanExpediente }
  | { ok: false; falta: "corte" | "territorio"; territorios: Territorio[]; fuera: string[]; formaPedida: string | null; sinNombres: boolean };

const claveMes = (y: number, m: number) => `${y}-${String(m).padStart(2, "0")}`;

function territoriosDe(a: AnalisisEntrega): { dentro: Territorio[]; fuera: string[] } {
  const dentro: Territorio[] = [];
  const fuera: string[] = [];
  const quiere = (t: string) => a.territorios.includes(t);
  if (quiere("movimientos") || a.alcance.todo || a.territorios.length === 0) {
    dentro.push("ingresos", "gastos", "ahorros", "deudas");
  } else {
    if (quiere("ingresos")) dentro.push("ingresos");
    if (quiere("gastos")) dentro.push("gastos");
    if (quiere("ahorros")) dentro.push("ahorros");
    if (quiere("deudas") || quiere("tarjetas")) dentro.push("deudas");
  }
  // La hoja de exportación no lleva cuentas ni presupuestos como
  // territorio propio: se declara, no se calla ni se inventa.
  for (const t of ["cuentas", "presupuestos"]) if (quiere(t)) fuera.push(t);
  for (const n of a.negaciones) {
    if (n.tipo !== "exclusion") continue;
    const i = dentro.indexOf(n.detalle as Territorio);
    if (i >= 0) dentro.splice(i, 1);
  }
  if (a.alcance.solo && dentro.includes(a.alcance.solo as Territorio)) {
    return { dentro: [a.alcance.solo as Territorio], fuera };
  }
  return { dentro, fuera };
}

export function planExpediente(a: AnalisisEntrega, today: string, corteElegido?: ExportScope): PlanResultado {
  const { dentro, fuera } = territoriosDe(a);
  const sinNombres = a.negaciones.some((n) => n.tipo === "exclusion" && /nombre/.test(n.detalle));
  const base = { territorios: dentro, fuera, formaPedida: a.formaPedida, sinNombres, ...(a.alcance.montoMin ? { montoMin: a.alcance.montoMin } : {}) };
  if (!dentro.length) return { ok: false, falta: "territorio", ...base };
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7));
  if (corteElegido) {
    return { ok: true, plan: { scope: corteElegido, key: today.slice(0, 7), ...base } };
  }
  const p = a.alcance.periodo;
  // La cantidad («últimos 20») y los cortes finos no los corta el
  // motor de exportación: prometerlos en la tarjeta y bajar otra
  // cosa en el archivo sería la promesa falsa que el acta prohíbe.
  if (a.alcance.cantidad != null) return { ok: false, falta: "corte", ...base };
  if (!p) return { ok: true, plan: { scope: "all", key: today.slice(0, 7), ...base } };
  if (p === "este-mes") return { ok: true, plan: { scope: "month", key: today.slice(0, 7), ...base } };
  if (p === "mes-pasado") {
    const d = new Date(Date.UTC(y, m - 2, 1));
    return { ok: true, plan: { scope: "month", key: claveMes(d.getUTCFullYear(), d.getUTCMonth() + 1), ...base } };
  }
  if (p === "este-ano") return { ok: true, plan: { scope: "year", key: claveMes(y, 1), ...base } };
  if (p === "ano-pasado") return { ok: true, plan: { scope: "year", key: claveMes(y - 1, 1), ...base } };
  const ano = p.match(/^ano-(\d{4})$/);
  if (ano) return { ok: true, plan: { scope: "year", key: claveMes(Number(ano[1]), 1), ...base } };
  const compuesto = p.match(/^([a-z]+)-(\d{4})$/);
  if (compuesto && MESES.includes(compuesto[1])) {
    return { ok: true, plan: { scope: "month", key: claveMes(Number(compuesto[2]), MESES.indexOf(compuesto[1]) + 1), ...base } };
  }
  if (MESES.includes(p)) {
    const mes = MESES.indexOf(p) + 1;
    return { ok: true, plan: { scope: "month", key: claveMes(mes > m ? y - 1 : y, mes), ...base } };
  }
  return { ok: false, falta: "corte", ...base };
}

export function mesesDelPlan(ledger: LedgerState, plan: PlanExpediente): string[] {
  if (plan.scope === "month") return [plan.key];
  if (plan.scope === "year") {
    const y = plan.key.slice(0, 4);
    return Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, "0")}`);
  }
  const keys = Object.keys(ledger.months);
  if (!keys.includes(plan.key)) keys.push(plan.key);
  return keys.sort();
}

export function pickDelPlan(plan: PlanExpediente): ExportPick {
  const kinds: LineKind[] = [];
  if (plan.territorios.includes("ingresos")) kinds.push(...INGRESO);
  if (plan.territorios.some((t) => t === "gastos" || t === "ahorros" || t === "deudas")) kinds.push(...SALIDA);
  return {
    scope: plan.scope,
    activeOnly: true,
    kinds: kinds.length ? kinds : [...INGRESO, ...SALIDA],
    savings: plan.territorios.includes("ahorros"),
    debt: plan.territorios.includes("deudas"),
    summary: true,
    charts: false,
    advice: false,
    remit: false,
    ...(plan.montoMin ? { minMinor: plan.montoMin } : {}),
  };
}

export interface FilaExpediente { fecha: string; concepto: string; minor: number }
export interface SeccionViva { territorio: Territorio; total: number; filas: FilaExpediente[] }
export interface ExpedienteVivo {
  secciones: SeccionViva[];
  ingresos: number;
  salio: number;
  queda: number;
  deuda: number;
  registros: number;
}

const viva = (l: Line) => l.active && !l.rest;

export function construirVivo(ledger: LedgerState, plan: PlanExpediente, lang: Lang, today: string): ExpedienteVivo {
  const meses = mesesDelPlan(ledger, plan);
  const { display, rateE4 } = ledger.settings;
  let ingresos = 0, salio = 0, gasto = 0, apartado = 0;
  for (const k of meses) {
    const s = summarize(ledger, k, lang);
    ingresos += s.income;
    salio += s.expense;
    gasto += s.spend;
    apartado += s.savingsFlow;
  }
  const deuda = totalDebt(ledger, today);
  const fila = (l: Line): FilaExpediente => ({
    fecha: l.bookedOn || `${l.monthKey}-01`,
    concepto: plan.sinNombres ? "" : l.concept,
    minor: inView(l, display, rateE4),
  });
  const todas = meses.flatMap((k) => monthLines(ledger, k)).filter(viva);
  /* 1.3.855: con filtro de monto, la tarjeta y el archivo cortan
   * lo mismo y los totales son los del corte, no los del mes. */
  const lineas = plan.montoMin ? todas.filter((l) => Math.abs(inView(l, display, rateE4)) >= plan.montoMin!) : todas;
  if (plan.montoMin) {
    const suma = (f: (l: Line) => boolean) => lineas.filter(f).reduce((a, l) => a + inView(l, display, rateE4), 0);
    ingresos = suma((l) => INGRESO.includes(l.kind));
    gasto = suma((l) => isSpendLine(ledger.structure, l));
    apartado = suma((l) => roleOf(ledger.structure, l.categoryId) === "savings" && !l.kind.startsWith("income"));
    salio = gasto + apartado;
  }
  const secciones: SeccionViva[] = [];
  const pon = (t: Territorio, total: number, filas: FilaExpediente[]) => {
    if (plan.territorios.includes(t)) secciones.push({ territorio: t, total, filas: filas.sort((a, b) => a.fecha.localeCompare(b.fecha)) });
  };
  pon("ingresos", ingresos, lineas.filter((l) => INGRESO.includes(l.kind)).map(fila));
  pon("gastos", gasto, lineas.filter((l) => isSpendLine(ledger.structure, l)).map(fila));
  pon("ahorros", apartado, lineas.filter((l) => roleOf(ledger.structure, l.categoryId) === "savings" && !l.kind.startsWith("income")).map(fila));
  // Las deudas son saldos al día de preparación, no se cortan por el
  // período (segunda desconfianza de la rama): la sección declara el
  // total vivo y el detalle vive en la hoja de deudas del archivo.
  pon("deudas", deuda, []);
  return {
    secciones, ingresos, salio, queda: ingresos - salio, deuda,
    registros: secciones.reduce((n, s) => n + s.filas.length, 0),
  };
}

/* OLA 853 · EL SEGUIMIENTO DE LA TARJETA (grupo 5 del acta, que
 * la 839 dejó copiado sin montar): con una tarjeta viva, «mejor
 * el mes pasado», «solo los gastos» y «sin las deudas» ajustan
 * ESA tarjeta; una cifra sigue siendo del Asesor y un fragmento
 * sin eje no se adivina. Solo ajusta lo que el plan sabe llevar:
 * el período que el motor corta, un territorio de los cuatro y
 * la exclusión de uno de ellos. Lo demás devuelve null y la
 * frase sigue su camino de siempre. */
import { analizarSeguimiento } from "./seguimiento.ts";
export function ajustarPlan(plan: PlanExpediente, frase: string, today: string): PlanExpediente | null {
  const a = analizarSeguimiento(frase, { territorios: plan.territorios, periodo: null, forma: plan.formaPedida });
  if (a.destino !== "expediente" || !a.ajuste) return null;
  const T: Territorio[] = ["ingresos", "gastos", "ahorros", "deudas"];
  if (a.ajuste.tipo === "solo" && T.includes(a.ajuste.detalle as Territorio)) {
    return { ...plan, territorios: [a.ajuste.detalle as Territorio] };
  }
  if (a.ajuste.tipo === "exclusion" && T.includes(a.ajuste.detalle as Territorio)) {
    const quedan = plan.territorios.filter((t) => t !== a.ajuste!.detalle);
    return quedan.length ? { ...plan, territorios: quedan } : null;
  }
  if (a.ajuste.tipo === "periodo") {
    const falso = { alcance: { periodo: a.ajuste.detalle, todo: false, solo: null, cantidad: null },
      territorios: plan.territorios, negaciones: [], formaPedida: plan.formaPedida } as unknown as AnalisisEntrega;
    const r = planExpediente(falso, today);
    return r.ok ? { ...plan, scope: r.plan.scope, key: r.plan.key } : null;
  }
  return null;
}

/* OLA 863 (fallo de Oscar, 2026-12-11): el archivo sin nombres.
 * Un clon del libro donde cada persona es Persona N, estable
 * dentro del archivo, los conceptos y notas que traen un nombre
 * lo pierden, y ninguna cifra se mueve. Poder de decisión para
 * la persona: el mismo expediente, con su gente o sin ella. */
export function libroSinNombres(state: LedgerState, lang: Lang): LedgerState {
  const clon = JSON.parse(JSON.stringify(state)) as LedgerState;
  const mapa = new Map<string, string>();
  const seud = (nombre: string) => {
    const limpio = (nombre ?? "").trim();
    if (!limpio) return nombre;
    if (!mapa.has(limpio.toLowerCase())) {
      mapa.set(limpio.toLowerCase(), `${lang === "en" ? "Person" : "Persona"} ${mapa.size + 1}`);
    }
    return mapa.get(limpio.toLowerCase())!;
  };
  for (const p of clon.people ?? []) p.name = seud(p.name);
  for (const x of clon.loans ?? []) { x.lender = seud(x.lender); x.note = ""; }
  for (const x of clon.lent ?? []) x.person = seud(x.person);
  const remit = (clon as { remitPeople?: { name: string }[] }).remitPeople;
  for (const p of remit ?? []) p.name = seud(p.name);
  const nombres = [...mapa.entries()].sort((a, b) => b[0].length - a[0].length);
  const limpia = (texto: string) => {
    let t = texto ?? "";
    for (const [real, falso] of nombres) {
      t = t.replace(new RegExp(real.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), falso);
      const primera = real.split(/\s+/)[0];
      if (primera && primera.length >= 3) t = t.replace(new RegExp(`\\b${primera.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), falso);
    }
    return t;
  };
  for (const mes of Object.values(clon.months)) {
    for (const l of mes.lines) {
      l.concept = limpia(l.concept);
      if (l.note) l.note = limpia(l.note);
    }
  }
  return clon;
}
