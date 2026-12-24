// libro.mjs — carga un libro sintético (libro-1.json / libro-2.json) en un LedgerState de Faro.
// Escrito por Claude el 2026-12-24. Uso: LIBRO_JSON=<ruta> con motor.mjs (variable LIBRO=<ruta de este archivo>).
// Los datos viven en el JSON; verdad.py lee el MISMO JSON para calcular la verdad sin pasar por el motor.
import { readFileSync } from "node:fs";
const SRC = process.env.FARO_SRC || process.cwd();
const { createInitial } = await import(SRC + "/src/lib/faro/defaults.ts");
const { putCard } = await import(SRC + "/src/lib/faro/cards.ts");
const { addLoan } = await import(SRC + "/src/lib/faro/loans.ts");
const B = JSON.parse(readFileSync(process.env.LIBRO_JSON, "utf8"));
export const KEY = B.key;
export const TODAY = B.today;
export const LIBRO = B;
const minor = (x) => Math.round(x * 100);
const pick = (v, mk) => (v && typeof v === "object" ? v[mk] : v);
function line(p) {
  return { monthKey: KEY, currency: "USD", active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p };
}
export function fixture() {
  let l = createInitial(B.appLang, "oscuro");
  for (const cs of B.customSubs || []) {
    const c = l.structure.categories.find((x) => x.id === cs.cat);
    c.subs.push({ id: cs.id, nameKey: cs.id, customName: cs.name, icon: "vault", hidden: false, order: 98 });
  }
  for (const mk of B.months) {
    const L = [];
    for (const d of B.lines) {
      const amt = pick(d.amt, mk); if (amt === undefined || amt === null) continue;
      const day = pick(d.day, mk); if (mk === KEY && day > Number(TODAY.slice(8))) continue; // lo que aún no pasa no está en el libro
      const p = { id: `${d.id}-${mk.slice(5)}`, seriesId: `${d.id}-${mk.slice(5)}`, kind: d.kind, concept: d.concept, amountMinor: minor(amt), currency: d.cur, bookedOn: `${mk}-${String(day).padStart(2, "0")}`, monthKey: mk };
      if (d.cat) { p.categoryId = d.cat; p.subId = d.sub; }
      if (d.recurring) p.recurring = true;
      if (d.fund) { p.fund = d.fund; p.fundHost = d.fundHost; }
      if (d.to) p.to = d.to;
      if (d.balance !== undefined) { p.balanceMinor = minor(d.balance); p.balanceCurrency = d.cur; }
      L.push(line(p));
    }
    l.months[mk] = { lines: L };
  }
  for (const c of B.cards || []) {
    l = putCard(l, { id: c.id, name: c.name, issuer: "", mark: "", color: "", network: c.network, last4: c.last4, currency: c.cur, limitMinor: minor(c.limit), dueDay: c.dueDay, aprBps: 0, autopay: null, rewards: "",
      snaps: [{ on: c.snapOn, at: c.snapOn + "T12:00:00.000Z", balanceMinor: minor(c.balance), minMinor: minor(c.min), src: "manual" }] });
  }
  for (const o of B.loans || []) {
    l = addLoan(l, { id: o.id, lender: o.lender, who: o.who, kind: "plain", amountMinor: minor(o.amount), currency: o.cur, aprBps: 0, takenOn: o.takenOn, dueDay: o.dueDay || 0, book: "fixed", note: "" });
  }
  l.settings.display = B.display;
  l.settings.lang = B.appLang;
  l.settings.emergencyMonths = B.emergencyMonths;
  l.settings.rateE4 = B.rateE4;
  return l;
}
