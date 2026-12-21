/* LA FAMILIA «CÓMO VOY» (Constructor, 2026-12-20).
 * La cerca de la trampa 1 en su familia viva (13 filas
 * medidas por el Corredor, todas con el veredicto
 * genérico): el sujeto nombrado se sirve de su sujeto
 * o se declara sin clase. Las cifras esperadas se
 * midieron del libro de prueba antes de correr. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion, convoAfterFollowUp } from "./ask2.ts";
import { formaComoVoy } from "./comovoy.ts";

function pregunta(q: string) {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  return answerBankQuestion(state, KEY_PRUEBA, "es", names, q, null as never, HOY_PRUEBA);
}

describe("comovoy · la forma", () => {
  const si = ["¿cómo voy con lo de la moto?", "universidad, ¿cómo voy?", "¿cómo voy con la comida?", "how am i doing with the car?", "¿cómo voy hoy?", "¿cómo voy este mes?", "¿cómo voy en el año?", "how am i doing?"];
  for (const q of si) test(`lee: ${q}`, () => assert.ok(formaComoVoy(q) !== null));
  const no = ["¿cómo voy?", "¿cómo voy el mes pasado?", "¿cuánto llevo gastado?", "¿cómo va la universidad?", "¿cómo voy a pagar la renta?", "¿ayer cómo voy?"];
  test("«y hoy cómo voy» es la cola de hoy, no un sujeto (C1315)", () => {
    assert.deepEqual(formaComoVoy("y hoy como voy"), { tipo: "cola", cola: "hoy" });
    const r = pregunta("¿y hoy cómo voy?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.doesNotMatch(r.verdict, /no está en tu libro/);
  });
  for (const q of no) test(`se abstiene: ${q}`, () => assert.equal(formaComoVoy(q), null));
});

describe("comovoy · el sujeto se sirve o se declara", () => {
  test("la comida se sirve de su sujeto, no del conjunto", () => {
    const r = pregunta("¿cómo voy con la comida?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.match(r.verdict, /Con «/);
      assert.doesNotMatch(r.verdict, /ya son más grandes que lo que entra/);
    }
  });

  test("Carlos se sirve de su sujeto: su resto", () => {
    const r = pregunta("¿cómo voy con Carlos?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.match(r.verdict, /te debe \$300/);
  });

  test("la Visa se sirve de su sujeto: su saldo", () => {
    const r = pregunta("¿cómo voy con la Visa?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.match(r.verdict, /debes \$645/);
  });

  test("la moto se declara sin clase, sin relleno genérico", () => {
    const r = pregunta("¿cómo voy con lo de la moto?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.match(r.verdict, /no está en tu libro/);
      assert.doesNotMatch(r.verdict, /ya son más grandes que lo que entra/);
    }
  });

  test("la universidad nombrada delante también se declara", () => {
    const r = pregunta("universidad, ¿cómo voy?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.match(r.verdict, /no está en tu libro/);
  });

  test("la cola acota: hoy y el año dan su síntesis, no el genérico", () => {
    const hoy = pregunta("¿cómo voy hoy?");
    assert.equal(hoy.kind, "answer");
    if (hoy.kind === "answer") assert.doesNotMatch(hoy.verdict, /ya son más grandes que lo que entra/);
    const anio = pregunta("¿cómo voy en el año?");
    assert.equal(anio.kind, "answer");
    if (anio.kind === "answer") assert.match(anio.verdict, /En el año: entraron/);
  });

  test("la frase descriptiva calza su clase: las remesas se sirven (B4959)", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "en");
    const r = answerBankQuestion(state, KEY_PRUEBA, "en", names, "how am I doing with the money I send home?", null as never, HOY_PRUEBA);
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.match(r.verdict, /Remittances|Remesas/);
      assert.doesNotMatch(r.verdict, /is not in your book/);
    }
  });

  test("la herencia comparativa: la hija se contesta del sujeto de la madre (B4755)", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
    const askF = (raw: string, convo?: never) =>
      answerBankQuestion(state, KEY_PRUEBA, "es", names, raw, ctx as never, HOY_PRUEBA, undefined, undefined, undefined, convo);
    const madre = askF("¿cómo voy con lo que mando a mi familia?");
    assert.equal(madre.kind, "answer");
    if (madre.kind !== "answer") return;
    assert.match(madre.verdict, /Con «Remesas»/);
    const marco = convoAfterFollowUp(state, KEY_PRUEBA, names, null, "¿cómo voy con lo que mando a mi familia?", HOY_PRUEBA, madre);
    const hija = askF("¿mandé más este año?", marco as never);
    assert.equal(hija.kind, "answer");
    if (hija.kind === "answer") {
      assert.equal(hija.family, "sintesis");
      assert.match(hija.verdict, /este año van \$/);
    }
  });

  test("la forma desnuda no es de esta puerta y la síntesis la sigue sirviendo", () => {
    const r = pregunta("¿cómo voy?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.match(r.verdict, /Este mes: entraron/);
  });

  test("el presupuesto se nombra presupuesto, por su categoría o por su nombre", () => {
    /* La escalera (2026-12-20): el sustantivo es
     * «presupuesto»; con categoría se nombra por
     * ella, se pregunte por el nombre que se
     * pregunte. La forma inglesa es la que esta
     * puerta sirve: la española la toma antes la
     * puerta de los presupuestos de la casa. */
    const state = libroPrueba();
    state.envelopes = [{
      id: "env-t", name: "Vacaciones", categoryId: "f-alimentos", totalMinor: 50000, currency: "USD",
      from: "2026-01-01", to: "2026-12-31", parts: [], state: "live",
    } as never];
    const names = makeNamer(state.structure, "en");
    const porNombre = answerBankQuestion(state, KEY_PRUEBA, "en", names, "how am I doing with Vacaciones?", null as never, HOY_PRUEBA);
    assert.equal(porNombre.kind, "answer");
    if (porNombre.kind === "answer") assert.match(porNombre.verdict, /^The budget for "Food" is live, with \$500\./);
    const sinCat = libroPrueba();
    sinCat.envelopes = [{
      id: "env-t", name: "Vacaciones", totalMinor: 50000, currency: "USD",
      from: "2026-01-01", to: "2026-12-31", parts: [], state: "live",
    } as never];
    const names2 = makeNamer(sinCat.structure, "en");
    const propio = answerBankQuestion(sinCat, KEY_PRUEBA, "en", names2, "how am I doing with Vacaciones?", null as never, HOY_PRUEBA);
    assert.equal(propio.kind, "answer");
    if (propio.kind === "answer") assert.match(propio.verdict, /^The "Vacaciones" budget is live, with \$500\./);
  });

  test("la cita nombra la fuente verdadera según la clase del sujeto y la cola", () => {
    /* La ley de la cita exacta (2026-12-20). */
    const casos: [string, string[]][] = [
      ["¿cómo voy con la Visa?", ["cobros.tarjetas"]],
      ["¿cómo voy con Carlos?", ["cobros.mideben"]],
      ["¿cómo voy con alimentos?", ["historial.stream"]],
      ["¿cómo voy con la universidad?", []],
      ["¿cómo voy hoy?", ["historial.stream"]],
      ["¿cómo voy este mes?", ["libros.lineas"]],
    ];
    for (const [q, fuente] of casos) {
      const r = pregunta(q);
      assert.equal(r.kind, "answer", q);
      if (r.kind === "answer") assert.deepEqual(r.source, fuente, q);
    }
  });
});
