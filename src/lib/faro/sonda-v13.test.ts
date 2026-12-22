/**
 * SONDA DE DISEÑO DE LA DECIMOTERCERA PIEZA (constructor,
 * 2026-12-13). Formas INVENTADAS por el constructor para
 * verificar el diseño de las bandas de la decimotercera pieza:
 * la deliberación se reconoce por la gramática de su clase y
 * el ingreso por naturaleza entra también en plural. No es un
 * examen: no corre bancos sellados ni puntúa.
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

describe("sonda v13 · la deliberación por la gramática de su clase", () => {
  it("los marcadores de la calle y del inglés ya no reciben ask:monto", () => {
    for (const raw of [
      "capaz que le presté a mi hermano",
      "quién sabe si le presté a mi hermano",
      "igual y le presté a mi hermano",
      "me parece que le presté a mi hermano",
    ]) {
      const r = relato(raw);
      assert.equal(r.kind, "unknown", raw);
    }
    for (const raw of ["maybe I lent my brother", "perhaps I lent my brother"]) {
      const r = relato(raw, "en");
      assert.equal(r.kind, "unknown", raw);
    }
  });

  it("sin incertidumbre, la pregunta de monto de canon sigue", () => {
    const r = relato("le presté a mi hermano");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "monto");
  });
});

describe("sonda v13 · el ingreso por naturaleza en plural", () => {
  it("la cláusula de ventas ya no cae a la pregunta ni a la forma blanca", () => {
    const r = relato("ventas 200");
    assert.notEqual(r.kind, "ask");
  });

  it("la orden desnuda sigue su camino", () => {
    const r = relato("taxi 12");
    assert.equal(r.kind, "drafts");
    const extra = relato("horas extra 200");
    assert.equal(extra.kind, "ask");
  });
});
