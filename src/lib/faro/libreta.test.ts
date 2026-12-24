import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2";
import { alPreguntar, aplicarTurno, sesionVacia, type SesionHilo } from "./libreta";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";

/* LA LIBRETA DEL HILO (Fase 4 de la ruta del estado dictado).
 * Las cadenas son las del libro de desarrollo de la Fase 2
 * (la especie, con nombres inventados), corridas con la
 * sesión aplicada turno a turno como la app la aplicará. */

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let convo: any = null, frame: any = null, r: any = null;
  let hilo: SesionHilo = sesionVacia();
  let minuto = 0;
  for (const raw of preguntas) {
    /* El motor lee la sesión como quedó del turno anterior;
     * el turno se aplica a la sesión después de responder. */
    r = answerBankQuestion(state, KEY_PRUEBA, lang, names, raw, ctx as any, HOY_PRUEBA, undefined, undefined, [], convo, frame, undefined, hilo);
    if (r.kind === "answer") { convo = r.convo ?? null; frame = r.frame ?? null; }
    hilo = aplicarTurno(hilo, raw, `2026-11-28T12:${String(minuto++).padStart(2, "0")}:00.000Z`, { respondido: r.kind === "answer" });
  }
  return r;
}

test("el acto y su pregunta: cuánto fue el préstamo dictado", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuanto fue"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$500"), r.verdict);
    assert.ok(r.verdict.includes("préstamo"), r.verdict);
  }
});

test("el acto y su pregunta: cuándo se lo di", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuando se lo di"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("martes"), r.verdict);
});

test("las devoluciones se suman de la pila: nada todavía", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuanto me a devuelto"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("nada"), r.verdict);
});

test("las devoluciones se suman de la pila: una devolución asentada", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "mi hermano me devolvio 200", "cuanto me a devuelto"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$200"), r.verdict);
    assert.ok(r.verdict.includes("$500"), r.verdict);
  }
});

test("la pregunta partida se completa y se pregunta por sí sola", () => {
  const r = cadena(["y en entradas", "cual fue mas alto"]);
  assert.equal(r.kind, "answer");
});

test("la cerca: sin sesión, la cascada queda como estaba", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto fue", ctx as any, HOY_PRUEBA);
  assert.equal(r.kind, "unknown");
});

test("la cerca: la pregunta del libro con ámbito no la roba el acto", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuanto gaste en total este mes"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(!r.verdict.includes("préstamo"), r.verdict);
});

test("la ley de edad: pasada la frontera, el acto ya no responde", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let hilo: SesionHilo = sesionVacia();
  hilo = aplicarTurno(hilo, "le preste 500 a mi hermano el martes", "2026-11-28T12:00:00.000Z");
  hilo = aplicarTurno(hilo, "cuanto fue", "2026-11-28T12:45:00.000Z");
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto fue", ctx as any, HOY_PRUEBA, undefined, undefined, [], null, null, undefined, hilo);
  assert.equal(r.kind, "unknown");
});

test("la edad se juzga al preguntar: tras 45 minutos la primera pregunta no toca el acto", () => {
  /* La sonda del Juez ❄️: sin el juicio al preguntar, la
   * primera pregunta tras el silencio se serviría del acto
   * una vez, porque aplicarTurno corre tras la respuesta.
   * Orden real del cableado: alPreguntar antes de
   * preguntar, aplicarTurno después de responder. */
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let hilo: SesionHilo = sesionVacia();
  hilo = aplicarTurno(hilo, "le preste 300 a mi hermano el martes", "2026-11-28T12:00:00.000Z");
  hilo = alPreguntar(hilo, "2026-11-28T12:45:00.000Z");
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto me ha devuelto", ctx as any, HOY_PRUEBA, undefined, undefined, [], null, null, undefined, hilo);
  assert.ok(!(r.kind === "answer" && r.verdict.includes("Del préstamo a tu hermano")), "con alPreguntar la sesión expirada no sirve el acto");
});

test("el eco en inglés no carga la preposición en el nombre", () => {
  /* La segunda sonda del Juez ❄️: «i lent 200 to my brother
   * on tuesday» daba «From the loan to your brother on from
   * tuesday». */
  const r = cadena(["i lent 200 to my brother on tuesday", "how much has he paid me back"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.match(r.verdict, /brother/, "el eco nombra al hermano");
    assert.doesNotMatch(r.verdict, /brother on\b/, "sin la preposición tragada");
  }
});
