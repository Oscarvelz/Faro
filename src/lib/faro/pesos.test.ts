/* LA ESPECIE «250 PESOS» (dirimida el 2026-12-25 por el
 * comandante, asentada en la medida del Corredor): la forma
 * dictada se lee en córdobas por la ley de captura de Oscar
 * del 2026-11-20 — ley asentada, no nueva; la lectura del
 * adversario (que la contaba en falso) no gobierna. Esta
 * batería fija la lectura vigente en sus formas: el plural en
 * los dos libros, el singular «peso» que el lector no oía, y
 * la conversión que nombra la palabra. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";
import { parseRelato } from "./relato";

function libro(vista: "USD" | "NIO") {
  const s = libroPrueba();
  s.settings.display = vista;
  return s;
}
function dicta(state: ReturnType<typeof libroPrueba>, raw: string) {
  return parseRelato(state, KEY_PRUEBA, "es", makeNamer(state.structure, "es"), raw, HOY_PRUEBA);
}

describe("la especie «250 pesos» · la lectura vigente, fijada", () => {
  it("«pesos» asienta en córdobas en los dos libros y en las dos lenguas", () => {
    for (const vista of ["NIO", "USD"] as const) {
      const s = libro(vista);
      for (const raw of [
        "gasté 250 pesos en comida", "250 pesos de comida", "pagué 250 pesos de luz",
        "anotá 250 pesos de comida", "I spent 250 pesos on food",
      ]) {
        const r = dicta(s, raw);
        assert.equal(r.kind, "drafts", `${vista} · ${raw}`);
        if (r.kind === "drafts") {
          assert.equal(r.drafts[0].currency, "NIO", `${vista} · ${raw}`);
          assert.equal(r.drafts[0].amountMinor, 25000, `${vista} · ${raw}`);
        }
      }
      const p = dicta(s, "presté 250 pesos a Zulu");
      assert.equal(p.kind, "drafts", `${vista} · préstamo`);
      if (p.kind === "drafts") assert.equal(p.drafts[0].currency, "NIO");
    }
  });
  it("el singular «peso» nombra la misma moneda", () => {
    for (const vista of ["NIO", "USD"] as const) {
      const s = libro(vista);
      const r = dicta(s, "gasté 250 peso en comida");
      assert.equal(r.kind, "drafts", `${vista} · singular`);
      if (r.kind === "drafts") {
        assert.equal(r.drafts[0].currency, "NIO", `${vista} · singular`);
        assert.equal(r.drafts[0].amountMinor, 25000);
      }
    }
  });
  it("lo no marcado sigue heredando la moneda corriente del libro", () => {
    const u = libro("USD");
    const r = dicta(u, "gasté 250 en comida");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].currency, "USD");
    const n = libro("NIO");
    const r2 = dicta(n, "gasté 250 en comida");
    assert.equal(r2.kind, "drafts");
    if (r2.kind === "drafts") assert.equal(r2.drafts[0].currency, "NIO");
  });
});
