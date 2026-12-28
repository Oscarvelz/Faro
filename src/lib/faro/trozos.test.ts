import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRelato } from "./relato.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LA ESPECIE 17 DEL LIBRO NUEVO: EL NÚMERO HABLADO A
 * TROZOS. El monto dictado en pedazos — en cifras («2 mil
 * 300», «1 500», «200 30», «mil 200») o en palabras
 * («veinticinco con cincuenta», «a hundred and eighty»,
 * «twenty five fifty») — es UN monto: el borrador nace
 * con la cifra entera y su concepto. */

const drafts = (q: string, lang: "es" | "en" = "es") => {
  const s = libroPrueba();
  const r = parseRelato(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), q, HOY_PRUEBA) as any;
  assert.equal(r.kind, "drafts", `${q} -> ${r.kind} ${r.question ?? ""}`);
  return r.drafts as Array<{ amountMinor: number; concept: string }>;
};

test("los trozos en cifras componen un solo monto", () => {
  assert.equal(drafts("gasté 2 mil 300 en despensa")[0]!.amountMinor, 230000);
  assert.equal(drafts("gasté 3 mil 50 en café")[0]!.amountMinor, 305000);
  assert.equal(drafts("gasté 1 500 en gasolina")[0]!.amountMinor, 150000);
  assert.equal(drafts("gasté 200 30 en despensa")[0]!.amountMinor, 23000);
  const mil = drafts("gasté mil 200 en gasolina");
  assert.equal(mil[0]!.amountMinor, 120000);
  assert.equal(mil[0]!.concept, "Gasolina");
});

test("los trozos en palabras componen un solo monto, con sus centavos", () => {
  assert.equal(drafts("gasté veinticinco con cincuenta en gasolina")[0]!.amountMinor, 2550);
  assert.equal(drafts("spent two hundred thirty on groceries", "en")[0]!.amountMinor, 23000);
  assert.equal(drafts("spent a hundred and eighty on gas", "en")[0]!.amountMinor, 18000);
  assert.equal(drafts("spent twenty five fifty on gas", "en")[0]!.amountMinor, 2550);
  assert.equal(drafts("spent fifteen hundred on groceries", "en")[0]!.amountMinor, 150000);
  assert.equal(drafts("spent forty five on coffee", "en")[0]!.amountMinor, 4500);
  assert.equal(drafts("spent twelve hundred eighty on coffee", "en")[0]!.amountMinor, 128000);
});

test("las formas de siempre no se mueven", () => {
  assert.equal(drafts("gasté 200 en despensa")[0]!.amountMinor, 20000);
  assert.equal(drafts("gasté dos mil en despensa")[0]!.amountMinor, 200000);
  assert.equal(drafts("gasté 230 en despensa")[0]!.amountMinor, 23000);
});
