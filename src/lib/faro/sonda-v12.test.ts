/**
 * SONDA DE DISEÑO DE LA DUODÉCIMA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la duodécima pieza: la orden nombra la cosa,
 * no la clase. No es un examen: no corre bancos sellados ni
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

describe("sonda v12 · la orden nombra la cosa, no la clase", () => {
  it("la consulta que nombra la clase no recibe la pregunta de la acción", () => {
    for (const raw of ["gastos en comida 500", "gasto de luz 300", "gastos de salidas 300", "ingresos del mes 900"]) {
      const r = relato(raw);
      assert.notEqual(r.kind, "ask", raw);
    }
    const en = relato("expenses on dining 200", "en");
    assert.notEqual(en.kind, "ask");
  });

  it("el borrador no se toca: la puerta de la clase solo gobierna la pregunta", () => {
    const r = relato("gastos en restaurantes 500");
    assert.equal(r.kind, "drafts");
  });

  it("la orden desnuda que nombra la cosa sigue preguntando", () => {
    const r = relato("horas extra 200");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "accion");
    const taxi = relato("taxi 12");
    assert.equal(taxi.kind, "drafts");
  });
});
