/* CORTE 4 DEL FRENTE DE LOS LIBROS · EL RESTO DE LA MONEDA
 * (2026-12-24, estudio en ESTUDIO-CORTE-4.md):
 * la moneda nombrada en el dictado manda (palabra, código o
 * signo, antes o después — fallos 34, 35 y 36); la tasa dada
 * no se asienta como monto (fallos 37 y 38); y el mínimo y el
 * límite de una tarjeta se sirven en la moneda de la tarjeta,
 * en su cifra (fallos 39 y 41). «250 pesos» asienta en
 * córdobas por la ley de captura de Oscar (2026-11-20): su
 * divergencia con el adversario espera la palabra de las
 * sillas y aquí se fija la lectura vigente, no la otra. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";
import { parseRelato } from "./relato";

function libro(vista: "USD" | "NIO") {
  const s = libroPrueba();
  s.settings.display = vista;
  return s;
}
function dicta(state: ReturnType<typeof libroPrueba>, raw: string) {
  return parseRelato(state, KEY_PRUEBA, "es", makeNamer(state.structure, "es"), raw, HOY_PRUEBA);
}
function ask(state: ReturnType<typeof libroPrueba>, raw: string, vista: "USD" | "NIO") {
  return answerBankQuestion(state, KEY_PRUEBA, "es", makeNamer(state.structure, "es"), raw,
    { ledger: state, lang: "es", today: HOY_PRUEBA, display: vista, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` },
    HOY_PRUEBA, undefined, undefined, [], null, null, undefined, undefined);
}
const v = (r: ReturnType<typeof ask>) => (r.kind === "answer" ? r.verdict : r.kind);

describe("corte 4 · el resto de la moneda", () => {
  it("la moneda nombrada en el dictado manda sobre la corriente del libro", () => {
    const s = libro("NIO");
    for (const [raw, cur] of [
      ["gasté 25 dólar en comida", "USD"], ["gasté USD 5 en comida", "USD"],
      ["gasté $ 75 en comida", "USD"], ["gasté 60$ en comida", "USD"],
      ["gasté 20 verdes en comida", "USD"], ["gasté 100 bucks en comida", "USD"],
      ["gasté 500 cords en comida", "NIO"], ["gasté 100 dólares en comida", "USD"],
      ["gasté 100 córdobas en comida", "NIO"], ["gasté 100 en comida", "NIO"],
    ] as const) {
      const r = dicta(s, raw);
      assert.equal(r.kind, "drafts", raw);
      if (r.kind === "drafts") assert.equal(r.drafts[0].currency, cur, raw);
    }
    const u = libro("USD");
    const r = dicta(u, "gasté 300 NIO en comida");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].currency, "NIO");
    const r2 = dicta(u, "gasté 500 cords en comida");
    assert.equal(r2.kind, "drafts");
    if (r2.kind === "drafts") assert.equal(r2.drafts[0].currency, "NIO");
  });
  it("la tasa dada no se asienta como monto", () => {
    const s = libro("NIO");
    for (const raw of [
      "anotá tasa 36.70 y gasté 100 en comida",
      "con el cambio a 36.70 gasté 100 en comida",
      "gasté 50 dólares en comida, el cambio está a 36.70",
      "pagué 200 de luz a 36.70 el cambio",
    ]) {
      const r = dicta(s, raw);
      assert.equal(r.kind, "drafts", raw);
      if (r.kind === "drafts") assert.equal(r.drafts.length, 1, raw);
    }
    const control = dicta(s, "gasté 36.70 en comida");
    assert.equal(control.kind, "drafts");
    if (control.kind === "drafts") assert.equal(control.drafts[0].amountMinor, 3670);
  });
  it("el mínimo y el límite se sirven en la moneda de la tarjeta", () => {
    const s = libro("NIO");
    assert.match(v(ask(s, "cuál es el pago mínimo de la visa", "NIO")), /es \$25 y vence/);
    assert.match(v(ask(s, "cuál es el límite de la visa", "NIO")), /es \$2,000: debes \$645 y te quedan \$1,355/);
    assert.match(v(ask(s, "cuánto debo en la visa", "NIO")), /debes \$645/);
  });
  it("«pesos» al asentar sigue en córdobas (ley de captura vigente, divergencia declarada)", () => {
    const s = libro("USD");
    const r = dicta(s, "gasté 250 pesos en comida");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].currency, "NIO");
  });
});
