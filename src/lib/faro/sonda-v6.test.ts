/**
 * SONDA DE DISEÑO DE LA SEXTA PIEZA (constructor, 2026-12-13).
 * Formas INVENTADAS por el constructor para verificar el diseño
 * de las bandas de la sexta pieza: el abono por el verbo de
 * entrada. No es un examen: no corre bancos sellados ni puntúa.
 * Corre sobre el libro de prueba de la casa (trae tarjetas Visa
 * y Mastercard), como el medidor.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { parseRelato } from "./relato.ts";
import type { Lang } from "./types.ts";

function relato(raw: string, lang: Lang = "es") {
  const l = libroPrueba();
  return parseRelato(l, KEY_PRUEBA, lang, makeNamer(l.structure, lang), raw, HOY_PRUEBA);
}

describe("sonda v6 · el abono por el verbo de entrada", () => {
  it("depositar o ingresar a una tarjeta nombrada es abono, no ingreso", () => {
    for (const raw of [
      "deposité 200 a la tarjeta Visa",
      "ingresé 200 a la tarjeta Visa",
      "añadí 200 a la tarjeta Visa",
      "agregué 200 a la tarjeta Visa",
      "deposita 200 a la Visa",
      "deposited 200 to my Visa card",
    ]) {
      const r = relato(raw);
      assert.equal(r.kind, "drafts", raw);
      if (r.kind === "drafts") {
        assert.equal(r.drafts.length, 1, raw);
        assert.equal(r.drafts[0].op, "abono", raw);
        assert.equal(r.drafts[0].amountMinor, 20000, raw);
      }
    }
  });

  it("el verbo de entrada sin tarjeta sigue siendo el ingreso de canon", () => {
    const banco = relato("añadí 300 a mi banco");
    assert.equal(banco.kind, "drafts");
    if (banco.kind === "drafts") assert.equal(banco.drafts[0].op, "ingreso");
  });

  it("la tarjeta como medio no se vuelve abono: «con la tarjeta» manda la cláusula simple", () => {
    const r = relato("compré un televisor con la tarjeta");
    assert.notEqual(r.kind, "drafts");
  });

  it("el abono con verbo de pago de siempre no se mueve", () => {
    const r = relato("aboné 200 a la tarjeta Visa");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].op, "abono");
    const p = relato("pagué 200 de la tarjeta Visa");
    assert.equal(p.kind, "drafts");
    if (p.kind === "drafts") assert.equal(p.drafts[0].op, "abono");
  });

  it("el ingreso que no nombra tarjeta ni cuenta de tarjeta no gana un abono", () => {
    const r = relato("recibí 200 por el trabajo");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].op, "ingreso");
  });
});

/* La integridad de la quinta pieza la guarda su propia sonda
 * (sonda-v5.test.ts, con su libro chico), que corre en la misma
 * batería: aquí solo se mide lo nuevo de la sexta. */
