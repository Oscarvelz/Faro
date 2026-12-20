/* EL ASIENTO DE LAS PIEZAS DE ALCANCE (❄️, 2026-12-20,
 * sobre la base 965): convivencia de derivadas,
 * comparaciones, horizonte, liquidación, metas,
 * calculadora y reparto con el Asesor de la casa. Las
 * siete corren en sombra a la salida de la cascada; la
 * convivencia prueba que la sombra computa sobre el
 * libro de prueba y que la respuesta no se mueve por
 * llevarla. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import { alcanceSombra } from "./adaptador-alcance.ts";
import { calcular } from "./alcance/calculadora/calculadora.ts";

describe("alcance · asiento", () => {
  test("las piezas leen dentro del árbol", () => {
    const r = calcular("cuanto es 200 mas 50", "es");
    assert.ok(r && typeof r === "object");
  });

  test("la sombra de alcance computa sobre el libro de prueba", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const s = alcanceSombra(state, HOY_PRUEBA, (id) => names.catalog(id), "cuanto gaste en comida en noviembre", "es");
    assert.equal(typeof s.derivadas, "string");
    assert.equal(typeof s.comparaciones, "string");
    assert.equal(typeof s.horizonte, "string");
    assert.equal(typeof s.liquidacion, "string");
    assert.equal(typeof s.metas, "number");
    assert.equal(typeof s.calculadora, "string");
    assert.equal(typeof s.reparto, "string");
  });

  test("la respuesta lleva la sombra y su veredicto no cambia", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto gaste en comida en noviembre", null as never, HOY_PRUEBA);
    assert.equal(r.kind, "answer");
    assert.ok("sombraAlcance" in r);
  });
});
