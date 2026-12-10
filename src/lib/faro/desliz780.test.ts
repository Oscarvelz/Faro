/* OLA 780 · EL DESLIZ DEL DEDO (campo, Oscar 2026-12-10):
 * escribió «Como estan mid finanzas» en su teléfono y el
 * Asesor calló. La primera forma de la cura, una pasada del
 * desliz dentro del reparador general, cayó en masa en las
 * corridas red780 y red781: la cosecha sobre los bancos
 * enteros la condenó («de» se volvía «we» 2,032 veces,
 * «have» se volvía «hace» 1,300, «he» se volvía «me») porque
 * el vocabulario de todos los días de dos idiomas no cabe en
 * una lista escrita a mano, y cada palabra que falta en la
 * lista es una víctima viva. La forma que queda es la de la
 * ola 702 llevada a su sitio: la tolerancia vive a escala de
 * FRASE, en la entrada de la cascada — si la frase entera es
 * una canónica de la casa con un desliz por palabra como
 * mucho, la cascada y el delegado leen la canónica. Ninguna
 * palabra suelta se toca jamás. Estos pines guardan las dos
 * mitades: el reparador no toca a las víctimas de la cosecha,
 * y la frase deslizada de Oscar sirve la síntesis. */
import test from "node:test";
import assert from "node:assert/strict";
import { repairGateTypos, fraseDesliz780, answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
// @ts-ignore — el fixture es un módulo .mjs de la granja de bancos (regla50-familias); no forma parte del programa de tipos de la app.
import * as libro from "../../../regla50-familias/libro-sintesis.mjs";

test("780: el reparador general no toca a las víctimas de la cosecha", () => {
  for (const w of ["de", "he", "have", "un", "se", "go", "or", "out", "now", "am", "como", "casa"]) {
    assert.equal(repairGateTypos(w, new Set(), "es"), w, w);
  }
  assert.equal(repairGateTypos("¿cuánto he ahorrado?", new Set(), "es"), "¿cuánto he ahorrado?");
  assert.equal(repairGateTypos("what have i saved", new Set(), "en"), "what have i saved");
});

test("780: la comparación de frase entera oye el desliz y solo el desliz", () => {
  const canon = ["como", "estan", "mis", "finanzas"];
  assert.equal(fraseDesliz780("como estan mid finanzas", canon), true);
  assert.equal(fraseDesliz780("como estam mis finanzas", canon), true);
  assert.equal(fraseDesliz780("como estan mis finanzaa", canon), true);
  assert.equal(fraseDesliz780("como estan mis finanzas", canon), false);
  assert.equal(fraseDesliz780("como estan mis finanzas hoy", canon), false);
  assert.equal(fraseDesliz780("como estan mis cuentas", canon), false);
  assert.equal(fraseDesliz780("how are mt finances", ["how", "are", "my", "finances"]), true);
});

test("780: la frase deslizada de Oscar sirve la síntesis, igual que la sana", () => {
  const ledger = (libro as any).fixture();
  const ctx: any = {
    ledger, lang: "es", today: (libro as any).TODAY, display: "USD",
    makeId: () => "q1", now: (libro as any).TODAY + "T12:00:00.000Z",
  };
  const sana = answerBankQuestion(ledger, (libro as any).KEY, "es", makeNamer(ledger.structure, "es"), "¿Cómo están mis finanzas?", ctx, (libro as any).TODAY, undefined, undefined, undefined) as any;
  assert.ok(sana);
  for (const frase of ["Como estan mid finanzas", "como estam mis finanzas", "como estan mis finanzaa"]) {
    const r = answerBankQuestion(ledger, (libro as any).KEY, "es", makeNamer(ledger.structure, "es"), frase, ctx, (libro as any).TODAY, undefined, undefined, undefined) as any;
    assert.ok(r, frase);
    assert.equal(r.family, sana.family, frase);
    assert.equal(r.verdict, sana.verdict, frase);
  }
  const ctxEn: any = { ...ctx, lang: "en" };
  const sanaEn = answerBankQuestion(ledger, (libro as any).KEY, "en", makeNamer(ledger.structure, "en"), "how are my finances", ctxEn, (libro as any).TODAY, undefined, undefined, undefined) as any;
  const deslizadaEn = answerBankQuestion(ledger, (libro as any).KEY, "en", makeNamer(ledger.structure, "en"), "how are mt finances", ctxEn, (libro as any).TODAY, undefined, undefined, undefined) as any;
  assert.ok(sanaEn);
  assert.ok(deslizadaEn);
  assert.equal(deslizadaEn.family, sanaEn.family);
  assert.equal(deslizadaEn.verdict, sanaEn.verdict);
});
