import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";

function libro() {
  const s = createInitial("es", "oscuro");
  s.settings.display = "USD";
  s.loans = [{ id: "l1", lender: "Banco Inventado", kind: "personal", amountMinor: 200000, currency: "USD", aprBps: 2400, takenOn: "2026-09-01" } as never];
  s.months["2026-10"] = { lines: [
    { id: "i", kind: "income-fixed", categoryId: "f-ingreso", subId: "", concept: "Salario", amountMinor: 300000, currency: "USD", monthKey: "2026-10", bookedOn: "2026-10-01", active: true },
    { id: "g", kind: "expense-variable", categoryId: "f-comida", subId: "", concept: "Súper", amountMinor: 40000, currency: "USD", monthKey: "2026-10", bookedOn: "2026-10-05", active: true },
  ] as never[] } as never;
  return s;
}
const q = (t: string) => { const s = libro(); return answerBankQuestion(s, "2026-10", "es", makeNamer(s.structure, "es"), t, {} as never, "2026-10-22"); };

test("864 · el Asesor opina: puedes con datos, debes es de la persona, y puede equivocarse", () => {
  const deuda = q("¿Qué deuda pago primero?");
  assert.equal(deuda.kind, "answer");
  assert.ok((deuda as { verdict: string }).verdict.includes("Puedo cometer errores"));
  const compra = q("¿Debería comprarme un televisor de 500?");
  assert.ok((compra as { verdict: string }).verdict.includes("Puedes"));
  assert.ok((compra as { verdict: string }).verdict.includes("Si debes comprarlo no lo sé yo"));
  const mucho = q("¿Es mucho gastar 300 en el súper?");
  assert.ok((mucho as { verdict: string }).verdict.includes("tu propio libro"));
  const umb = q("¿Me quedan más de mil?");
  assert.equal(umb.kind, "answer");
  assert.ok((umb as { verdict: string }).verdict.startsWith("Sí"));
  for (const t of ["¿Debo mucho?", "¿Gano bien?", "¿Estoy bien de dinero?", "¿Cuánto debería gastar al mes?", "¿Cómo salgo de esta deuda?"]) {
    assert.equal(q(t).kind, "answer", t);
  }
});
