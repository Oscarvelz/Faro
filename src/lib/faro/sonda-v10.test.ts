/**
 * SONDA DE DISEÑO DE LA DÉCIMA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la décima pieza: el ask:monto bajo cerca no
 * sale por ninguna salida, la cosa pendiente guarda el armazón
 * de su cláusula y el residuo gana el estado en inglés y los
 * intensificadores. No es un examen: no corre bancos sellados
 * ni puntúa.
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

describe("sonda v10 · el ask:monto cercado no sale por ninguna salida", () => {
  it("la deliberación que nombra el préstamo con persona y sin monto se calla", () => {
    const r = relato("no sé si le presté a mi hermano");
    assert.equal(r.kind, "unknown");
  });

  it("sin cerca, la pregunta de monto de esa puerta sigue", () => {
    const r = relato("le presté a mi hermano");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "monto");
  });
});

describe("sonda v10 · la cosa pendiente guarda el armazón", () => {
  it("el nombre de gasto con determinante, en dos cláusulas, sigue preguntando", () => {
    for (const raw of ["la cuenta de la luz, 45", "el arreglo del carro, 150", "cuenta de luz, 45"]) {
      const r = relato(raw);
      assert.equal(r.kind, "ask", raw);
      if (r.kind === "ask") assert.equal(r.missing, "accion", raw);
    }
  });

  it("la cláusula con cópula no deja cosa que complete una pregunta", () => {
    const r = relato("la cuenta es de luz, 45");
    assert.equal(r.kind, "unknown");
  });
});

describe("sonda v10 · el estado en inglés y los intensificadores", () => {
  it("la opinión en inglés no recibe la pregunta", () => {
    for (const raw of ["bill too high 120", "taxi very expensive 25"]) {
      const r = relato(raw, "en");
      assert.notEqual(r.kind, "ask", raw);
    }
  });

  it("la forma desnuda sigue su camino", () => {
    const r = relato("taxi 12");
    assert.equal(r.kind, "drafts");
    const extra = relato("horas extra 200");
    assert.equal(extra.kind, "ask");
  });
});
