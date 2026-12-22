/* LOS VENCIMIENTOS Y LAS FECHAS DE DEUDA (Paso 3, frente del
 * cubo 2, segundo corte, 2026-12-22): las formas de la familia
 * sobre libroPrueba entero, con hoy fijo 2026-11-28 y las
 * cifras a mano de su libro: la cuota del carro de $285 cae el
 * 28 (la de noviembre ya está pagada, así que la próxima es la
 * del 28 de diciembre), la de Alvin venció el 20 sin pagar, la
 * Visa vence el 15 de diciembre, y al préstamo del Banco
 * Nacional le quedan $6,015, que a $285 son 22 meses y su
 * última cuota cae el 28 de septiembre de 2028. Lo que ya se
 * servía (la agenda en su grafía, el calendario por el nombre)
 * no cambia de manos. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState } from "./types.ts";

function pregunta(state: LedgerState, q: string) {
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as never;
  return answerBankQuestion(state, "2026-11", "es", names, q, ctx, HOY_PRUEBA);
}

describe("vencimientos · el servicio de la familia", () => {
  test("la ventana en su grafía informal la sirve la agenda", () => {
    const r = pregunta(libroPrueba(), "q vence esta semana");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.equal(r.family, "agenda");
    const r2 = pregunta(libroPrueba(), "que se vence este mes");
    assert.equal(r2.kind, "answer");
    if (r2.kind === "answer") assert.equal(r2.family, "agenda");
  });
  test("la fecha del préstamo nombrado por su concepto: el carro, no el vencido", () => {
    const r = pregunta(libroPrueba(), "cuando vence lo del carro");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "deudas");
      assert.ok(r.verdict.includes("28 de diciembre de 2026"), r.verdict);
      assert.ok(r.verdict.includes("$285"), r.verdict);
      assert.ok(r.verdict.includes("Banco Nacional"), r.verdict);
    }
  });
  test("el fin derivado: 22 meses y la última cuota en septiembre de 2028", () => {
    const r = pregunta(libroPrueba(), "cuando se acaba el prestamo del banco nacional");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("22 meses"), r.verdict);
      assert.ok(r.verdict.includes("28 de septiembre de 2028"), r.verdict);
      assert.ok(r.verdict.includes("$6,015"), r.verdict);
    }
    const r2 = pregunta(libroPrueba(), "cuantos meses le quedan al prestamo del carro");
    assert.equal(r2.kind, "answer");
    if (r2.kind === "answer") assert.ok(r2.verdict.includes("22 meses"), r2.verdict);
  });
  test("el préstamo genérico sin resolver: la honesta con los días que sí hay", () => {
    const r = pregunta(libroPrueba(), "cuando tengo que pagar el prestamo personal");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("no trae un préstamo con ese nombre"), r.verdict);
      assert.ok(r.verdict.includes("Banco Nacional"), r.verdict);
      assert.ok(r.verdict.includes("Alvin"), r.verdict);
    }
  });
  test("el cierre del estado: ausente declarado, con el día de pago que sí se guarda", () => {
    const r = pregunta(libroPrueba(), "cuando cierra el estado de cuenta de la visa");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("no guarda el día de corte"), r.verdict);
      assert.ok(r.verdict.includes("15 de diciembre de 2026"), r.verdict);
    }
  });
  test("la suscripción que se acaba: sin fin guardado, con su próximo cobro", () => {
    const r = pregunta(libroPrueba(), "cuando se acaba netflix");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("no guarda cuándo se acaba"), r.verdict);
      assert.ok(r.verdict.includes("9 de diciembre de 2026"), r.verdict);
      assert.ok(r.verdict.includes("$17.99"), r.verdict);
    }
  });
  test("el último pago: su día y su monto, no el saldo", () => {
    const r = pregunta(libroPrueba(), "cuando fue el ultimo pago del prestamo del carro");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("28 de noviembre de 2026"), r.verdict);
      assert.ok(r.verdict.includes("$285"), r.verdict);
    }
  });
  test("lo que ya se servía no cambia de manos", () => {
    const r = pregunta(libroPrueba(), "cuando vence la visa");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.equal(r.family, "calendario");
    const r2 = pregunta(libroPrueba(), "que vence este mes");
    assert.equal(r2.kind, "answer");
    if (r2.kind === "answer") {
      assert.equal(r2.family, "agenda");
      assert.ok(r2.verdict.startsWith("En lo que queda del mes"), r2.verdict);
    }
  });
});
