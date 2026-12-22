/**
 * SONDA DE DISEÑO DE LA OCTAVA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la octava pieza: el tipo mover reclama su
 * cláusula desnuda, el préstamo por el nombre respeta la cerca
 * y el residuo de la pregunta gana las palabras de queja. No es
 * un examen: no corre bancos sellados ni puntúa.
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

describe("sonda v8 · el tipo mover reclama su cláusula desnuda", () => {
  it("el traspaso desnudo va a la puerta del mover, no a la forma blanca", () => {
    for (const raw of ["traspaso 200", "transferencia 200", "guardé 200"]) {
      const r = relato(raw);
      assert.equal(r.kind, "ask", raw);
      if (r.kind === "ask") assert.ok(r.missing === "origen" || r.missing === "destino", raw);
    }
  });

  it("el gasto blanco de siempre no se mueve", () => {
    const r = relato("taxi 12");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].op, "gasto");
  });
});

describe("sonda v8 · el préstamo por el nombre respeta la cerca", () => {
  it("la deliberación que nombra el préstamo no recibe ask:monto", () => {
    const r = relato("no sé si pedir un préstamo a mi hermano");
    assert.equal(r.kind, "unknown");
  });

  it("sin cerca, el préstamo por el nombre sigue su puerta", () => {
    const r = relato("un préstamo de 200 para mi hermano");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].op, "prestamo");
    const rec = relato("recibí un préstamo de 200");
    assert.equal(rec.kind, "ask");
    if (rec.kind === "ask") assert.equal(rec.missing, "concepto");
  });
});

describe("sonda v8 · el residuo gana las palabras de queja", () => {
  it("la queja de residuo limpio se calla", () => {
    for (const raw of ["cargo duplicado 45", "cobro equivocado 60", "cargo desconocido 30"]) {
      const r = relato(raw);
      assert.notEqual(r.kind, "ask", raw);
    }
  });

  it("la forma desnuda exacta que no archiva sigue preguntando", () => {
    const r = relato("horas extra 200");
    assert.equal(r.kind, "ask");
    if (r.kind === "ask") assert.equal(r.missing, "accion");
  });
});
