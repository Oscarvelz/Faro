// LA CIFRA CALCULADA (ley de Oscar del 2 de enero de 2027): si cruza
// monedas, dice que está convertida; si no, el texto sale igual.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { avisarCalculada, puedeCruzar } from "./moneda-calculada.ts";
import type { LedgerState } from "./types.ts";
import type { ParseCtx } from "./textparse.ts";

function pregunta(l: LedgerState, lang: "es" | "en", raw: string): string {
  const ctx = { ledger: l, lang, today: HOY_PRUEBA, display: l.settings.display, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as ParseCtx;
  const r = answerBankQuestion(l, KEY_PRUEBA, lang, makeNamer(l.structure, lang), raw, ctx, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : "";
}
/** El mismo libro con todo en dólares. */
function unaSolaMoneda(): LedgerState {
  const l = structuredClone(libroPrueba());
  for (const m of Object.values(l.months)) for (const x of m.lines) if (x.currency === "NIO") { x.currency = "USD"; x.amountMinor = 50000; }
  return l;
}
const ES = /Calculado con todo convertido a dólares\./g;
const EN = /Worked out with everything converted to dollars\./g;

describe("la cifra calculada entre dos monedas dice que está convertida", () => {
  const casos: ["es" | "en", string][] = [
    ["es", "¿Cuánto me queda este mes?"],
    ["en", "How much do I have left this month?"],
    ["es", "¿Cuánto gasto en promedio al mes?"],
    ["es", "¿Puedo comprar una cocina de 800?"],
    ["es", "Si me quedo sin trabajo, ¿cuánto me duran los ahorros?"],
    ["en", "How am I doing on the 50/30/20 rule?"],
  ];
  for (const [lang, q] of casos) {
    test(`${q} avisa una sola vez`, () => {
      assert.equal(pregunta(libroPrueba(), lang, q).match(lang === "en" ? EN : ES)?.length, 1);
    });
    test(`${q} (todo en dólares): ni aviso ni conversión`, () => {
      const v = pregunta(unaSolaMoneda(), lang, q);
      assert.ok(v.length > 0);
      assert.doesNotMatch(v, /convertido|converted/);
    });
  }
  test("la cifra anotada que ya nombra su conversión no lleva el aviso", () => {
    assert.doesNotMatch(pregunta(libroPrueba(), "es", "¿Cuánto gasté este mes?"), ES);
  });
  test("una deuda en la moneda de la pantalla no lo lleva", () => {
    assert.doesNotMatch(pregunta(libroPrueba(), "es", "¿Cuánto debo?"), ES);
  });
});

describe("dónde va el aviso", () => {
  test("sin cifra que cambie, el mismo texto", () => {
    assert.equal(avisarCalculada("Debes $300.", "Debes $300.", "USD", "es"), "Debes $300.");
  });
  test("va tras la frase de la cifra, no al final de la respuesta", () => {
    assert.equal(avisarCalculada("Te quedan C$80. Es una resta.", "Te quedan C$70. Es una resta.", "NIO", "es"), "Te quedan C$80. Calculado con todo convertido a córdobas. Es una resta.");
  });
  test("un porcentaje no trae moneda: lleva la de la pantalla", () => {
    assert.equal(avisarCalculada("Ahorras el 5.9%.", "Ahorras el 6.1%.", "USD", "es"), "Ahorras el 5.9%. Calculado con todo convertido a dólares.");
  });
  test("la cifra que ya dice «convertido» o la tasa no se repite", () => {
    const a = "Gastaste $9 y C$100 (en total, convertido a dólares, $12).";
    assert.equal(avisarCalculada(a, a.replace("$12", "$11"), "USD", "es"), a);
    const b = "Debes $20: en córdobas son C$730, con la tasa de tu libro (C$ 36.5 por dólar).";
    assert.equal(avisarCalculada(b, b.replace("C$730", "C$800").replace("36.5", "40.0"), "USD", "es"), b);
  });
  test("lo convertido dentro de un paréntesis no nombra el resultado de fuera", () => {
    const a = "Te quedarían C$80: la resta menos tus $2 (que son C$73 con la tasa de tu Mesa de cambio).";
    assert.match(avisarCalculada(a, a.replace("C$80", "C$70").replace("C$73", "C$82"), "NIO", "es"), /Calculado con todo convertido a córdobas\.$/);
  });
  test("un libro de una sola moneda no paga la segunda vuelta", () => {
    assert.equal(puedeCruzar(unaSolaMoneda(), "¿cuánto me queda?"), false);
    assert.equal(puedeCruzar(libroPrueba(), "¿cuánto me queda?"), true);
  });
});
