import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";

/* OLA 844 (acta 728-B, ejes 2 y 3): lo que falta y lo vencido
 * con su total, quiénes me deben, la persona que paga o se
 * atrasa, y el salario que ya cayó por la puerta de las
 * llegadas. Lo vencido entra en lo pendiente y se nombra
 * vencido; la cuota sin monto nunca se suma en cero. */

function libro() {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  (l as never as { lent: unknown[] }).lent = [
    { id: "d1", person: "Prima Inventada", kind: "plain", amountMinor: 20000, currency: "USD", aprBps: 0, startedOn: "2026-10-01", dueOn: "2026-12-01", note: "" },
  ];
  const mes = l.months["2026-12"] ?? (l.months["2026-12"] = { lines: [] } as never);
  (mes as { lines: unknown[] }).lines.push(
    { id: "ab1", monthKey: "2026-12", concept: "Abono", kind: "income-variable", categoryId: "otros", amountMinor: 5000, currency: "USD", bookedOn: "2026-12-05", active: true, lentId: "d1" },
    { id: "sa1", monthKey: "2026-12", concept: "Salario", kind: "income-fixed", categoryId: "salario", amountMinor: 150000, currency: "USD", bookedOn: "2026-12-05", active: true },
  );
  return l;
}
function ask(lang: "es" | "en", raw: string) {
  const ledger = libro();
  return answerBankQuestion(ledger, "2026-12", lang, makeNamer(ledger.structure, lang), raw,
    { ledger, lang, today: "2026-12-10", display: "USD", makeId: () => "q1", now: "2026-12-10T12:00:00.000Z" } as never, "2026-12-10");
}
const v = (r: ReturnType<typeof ask>) => ("verdict" in r ? r.verdict : "");

test("844 · lo vencido y lo que toca cobrar, con su total", () => {
  const venc = v(ask("es", "¿Tengo cobros atrasados?"));
  assert.ok(venc.includes("un cobro vencido") && venc.includes("$150"), venc);
  assert.ok(v(ask("es", "Tengocobrosvencidos")).includes("$150"));
  const mes = v(ask("es", "¿Cuánto tengo que cobrar este mes?"));
  assert.ok(mes.includes("$150") && mes.includes("ya vencido"), mes);
  assert.ok(v(ask("es", "¿Quiénes me deben?")).includes("Prima Inventada $150"));
});

test("844 · la persona que paga en parte y la que se atrasa", () => {
  const pago = v(ask("es", "¿La Prima ya me pagó?"));
  assert.ok(pago.includes("En parte") && pago.includes("$50") && pago.includes("$150"), pago);
  const atr = v(ask("es", "¿La Prima está atrasada?"));
  assert.ok(atr.includes("está atrasado") && atr.includes("$150"), atr);
  assert.ok(v(ask("es", "¿El Vecino ya me pagó?")).includes("No tienes a Vecino"));
});

test("844 · el salario ya cayó, por la puerta de las llegadas", () => {
  const r = v(ask("es", "¿Ya me pagaron el salario?"));
  assert.ok(r.includes("Sí") && r.includes("Salario"), r);
  assert.ok(v(ask("es", "¿Qué me queda por pagar este mes?")).length > 0);
});
