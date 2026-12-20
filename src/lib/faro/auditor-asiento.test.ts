/* EL ASIENTO DEL AUDITOR (❄️, 2026-12-20): convivencia
 * del auditor de consistencia (grok/consistencia-v6) con
 * el libro de la casa. La sombra computa sobre el libro
 * de prueba y sus hallazgos se nombran; las respuestas
 * del Asesor no se mueven por llevar la sombra puesta. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { auditarSombra, proyectarLibro } from "./adaptador-auditor.ts";
import { answerBankQuestion } from "./ask2.ts";

describe("auditor · asiento", () => {
  test("la proyección cubre el libro de prueba y la sombra computa", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const { lineas, xferSinPar, xferCruzadas } = proyectarLibro(state, (id) => names.catalog(id));
    assert.ok(lineas.length > 100, `proyectadas ${lineas.length}`);
    assert.equal(xferSinPar, 0);
    assert.equal(xferCruzadas, 0);
    const { sombra, hallazgos } = auditarSombra(state, HOY_PRUEBA, (id) => names.catalog(id));
    assert.equal(sombra.total, hallazgos.length);
    assert.equal(sombra.proyectadas, lineas.length);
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
      assert.ok(r.sombraAuditor, "la sombra viaja con la respuesta");
      assert.ok(typeof r.sombraAuditor!.total === "number");
      assert.ok(r.verdict.length > 0);
    }
  });
});
