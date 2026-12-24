// Constructor de libros sintéticos y calculadora de claves (independiente del motor).
import { createInitial } from "@/lib/faro/defaults.ts";

export type Cur = "NIO" | "USD";
export type Fila = { id: string; mes: string; dia: number; kind: string; concept: string; amt: number; cur: Cur; cat: string; sub: string;
  loanId?: string; lentId?: string; bal?: number; icon?: string; fund?: "saldo" | "aparte"; personId?: string; to?: string; tag?: string };

let n = 0;
export class Libro {
  s: any; filas: Fila[] = []; lang: "es" | "en";
  constructor(lang: "es" | "en", display: Cur, rate = 36.6243) {
    this.lang = lang; this.s = createInitial(lang, "oscuro");
    this.s.settings.display = display; this.s.settings.rateE4 = Math.round(rate * 1e4);
    this.s.loans = []; this.s.lent = []; this.s.people = []; this.s.cards = []; this.s.remitPeople = [];
  }
  cat(id: string, name: string, group: "fixed" | "variable", subs: [string, string][] = []) {
    this.s.structure.categories.push({ id, nameKey: "", customName: name, icon: "tag", hidden: false, order: 99, group, role: "custom",
      subs: subs.map(([sid, sn], i) => ({ id: sid, nameKey: "", customName: sn, icon: "tag", hidden: false, order: i })) });
  }
  sub(catId: string, sid: string, name: string, icon = "tag") {
    const c = this.s.structure.categories.find((x: any) => x.id === catId); c.subs.push({ id: sid, nameKey: "", customName: name, icon, hidden: false, order: 50 });
  }
  linea(f: Omit<Fila, "id">) { const id = "x" + (++n); this.filas.push({ ...f, id }); return id; }
  ing(mes: string, dia: number, concept: string, amt: number, cur: Cur = "NIO", extra: Partial<Fila> = {}) { return this.linea({ mes, dia, kind: "income-variable", concept, amt, cur, cat: "", sub: "", ...extra }); }
  ingFijo(mes: string, dia: number, concept: string, amt: number, cur: Cur = "NIO", extra: Partial<Fila> = {}) { return this.linea({ mes, dia, kind: "income-fixed", concept, amt, cur, cat: "", sub: "", ...extra }); }
  gas(mes: string, dia: number, cat: string, sub: string, concept: string, amt: number, cur: Cur = "NIO", extra: Partial<Fila> = {}) {
    return this.linea({ mes, dia, kind: cat.startsWith("f-") ? "expense-fixed" : "expense-variable", concept, amt, cur, cat, sub, ...extra });
  }
  cuenta(nombre: string, sid: string, saldos: Record<string, number>, cur: Cur = "NIO") {
    this.sub("f-ahorro", sid, nombre, "vault");
    let prev = 0;
    for (const [mes, bal] of Object.entries(saldos)) { this.linea({ mes, dia: 2, kind: "expense-fixed", concept: nombre, amt: bal - prev, cur, cat: "f-ahorro", sub: sid, bal, icon: "vault", tag: "cuenta" }); prev = bal; }
  }
  fondo(concept: string, sub: string, depositos: Record<string, number>, cur: Cur = "NIO", fund: "saldo" | "aparte" = "aparte") {
    let acc = 0;
    for (const [mes, d] of Object.entries(depositos)) { acc += d; this.linea({ mes, dia: 28 > diaHoy(mes) ? diaHoy(mes) : 28, kind: "expense-fixed", concept, amt: d, cur, cat: "f-ahorro", sub, bal: acc, fund, tag: "ahorro" }); }
  }
  build(): any {
    const months: any = {};
    // La serie: en la app, la línea que pasa de mes a mes conserva su seriesId (así viven las cuentas y los fondos).
    const llave = (f: Fila) => [f.kind, f.concept, f.cat, f.sub, f.cur].join("|");
    const porMes = new Map<string, number>();
    for (const f of this.filas) porMes.set(llave(f) + "@" + f.mes, (porMes.get(llave(f) + "@" + f.mes) ?? 0) + 1);
    const serie = (f: Fila) => (porMes.get(llave(f) + "@" + f.mes)! > 1 ? f.id : "s-" + llave(f).replace(/[^a-z0-9]+/gi, "-").toLowerCase());
    for (const f of this.filas) {
      const day = `${f.mes}-${String(f.dia).padStart(2, "0")}`;
      (months[f.mes] ??= { lines: [] }).lines.push({
        id: f.id, seriesId: serie(f), monthKey: f.mes, kind: f.kind, concept: f.concept, amountMinor: Math.round(f.amt * 100), currency: f.cur, active: true, note: "",
        categoryId: f.cat, subId: f.sub, recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
        balanceMinor: f.bal === undefined ? null : Math.round(f.bal * 100), balanceCurrency: f.cur, icon: f.icon ?? "", history: [{ id: f.id + "c", date: day, amountMinor: Math.round(f.amt * 100), currency: f.cur, note: "" }],
        bookedOn: day, ...(f.loanId ? { loanId: f.loanId } : {}), ...(f.lentId ? { lentId: f.lentId } : {}), ...(f.fund ? { fund: f.fund } : {}), ...(f.personId ? { personId: f.personId } : {}), ...(f.to ? { to: f.to } : {}),
      });
    }
    return { ...this.s, months };
  }
  // ---- calculadora de claves (las leyes de la casa) ----
  esGasto(f: Fila) { return f.kind.startsWith("expense") && f.cat !== "f-ahorro" && f.cat !== "f-creditos"; }
  gasto(p: (f: Fila) => boolean = () => true) { return r2(this.filas.filter((f) => this.esGasto(f) && p(f)).reduce((a, f) => a + f.amt, 0)); }
  ingreso(p: (f: Fila) => boolean = () => true) { return r2(this.filas.filter((f) => f.kind.startsWith("income") && !f.lentId && f.tag !== "devolucion" && p(f)).reduce((a, f) => a + f.amt, 0)); }
  suma(p: (f: Fila) => boolean) { return r2(this.filas.filter(p).reduce((a, f) => a + f.amt, 0)); }
}
export const r2 = (x: number) => Math.round(x * 100) / 100;
export const HOY = "2026-12-24";
export function diaHoy(mes: string) { return mes === "2026-12" ? 24 : 28; }
export const mesEs = (m: string) => m === "2026-12" || m === "dic";
