// 1.3.544 · EL REGISTRO DE LA PERSONA (fallo de Oscar, 2026-12-01):
// las preguntas de la cara del que pregunta se contestan desde el
// registro; lo no compartido se contesta con su razón y su
// invitación; lo contado se propone y no se guarda sin el sí; las
// dos caras del espejo no se mezclan; y el dato sobrevive a la
// ida y vuelta del guardado (vive en el libro, viaja con él).
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerBankQuestion, type BankResult } from "./ask2.ts";
import { createInitial, isLedgerDeep, makeNamer } from "./defaults.ts";
import { applyPersonSave, ownBirthdateOf, parseDatePhrase, personByRelation } from "./person-registry.ts";
import type { LedgerState } from "./types.ts";
import type { ParseCtx } from "./textparse.ts";

const TODAY = "2026-12-01";
const KEY = "2026-12";

function book(): LedgerState {
  const l = createInitial("es", "oscuro");
  l.settings.ownBirthdate = "1991-05-03";
  l.people = [
    { id: "p-mama", name: "Rosa", birthday: "1965-12-13", dates: [], note: "", relation: "madre" },
    { id: "p-hermana", name: "Lucía", birthday: "", dates: [], note: "", relation: "hermana" },
    { id: "p-hermano", name: "Diego", birthday: "2000-06-15", dates: [], note: "", relation: "hermano" },
  ];
  return l;
}

function ask(l: LedgerState, raw: string, lang: "es" | "en" = "es"): BankResult {
  const names = makeNamer(l.structure, lang);
  const ctx = { ledger: l, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx;
  return answerBankQuestion(l, KEY, lang, names, raw, ctx, TODAY);
}
const verdict = (r: BankResult): string => (r.kind === "answer" ? r.verdict : "");

describe("el registro de la persona · las respuestas desde el registro", () => {
  test("el cumpleaños de mamá, con su nombre y su fecha", () => {
    const r = ask(book(), "¿Cuándo cumple años mi mamá?");
    assert.match(verdict(r), /Rosa/);
    assert.match(verdict(r), /13 de diciembre/);
  });
  test("el nombre de la hermana", () => {
    assert.match(verdict(ask(book(), "¿Cómo se llama mi hermana?")), /Lucía/);
  });
  test("la edad del hermano, calculada de su fecha", () => {
    assert.match(verdict(ask(book(), "¿Cuántos años tiene mi hermano?")), /tiene 26 años/);
  });
  test("la edad propia, calculada de la fecha propia", () => {
    assert.match(verdict(ask(book(), "¿Cuántos años tengo?")), /Tienes 35 años/);
  });
  test("el cumpleaños propio, con el próximo y la edad que trae", () => {
    const v = verdict(ask(book(), "¿Cuándo es mi cumpleaños?"));
    assert.match(v, /3 de mayo/);
    assert.match(v, /cumples 36/);
  });
  test("en inglés: la misma cara, el mismo registro", () => {
    const l = book();
    assert.match(verdict(ask(l, "When is my mom's birthday?", "en")), /December 13/);
    assert.match(verdict(ask(l, "How old am I?", "en")), /You are 35/);
  });
});

describe("el registro de la persona · lo no compartido trae su razón", () => {
  test("un parentesco sin nadie guardado", () => {
    assert.match(verdict(ask(book(), "¿Cuándo cumple años mi abuela?")), /No tengo a nadie guardado como tu abuela/);
  });
  test("la persona existe y el dato no: se dice cuál falta", () => {
    assert.match(verdict(ask(book(), "¿Cuándo cumple años mi hermana?")), /no me has dicho cuándo cumple años/);
  });
  test("sin fecha propia ni declaración: la invitación", () => {
    const l = book();
    delete l.settings.ownBirthdate;
    assert.match(verdict(ask(l, "¿Cuántos años tengo?")), /No me has dicho tu edad ni tu fecha de nacimiento/);
  });
  test("la edad declarada se cita como declaración, nunca como fecha", () => {
    const l = book();
    delete l.settings.ownBirthdate;
    l.settings.ownAgeDeclared = { age: 34, asOf: "2026-11-15" };
    assert.match(verdict(ask(l, "¿Cuántos años tengo?")), /Me dijiste que tienes 34 años/);
  });
  test("el cumpleaños sin año se contesta sin edad inventada", () => {
    const l = book();
    l.people = [{ id: "p-tia", name: "Ana", birthday: "1904-03-08", dates: [], note: "", relation: "tia" }];
    assert.match(verdict(ask(l, "¿Cuándo cumple años mi tía?")), /8 de marzo/);
    assert.match(verdict(ask(l, "¿Cuántos años tiene mi tía?")), /no el año en que nació/);
  });
});

describe("el registro de la persona · las dos caras del espejo no se mezclan", () => {
  test("«¿quién soy yo?» lleva la marca de la cara del que pregunta", () => {
    const r = ask(book(), "¿Quién soy yo?");
    assert.equal(r.kind, "answer");
    assert.equal(r.kind === "answer" && r.whoami, true);
    const r2 = ask(book(), "¿Cómo me llamo?");
    assert.equal(r2.kind === "answer" && r2.whoami, true);
  });
  test("«¿cómo te llamas?» es la cara del Asesor: sin la marca", () => {
    const r = ask(book(), "¿Cómo te llamas?");
    assert.equal(r.kind, "answer");
    assert.equal(r.kind === "answer" && (r.whoami ?? null), null);
    assert.match(verdict(r), /Asesor/);
  });
});

describe("el registro de la persona · lo contado se propone, no se guarda en silencio", () => {
  test("el nombre de una persona", () => {
    const r = ask(book(), "Mi abuela se llama Carmen");
    assert.equal(r.kind, "answer");
    assert.deepEqual(r.kind === "answer" ? r.personSave : null, { kind: "person-name", relation: "abuela", name: "Carmen" });
    assert.match(verdict(r), /¿Guardo que tu abuela se llama Carmen\?/);
  });
  test("el cumpleaños de una persona, sin año", () => {
    const r = ask(book(), "Mi hermana cumple años el 3 de mayo");
    assert.deepEqual(r.kind === "answer" ? r.personSave : null, { kind: "person-birth", relation: "hermana", date: "1904-05-03" });
  });
  test("la fecha propia", () => {
    const r = ask(book(), "Nací el 3 de mayo de 1991");
    assert.deepEqual(r.kind === "answer" ? r.personSave : null, { kind: "own-birth", date: "1991-05-03" });
  });
  test("la edad propia dicha se propone como declaración", () => {
    const r = ask(book(), "Tengo 34 años");
    assert.deepEqual(r.kind === "answer" ? r.personSave : null, { kind: "own-age", age: 34 });
  });
  test("una pregunta con la misma forma no propone nada", () => {
    const r = ask(book(), "¿Mi mamá se llama Rosa?");
    assert.equal(r.kind === "answer" ? (r.personSave ?? null) : null, null);
  });
  test("el sí escribe: la propuesta aplicada se contesta después", () => {
    const l = book();
    const next = applyPersonSave(l, { kind: "person-birth", relation: "hermana", date: "1904-05-03" }, () => "p-nueva", TODAY, "es");
    assert.equal(personByRelation(next, "hermana")?.birthday, "1904-05-03");
    assert.match(verdict(ask(next, "¿Cuándo cumple años mi hermana?")), /3 de mayo/);
  });
  test("las preguntas del libro no se roban: el dinero a mamá sigue al libro", () => {
    const r = ask(book(), "¿Cuánto le mandé a mi mamá?");
    assert.equal(r.kind === "answer" ? (r.personSave ?? null) : null, null);
    assert.doesNotMatch(verdict(r), /guardado como tu/);
  });
});

describe("el registro de la persona · el dato vive en el libro", () => {
  test("sobrevive a la ida y vuelta del guardado, parentesco incluido", () => {
    const back = JSON.parse(JSON.stringify(book())) as LedgerState;
    assert.equal(isLedgerDeep(back), true);
    assert.equal(ownBirthdateOf(back), "1991-05-03");
    assert.equal(personByRelation(back, "madre")?.name, "Rosa");
  });
  test("las fechas dichas en palabras se leen en los dos idiomas", () => {
    assert.equal(parseDatePhrase("el 13 de diciembre de 1990"), "1990-12-13");
    assert.equal(parseDatePhrase("december 13"), "1904-12-13");
    assert.equal(parseDatePhrase("may 3, 1991"), "1991-05-03");
    assert.equal(parseDatePhrase("sin fecha alguna"), null);
  });
});
