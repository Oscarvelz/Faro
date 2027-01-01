import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, repairGateTypos } from "./ask2.ts";
import { parseRelato } from "./relato.ts";
import { makeNamer } from "./defaults.ts";
import { libroPrueba } from "./libro-prueba.ts";

/* LA PIEZA DE «MACH»: LA CERCA ES EL HUECO. «mach» está a
 * una letra caída de «march» y el reparador de erratas lo
 * volvía marzo en cualquier hueco. La clasificación del
 * juez: toda forma atestiguada trae la errata en el hueco
 * del mes y ahí la lectura es la cura; el daño es «mach»
 * en el hueco del concepto (con el período dicho por otro
 * lado, o con el monto del dictado delante). La pieza
 * calla la reparación en ese hueco y la deja correr en el
 * del mes. */

const ask = (q: string, lang: "es" | "en" = "es") => {
  const s = libroPrueba();
  const r: any = answerBankQuestion(s, "2026-11", lang, makeNamer(s.structure, lang), q,
    { ledger: s, lang, today: "2026-11-28", display: "USD", makeId: () => "x", now: "2026-11-28T12:00:00.000Z" } as any,
    "2026-11-28", undefined, "completo" as any);
  return r?.verdict ?? "";
};

test("el hueco del mes: la errata se lee como marzo, como siempre", () => {
  assert.equal(repairGateTypos("cuanto gaste en mach"), "cuanto gaste en march");
  assert.match(ask("¿cuánto gasté en mach?"), /En marzo de 2026 gastaste/);
  assert.match(ask("what did I spend in mach?", "en"), /March 2026: you spent/);
});

test("el hueco del concepto: con el período dicho, «mach» no se vuelve mes", () => {
  assert.equal(repairGateTypos("cuanto gaste en mach este mes"), "cuanto gaste en mach este mes");
  assert.match(ask("¿cuánto gasté en mach este mes?"), /No tengo nada anotado como «mach»/);
  assert.match(ask("¿cuánto gasté en mach en octubre?"), /No tengo nada anotado como «mach»/);
  assert.doesNotMatch(ask("what did I spend on mach this month?", "en"), /March 2026/);
});

test("el dictado: el monto delante toma el hueco y el concepto queda «Mach»", () => {
  assert.equal(repairGateTypos("gaste 50 en mach"), "gaste 50 en mach");
  assert.doesNotMatch(ask("gasté 50 en mach"), /marzo/);
  const s = libroPrueba();
  const r: any = parseRelato(s, "2026-11", "es", makeNamer(s.structure, "es"), "gasté 50 en mach", "2026-11-28");
  assert.equal(r.kind, "drafts");
  assert.equal(r.drafts[0].concept, "Mach");
});
