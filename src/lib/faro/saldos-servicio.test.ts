/* EL SERVICIO DEL SALDO DECLARADO (Paso 3, corte SALDOS,
 * 2026-12-22): las tres frases del banco del modelo, servidas
 * por la caja entera sobre el libro inventado con su lectura —
 * el declarado con su cita, el cuadre con la diferencia dicha
 * y sin corregir, y el anclado desde la lectura. Sin lectura,
 * la caja no sirve ninguna de las tres como declarado. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { anotarSaldo } from "./saldos-libro.ts";
import { answerBankQuestion } from "./ask2.ts";
import type { LedgerState, Line } from "./types.ts";

const CTA = "cta-inventada";
const HOY = "2026-11-28";
const KEY = "2026-11";

function linea(id: string, kind: Line["kind"], amountMinor: number, bookedOn: string): Line {
  return {
    id, seriesId: "", monthKey: "2026-11", kind, concept: id, amountMinor, currency: "USD",
    active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "",
    providerId: "", productCode: "", productUrl: "", cadence: "monthly", nextDue: "",
    aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [],
    bookedOn, sourceId: CTA,
  } as Line;
}

function libroConLectura(): LedgerState {
  const base = createInitial("es");
  let state: LedgerState = {
    ...base,
    structure: {
      ...base.structure,
      catalog: [...base.structure.catalog, { id: CTA, nameKey: "", customName: "Banco Inventado", icon: "", hidden: false, order: 99, kind: "acct", urlTemplate: "" }],
    },
    months: {
      "2026-11": {
        lines: [
          linea("i1", "income-fixed", 100000, "2026-11-05"),
          linea("g1", "expense-fixed", 25000, "2026-11-10"),
          linea("i2", "income-fixed", 50000, "2026-11-20"),
        ],
      },
    },
  };
  state = anotarSaldo(state, CTA, { on: "2026-11-15", at: "2026-11-15T12:00:00.000Z", balanceMinor: 70000, currency: "USD", src: "manual" });
  return state;
}

function pregunta(state: LedgerState, q: string) {
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY, display: "USD", makeId: () => "q1", now: `${HOY}T12:00:00.000Z` } as never;
  return answerBankQuestion(state, KEY, "es", names, q, ctx, HOY);
}

describe("saldos · el servicio de las tres frases", () => {
  test("cuánto dice el banco: el declarado con su cita", () => {
    const r = pregunta(libroConLectura(), "cuanto dice el banco que tengo en el banco inventado");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("$700"), r.verdict);
      assert.ok(r.verdict.includes("Banco Inventado"), r.verdict);
      assert.ok(r.verdict.includes("15 de noviembre de 2026"), r.verdict);
      assert.deepEqual(r.source, ["central.tengo"]);
    }
  });
  test("el cuadre: la diferencia dicha, con su signo, sin corregir", () => {
    const r = pregunta(libroConLectura(), "mi saldo cuadra con el banco");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("No cuadra por $50"), r.verdict);
      assert.ok(r.verdict.includes("$750"), r.verdict);
    }
  });
  test("el anclado: hoy, contando desde la lectura", () => {
    const r = pregunta(libroConLectura(), "cuanto hay hoy en el banco inventado contando desde la lectura");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.ok(r.verdict.includes("$1,200"), r.verdict);
  });
  test("sin lectura, ninguna de las tres se sirve como declarado", () => {
    const base = createInitial("es");
    const state: LedgerState = { ...base, months: { "2026-11": { lines: [linea("i1", "income-fixed", 100000, "2026-11-05")] } } };
    const r = pregunta(state, "cuanto dice el banco que tengo");
    if (r.kind === "answer") assert.ok(!r.verdict.includes("el banco dice que"), r.verdict);
  });
});
