/**
 * samples — LA PREGUNTA DE MUESTRA QUE ROTA (1.3.538, pedido de
 * Oscar): la caja de Preguntar traía una sola pregunta de ejemplo
 * fija («¿Puedo gastar $100 en zapatos?»); ahora rota entre
 * muchísimas otras del mismo largo, para añadir variedad.
 *
 * Lo que esta cerca clava:
 *  1. EL BANCO: doce pares alineados por intención, todos con
 *     forma de pregunta, sin duplicados, y todos del mismo largo
 *     aproximado que la original (la original sigue en el banco).
 *  2. TODAS SE PUEDEN PREGUNTAR: cada pregunta del banco, en los
 *     dos idiomas, la responde el motor sobre un libro con vida
 *     (kind "answer") — el ejemplo en gris tampoco promete lo que
 *     el Asesor no sabe hacer (cero promesas falsas).
 *  3. LA RUEDA: nextSampleIndex avanza de uno en uno y da la
 *     vuelta; sampleQuestion lee el par del índice, con la pareja
 *     del otro idioma en el mismo asiento.
 *  4. LA COSTURA: la caja toma el índice al abrir (takeSampleIndex)
 *     y pinta sampleQuestion como placeholder; la literal fija ya
 *     no es el placeholder.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { answerBankQuestion, type BankResult } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { addLent } from "./debts.ts";
import { addRemitPerson } from "./remit-people.ts";
import { SAMPLE_QUESTIONS, nextSampleIndex, sampleQuestion } from "./samples.ts";
import type { ParseCtx } from "./textparse.ts";
import type { LedgerState, Line, LineKind } from "./types.ts";

const KEY = "2026-10";
const TODAY = "2026-10-22";

function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

function fixture(): LedgerState {
  let ledger = createInitial("es", "oscuro");
  ledger.months[KEY] = {
    lines: [
      line({ id: "salario", kind: "income-fixed" as LineKind, concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
      line({ id: "renta", kind: "expense-fixed" as LineKind, concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01" }),
      line({ id: "super", kind: "expense-variable" as LineKind, concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10" }),
      line({ id: "gasolina", kind: "expense-variable" as LineKind, concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15" }),
      line({ id: "apartado", kind: "expense-fixed" as LineKind, concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", bookedOn: "2026-10-10" }),
      line({ id: "internet", kind: "subscription" as LineKind, concept: "Internet", amountMinor: 4999, categoryId: "f-casa", recurring: true, nextDue: "2026-10-28", bookedOn: "2026-09-28" }),
      line({ id: "remesa", kind: "expense-fixed" as LineKind, concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", bookedOn: "2026-10-10", to: "mama" }),
      line({ id: "ayer", kind: "expense-variable" as LineKind, concept: "Café", amountMinor: 600, categoryId: "f-alimentos", bookedOn: "2026-10-21" }),
    ],
  };
  ledger = addRemitPerson(ledger, "Mamá", "mama").state;
  ledger = addLent(ledger, { id: "lent1", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  ledger.settings.display = "USD";
  return ledger;
}

function ctx(ledger: LedgerState): ParseCtx {
  return { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
}

describe("samples · la pregunta de muestra que rota (1.3.538)", () => {
  test("el banco: doce pares, forma de pregunta, el mismo largo, sin duplicados", () => {
    assert.equal(SAMPLE_QUESTIONS.length, 12, "doce muestras");
    const seen = new Set<string>();
    for (const pair of SAMPLE_QUESTIONS) {
      assert.ok(pair.es.startsWith("¿") && pair.es.endsWith("?"), `ES con su forma: ${pair.es}`);
      assert.ok(pair.en.endsWith("?"), `EN con su forma: ${pair.en}`);
      assert.ok(pair.es.length >= 18 && pair.es.length <= 36, `ES del mismo largo (${pair.es.length}): ${pair.es}`);
      assert.ok(pair.en.length >= 18 && pair.en.length <= 38, `EN del mismo largo (${pair.en.length}): ${pair.en}`);
      assert.ok(!seen.has(pair.es) && !seen.has(pair.en), `sin duplicados: ${pair.es}`);
      seen.add(pair.es);
      seen.add(pair.en);
    }
    assert.ok(SAMPLE_QUESTIONS.some((p) => p.es === "¿Puedo gastar $100 en zapatos?"), "la original sigue en el banco");
  });

  test("todas se pueden preguntar: el motor responde cada muestra, en los dos idiomas", () => {
    const ledger = fixture();
    for (const pair of SAMPLE_QUESTIONS) {
      const es: BankResult = answerBankQuestion(ledger, KEY, "es", makeNamer(ledger.structure, "es"), pair.es, ctx(ledger), TODAY);
      assert.equal(es.kind, "answer", `ES responde: ${pair.es} (dio ${es.kind})`);
      const en: BankResult = answerBankQuestion(ledger, KEY, "en", makeNamer(ledger.structure, "en"), pair.en, ctx(ledger), TODAY);
      assert.equal(en.kind, "answer", `EN responde: ${pair.en} (dio ${en.kind})`);
    }
  });

  test("la rueda: avanza de uno en uno, da la vuelta y la pareja comparte asiento", () => {
    const n = SAMPLE_QUESTIONS.length;
    assert.equal(nextSampleIndex(0, n), 1);
    assert.equal(nextSampleIndex(n - 1, n), 0, "al final, la vuelta");
    assert.equal(nextSampleIndex(-3, n), 1, "un contador roto no rompe la rueda");
    for (let i = 0; i < n; i++) {
      assert.equal(sampleQuestion("es", i), SAMPLE_QUESTIONS[i]!.es);
      assert.equal(sampleQuestion("en", i), SAMPLE_QUESTIONS[i]!.en, "la pareja del otro idioma, en el mismo asiento");
    }
    assert.equal(sampleQuestion("es", n), SAMPLE_QUESTIONS[0]!.es, "el índice también da la vuelta");
  });

  test("la costura: la caja toma la muestra al abrir y la pinta de placeholder", () => {
    const box = readFileSync(new URL("../../components/faro/ask-box.tsx", import.meta.url), "utf8");
    assert.ok(box.includes("takeSampleIndex()"), "la caja toma el índice de la rueda al abrir");
    assert.ok(box.includes("placeholder={sampleQuestion(lang, sampleIdx)}"), "el placeholder sale del banco");
    assert.ok(!box.includes('placeholder={L("¿Puedo gastar'), "la literal fija ya no es el placeholder");
    const samples = readFileSync(new URL("./samples.ts", import.meta.url), "utf8");
    assert.ok(samples.includes('"faro.ask.sample"'), "el contador vive en el aparato");
  });
});
