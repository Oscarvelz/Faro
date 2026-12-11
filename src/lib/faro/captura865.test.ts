import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import type { Line } from "./types.ts";
/* 1.3.865 · la cacería 864 curada: calle, dilema, imprevisto,
 * disputa, otra persona, íntimo, frontera. Libro inventado. */
function libro() {
  const s = createInitial("es", "oscuro");
  s.settings.display = "USD";
  const L = (id: string, kind: Line["kind"], amt: number, cat: string): Line => ({
    id, monthKey: "2026-10", kind, categoryId: cat, concept: id, amountMinor: amt, currency: "USD",
    bookedOn: "2026-10-05", active: true, note: "", subId: cat === "f-ahorro" ? "ahorro-general" : undefined,
  } as Line);
  s.months["2026-10"] = { key: "2026-10", lines: [L("sueldo", "income-fixed", 200000, "f-ingreso"), L("renta", "expense-fixed", 80000, "f-vivienda")] } as never;
  s.loans = [{ id: "l1", lender: "Banco Zulu", who: "entity", kind: "plain", amountMinor: 60000, currency: "USD", aprBps: 2400, takenOn: "2026-08-01", book: "fixed", note: "" }] as never;
  return s;
}
const q = (raw: string) => {
  const s = libro();
  return answerBankQuestion(s, "2026-10", "es", makeNamer(s.structure, "es"), raw,
    { ledger: s, lang: "es", today: "2026-10-22", display: "USD", makeId: () => "q1", now: "2026-10-22T12:00:00.000Z" } as never, "2026-10-22");
};
describe("1.3.865 · la cacería curada", () => {
  it("el imprevisto, la disputa, lo íntimo y la frontera contestan como persona", () => {
    assert.match((q("se me jodio el carro, 600, de donde lo saco?") as { verdict?: string }).verdict ?? "", /colchón|Queda/);
    assert.match((q("por que 200 si en el banco tengo 500?") as { verdict?: string }).verdict ?? "", /Las dos cifras/);
    assert.match((q("me da verguenza mi deuda") as { verdict?: string }).verdict ?? "", /no te voy a dar un sermón/);
    assert.match((q("que fondo me recomiendas") as { verdict?: string }).verdict ?? "", /no lo fallo yo/);
    assert.match((q("en que recorto pues?") as { verdict?: string }).verdict ?? "", /tres piezas/);
    assert.equal(q("cuesta un monton, puedo?").kind, "answer");
  });
});
