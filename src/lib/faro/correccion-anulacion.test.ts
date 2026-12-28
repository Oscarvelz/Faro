import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRelato } from "./relato.ts";
import { actoDelDictado } from "./libreta.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LAS ESPECIES 15 Y 16 DEL LIBRO NUEVO: LA CIFRA CORREGIDA
 * Y EL «OLVÍDALO» EN EL MISMO TURNO. «gasté 200 no perdón
 * 300» asienta solo la corregida, con su concepto limpio;
 * «gasté 300 en despensa no olvídalo» no asienta nada ni
 * lo confirma: la anulación pegada al dictado lo mata en
 * el relato y en la libreta. */

const drafts = (q: string, lang: "es" | "en" = "es") => {
  const s = libroPrueba();
  const r = parseRelato(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), q, HOY_PRUEBA) as any;
  return r as { kind: string; drafts?: Array<{ amountMinor: number; concept: string }> };
};

test("la cifra corregida asienta solo la corregida", () => {
  const a = drafts("gasté 200 no perdón 300 en despensa");
  assert.equal(a.kind, "drafts");
  assert.deepEqual(a.drafts!.map((d) => [d.amountMinor, d.concept]), [[30000, "Despensa"]]);
  const c = drafts("spent 200 i mean 300 on groceries", "en");
  assert.deepEqual(c.drafts!.map((d) => d.amountMinor), [30000]);
  const d = drafts("spent 140 no sorry 160 on gas", "en");
  assert.deepEqual(d.drafts!.map((d) => d.amountMinor), [16000]);
});

test("el «digo» que no corrige entre cifras no toca el dictado", () => {
  const r = drafts("te digo que gasté 200 en despensa");
  assert.equal(r.kind, "drafts");
  assert.deepEqual(r.drafts!.map((d) => d.amountMinor), [20000]);
});

test("el «olvídalo» pegado al dictado no asienta ni confirma", () => {
  const r = drafts("gasté 300 en despensa no olvídalo");
  assert.notEqual(r.kind, "drafts");
  assert.equal(actoDelDictado("gasté 300 en despensa no olvídalo"), null);
  assert.equal(actoDelDictado("spent 300 on groceries no never mind"), null);
  assert.notEqual(actoDelDictado("gasté 300 en despensa"), null);
});
