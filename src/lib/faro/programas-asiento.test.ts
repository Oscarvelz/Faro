/* EL ASIENTO DEL ALZA DEL LECTOR DE PROGRAMAS
 * (Constructor 2026-12-21, sobre la base 978 con el
 * alza de deudas): el lector suple la cadencia donde
 * la tabla de la casa se abstiene, y la maquinaria de
 * la casa arma el programa. Se fija: la quincena
 * dicha de las formas que la tabla no leía, y las
 * abstenciones del mapa (el intervalo que no cabe en
 * el modelo de cadencia no se redondea a otro). */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { parsePrograma } from "./relato.ts";

function programa(frase: string, lang: "es" | "en" = "es") {
  const state = libroPrueba();
  return parsePrograma(state, KEY_PRUEBA, lang, makeNamer(state.structure, lang), frase, HOY_PRUEBA);
}

describe("programas-asiento · el alza del lector de programas", () => {
  test("la quincena de cada 15 días se programa, con el paso de la casa", () => {
    const r = programa("pago 150 dólares a Carlos cada 15 días");
    assert.equal(r.kind, "schedules");
    if (r.kind !== "schedules") return;
    assert.equal(r.drafts[0].cadence, "biweekly");
    assert.equal(r.drafts[0].amountMinor, 15000);
  });

  test("la quincena dicha en palabras se programa", () => {
    const r = programa("pago 150 dólares a Carlos cada quince días");
    assert.equal(r.kind, "schedules");
    if (r.kind !== "schedules") return;
    assert.equal(r.drafts[0].cadence, "biweekly");
  });

  test("el intervalo que no cabe no se redondea: cada 2 semanas se abstiene", () => {
    const r = programa("every two Fridays I put 50 dollars into Banpro", "en");
    assert.equal(r.kind, "unknown");
  });

  test("lo que la casa ya programa no cambia de mano", () => {
    const r = programa("programa 200 dólares para la luz cada mes");
    assert.equal(r.kind, "schedules");
    if (r.kind !== "schedules") return;
    assert.equal(r.drafts[0].cadence, "monthly");
  });
});
