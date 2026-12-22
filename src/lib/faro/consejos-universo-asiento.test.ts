/* EL ASIENTO DE LA EXTENSIÓN DEL UNIVERSO: la prueba
 * de la casa sobre el libro de prueba. La extensión
 * junta su entrada de las salidas vivas (la lista sin
 * presupuesto del presupuesto, sobre este libro), sirve
 * sus frases después de las de los cinco en el mismo
 * campo, y lo que el mapa dejó con hueco nombrado no
 * sube: sobre este libro no hay metas ni tarjetas en la
 * vista, por las abstenciones heredadas del asiento de
 * los cinco, y la extensión no dispara ni sobre ellas
 * ni sobre lo mapeado. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import { universoSombra } from "./adaptador-consejos-universo.ts";

describe("consejos-universo-asiento · la extensión sobre el libro de prueba", () => {
  test("la cuenta entera: siete disparos, todos gasto sin presupuesto, sin faltas", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const { sombra } = universoSombra(state, KEY_PRUEBA, HOY_PRUEBA, "es", (id) => names.cat(id), (id) => names.catalog(id));
    assert.equal(sombra.disparados, 7);
    assert.equal(sombra.gastoSinPresupuesto, 7);
    assert.equal(sombra.categoriaCercaDelTope, 0);
    assert.equal(sombra.programaVencido, 0);
    assert.equal(sombra.entradaProgramada, 0);
    assert.equal(sombra.integridadDelLibro, 0);
    assert.equal(sombra.metaCumplida, 0);
    assert.equal(sombra.tarjetaConSaldoAFavor, 0);
    assert.equal(sombra.faltas, 0);
    assert.equal(sombra.voces[0], "Estás gastando en Casa sin presupuesto: llevas 1,085.99.");
    /* ENMIENDA 1.3.993: tras las siete voces viajan las
     * 19 del programa sin saldo (sombra.programaSinSaldo):
     * las voces del campo pasan de 7 a 26; los disparados
     * de la extensión quedan en 7, como arriba. */
    assert.equal(sombra.voces.length, 26);
  });

  test("el servicio conjunto: primero los cinco, después la extensión, en un solo campo", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿cuánto gasté en alimentos este mes?", null as never, HOY_PRUEBA);
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      /* ENMIENDA 1.3.993: el campo entero pasa de 8 a 27
       * con las 19 frases del programa sin saldo. */
      assert.equal((r.consejos ?? []).length, 27);
      assert.equal(r.consejos?.[0], "Alimentos va pasada de su presupuesto: gastaste 542.50 de un tope de 500, 42.50 por encima, el 108.50 por ciento.");
      assert.equal(r.consejos?.[1], "Estás gastando en Casa sin presupuesto: llevas 1,085.99.");
      assert.equal(r.sombraUniverso?.disparados, 7);
    }
  });
});
