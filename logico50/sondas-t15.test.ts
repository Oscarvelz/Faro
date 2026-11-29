// T15 · LAS MATEMÁTICAS EN LENGUAJE NATURAL — sondas de
// construcción. Cada pregunta del banco con sonda corre en ES y
// en EN contra un libro vacío (la calculadora no lo toca) y debe
// caer en la familia calculadora con la cifra derivada en el
// veredicto. Las esperadas se fijaron a mano en el banco antes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import type { ParseCtx } from "../src/lib/faro/textparse.ts";
import type { LedgerState } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";
const KEY = "2026-11";
const base = createInitial("es", "claro");
const book: LedgerState = { ...base, settings: { ...base.settings, display: "USD", rateE4: 366243 }, months: {} };
const ctx = (lang: "es" | "en") => ({ ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx);
const bank = JSON.parse(readFileSync(new URL("./banco-t15.json", import.meta.url), "utf8")) as {
  id: string; es: string; en: string; esperada: { tipo: string; valor?: string };
}[];

for (const q of bank.filter((x) => x.esperada.tipo === "sonda")) {
  test(`${q.id} ES`, () => {
    const r = answerBankQuestion(book, KEY, "es", makeNamer(book.structure, "es"), q.es, ctx("es"), TODAY);
    assert.equal(r.kind, "answer", `${q.es} → ${r.kind}`);
    if (r.kind === "answer") {
      assert.equal(r.family, "calculadora", `${q.es} → familia ${r.family}: ${r.verdict}`);
      assert.ok(r.verdict.includes(q.esperada.valor!), `${q.es} → ${r.verdict} (sin ${q.esperada.valor})`);
    }
  });
  test(`${q.id} EN`, () => {
    const r = answerBankQuestion(book, KEY, "en", makeNamer(book.structure, "en"), q.en, ctx("en"), TODAY);
    assert.equal(r.kind, "answer", `${q.en} → ${r.kind}`);
    if (r.kind === "answer") {
      assert.equal(r.family, "calculadora", `${q.en} → familia ${r.family}: ${r.verdict}`);
      assert.ok(r.verdict.includes(q.esperada.valor!), `${q.en} → ${r.verdict} (sin ${q.esperada.valor})`);
    }
  });
}
