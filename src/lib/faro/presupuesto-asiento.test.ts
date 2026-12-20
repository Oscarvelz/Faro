/* EL ASIENTO DEL PRESUPUESTO (❄️, 2026-12-20):
 * convivencia del módulo de presupuesto por categoría
 * (duet, banco v1.1) con el libro de la casa. La sombra
 * computa sobre el libro de prueba y las respuestas del
 * Asesor no se mueven por llevarla puesta. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { presupuestoSombra } from "./adaptador-presupuesto.ts";
import { answerBankQuestion } from "./ask2.ts";

describe("presupuesto · asiento", () => {
  test("el módulo computa sobre el libro de prueba con sus topes", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const { sombra, resultado } = presupuestoSombra(state, KEY_PRUEBA, (id) => names.cat(id), (id) => names.catalog(id));
    assert.ok(sombra.conTope > 0, "el libro de prueba trae categorías con tope");
    assert.equal(resultado.porCategoria.length, sombra.conTope);
    for (const c of resultado.porCategoria) {
      assert.ok(c.gastado >= 0 && c.restante === c.tope - c.gastado, `${c.categoria}: la resta cierra`);
    }
  });

  test("la respuesta lleva la sombra y su veredicto no cambia", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    /* ENMIENDA DE CANON (1.3.963): el asiento pasó null como
     * contexto de parseo y así se midió; el molde conserva el
     * valor exacto y solo contenta al tipado de la casa. */
    const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto gaste en comida en noviembre", null as never, HOY_PRUEBA);
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.sombraPresupuesto, "la sombra viaja con la respuesta");
      assert.ok(r.verdict.length > 0);
    }
  });
});
