/**
 * SONDA DE DISEÑO DE LA SÉPTIMA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la séptima pieza: la cerca de intención, la
 * tarjeta de ingreso con cercas, el préstamo por el nombre y la
 * pregunta de la acción estrechada. No es un examen: no corre
 * bancos sellados ni puntúa.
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

describe("sonda v7 · la cerca de intención", () => {
  it("el plan con marca de intención no se asienta ni pregunta", () => {
    for (const raw of [
      "voy a abonar 200 a la tarjeta",
      "quiero ahorrar 200 para el viaje",
      "pienso gastar 80 en la cena",
      "voy a depositar 200 a la tarjeta",
    ]) {
      const r = relato(raw);
      assert.equal(r.kind, "unknown", raw);
    }
  });

  it("el hecho sin marca de intención sigue su camino", () => {
    const r = relato("taxi 12");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].op, "gasto");
  });
});

describe("sonda v7 · el préstamo por el nombre", () => {
  it("el préstamo recibido por el nombre no sale como ingreso suelto", () => {
    const r = relato("recibí un préstamo de 200");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "concepto");
  });

  it("el préstamo dado por el nombre, con persona, es préstamo", () => {
    const r = relato("un préstamo de 200 para mi hermano");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") {
      assert.equal(r.drafts[0].op, "prestamo");
      assert.equal(r.drafts[0].debtSide, "me-deben");
    }
  });

  it("el préstamo nombrado sin persona ni dirección no se asienta con otro tipo", () => {
    const r = relato("el préstamo 200");
    assert.notEqual(r.kind, "drafts");
  });
});

describe("sonda v7 · la pregunta de la acción estrechada", () => {
  it("la forma desnuda exacta que no archiva sigue preguntando", () => {
    const r = relato("horas extra 200");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "accion");
  });

  it("el residuo con negación, clítico o palabra de opinión se calla", () => {
    for (const raw of [
      "ese cargo no es mio 45",
      "lo de la luz 45",
      "la luz esta cara 45",
    ]) {
      const r = relato(raw);
      assert.notEqual(r.kind, "ask", raw);
    }
  });
});

describe("sonda v7 · las piezas anteriores siguen enteras", () => {
  it("el abono por el verbo de entrada y el gasto blanco no se mueven", () => {
    const taxi = relato("taxi 12");
    assert.equal(taxi.kind, "drafts");
    const dieron = relato("me dieron 200 por el carro");
    assert.equal(dieron.kind, "drafts");
    if (dieron.kind === "drafts") assert.equal(dieron.drafts[0].op, "ingreso");
    const rem = relato("llegaron los 200 de mi hermano");
    assert.equal(rem.kind, "drafts");
    if (rem.kind === "drafts") assert.ok(rem.drafts[0].categoryId.includes("remesa"));
  });
});
