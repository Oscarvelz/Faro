/**
 * FARO — ESCUDRIÑIO · FRENTE D: los seguimientos (2026-12-04).
 * La plantilla de fallo citaba la pregunta anterior entera y
 * recitaba el catálogo de ejes: larga y oscura. Y dos parámetros
 * de la pregunta anterior no eran ejes: el porcentaje (o el monto
 * de la condición) y la selección (el mayor, el menor). Este banco
 * fija las cadenas del plan, la plantilla corta en los dos
 * idiomas, y los controles: el mismo valor no es cambio, y el eje
 * de período de siempre sigue intacto.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp, type AskFrame, type BankResult, type ConvoFrame } from "./ask2.ts";
// @ts-ignore — el fixture es un módulo .mjs de la granja de bancos (regla50-familias); no forma parte del programa de tipos de la app.
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-seguimiento.mjs";
import { makeNamer } from "./defaults.ts";
import type { LedgerState } from "./types.ts";

const ledger = fixture() as unknown as LedgerState;
type St = { frame: AskFrame | null; convo: ConvoFrame | null };
function turno(st: St, lang: "es" | "en", raw: string): BankResult {
  const names = makeNamer(ledger.structure, lang);
  const c = { ledger, lang, today: TODAY, display: "USD" as const, makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
  const fu = answerFollowUp(ledger, KEY, lang, names, raw, c, TODAY, st.frame, "completo");
  const r = fu ?? answerBankQuestion(ledger, KEY, lang, names, raw, c, TODAY, undefined, "completo", undefined, st.convo, st.frame);
  if (r.kind === "answer") {
    st.frame = (r as { frame?: AskFrame }).frame ?? null;
    st.convo = fu ? convoAfterFollowUp(ledger, KEY, names, st.convo, raw, TODAY, r) : (r.convo ?? null);
  }
  return r;
}
function cadena(lang: "es" | "en", frases: string[]): BankResult[] {
  const st: St = { frame: null, convo: null };
  return frases.map((f) => turno(st, lang, f));
}
const verdict = (r: BankResult) => (r.kind === "answer" || r.kind === "ask-back" ? (r as { verdict: string }).verdict : "");

describe("escudriñio · frente D: el eje del porcentaje y el monto", () => {
  it("«¿Y el 20%?» tras el 10% del salario: recalcula y responde SOLO el resultado, sin anunciar el ajuste", () => {
    const [, r] = cadena("es", ["Si ahorro el 10% de mi salario, ¿cuánto sería eso?", "¿Y el 20%?"]);
    assert.equal(r.kind, "answer");
    assert.equal((r as { family: string }).family, "hipotetico");
    assert.match(verdict(r), /\$300(?!\d|\.\d|,\d{3})/);
    assert.equal((r as { note: string | null }).note, null);
  });
  it("EN: «And 20%?» — the same axis", () => {
    const [, r] = cadena("en", ["If I save 10% of my salary, how much would that be?", "And 20%?"]);
    assert.equal((r as { family: string }).family, "hipotetico");
    assert.match(verdict(r), /\$300(?!\d|\.\d|,\d{3})/);
  });
  it("el monto de la condición: «¿Y $200?» tras «¿Puedo gastar $100 en zapatos?»", () => {
    const [, r] = cadena("es", ["¿Puedo gastar $100 en zapatos?", "¿Y $200?"]);
    assert.equal((r as { family: string }).family, "factibilidad");
    /* ENMIENDA 18 (2026-12-25): el clavo era $90.01 contra la
     * aritmética vieja, que no restaba lo programado; este
     * libro trae la Visa con mínimo de $25 que vence el 28 y
     * no está anotado, así que la cuenta que manda deja
     * $65.01 tras el gasto de $200. */
    assert.match(verdict(r), /\$65\.01/);
  });
  it("control: nombrar el MISMO porcentaje no es cambio — cae en la reparación corta, no en un eco falso", () => {
    const [, r] = cadena("es", ["Si ahorro el 10% de mi salario, ¿cuánto sería eso?", "¿Y el 10%?"]);
    assert.equal((r as { family: string }).family, "porque");
    assert.match(verdict(r), /no logro aplicarlo/);
  });
});

describe("escudriñio · frente D: el eje de selección", () => {
  it("«¿Y el menor?» tras el gasto más fuerte: sirve el menor, solo el resultado", () => {
    const [, r] = cadena("es", ["¿Cuál es mi gasto más fuerte?", "¿Y el menor?"]);
    assert.equal((r as { family: string }).family, "extremos");
    assert.match(verdict(r), /\$49\.99/);
    assert.equal((r as { note: string | null }).note, null);
  });
  it("EN: «And the smallest?» — the same axis", () => {
    const [, r] = cadena("en", ["What is my biggest expense?", "And the smallest?"]);
    assert.equal((r as { family: string }).family, "extremos");
    assert.match(verdict(r), /\$49\.99/);
  });
  it("y al revés: «¿Y el más fuerte?» tras el menor", () => {
    const [, r] = cadena("es", ["¿Cuál es mi gasto menor?", "¿Y el más fuerte?"]);
    assert.equal((r as { family: string }).family, "extremos");
    assert.match(verdict(r), /\$450(?!\d|\.\d|,\d{3})/);
  });
});

describe("escudriñio · frente D: la plantilla corta de fallo", () => {
  it("dos líneas, sin citar la pregunta anterior y sin recitar el catálogo de ejes", () => {
    const [, r] = cadena("es", ["¿Cuánto gasté este mes?", "¿Y Ana?"]);
    assert.equal((r as { family: string }).family, "porque");
    const v = verdict(r);
    assert.match(v, /^Ese cambio no logro aplicarlo tal como vino\. Dime qué cambia: el mes, el concepto o el monto, y lo recalculo\.$/);
    assert.doesNotMatch(v, /gasté este mes|Los ejes que sí puedo cambiar/);
  });
  it("EN: the short template serves in English too (la reparación oye «and»)", () => {
    const [, r] = cadena("en", ["How much did I spend this month?", "And Ana?"]);
    assert.equal((r as { family: string }).family, "porque");
    assert.match(verdict(r), /^I can't apply that change as it came\./);
  });
  it("la segunda reparación conserva su salida: el conteo y la puerta, también sin cita", () => {
    const [, , r] = cadena("es", ["¿Cuánto gasté este mes?", "¿Y Ana?", "¿Y Ana?"]);
    assert.match(verdict(r), /Llevamos 2 intentos/);
    assert.match(verdict(r), /camino seguro/);
    assert.doesNotMatch(verdict(r), /gasté este mes/);
    assert.equal(((r as { actions?: unknown[] }).actions ?? []).length, 1);
  });
  it("control: el eje de período de siempre sigue aplicando («¿Y el mes pasado?»)", () => {
    const [, r] = cadena("es", ["¿Cuánto gasté este mes?", "¿Y el mes pasado?"]);
    assert.equal((r as { family: string }).family, "historia");
    assert.match(verdict(r), /\$900(?!\d|\.\d|,\d{3})/);
  });
});
