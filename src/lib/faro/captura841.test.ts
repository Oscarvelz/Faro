import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";

/* OLA 841 (acta 728-B re-medida contra la 840, eje 1): las
 * deudas finas. El instrumento volvió a disparar y el eje
 * seguía mudo en la lista de a quiénes presté, a quiénes debo,
 * la deuda más pequeña, la tasa y el interés. El interés se
 * dice como el libro lo sabe, devengado y pagado entero, sin
 * partir el pago en interés y capital. */

function libro() {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  (l as never as { loans: unknown[] }).loans = [
    { id: "p1", lender: "Banco", who: "entity", kind: "interest", amountMinor: 100000, currency: "USD", aprBps: 1200, takenOn: "2026-06-10", book: "fixed", note: "" },
    { id: "p2", lender: "Tío Inventado", who: "person", kind: "plain", amountMinor: 20000, currency: "USD", aprBps: 0, takenOn: "2026-09-01", book: "fixed", note: "" },
  ];
  (l as never as { lent: unknown[] }).lent = [
    { id: "d1", person: "Prima Inventada", kind: "plain", amountMinor: 15000, currency: "USD", aprBps: 0, startedOn: "2026-10-01", dueOn: "", note: "" },
  ];
  return l;
}
function ask(lang: "es" | "en", raw: string) {
  const ledger = libro();
  return answerBankQuestion(ledger, "2026-12", lang, makeNamer(ledger.structure, lang), raw,
    { ledger, lang, today: "2026-12-10", display: "USD", makeId: () => "q1", now: "2026-12-10T12:00:00.000Z" } as never, "2026-12-10");
}
const v = (r: ReturnType<typeof ask>) => ("verdict" in r ? r.verdict : "");

test("841 · la lista de los dos lados, con su total", () => {
  assert.ok(v(ask("es", "¿A quiénes les he prestado?")).includes("Prima Inventada $150"));
  const debo = v(ask("es", "¿A quiénes les debo?"));
  assert.ok(debo.includes("Banco") && debo.includes("Tío Inventado $200") && debo.includes("sin contar tarjetas"), debo);
  assert.ok(v(ask("en", "who have I lent money to?")).includes("Prima Inventada"));
});

test("841 · la deuda más pequeña y la tasa de cada préstamo", () => {
  assert.ok(v(ask("es", "¿Cuál es mi deuda más pequeña?")).includes("Tío Inventado: $200"));
  const tasa = v(ask("es", "¿Qué tasa tiene mi préstamo?"));
  assert.ok(tasa.includes("Banco 12%") && tasa.includes("sin interés"), tasa);
});

test("841 · el interés honesto: devengado y pagado entero, sin partir el pago", () => {
  const r = v(ask("es", "¿Cuánto interés llevo pagado del préstamo?"));
  assert.ok(r.includes("devengado") && r.includes("no separa cada pago"), r);
  assert.ok(v(ask("es", "¿Cuánto interés he pagado en total?")).includes("el banco lo mete en el saldo"));
});
