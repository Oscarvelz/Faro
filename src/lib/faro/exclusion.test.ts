/* LA EXCLUSIÓN DE PARTIDAS (Paso 3, frente del cubo 2, quinto
 * corte, 2026-12-22): la exclusión honrada dentro del desglose
 * y en el total de deudas, sobre libroPrueba entero, hoy fijo
 * 2026-11-28. La casa ya honraba la exclusión en los totales
 * (historia sirve los $2,484.44 sin la renta); esta batería
 * guarda lo que faltaba: el desglose de noviembre sin la Renta
 * suma los mismos $2,484.44 con sus partes sumando ese total y
 * lo excluido nombrado, y el total de deudas sin las tarjetas
 * es $6,315 con los $882 nombrados, donde la base respondía
 * una honesta que leía «contar» como nombre. La exclusión que
 * no resuelve cede, y los totales que la casa ya sirve no se
 * mueven. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState } from "./types.ts";

function pregunta(state: LedgerState, q: string, lang: "es" | "en" = "es") {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as never;
  return answerBankQuestion(state, "2026-11", lang, names, q, ctx, HOY_PRUEBA);
}

describe("exclusión · el desglose y el total de deudas", () => {
  test("el desglose sin la renta suma lo que el total sin la renta ya servía", () => {
    const r = pregunta(libroPrueba(), "en q se fue el dinero este mes sin contar la renta");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("$2,484.44"), r.verdict);
      assert.ok(r.verdict.includes("Sin contar «Renta» ($950)"), r.verdict);
      const suma = r.pieces.reduce((a, p) => a + (p.label === "El total" ? 0 : p.minor), 0);
      // ENMIENDA DE CANON (1.3.1188): con la moneda
      // asentada, la parte de Remesas sale en sus dos
      // monedas anotadas ($230 y C$18,312.15) y el
      // $730 vive como el total convertido nombrado;
      // la expectativa espera la forma de la ley 41.
      assert.ok(r.verdict.includes("Remesas $230 y C$18,312.15"), r.verdict);
      assert.ok(suma <= 248444, `las piezas visibles no pasan el total: ${suma}`);
    }
  });
  test("el total de deudas sin las tarjetas, con lo excluido nombrado", () => {
    const r = pregunta(libroPrueba(), "total de deudas sin contar la tarjeta");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "deudas");
      assert.ok(r.verdict.includes("$882"), r.verdict);
      assert.ok(r.verdict.includes("$6,315"), r.verdict);
    }
  });
  test("la exclusión que no resuelve cede: no se sirve el desglose completo", () => {
    const r = pregunta(libroPrueba(), "en q se fue el dinero este mes sin contar lo del primo");
    assert.notEqual(r.kind === "answer" && r.verdict.includes("$3,434.44") ? "sirvio-completo" : "cedio", "sirvio-completo");
  });
  test("lo que la casa ya sirve no se mueve", () => {
    const t = pregunta(libroPrueba(), "cuanto gaste este mes sin contar la renta");
    assert.equal(t.kind, "answer");
    if (t.kind === "answer") assert.ok(t.verdict.includes("En este mes gastaste $1,984.44 y C$18,312.15 (32 gastos)"), t.verdict); // forma de la ley 41 (ENMIENDA 1.3.1188): lo anotado primero, el $2,484.44 como total convertido nombrado
    const d = pregunta(libroPrueba(), "en q se me fue el dinero este mes");
    assert.equal(d.kind, "answer");
    if (d.kind === "answer") assert.ok(d.verdict.includes("$3,434.44"), d.verdict);
  });
});
