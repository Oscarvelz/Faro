import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial } from "./defaults.ts";
import { libroSinNombres } from "./expediente/canon.ts";

test("863 · el archivo sin nombres: Persona N estable y ninguna cifra se mueve", () => {
  const s = createInitial("es", "oscuro");
  s.loans = [{ id: "l1", lender: "Zulma Inventada", who: "x", kind: "personal", amountMinor: 500000, currency: "USD", aprBps: 0, takenOn: "2026-09-01", note: "de Zulma" } as never];
  s.months["2026-10"] = { lines: [{ id: "a", kind: "expense-variable", categoryId: "f-comida", subId: "", concept: "Pago a Zulma", amountMinor: 12345, currency: "USD", monthKey: "2026-10", bookedOn: "2026-10-05", active: true } as never] } as never;
  const c = libroSinNombres(s, "es");
  assert.equal(c.loans![0]!.lender, "Persona 1");
  assert.equal(c.loans![0]!.amountMinor, 500000);
  assert.ok(!c.months["2026-10"]!.lines[0]!.concept.includes("Zulma"));
  assert.equal(c.months["2026-10"]!.lines[0]!.amountMinor, 12345);
  assert.equal(s.loans![0]!.lender, "Zulma Inventada");
});
