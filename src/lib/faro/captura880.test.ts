/**
 * captura880 — LAS CERCAS QUE FALTABAN (olas 867 a 878, falladas por
 * Oscar el 2026-12-12: «lo demás debe estar aplicado»): las puertas de
 * esas olas salieron con los instrumentos de cacería por cerca; esta
 * captura las cerca en la suite.
 *  · «dime lo que tengo» y su forma cortada «dime lo que...» (878).
 *  · «lo libre» y «balance», desnudas (880).
 *  · La resta nunca se llama Queda: las piezas de las casas hipotéticas
 *    que caminan sobre `readAdvisor().left` dicen «La resta del mes»
 *    (880, la ley de una sola Queda de Oscar, 2026-12-11).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";

function libro() {
  const s = createInitial("es", "oscuro");
  s.settings.display = "USD";
  return s;
}
function ask(q: string, s = libro()) {
  return answerBankQuestion(s, "2026-10", "es", makeNamer(s.structure, "es"), q,
    { ledger: s, lang: "es", today: "2026-10-22", display: "USD", makeId: () => "x", now: "2026-10-22T12:00:00.000Z" }, "2026-10-22") as { family?: string; verdict?: string; pieces?: { label: string; minor: number }[] };
}

test("880-1 · «dime lo que tengo» y su forma cortada contestan en total", () => {
  for (const q of ["dime lo que tengo", "dime lo que tengo.", "dime lo que...", "lo que tengo"]) {
    const r = ask(q);
    assert.equal(r.family, "total", q);
    assert.match(r.verdict ?? "", /Queda/, q);
  }
});

test("880-2 · «lo libre» y «balance» desnudas contestan", () => {
  for (const q of ["lo libre", "balance", "mi balance"]) {
    const r = ask(q);
    assert.equal(r.family, "total", q);
    assert.ok((r.verdict ?? "").length > 0, q);
  }
});

test("880-3 · ninguna pieza llama Queda a la resta en la casa hipotética de tarjetas", () => {
  const s = libro();
  s.cards = [{ id: "visa", name: "Visa", balance: 20000, aprBps: 2400, minBps: 250, dueDay: 28 } as never];
  const r = ask("¿y si pagara la visa entera?", s);
  const labels = (r.pieces ?? []).map((p) => p.label).join(" | ");
  assert.ok(!/queda de hoy/i.test(labels), labels);
});
