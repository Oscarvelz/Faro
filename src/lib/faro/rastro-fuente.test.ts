/* Batería del corte EN QUÉ SE FUE LA FUENTE: LA FALTA DEL
 * RASTRO (Paso 3, frente de la cuenta-origen, primer corte,
 * 2026-12-23). Las cadenas se corren con el enhebrado exacto
 * del campo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2";
import { makeNamer } from "./defaults";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba";

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-rf", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let frame: unknown = null;
  let convo: unknown = null;
  let r: ReturnType<typeof answerBankQuestion> | null = null;
  for (const raw of preguntas) {
    const fu = frame ? answerFollowUp(state, "2026-11", lang, names, raw, ctx, HOY_PRUEBA, frame as never, undefined, []) : null;
    r = fu ?? answerBankQuestion(state, "2026-11", lang, names, raw, ctx, HOY_PRUEBA, undefined, undefined, [], convo as never, frame as never);
    if (r.kind === "answer") {
      frame = (r as { frame?: unknown }).frame ?? null;
      convo = fu ? convoAfterFollowUp(state, "2026-11", names, convo as never, raw, HOY_PRUEBA, r) : ((r as { convo?: unknown }).convo ?? null);
    }
  }
  return r!;
}

test("C3512: el rastro del sueldo sirve la falta con el dato del mes", () => {
  const r = cadena(["en q se me fue el sueldo"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("no ata cada gasto") && r.verdict.includes("$2,300") && r.verdict.includes("$3,434.44"), r.verdict);
    assert.ok(!r.verdict.includes("se fue ese sueldo en"), r.verdict);
  }
});

test("C3615: la beca sirve la falta doble, sin entrada anotada y sin rastro", () => {
  const r = cadena(["la beca en q se me fue"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("ninguna entrada anotada como la beca"), r.verdict);
});

test("C3809: el préstamo sirve la falta nombrando el préstamo guardado", () => {
  const r = cadena(["en q se fue el dinero del prestamo"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("Banco Nacional") && r.verdict.includes("$12,000"), r.verdict);
});

test("C3874 en inglés: la falta del rastro con el dato del mes", () => {
  const r = cadena(["where did the paycheck go"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$2,300") && r.verdict.includes("doesn't tie each expense"), r.verdict);
});

test("C4117: la hija del cambio de mes sirve la falta de diciembre", () => {
  const r = cadena(["where did the november paycheck go", "and december"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("December") && r.verdict.includes("don't have any salary recorded"), r.verdict);
});

test("C4014: la corrección de fuente sirve la falta de la fuente corregida", () => {
  const r = cadena(["where did the inheritance money go", "wait not inheritance, the bonus"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("bonus") && r.verdict.includes("don't have any income recorded"), r.verdict);
});

test("C3688: la hija del resto sirve la falta del resto por fuente", () => {
  const r = cadena(["lo de las ventas en q se fue", "queda algo?"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("no guarda un resto por fuente"), r.verdict);
});

test("C3598: la hija del monto sirve la falta del monto de la fuente sin entrada", () => {
  const r = cadena(["a donde se fue lo del aguinaldo", "y cuanto era"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("Del bono no tengo ningún monto anotado"), r.verdict);
});

test("C3875: la hija de la categoría sirve su cifra del mes con la razón en corto", () => {
  const r = cadena(["where did the paycheck go", "and on food"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$542.50") && r.verdict.includes("can't be separated"), r.verdict);
});

test("C3898: la hija del resto en inglés sirve la falta del resto", () => {
  const r = cadena(["where did the remittance money go", "and how much of it is left"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("doesn't keep a remainder per source"), r.verdict);
});

test("C3642: la corrección en español sirve la falta de la fuente corregida", () => {
  const r = cadena(["a donde se fue el dinero de la herencia", "no era herencia, lo del bono"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("el bono") && r.verdict.includes("ninguna entrada anotada"), r.verdict);
});

test("C4169/C4170: la forma del uso del préstamo en inglés sirve, y su hija del resto con ella", () => {
  const madre = cadena(["the loan money, what did i use it for"], "en");
  assert.equal(madre.kind, "answer");
  if (madre.kind === "answer") assert.ok(madre.verdict.includes("Banco Nacional"), madre.verdict);
  const r = cadena(["the loan money, what did i use it for", "is there any left"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("remainder per source"), r.verdict);
});

test("la cerca: el desglose sin fuente nombrada no cae en esta puerta", () => {
  const r = cadena(["en q se me fue la plata este mes"]);
  assert.ok(!(r.kind === "answer" && r.verdict.includes("no ata cada gasto")), r.kind === "answer" ? r.verdict : r.kind);
});
