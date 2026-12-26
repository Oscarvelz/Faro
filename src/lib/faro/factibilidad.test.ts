// @ts-nocheck
/* LA FACTIBILIDAD · ENMIENDA 18 (2026-12-25): el chequeo del
 * «¿puedo gastar?» juzga contra la queda menos lo programado
 * que aún no está anotado, y nombra los pagos que cuenta.
 * El libro plantado: ingreso fijo $3,000 el día 5, gasto $500
 * el día 6, y una tarjeta con mínimo de $400 que vence el
 * día 30, sin anotar. Queda $2,500; programado $400. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";

function libroFact() {
  let s = createInitial("es", "claro");
  s = { ...s, settings: { ...s.settings, display: "USD" } };
  const linea = (id: string, kind: string, amountMinor: number, bookedOn: string, concept: string) => ({
    id, monthKey: "2026-11", currency: "USD", active: true, bookedOn, kind, amountMinor, concept,
  });
  const nov = s.months["2026-11"] ?? { lines: [] };
  s = {
    ...s,
    months: {
      ...s.months,
      "2026-11": {
        lines: [
          linea("f-in", "income-fixed", 300000, "2026-11-05", "Sueldo"),
          linea("f-out", "expense-variable", 50000, "2026-11-06", "Compra"),
        ],
      },
    },
    cards: [{
      id: "card-f", name: "Visa Azul", mark: "", color: "", last4: "1234", currency: "USD",
      limitMinor: 300000, dueDay: 30, aprBps: 0, autopay: null, rewards: "",
      snaps: [{ on: "2026-11-10", at: "2026-11-10T10:00:00.000Z", balanceMinor: 200000, minMinor: 40000, dueOn: "2026-11-30" }],
    }],
  };
  return s;
}

function pregunta(p: string) {
  const state = libroFact();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, p, ctx, HOY_PRUEBA);
  return r;
}

test("sin día: lo programado del mes se resta siempre y se nombra", () => {
  const no = pregunta("puedo gastar 2200");
  assert.equal(no.kind, "answer");
  assert.match(no.verdict, /^No/);
  const si = pregunta("puedo gastar 2000");
  assert.equal(si.kind, "answer");
  assert.match(si.verdict, /^S[ií]/);
  assert.match(si.note ?? "", /Visa Azul \$400/);
  assert.ok((si.pieces ?? []).some((x) => /Programado/.test(x.label) && x.minor === -40000));
});

test("con día: solo cuenta lo que vence hasta ese día", () => {
  const r = pregunta("puedo gastar 2200 el dia 20");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /^S[ií]/);
});

test("el día ya no se come el monto", () => {
  const r = pregunta("puedo gastar 100 el dia 20");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /^S[ií]/);
});

test("sin programado, el chequeo es el de siempre", () => {
  const state = libroFact();
  const sinTarjeta = { ...state, cards: [] };
  const names = makeNamer(sinTarjeta.structure, "es");
  const ctx = { ledger: sinTarjeta, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  const r = answerBankQuestion(sinTarjeta, KEY_PRUEBA, "es", names, "puedo gastar 2200", ctx, HOY_PRUEBA);
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /^S[ií]/);
});
