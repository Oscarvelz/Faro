/* EL CONCEPTO SIN CLASE (Constructor, 2026-12-20).
 * Familias de sondas por patrón, una por trampa del
 * espécimen de Oscar («Muéstrame mis logros de este
 * año», que mide y no alimenta): la clase que no
 * existe se dice y se nombra lo cercano; la cola
 * temporal acota y no sustituye; el libro vacío
 * contesta vacío; el veredicto no es lista. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import { formaLogros } from "./logros.ts";

function pregunta(state: ReturnType<typeof libroPrueba>, q: string) {
  const names = makeNamer(state.structure, "es");
  return answerBankQuestion(state, KEY_PRUEBA, "es", names, q, null as never, HOY_PRUEBA);
}

describe("logros · la forma y sus controles", () => {
  const si = [
    "Muéstrame mis logros de este año",
    "mis logros de este año",
    "¿qué logros tengo?",
    "logros del año pasado",
    "mis logros",
    "show me my achievements this year",
    "logros de 2026",
  ];
  for (const q of si) test(`lee: ${q}`, () => assert.ok(formaLogros(q, HOY_PRUEBA) !== null));
  const no = [
    "metas alcanzadas este año",
    "sobres cerrados",
    "deudas saldadas",
    "¿cuántos logros tengo?",
    "lista de logros",
    "movimientos de este año",
    "¿cuánto gasté este año?",
  ];
  for (const q of no) test(`se abstiene: ${q}`, () => assert.equal(formaLogros(q, HOY_PRUEBA), null));
  test("la cota lee el año nombrado", () => {
    assert.equal(formaLogros("logros del año pasado", HOY_PRUEBA)?.anio, 2025);
    assert.equal(formaLogros("mis logros", HOY_PRUEBA)?.anio, null);
  });
  test("la cola desnuda sin «de» ata el año (la forma exacta de Oscar)", () => {
    assert.equal(formaLogros("Cuales son mis logros este año?", HOY_PRUEBA)?.anio, 2026);
    const r = pregunta(libroPrueba(), "Cuales son mis logros este año?");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "logros");
      assert.match(r.verdict, /presupuestos cerrados de 2026: 0/);
      assert.doesNotMatch(r.verdict, /movimientos de salida/);
      assert.ok(r.source.includes("logros.clases"), "la cita nombra su fuente verdadera");
      assert.ok(!r.source.includes("libros.lineas"), "la cita no hereda los libros del mes");
    }
  });
});

describe("logros · las cercas", () => {
  test("trampa 1 y 2: no cae en los movimientos del año y nombra lo cercano", () => {
    const r = pregunta(libroPrueba(), "Muéstrame mis logros de este año");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "logros");
      assert.match(r.verdict, /no es una clase de tu libro/);
      assert.match(r.verdict, /presupuestos cerrados de 2026: 0/);
      assert.doesNotMatch(r.verdict, /movimientos de salida/);
    }
  });

  test("el sobre cerrado del año se cuenta con su total", () => {
    const state = libroPrueba();
    state.envelopes = [{
      id: "env-t", name: "Vacaciones", totalMinor: 50000, currency: "USD",
      from: "2026-01-01", to: "2026-12-31", parts: [], state: "closed",
      close: { closedAt: "2026-11-02", totalMinor: 50000, spentMinor: 48000, parts: [] },
    } as never];
    const r = pregunta(state, "Muéstrame mis logros de este año");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.match(r.verdict, /presupuestos cerrados de 2026: 1, por \$500/);
    const r2 = pregunta(state, "logros del año pasado");
    assert.equal(r2.kind, "answer");
    if (r2.kind === "answer") assert.match(r2.verdict, /presupuestos cerrados de 2025: 0/);
  });

  test("trampa 3: el libro vacío contesta vacío, sin una cifra ajena", () => {
    const state = libroPrueba() as ReturnType<typeof libroPrueba> & { loans?: unknown[]; lent?: unknown[]; cards?: unknown[] };
    state.months = {};
    state.loans = [];
    state.lent = [];
    state.cards = [];
    state.envelopes = [];
    const r = pregunta(state, "Muéstrame mis logros de este año");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.match(r.verdict, /tu libro está vacío/);
      assert.doesNotMatch(r.verdict, /\$/);
    }
  });

  test("trampa 4: el veredicto no trae piezas de movimientos", () => {
    const r = pregunta(libroPrueba(), "Muéstrame mis logros de este año");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.equal(r.pieces.length, 0);
  });
});
