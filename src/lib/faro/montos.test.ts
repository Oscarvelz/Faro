import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, amountsIn } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { parseRelato } from "./relato.ts";

/* EL LECTOR DE MONTOS (2026-12-26): la cifra compuesta con
 * coma de miles y decimales es UNA cifra en todos los
 * lectores de la casa; la «k» pegada multiplica por mil; el
 * número de la frase del día en inglés no nace como monto; y
 * la puerta del día cede ante la factibilidad con día. */

const state: any = libroPrueba();
function frio(p: string, lang: "es" | "en" = "es"): string {
  const r: any = answerBankQuestion(state, KEY_PRUEBA, lang, makeNamer(state.structure, lang), p,
    { ledger: state, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "x", now: Date.now() } as any, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : `(${r.kind})`;
}

test("la cifra compuesta es una sola en el lector de la cascada y en su gemelo", () => {
  assert.deepEqual(amountsIn("1,250.50").map((a) => a.minor), [125050]);
  assert.deepEqual(amountsIn("1.250,50").map((a) => a.minor), [125050]);
  assert.deepEqual(amountsIn("1250.50").map((a) => a.minor), [125050]);
  /* La coma decimal española no se vuelve miles. */
  assert.deepEqual(amountsIn("1,5").map((a) => a.minor), [150]);
});

test("la «k» multiplica por mil en pregunta y en dictado", () => {
  assert.deepEqual(amountsIn("16.5k").map((a) => a.minor), [1650000]);
  assert.deepEqual(amountsIn("20k").map((a) => a.minor), [2000000]);
  const r: any = parseRelato(state, KEY_PRUEBA, "es", makeNamer(state.structure, "es"), "gaste 16.5k en comida", HOY_PRUEBA);
  assert.equal(r.drafts[0].amountMinor, 1650000);
  const r2: any = parseRelato(state, KEY_PRUEBA, "es", makeNamer(state.structure, "es"), "gaste 1,250.50 en comida", HOY_PRUEBA);
  assert.equal(r2.drafts[0].amountMinor, 125050);
});

test("el día inglés no nace como monto y la factibilidad con día no cae en historia", () => {
  assert.deepEqual(amountsIn("750 on the 20th").map((a) => a.minor), [75000]);
  assert.deepEqual(amountsIn("100 on the 20th").map((a) => a.minor), [10000]);
  const v = frio("can i spend 100 on the 20th", "en");
  assert.doesNotMatch(v, /nothing went out/);
  assert.match(v, /1,984\.44/);
  /* La pregunta por el día sigue siendo de la puerta del día. */
  assert.match(frio("what did i spend on the 20th", "en"), /nothing went out|you spent/);
});

test("el delegado calcula con la cifra dicha, en los dos idiomas", () => {
  /* ENMIENDA DE CANON (1.3.1082): la batería nació sobre la base
   * 1079, sin la factibilidad; en lo vivo el delegado descuenta
   * lo programado del mes (Enmienda 18, 1.3.1080) y el libro de
   * prueba trae $15 programados tras el día 20, así que las dos
   * cifras sin día suben $15 exactos (la del día 20 no se mueve).
   * La cifra dicha se sigue calculando entera en los dos
   * idiomas, que es lo que esta prueba clava. */
  assert.match(frio("¿puedo gastar 1,250.50?"), /3,149\.94/);
  assert.match(frio("Can I spend 1,250.50?", "en"), /3,149\.94/);
  assert.match(frio("puedo gastar 16.5k"), /18,399\.44/);
});
