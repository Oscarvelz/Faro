import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, canonContrafactual } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { libroPrueba } from "./libro-prueba.ts";

/* LA ESPECIE 23 DEL LIBRO NUEVO: EL PLAN QUE SE LE
 * DICTA. La pregunta trae su plan — monto por mes y
 * meta, meta y su mes, gasto de menos y el año, pago
 * nuevo y la deuda — y recibía las cifras del libro por
 * respuesta (el guardado por la meta, la meta leída en
 * el monto mensual, la factibilidad de un gasto). El
 * lector del plan despeja la matemática dictada y la
 * declara suya; la deuda nombra su saldo del libro. La
 * compuesta de verdad (dos preguntas) sigue partiéndose
 * y la meta sin plan sigue en su puerta. */

const ask = (q: string, lang: "es" | "en" = "es") => {
  const s = libroPrueba();
  const r: any = answerBankQuestion(s, "2026-11", lang, makeNamer(s.structure, lang), q,
    { ledger: s, lang, today: "2026-11-28", display: "USD", makeId: () => "x", now: "2026-11-28T12:00:00.000Z" } as any,
    "2026-11-28", undefined, "completo" as any);
  return r?.verdict ?? "";
};

test("el plazo y la fecha del plan dictado", () => {
  assert.match(ask("si aparto 500 al mes empezando de cero, ¿en cuántos meses junto 6000?"), /en 12 meses/);
  assert.match(ask("quiero juntar 6000 y puedo guardar 500 cada mes, ¿para cuándo lo tengo?"), /en 12 meses\. Lo tienes en noviembre de 2027/);
  assert.match(ask("if I set aside 50 a month starting from zero, how many months until I have 600?", "en"), /in 12 months/);
  assert.match(ask("how long to save 600 at 50 a month?", "en"), /in 12 months/);
});

test("el aporte para el mes nombrado y el ahorro del supuesto", () => {
  assert.match(ask("necesito 900 para abril, ¿cuánto guardo al mes?"), /guardas .*180 al mes: son 5 aportes/);
  assert.match(ask("si gasto 300 menos al mes en despensa, ¿cuánto ahorro en un año?"), /en un año ahorras .*3,600/);
  assert.match(ask("if I spend 30 less a month on groceries, how much do I save in a year?", "en"), /you save \$360/);
});

test("la colisión con el contrafactual: el ahorro del supuesto no se canoniza", () => {
  const s = libroPrueba();
  /* La forma del supuesto (gasto con monto y «menos», su
   * marca de mes, la pregunta de ahorro y el año) no la
   * reescribe el contrafactual: su canónica la volvía
   * «Si ahorro 300 al mes, ¿cuánto junto…?» y la premisa
   * se perdía. La forma propia del contrafactual (dejar
   * de gastar en una cosa) sí se canoniza, como siempre. */
  assert.equal(canonContrafactual("si gasto 300 menos al mes en despensa, ¿cuánto ahorro en un año?", "es", s, "2026-11-28"), null);
  assert.equal(canonContrafactual("if I spend 30 less a month on groceries, how much do I save in a year?", "en", s, "2026-11-28"), null);
  assert.notEqual(canonContrafactual("si dejo de gastar en el súper, ¿cuánto junto en un año?", "es", s, "2026-11-28"), null);
  assert.match(ask("si gasto 300 menos al mes en despensa, ¿cuánto junto en un año?"), /Gastando .*300 menos al mes, en un año ahorras .*3,600/);
});

test("la deuda con el pago nuevo nombra su saldo", () => {
  const v = ask("si pago 600 al mes en vez de 300, ¿en cuántos meses termino el carro?");
  assert.match(v, /Te quedan .* pagando .*600 al mes lo terminas en \d+ meses/);
});
