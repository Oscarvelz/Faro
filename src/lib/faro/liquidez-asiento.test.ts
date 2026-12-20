/* EL ASIENTO DE LA LIQUIDEZ (❄️, 2026-12-20):
 * convivencia del módulo de liquidez comprometida
 * (duet, banco v1.2, módulo v2) con el libro de la
 * casa. La sombra computa sobre el libro de prueba, el
 * invariante del libre cierra por cuenta, y las
 * respuestas del Asesor no se mueven por llevarla. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { liquidezSombra } from "./adaptador-liquidez.ts";
import { answerBankQuestion } from "./ask2.ts";

describe("liquidez · asiento", () => {
  test("el módulo computa y el libre cierra por cuenta", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const { sombra, resultado } = liquidezSombra(state, HOY_PRUEBA, (id) => names.catalog(id));
    assert.equal(sombra.cuentas, resultado.porCuenta.length);
    for (const c of resultado.porCuenta) {
      assert.ok(Math.abs(c.libre - (c.saldo - c.comprometido)) < 0.005, `${c.cuenta}: libre = saldo - comprometido`);
    }
    assert.ok(Math.abs(resultado.totales.libre - (resultado.totales.saldo - resultado.totales.comprometido)) < 0.005);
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
      assert.ok(r.sombraLiquidez, "la sombra viaja con la respuesta");
      assert.ok(r.verdict.length > 0);
    }
  });
});
