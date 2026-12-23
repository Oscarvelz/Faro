/* Batería del corte EL ESTADO DEL PRÉSTAMO (Paso 3, frente de
 * la cuenta-origen, segundo corte, 2026-12-23). Las cadenas se
 * corren con el enhebrado exacto del campo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2";
import { makeNamer } from "./defaults";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba";

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-ep", now: `${HOY_PRUEBA}T12:00:00.000Z` };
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

test("C2444: cuánto falta para terminar, servido de los dos préstamos nombrados", () => {
  const r = cadena(["how much more to finish paying off the loan"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$6,015") && r.verdict.includes("$300"), r.verdict);
});

test("C2445: la hija de las cuotas sirve los pagos que faltan de cada uno", () => {
  const r = cadena(["how much more to finish paying off the loan", "how many payments is that"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("22") && r.verdict.includes("6"), r.verdict);
});

test("C2481: cuánto se ha puesto hacia el préstamo, de los dos nombrados", () => {
  const r = cadena(["how much have i put toward the loan"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$5,985") && r.verdict.includes("$150"), r.verdict);
});

test("C2707: lo pagado este año del préstamo del banco", () => {
  const r = cadena(["bank loan, how much have i paid this year"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$3,135"), r.verdict);
});

test("C2500: la hija de la cuota tras el resto del préstamo personal", () => {
  const r = cadena(["how much is left on the personal loan", "and whats the installment"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$50"), r.verdict);
});

test("C2631: el préstamo de negocios sirve la falta que nombra los guardados, y su hija con ella", () => {
  const r = cadena(["how much do i owe on the business loan", "and whats the payment"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("don't have that loan recorded") && r.verdict.includes("Banco Nacional"), r.verdict);
});

test("C2429: el préstamo de 5000 sirve la falta, y su hija del resto con ella", () => {
  const r = cadena(["on the 5000 loan how much have i paid so far", "how much is still owed"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("don't have that loan recorded"), r.verdict);
});

test("C2326: a quién del préstamo informal, y la hija del parentesco con su falta honesta", () => {
  const madre = cadena(["a quien le debo del prestamo informal"]);
  assert.equal(madre.kind, "answer");
  if (madre.kind === "answer") assert.ok(madre.verdict.includes("Alvin"), madre.verdict);
  const r = cadena(["a quien le debo del prestamo informal", "fue alguien de la familia?"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("no dice") || r.verdict.includes("no el parentesco"), r.verdict);
});

test("C2520 (sonda): la hija del monto de la cuota tras la madre del vencimiento del carro", () => {
  const r = cadena(["car loan payment, when is it due", "how much is it"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$285"), r.verdict);
});

test("la cerca del punto 4: la puerta de la casa sirve el préstamo del carro y esta cede", () => {
  const pagadas = cadena(["¿Cuántas cuotas he pagado del préstamo del carro?"]);
  assert.equal(pagadas.kind, "answer");
  if (pagadas.kind === "answer") assert.ok(pagadas.verdict.includes("21 cuotas pagadas"), pagadas.verdict);
  const cuota = cadena(["¿De cuánto es la cuota del préstamo del carro?"]);
  assert.equal(cuota.kind, "answer");
  if (cuota.kind === "answer") assert.ok(cuota.verdict.includes("es de $285"), cuota.verdict);
});

test("la cerca: el asiento ya dicho de la cuota no cae en esta puerta", () => {
  const r = cadena(["oye pague la cuota del prestamo"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("está pagado"), r.verdict);
});

test("C2617: el préstamo del tío sirve la falta, no el estado de los dos", () => {
  const r = cadena(["hey how much is left on the loan from my uncle"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("don't have that loan") || r.verdict.includes("no lo tengo anotado") || r.verdict.includes("don't have a loan like that"), r.verdict);
});

test("la cerca: la falta del préstamo del tío la sirve la falta de la casa, no esta", () => {
  const r = cadena(["cuanto me falta del prestamo q me hizo mi tio"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("No tienes un préstamo así"), r.verdict);
});

test("C2277: la hija de los años sirve el resto con su cuenta en meses y años", () => {
  const r = cadena(["prestamo de la casa, cuanto llevo pagado", "cuantos anos me faltan"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("meses"), r.verdict);
});

test("la cerca: la fecha de vencimiento del préstamo la sirve su lector, no este", () => {
  const r = cadena(["cuando vence la cuota del carro"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("vence"), r.verdict);
});
