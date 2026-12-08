/**
 * OLA 702 · LA RESPUESTA DEL RELATO (campo, Oscar 2026-12-07; la
 * sesión de Alvin): la pregunta del relato («¿De qué fue?», «¿De
 * cuánto fue?») no guardaba nada de la orden y la respuesta del
 * usuario entraba como turno fresco — la orden se perdía y la
 * respuesta podía caer en otra puerta. Las cercas: la sesión de
 * Alvin se asienta como INGRESO con su concepto y su monto; el
 * monto en palabra («setecientos») completa la orden; y lo que no
 * es la respuesta no se traga (una respuesta con dígitos no es un
 * concepto, y una casilla que no se oye no se inventa).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial, makeNamer } from "./defaults.ts";
import { parseRelato, parseRelatoRespuesta } from "./relato.ts";
import type { LedgerState } from "./types.ts";

const KEY = "2026-10";
const TODAY = "2026-10-22";

function book(): LedgerState {
  return createInitial("es");
}

describe("ola 702 · la respuesta del relato completa la orden", () => {
  it("la sesión de Alvin: el ingreso se asienta con el concepto dado", () => {
    const l = book();
    const names = makeNamer(l.structure, "es");
    const orden = "ayer me pagaron 11.700, agrégalo a mis ingresos";
    const r1 = parseRelato(l, KEY, "es", names, orden, TODAY);
    assert.equal(r1.kind, "ask");
    if (r1.kind !== "ask") return;
    assert.equal(r1.missing, "concepto");
    const r2 = parseRelatoRespuesta(l, KEY, "es", names, orden, r1.missing, "mi pago mensual", TODAY);
    assert.equal(r2.kind, "drafts");
    if (r2.kind !== "drafts") return;
    assert.equal(r2.drafts.length, 1);
    const d = r2.drafts[0];
    assert.equal(d.op, "ingreso");
    assert.equal(d.amountMinor, 1170000);
    assert.equal(d.concept, "Mi pago mensual");
    assert.equal(d.date, "2026-10-21");
  });

  it("el monto en palabra completa la orden («setecientos»)", () => {
    const l = book();
    const names = makeNamer(l.structure, "es");
    const r1 = parseRelato(l, KEY, "es", names, "pagué la luz", TODAY);
    assert.equal(r1.kind, "ask");
    if (r1.kind !== "ask") return;
    assert.equal(r1.missing, "monto");
    const r2 = parseRelatoRespuesta(l, KEY, "es", names, "pagué la luz", r1.missing, "setecientos", TODAY);
    assert.equal(r2.kind, "drafts");
    if (r2.kind !== "drafts") return;
    assert.equal(r2.drafts[0].op, "gasto");
    assert.equal(r2.drafts[0].amountMinor, 70000);
    assert.equal(r2.drafts[0].concept, "Luz");
    const r3 = parseRelatoRespuesta(l, KEY, "es", names, "pagué la luz", r1.missing, "700", TODAY);
    assert.equal(r3.kind, "drafts");
    if (r3.kind !== "drafts") return;
    assert.equal(r3.drafts[0].amountMinor, 70000);
  });

  it("lo que no es la respuesta no se traga", () => {
    const l = book();
    const names = makeNamer(l.structure, "es");
    // Una respuesta con dígitos no es un concepto.
    const c1 = parseRelatoRespuesta(l, KEY, "es", names, "ayer me pagaron 11.700", "concepto", "fueron 500", TODAY);
    assert.equal(c1.kind, "unknown");
    // Una casilla de monto que no se oye no se inventa.
    const c2 = parseRelatoRespuesta(l, KEY, "es", names, "pagué la luz", "monto", "de la tarjeta", TODAY);
    assert.equal(c2.kind, "unknown");
    // La respuesta vacía no completa nada.
    const c3 = parseRelatoRespuesta(l, KEY, "es", names, "pagué la luz", "monto", "  ", TODAY);
    assert.equal(c3.kind, "unknown");
  });
});
