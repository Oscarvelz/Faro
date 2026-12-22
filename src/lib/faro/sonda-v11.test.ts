/**
 * SONDA DE DISEÑO DE LA UNDÉCIMA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la undécima pieza: la sexta salida del
 * ask:monto respeta la cerca, la forma blanca no construye
 * sobre la opinión y la conversión se reconoce por su materia
 * de dos monedas. No es un examen: no corre bancos sellados ni
 * puntúa.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial, makeNamer } from "./defaults.ts";
import { parseRelato } from "./relato.ts";
import type { Lang, LedgerState } from "./types.ts";

const HOY = "2026-12-10";
const KEY = "2026-12";

function libro(): LedgerState {
  return createInitial("es", "oscuro");
}

function relato(raw: string, lang: Lang = "es") {
  const l = libro();
  return parseRelato(l, KEY, lang, makeNamer(l.structure, lang), raw, HOY);
}

describe("sonda v11 · la forma blanca no construye sobre la opinión", () => {
  it("la opinión cuyo concepto archiva no se asienta como gasto", () => {
    const r = relato("internet very expensive 60", "en");
    assert.equal(r.kind, "unknown");
  });

  it("la orden desnuda sin opinión sigue construyendo", () => {
    const r = relato("internet 60", "en");
    assert.equal(r.kind, "drafts");
    const taxi = relato("taxi 12");
    assert.equal(taxi.kind, "drafts");
  });
});

describe("sonda v11 · la conversión por su materia", () => {
  it("la frase que nombra dos monedas no recibe la pregunta de la acción", () => {
    for (const raw of ["100 euros en pesos", "50 dólares en euros"]) {
      const r = relato(raw);
      assert.equal(r.kind, "unknown", raw);
    }
  });

  it("la orden en una sola moneda sigue su camino", () => {
    const r = relato("taxi 12 dólares");
    assert.equal(r.kind, "drafts");
  });
});

describe("sonda v11 · las salidas del ask:monto bajo cerca, integridad", () => {
  it("la deliberación con cosa de precio no recibe ask:monto", () => {
    for (const raw of ["no sé si el arroz con pollo vale", "no sé si le presté a mi hermano"]) {
      const r = relato(raw);
      assert.equal(r.kind, "unknown", raw);
    }
  });

  it("sin cerca, la pregunta de monto de canon sigue", () => {
    const r = relato("arroz con pollo, eso vale");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "monto");
  });
});
