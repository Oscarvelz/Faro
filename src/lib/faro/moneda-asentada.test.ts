// LA MONEDA ASENTADA (leyes 39 y 41; cura del 2 de enero de 2027).
// Un libro visto en dólares con una sola cosa anotada en córdobas (la
// remesa de Primo Diego, C$18,312.15 en noviembre): lo anotado se dice en
// su moneda, la vista va además y con su nombre, y un libro de una sola
// moneda contesta igual que siempre.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { asentadoDeLineas, cifraAsentada, colaConvertida, partesAsentadas } from "./moneda-asentada.ts";
import type { LedgerState } from "./types.ts";
import type { ParseCtx } from "./textparse.ts";

function pregunta(l: LedgerState, lang: "es" | "en", raw: string): string {
  const ctx = { ledger: l, lang, today: HOY_PRUEBA, display: l.settings.display, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as ParseCtx;
  const r = answerBankQuestion(l, KEY_PRUEBA, lang, makeNamer(l.structure, lang), raw, ctx, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : "";
}
/** El mismo libro con todo en dólares: la línea en córdobas, pasada a su cifra en dólares. */
function unaSolaMoneda(): LedgerState {
  const l = structuredClone(libroPrueba());
  for (const m of Object.values(l.months)) for (const x of m.lines) if (x.currency === "NIO") { x.currency = "USD"; x.amountMinor = 50000; }
  return l;
}

describe("la cifra asentada se dice en su moneda (leyes 39 y 41)", () => {
  const casos: [lang: "es" | "en", q: string, asentada: RegExp, nombre: RegExp][] = [
    ["es", "¿Cuánto gasté este mes?", /C\$18,312\.15/, /convertido a dólares/],
    ["en", "How much did I spend this month?", /C\$18,312\.15/, /converted to dollars/],
    ["es", "¿Cuánto le mandé a Primo Diego este año?", /C\$73,248\.60/, /convertido a dólares, \$2,000/],
    ["en", "How much did I send Primo Diego this year?", /C\$73,248\.60/, /converted to dollars, \$2,000/],
    ["es", "¿Gasté más de lo que gané este mes?", /C\$18,312\.15/, /convertido a dólares/],
    ["en", "Did I spend more than I earned this month?", /C\$18,312\.15/, /converted to dollars/],
  ];
  for (const [lang, q, asentada, nombre] of casos) {
    test(q, () => {
      const v = pregunta(libroPrueba(), lang, q);
      assert.match(v, asentada);
      assert.match(v, nombre);
    });
    test(`${q} (todo en dólares): ni córdobas ni conversión`, () => {
      const v = pregunta(unaSolaMoneda(), lang, q);
      assert.ok(v.length > 0);
      assert.doesNotMatch(v, /C\$|convertido|converted/);
    });
  }
});

describe("las piezas del texto", () => {
  const v = { display: "NIO", lang: "es", rateE4: 367000 } as const;
  test("mezcla: las dos partes, la de la pantalla primero, y la vista con su nombre", () => {
    const a = { NIO: 1667000, USD: 999 };
    assert.equal(partesAsentadas(a, 1703663, v), "C$16,670 y $9.99");
    assert.equal(cifraAsentada(a, 1703663, v), "C$16,670 y $9.99 (en total, convertido a córdobas, C$17,036.63)");
    assert.equal(colaConvertida(a, 1703663, v), " En total, convertido a córdobas con la tasa de tu libro (36.7000 córdobas por dólar), son C$17,036.63.");
  });
  test("una sola moneda, la de la pantalla: la cifra de siempre y nada más", () => {
    assert.equal(cifraAsentada({ NIO: 1667000 }, 1667000, v), "C$16,670");
    assert.equal(colaConvertida({ NIO: 1667000 }, 1667000, v), "");
  });
  test("sin tasa no hay vista que nombrar", () => {
    assert.equal(cifraAsentada({ USD: 999 }, 0, { ...v, rateE4: 0 }), "$9.99");
  });
  test("una línea en descanso no cuenta", () => {
    const l = Object.values(libroPrueba().months)[0].lines[0];
    assert.deepEqual(asentadoDeLineas([{ ...l, rest: true }]), {});
  });
});
