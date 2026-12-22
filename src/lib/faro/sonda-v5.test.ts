/**
 * SONDA DE DISEÑO DE LA QUINTA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la quinta pieza (la lista blanca semántica).
 * No es un examen: no corre bancos sellados ni puntúa nada; solo
 * comprueba que los mecanismos construidos hacen lo que el
 * diseño declara. El examen 5 lo corre y lo puntúa el Corredor.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial, makeNamer } from "./defaults.ts";
import { parseRelato } from "./relato.ts";
import type { Lang, LedgerState, Line, LineKind } from "./types.ts";

const KEY = "2026-10";
const TODAY = "2026-10-22";

function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

function fixture(): LedgerState {
  const ledger = createInitial("es", "oscuro");
  ledger.months[KEY] = { lines: [
    line({ id: "salario", kind: "income-fixed" as LineKind, concept: "Salario", amountMinor: 120000, bookedOn: "2026-10-05" }),
    line({ id: "luz", kind: "expense-fixed" as LineKind, concept: "Luz", amountMinor: 4500, categoryId: "f-casa", subId: "f.casa.servicios", bookedOn: "2026-09-28" }),
    line({ id: "super", kind: "expense" as LineKind, concept: "Súper", amountMinor: 8000, categoryId: "f-alimentos", subId: "f.alimentos.despensa", bookedOn: "2026-10-03" }),
    line({ id: "remesa", kind: "expense-fixed" as LineKind, concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-10-10" }),
  ] };
  ledger.settings.display = "USD";
  return ledger;
}

function relato(raw: string, lang: Lang = "es") {
  const ledger = fixture();
  return parseRelato(ledger, KEY, lang, makeNamer(ledger.structure, lang), raw, TODAY);
}

describe("sonda v5 · la lista blanca semántica", () => {
  it("el concepto que archiva en gasto se asienta: taxi y súper", () => {
    const taxi = relato("taxi 12");
    assert.equal(taxi.kind, "drafts");
    if (taxi.kind === "drafts") {
      assert.equal(taxi.drafts[0].op, "gasto");
      assert.notEqual(taxi.drafts[0].categoryId, "");
    }
    const sup = relato("súper 64");
    assert.equal(sup.kind, "drafts");
    if (sup.kind === "drafts") {
      assert.equal(sup.drafts[0].op, "gasto");
      assert.equal(sup.drafts[0].categoryId, "f-alimentos");
    }
  });

  it("el concepto que no archiva no se supone gasto: pregunta la acción", () => {
    for (const raw of ["horas extra 200", "top-up 50", "fiado 80"]) {
      const r = relato(raw);
      assert.equal(r.kind, "ask", raw);
      if (r.kind === "ask") assert.equal(r.missing, "accion", raw);
    }
  });

  it("la cosa pendiente que no archiva no se completa como gasto", () => {
    const r = relato("el arreglo del carro, 150");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "accion");
  });

  it("la cosa pendiente que sí archiva se completa como siempre", () => {
    const r = relato("pollo con tajadas, 150");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") {
      assert.equal(r.drafts[0].op, "gasto");
      assert.equal(r.drafts[0].categoryId, "f-alimentos");
      assert.equal(r.drafts[0].amountMinor, 15000);
    }
  });
});

describe("sonda v5 · dieron, la remesa que llega y la corrección por prefijo", () => {
  it("«me dieron» es ingreso, no gasto", () => {
    const r = relato("me dieron 200 por el carro");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].op, "ingreso");
  });

  it("la remesa con verbo de llegada es remesa recibida, no ingreso suelto", () => {
    const r = relato("llegaron los 200 de mi hermano");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") {
      assert.equal(r.drafts[0].op, "ingreso");
      assert.ok(r.drafts[0].categoryId.includes("remesa"), r.drafts[0].categoryId);
    }
  });

  it("el ingreso que llega sin persona sigue su camino y no es remesa", () => {
    const r = relato("llegó el salario 1200");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") {
      assert.equal(r.drafts[0].op, "ingreso");
      assert.ok(!r.drafts[0].categoryId.includes("remesa"));
    }
  });

  it("la remesa de ida sigue entera", () => {
    const r = relato("le giré 150 a mi tía");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") {
      assert.equal(r.drafts[0].op, "gasto");
      assert.ok(r.drafts[0].categoryId.includes("remesa"), r.drafts[0].categoryId);
    }
  });

  it("«actualizalo» cierra la frase: la corrección no crea un gasto nuevo", () => {
    const r = relato("actualizalo a 50");
    assert.notEqual(r.kind, "drafts");
  });
});

describe("sonda v5 · la pregunta de la acción solo en frases cortas", () => {
  it("la opinión larga y plana se abstiene en silencio", () => {
    const r = relato("ese cobro de la app no lo hice yo y fueron 45");
    assert.equal(r.kind, "unknown");
  });

  it("la queja plana sin monto sigue en desconocido", () => {
    const r = relato("ese cobro de la app no lo hice yo");
    assert.equal(r.kind, "unknown");
  });
});

describe("sonda v5 · lo que la cuarta pieza ya hacía bien no se mueve", () => {
  it("la marca de ingreso y el «+» asientan ingreso por su puerta con señal", () => {
    const venta = relato("venta 200");
    assert.equal(venta.kind, "drafts");
    if (venta.kind === "drafts") assert.equal(venta.drafts[0].op, "ingreso");
    const mas = relato("+150 por el trabajo");
    assert.equal(mas.kind, "drafts");
    if (mas.kind === "drafts") assert.equal(mas.drafts[0].op, "ingreso");
  });

  it("el tipo ambiguo pregunta la acción en frase corta", () => {
    const r = relato("renta 800");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "accion");
  });
});
