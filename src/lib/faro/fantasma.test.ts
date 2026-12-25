/* EL $3 FANTASMA (orden del comandante, 2026-12-24): la
 * línea con la sola marca «archived» — activa, sin descansar
 * — no cuenta en NINGUNA superficie de conteo. El espécimen
 * de Oscar: añadió $3 de ingreso para probar, lo quitó, y
 * Estudio seguía contándolo sin línea visible que editar.
 * Las cinco superficies del mapa, medidas con el fantasma
 * plantado y sin él: la cifra no se mueve. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2";
import { makeNamer } from "./defaults";
import { buildAdvice, summarize } from "./engine";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";
import { quedaFigure } from "./queda";
import { upsertLine } from "./reducer";
import { yearReport } from "./year";

const FANTASMA = {
  id: "prueba-3", seriesId: "prueba-3", monthKey: "2026-11", kind: "income-variable", concept: "Prueba",
  amountMinor: 300, currency: "USD", active: true, archived: true, note: "", categoryId: "", subId: "",
  recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "",
  aprBps: 0, balanceMinor: null, balanceCurrency: "USD", history: [], bookedOn: "2026-11-10",
} as never;

const conFantasma = () => upsertLine(libroPrueba(), FANTASMA);

describe("el $3 fantasma · la archivada no cuenta", () => {
  it("Estudio, el mes: summarize no lo suma", () => {
    assert.equal(summarize(conFantasma(), "2026-11", "es").income, 230000);
    assert.equal(summarize(libroPrueba(), "2026-11", "es").income, 230000);
  });
  it("Estudio, el año: el reporte anual no lo suma", () => {
    const s = conFantasma();
    const yr = yearReport(s, 2026, "es", makeNamer(s.structure, "es"));
    assert.equal(yr.months.find((m) => m.key === "2026-11")?.income, 230000);
  });
  it("la tarjeta «si cada mes fuera así» no se mueve", () => {
    const nums = (st: ReturnType<typeof libroPrueba>) => {
      const adv = buildAdvice(st, KEY_PRUEBA, "es", makeNamer(st.structure, "es")) as unknown as Array<{ nums?: { monthly: number; year: number } }>;
      return adv.find((a) => a.nums && typeof a.nums.monthly === "number")?.nums;
    };
    assert.deepEqual(nums(conFantasma()), nums(libroPrueba()));
  });
  it("la Queda de Central no se mueve", () => {
    assert.equal(quedaFigure(conFantasma(), KEY_PRUEBA, "es", HOY_PRUEBA).base, quedaFigure(libroPrueba(), KEY_PRUEBA, "es", HOY_PRUEBA).base);
  });
  it("el Asesor no lo cuenta en la historia del mes", () => {
    const s = conFantasma();
    const names = makeNamer(s.structure, "es");
    const ctx = { ledger: s, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
    const r = answerBankQuestion(s, KEY_PRUEBA, "es", names, "cuánto entró en noviembre", ctx, HOY_PRUEBA, undefined, undefined, [], null, null, undefined, undefined);
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.match(r.verdict, /entraron \$2,300 \(2 ingresos\)/);
  });
});
