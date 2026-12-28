import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LAS ESPECIES 12 Y 13 DEL LIBRO NUEVO: EL TRIMESTRE Y EL
 * AÑO PASADO. «el trimestre pasado» caía al mes en curso
 * («En este mes gastaste…») y «octubre del año pasado»
 * servía el octubre de este año. El trimestre es el de
 * calendario; «del año pasado» desplaza la ocurrencia del
 * mes un año atrás, y da la misma cifra que el año dicho
 * en dígitos. */

const ask = (q: string, lang: "es" | "en" = "es") => {
  const s = libroPrueba();
  const ctx: any = { ledger: s, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "ta", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  return answerBankQuestion(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), q, ctx, HOY_PRUEBA) as any;
};

test("el trimestre pasado es el trimestre de calendario anterior, entero", () => {
  assert.match(ask("¿cuánto gasté el trimestre pasado?").verdict, /En el trimestre pasado gastaste \$7,828\.31 \(92 gastos\)/);
  assert.match(ask("how much did I spend last quarter?", "en").verdict, /In last quarter you spent \$7,828\.31 \(92 expenses\)/);
  assert.match(ask("¿cuánto gasté este trimestre?").verdict, /En este trimestre gastaste \$5,473\.88 \(61 gastos\)/);
});

test("«octubre del año pasado» es el octubre del año pasado", () => {
  const a = ask("¿cuánto gasté en octubre del año pasado?").verdict as string;
  const b = ask("¿cuánto gasté en octubre de 2025?").verdict as string;
  assert.match(a, /En octubre de 2025 gastaste \$2,321\.94 \(29 gastos\)/);
  assert.equal(a, b);
  assert.match(ask("how much did I spend in October of last year?", "en").verdict, /In October 2025 you spent \$2,321\.94 \(29 expenses\)/);
});
