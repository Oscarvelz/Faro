/* LA RUTA DE LA FOTO, DE PUNTA A PUNTA (Paso 3, segundo corte,
 * 2026-12-22): el texto de la foto da la lectura por el lector,
 * la lectura entra por la misma escritura de la puerta manual
 * con su origen «shot», sobrevive la recarga entera del libro y
 * el Asesor la sirve por la misma puerta que la manual. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, isLedgerDeep, makeNamer } from "./defaults.ts";
import { anotarSaldo, lecturasDeCuenta } from "./saldos-libro.ts";
import { parseSaldoShot } from "./saldoocr.ts";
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

function libro(): LedgerState {
  const base = createInitial("es");
  return {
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
}

describe("saldos · la ruta de la foto", () => {
  test("de la foto al servicio: la lectura con origen foto se guarda, recarga y se sirve", () => {
    const read = parseSaldoShot("Banco Inventado\nSaldo disponible\n$700.00\nActualizado hoy");
    assert.ok(read);
    assert.equal(read.balanceMinor, 70000);
    let state = libro();
    state = anotarSaldo(state, CTA, { on: "2026-11-15", at: "2026-11-15T12:00:00.000Z", balanceMinor: read.balanceMinor, currency: read.currency, src: "shot" });
    const reloaded = JSON.parse(JSON.stringify(state)) as LedgerState;
    assert.equal(isLedgerDeep(reloaded), true);
    const snaps = lecturasDeCuenta(reloaded, CTA);
    assert.equal(snaps.length, 1);
    assert.equal(snaps[0].src, "shot");
    const names = makeNamer(reloaded.structure, "es");
    const ctx = { ledger: reloaded, lang: "es", today: HOY, display: "USD", makeId: () => "q1", now: `${HOY}T12:00:00.000Z` } as never;
    const r = answerBankQuestion(reloaded, KEY, "es", names, "cuanto dice el banco que tengo en el banco inventado", ctx, HOY);
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.ok(r.verdict.includes("$700"), r.verdict);
  });
  test("sin saldo rotulado en la foto, ninguna lectura entra", () => {
    assert.equal(parseSaldoShot("Banco Inventado\nMovimientos recientes\n$45.20\n$300.00"), null);
  });
});
