import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";

/* OLA 845 (acta 728-B, eje 4): las fechas y los estados
 * pasados. La deuda pasada es de los préstamos y la tarjeta
 * se declara sin historia; lo que quedaba un día cuenta las
 * líneas fechadas; el mes cerrado se lee de summarize. */

function libro() {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  (l as never as { loans: unknown[] }).loans = [
    { id: "p1", lender: "Banco", who: "entity", kind: "plain", amountMinor: 50000, currency: "USD", aprBps: 0, takenOn: "2026-09-01", book: "fixed", note: "" },
  ];
  const mes = (k: string) => (l.months[k] ?? (l.months[k] = { lines: [] } as never)) as { lines: unknown[] };
  mes("2026-11").lines.push(
    { id: "s11", monthKey: "2026-11", concept: "Salario", kind: "income-fixed", categoryId: "salario", amountMinor: 150000, currency: "USD", bookedOn: "2026-11-05", active: true },
    { id: "g11", monthKey: "2026-11", concept: "Casa", kind: "expense-fixed", categoryId: "vivienda", amountMinor: 100000, currency: "USD", bookedOn: "2026-11-10", active: true },
  );
  mes("2026-12").lines.push(
    { id: "s12", monthKey: "2026-12", concept: "Salario", kind: "income-fixed", categoryId: "salario", amountMinor: 150000, currency: "USD", bookedOn: "2026-12-05", active: true },
  );
  return l;
}
function ask(lang: "es" | "en", raw: string) {
  const ledger = libro();
  return answerBankQuestion(ledger, "2026-12", lang, makeNamer(ledger.structure, lang), raw,
    { ledger, lang, today: "2026-12-10", display: "USD", makeId: () => "q1", now: "2026-12-10T12:00:00.000Z" } as never, "2026-12-10");
}
const v = (r: ReturnType<typeof ask>) => ("verdict" in r ? r.verdict : "");

test("845 · la deuda pasada, con la tarjeta declarada sin historia", () => {
  const r = v(ask("es", "¿Cuánto debía ayer?"));
  assert.ok(r.includes("$500") && r.includes("no vive en el libro"), r);
  assert.ok(v(ask("es", "¿Cuánto debía el 1 de diciembre?")).includes("$500"));
});

test("845 · el mes cerrado y lo que quedaba un día", () => {
  const r = v(ask("es", "¿Con cuánto cerré noviembre?"));
  assert.ok(r.includes("$500") && r.includes("$1,500"), r);
  assert.ok(v(ask("es", "¿Cuánto me quedaba ayer?")).includes("$1,500"));
});

test("845 · cuándo pagaron y qué día pagan", () => {
  assert.ok(v(ask("es", "¿Cuándo me pagaron el salario?")).includes("Salario"));
  assert.ok(v(ask("es", "¿Qué día me pagan?")).includes("día 5"));
  assert.ok(v(ask("es", "¿Cuándo entró el negocio?")).includes("no está anotada"));
});
