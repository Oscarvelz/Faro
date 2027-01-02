/* CENTRAL SIN ERRORES (2 de enero de 2027; leyes 9, 12 y 43). Libros a mano, cifras a mano. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { addLoan } from "./loans.ts";
import { answerBankQuestion } from "./ask2.ts";
import { summarize } from "./engine.ts";
import { quedaFigure } from "./queda.ts";
import { todaySpend } from "./today.ts";
import { buildWidgetSnapshot } from "./widget.ts";
import type { LedgerState, Line } from "./types.ts";

const KEY = "2026-12", HOY = "2026-12-10"; // quedan 22 días, hoy incluido
let n = 0;
const linea = (p: Partial<Line>): Line => {
  const id = p.id ?? `x${++n}`;
  return { id, seriesId: id, monthKey: KEY, currency: "USD", active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], bookedOn: `${KEY}-05`, startedOn: "",
    kind: "expense-variable", concept: "", amountMinor: 0, ...p } as Line;
};
const SUELDO = linea({ kind: "income-fixed", concept: "Sueldo", amountMinor: 100000 });
const RENTA = linea({ kind: "expense-fixed", concept: "Renta", amountMinor: 40000, categoryId: "f-casa", subId: "f.casa.renta" });
const cuota = (p: Partial<Line>) => linea({ kind: "subscription", concept: "Internet", amountMinor: 5000, categoryId: "f-casa", seriesId: "s-int", nextDue: "2026-12-20", ...p });
function libro(mes: Line[], antes: Line[] = []): LedgerState {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD"; l.settings.rateE4 = 360000; l.settings.mode = "completo";
  l.months["2026-11"] = { lines: antes.map((x) => ({ ...x, monthKey: "2026-11" })) }; l.months[KEY] = { lines: mes };
  return l;
}
const q = (l: LedgerState, key = KEY) => quedaFigure(l, key, "es", HOY);

test("un pago que el mes ya trae anotado se resta una vez", () => {
  const f = q(libro([SUELDO, RENTA, cuota({})]));
  assert.equal(f.queda, 55000); assert.equal(f.dues.length, 0);
});
test("la cuota que solo vive en un mes anterior falta: por vencer y ya vencida", () => {
  assert.equal(q(libro([SUELDO, RENTA], [cuota({ bookedOn: "2026-11-20" })])).queda, 55000);
  assert.equal(q(libro([SUELDO, RENTA], [cuota({ bookedOn: "2026-11-03", nextDue: "2026-12-03" })])).queda, 55000);
});
test("lo que no es un pago vivo no resta: archivada o de otro mes", () => {
  assert.equal(q(libro([SUELDO, RENTA], [cuota({ archived: true } as Partial<Line>)])).queda, 60000);
  assert.equal(q(libro([SUELDO, RENTA], [cuota({ nextDue: "2027-01-03" })])).queda, 60000);
});
test("ley 43 y ley 9: lo apartado no sale y lo sacado no entra; «Tengo» tampoco lo cuenta", () => {
  const aparta = linea({ concept: "Retiro", amountMinor: 15000, categoryId: "f-ahorro", subId: "f.ahorro.retiro" });
  const saca = linea({ kind: "income-variable", concept: "Traslado", amountMinor: 7000, categoryId: "f-ahorro", subId: "f.ahorro.meta" });
  const l = libro([SUELDO, RENTA, aparta, saca]), f = q(l);
  assert.deepEqual([f.queda, f.apartado, f.sacado], [60000, 15000, 7000]);
  assert.equal(summarize(l, KEY, "es").income, 100000);
});
test("ley 12: la cuota de préstamo sin pagar se resta; pagada, archivada o desconocida, no", () => {
  const pago = (k: string) => linea({ kind: "expense-fixed", concept: "Cuota", amountMinor: 8000, loanId: "b", monthKey: k, bookedOn: `${k}-05` });
  const con = (mes: Line[], antes: Line[], x = {}) => addLoan(libro(mes, antes), { id: "b", lender: "Banco", who: "entity", kind: "plain", amountMinor: 80000, currency: "USD", aprBps: 0, takenOn: "2026-10-01", dueDay: 20, book: "fixed", note: "", ...x });
  assert.equal(q(con([SUELDO, RENTA], [pago("2026-11")])).queda, 52000);
  assert.equal(q(con([SUELDO, RENTA, pago(KEY)], [pago("2026-11")])).queda, 52000);
  assert.equal(q(con([SUELDO, RENTA], [pago("2026-11")], { archived: true })).queda, 60000);
  assert.equal(q(con([SUELDO, RENTA], [])).queda, 60000);
  // el presupuesto de la categoría de deudas no reserva otra vez la misma cuota
  const l = con([SUELDO, RENTA], [pago("2026-11")]);
  l.structure.categories.find((c) => c.role === "debt" && c.group === "fixed")!.capMinor = 10000;
  assert.equal(q(l).queda, 50000);
});
test("una transferencia no entra ni sale", () => {
  const l = libro([SUELDO, RENTA, linea({ concept: "A otra cuenta", amountMinor: 30000, xfer: true } as Partial<Line>)]);
  assert.equal(summarize(l, KEY, "es").expense, 40000); assert.equal(q(l).queda, 60000);
});
test("Central, su tarjeta, el widget y el Asesor dicen la misma cifra", () => {
  const l = libro([SUELDO, RENTA, cuota({}), linea({ concept: "Retiro", amountMinor: 15000, categoryId: "f-ahorro", subId: "f.ahorro.retiro" })]);
  const w = buildWidgetSnapshot(l, "es", { today: HOY, hide: false, lock: false });
  assert.deepEqual([q(l).queda, todaySpend(l, HOY).perDayMinor, w.left, w.todaySpend], [55000, 2500, 55000, 2500]);
  const di = (x: string) => { const r = answerBankQuestion(l, KEY, "es", makeNamer(l.structure, "es"), x, { ledger: l, lang: "es", today: HOY, display: "USD", makeId: () => "q", now: `${HOY}T12:00:00.000Z` }, HOY); return r.kind === "answer" ? r.verdict : r.kind; };
  assert.match(di("¿cuánto me queda este mes?"), /^Te quedan \$550 /);
  assert.match(di("¿cuánto puedo gastar hoy?"), /hasta \$25 /);
});
