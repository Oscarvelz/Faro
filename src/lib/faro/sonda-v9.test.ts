/**
 * SONDA DE DISEÑO DE LA NOVENA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la novena pieza: la pregunta de la acción
 * mira la cláusula entera, el ask:monto diferido respeta la
 * cerca y los nombres de ingreso por naturaleza entran en las
 * marcas de ingreso. No es un examen: no corre bancos sellados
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

describe("sonda v9 · la pregunta mira la cláusula entera", () => {
  it("la frase hecha con determinante o cópula no recibe la pregunta", () => {
    for (const raw of [
      "el precio de la luz 45",
      "ese cobro de la app 45",
      "la renta esta cara 800",
      "mi sueldo es bajo 900",
    ]) {
      const r = relato(raw);
      assert.notEqual(r.kind, "ask", raw);
    }
  });

  it("la forma desnuda exacta sin armazón sigue preguntando", () => {
    const r = relato("horas extra 200");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "accion");
    const taxi = relato("taxi 12");
    assert.equal(taxi.kind, "drafts");
  });
});

describe("sonda v9 · el ask:monto diferido respeta la cerca", () => {
  it("la deliberación con verbo y sin monto no recibe ask:monto", () => {
    const r = relato("no sé si gasté en la cena");
    assert.equal(r.kind, "unknown");
  });

  it("sin cerca, la pregunta de monto de canon sigue", () => {
    const r = relato("gasté en la cena");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "monto");
  });
});

describe("sonda v9 · el ingreso por naturaleza", () => {
  it("los nombres de ingreso que faltaban se construyen como ingreso", () => {
    for (const raw of ["quincena 900", "pensión 500", "mesada 100"]) {
      const r = relato(raw);
      assert.equal(r.kind, "drafts", raw);
      if (r.kind === "drafts") assert.equal(r.drafts[0].op, "ingreso", raw);
    }
  });
});
