import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";

/* OLA 847 (acta 728-B, ejes 6 y 7): composición y deriva, cada
 * porcentaje con su base y el mes en curso declarado. */

function libro() {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  (l as never as { loans: unknown[] }).loans = [
    { id: "p1", lender: "Banco", who: "entity", kind: "plain", amountMinor: 50000, currency: "USD", aprBps: 0, takenOn: "2026-12-05", book: "fixed", note: "" },
  ];
  (l as never as { lent: unknown[] }).lent = [
    { id: "l1", person: "Prima Inventada", kind: "plain", amountMinor: 20000, currency: "USD", aprBps: 0, startedOn: "2026-11-01", dueOn: "2026-12-01" },
  ];
  const mes = (k: string) => (l.months[k] ?? (l.months[k] = { lines: [] } as never)) as { lines: unknown[] };
  mes("2026-11").lines.push(
    { id: "s11", monthKey: "2026-11", concept: "Salario", kind: "income-fixed", categoryId: "salario", amountMinor: 150000, currency: "USD", bookedOn: "2026-11-05", active: true },
    { id: "i11", monthKey: "2026-11", concept: "Internet", kind: "expense-fixed", categoryId: "servicios", amountMinor: 6000, currency: "USD", bookedOn: "2026-11-10", active: true },
  );
  mes("2026-12").lines.push(
    { id: "s12", monthKey: "2026-12", concept: "Salario", kind: "income-fixed", categoryId: "salario", amountMinor: 150000, currency: "USD", bookedOn: "2026-12-05", active: true },
    { id: "r12", monthKey: "2026-12", concept: "Renta", kind: "expense-fixed", categoryId: "vivienda", amountMinor: 60000, currency: "USD", bookedOn: "2026-12-01", active: true },
    { id: "u12", monthKey: "2026-12", concept: "Supermercado", kind: "expense-variable", categoryId: "alimentos", amountMinor: 30000, currency: "USD", bookedOn: "2026-12-08", active: true },
    { id: "i12", monthKey: "2026-12", concept: "Internet", kind: "expense-fixed", categoryId: "servicios", amountMinor: 5000, currency: "USD", bookedOn: "2026-12-10", active: true },
  );
  return l;
}
function ask(raw: string) {
  const ledger = libro();
  return answerBankQuestion(ledger, "2026-12", "es", makeNamer(ledger.structure, "es"), raw,
    { ledger, lang: "es", today: "2026-12-10", display: "USD", makeId: () => "q1", now: "2026-12-10T12:00:00.000Z" } as never, "2026-12-10");
}
const v = (r: ReturnType<typeof ask>) => ("verdict" in r ? r.verdict : "");

test("847 · composición con su base", () => {
  assert.ok(v(ask("¿Qué porcentaje de mi gasto es el supermercado?")).includes("% de tu gasto"));
  assert.ok(v(ask("Suma la renta y el supermercado")).includes("$900"));
  assert.ok(v(ask("¿Cuánto de lo mío tiene la Prima?")).includes("$200"));
});

test("847 · deriva, mes en curso declarado", () => {
  assert.ok(v(ask("¿Entra más de lo que sale?")).includes("en curso"));
  assert.ok(v(ask("¿Mi deuda subió?")).includes("subió $500"));
  assert.ok(v(ask("¿Qué bajó de precio en mi gasto?")).includes("Internet"));
});
