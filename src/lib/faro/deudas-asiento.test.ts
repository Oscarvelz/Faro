/* EL ASIENTO DEL ALZA DEL LECTOR DE DEUDAS (piloto de
 * familia, Constructor 2026-12-21, sobre la base 978):
 * el lector sirve donde la casa calla, tras sus
 * cercas. Aquí se fija: el borrador servido con la
 * forma del préstamo de la casa, y cada abstención
 * nombrada (sin sujeto, moneda fuera del libro, el
 * sujeto que es tarjeta del libro, y la frase que la
 * casa ya asienta, que el lector no toca). */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { parseRelato } from "./relato.ts";

function relato(frase: string, lang: "es" | "en" = "es") {
  const state = libroPrueba();
  return parseRelato(state, KEY_PRUEBA, lang, makeNamer(state.structure, lang), frase, HOY_PRUEBA);
}

describe("deudas-asiento · el alza del lector de deudas", () => {
  test("sirve el préstamo donde la casa callaba, con su forma", () => {
    const r = relato("Le debo 300 dólares a Carlos");
    assert.equal(r.kind, "drafts");
    if (r.kind !== "drafts") return;
    assert.equal(r.drafts.length, 1);
    const d = r.drafts[0];
    assert.equal(d.op, "prestamo");
    assert.equal(d.debtSide, "debo");
    assert.equal(d.amountMinor, 30000);
    assert.equal(d.currency, "USD");
    assert.equal(d.concept, "Carlos");
  });

  test("sirve el me-deben con la persona y la moneda del libro", () => {
    const r = relato("Ana María me debe 1.500 córdobas");
    assert.equal(r.kind, "drafts");
    if (r.kind !== "drafts") return;
    assert.equal(r.drafts[0].op, "prestamo");
    assert.equal(r.drafts[0].debtSide, "me-deben");
    assert.equal(r.drafts[0].amountMinor, 150000);
    assert.equal(r.drafts[0].currency, "NIO");
  });

  test("sin sujeto no sirve: la pregunta de la casa queda en pie", () => {
    const r = relato("Debo 300 dólares");
    assert.notEqual(r.kind, "drafts");
  });

  test("la moneda fuera del libro no se propone", () => {
    const r = relato("Debo 200 euros a mi hermano");
    assert.notEqual(r.kind, "drafts");
  });

  test("el sujeto que es tarjeta del libro no es un préstamo", () => {
    const r = relato("Debo 1.200 dólares en la Visa");
    assert.notEqual(r.kind, "drafts");
  });

  test("el sujeto que se tragó la instrucción no es un nombre", () => {
    const r = relato("anota q Camila me debe 20 dólares");
    assert.notEqual(r.kind, "drafts");
  });

  test("la frase que la casa ya asienta no la toca el lector", () => {
    const r = relato("pagué 300 córdobas de luz");
    assert.equal(r.kind, "drafts");
    if (r.kind !== "drafts") return;
    assert.equal(r.drafts[0].op, "gasto");
  });
});
