// CERCA DE LA TARJETA POR SU NOMBRE (hueco vecino del examen de
// conversaciones, registrado en la 1.3.525; construido en canon,
// 2026-11-28). Predicción registrada antes de construir, medida
// con la sonda sobre el libro de prueba (Visa $645, Mastercard
// $237, total de deudas $7,197): «¿cuánto debo en la Visa?»
// recibía el total, «¿cuál es el saldo de la Visa?» caía en
// silencio y «¿cuánto le debo a Mastercard?» declaraba ausente
// una tarjeta que el libro guarda. La puerta responde el saldo
// de la tarjeta nombrada; sin nombre, el total no se mueve.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import type { BankResult } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import type { ParseCtx } from "./textparse.ts";

function ask(raw: string, lang: "es" | "en"): BankResult {
  const l = libroPrueba();
  const names = makeNamer(l.structure, lang);
  const ctx = { ledger: l, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as ParseCtx;
  return answerBankQuestion(l, KEY_PRUEBA, lang, names, raw, ctx, HOY_PRUEBA, undefined, undefined, undefined, null);
}
const verdict = (r: BankResult): string => (r.kind === "answer" ? r.verdict : "");

describe("tarjeta por nombre · su saldo, no el total", () => {
  test("la Visa por su nombre, en sus tres formas", () => {
    assert.match(verdict(ask("¿Cuánto debo en la Visa?", "es")), /En «Visa» debes \$645(?!\d|\.\d|,\d{3})/);
    assert.match(verdict(ask("¿Cuál es el saldo de la Visa?", "es")), /En «Visa» debes \$645(?!\d|\.\d|,\d{3})/);
    assert.match(verdict(ask("¿Cuál es el saldo de mi tarjeta Visa?", "es")), /En «Visa» debes \$645(?!\d|\.\d|,\d{3})/);
  });
  test("Mastercard ya no se declara ausente", () => {
    assert.match(verdict(ask("¿Cuánto le debo a Mastercard?", "es")), /En «Mastercard» debes \$237(?!\d|\.\d|,\d{3})/);
    assert.match(verdict(ask("¿Cuánto debo en la Mastercard?", "es")), /En «Mastercard» debes \$237(?!\d|\.\d|,\d{3})/);
  });
  test("en inglés, las dos formas", () => {
    assert.match(verdict(ask("How much do I owe on the Visa?", "en")), /On "Visa" you owe \$645(?!\d|\.\d|,\d{3})/);
    assert.match(verdict(ask("What is the balance on my Mastercard?", "en")), /On "Mastercard" you owe \$237(?!\d|\.\d|,\d{3})/);
  });
  test("sin nombre, el total y el conteo no se mueven", () => {
    assert.match(verdict(ask("¿Cuánto debo?", "es")), /En total debes \$7,197(?!\d|\.\d|,\d{3})/);
    assert.match(verdict(ask("¿Cuánto debo en total en tarjetas?", "es")), /En total debes \$7,197(?!\d|\.\d|,\d{3})/);
    const n = ask("¿Cuántas tarjetas de crédito tengo?", "es");
    assert.equal(n.kind, "answer");
    assert.match(verdict(n), /Tienes 2 tarjetas anotadas/);
  });
});
