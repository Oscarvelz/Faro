/* LOS TRES HUECOS NUEVOS DEL LIBRO ×10 (H8, H9, H10,
 * fallados por el comandante el 2026-12-24 sobre los
 * especímenes del Corredor):
 * H8 · la palabra-tema sola («plata») no recibe la síntesis
 *      del total: pregunta qué se quiere saber de ella.
 *      «¿cómo voy?» y «¿cuánto llevo?» sirven con su alcance
 *      declarado, como ya servían.
 * H9 · si lo mayor del periodo es lo sin categoría, se dice
 *      con su nombre propio y después se nombra la mayor
 *      categoría verdadera; ni se esconde ni se mete como
 *      categoría (ni en el desglose ni en el ranking).
 * H10 · el nombre repetido no se resuelve en silencio: las
 *      dos cifras, cada una con lo que la distingue. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";
import { upsertLine } from "./reducer";

function ask(state: unknown, raw: string, lang: "es" | "en" = "es") {
  const s = state as Parameters<typeof answerBankQuestion>[0];
  return answerBankQuestion(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), raw,
    { ledger: s, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` },
    HOY_PRUEBA, undefined, undefined, [], null, null, undefined, undefined);
}
const v = (r: ReturnType<typeof ask>) => (r.kind === "answer" ? r.verdict : r.kind);
const linea = (over: Record<string, unknown>) => ({
  seriesId: "x", monthKey: "2026-11", currency: "USD", active: true, note: "", categoryId: "", subId: "",
  recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "",
  aprBps: 0, balanceMinor: null, balanceCurrency: "USD", history: [], bookedOn: "2026-11-15", ...over,
}) as never;

describe("los tres huecos nuevos del libro ×10", () => {
  it("H8 · la palabra-tema sola pregunta, no sintetiza", () => {
    const s = libroPrueba();
    assert.match(v(ask(s, "plata")), /sola no me dice qué quieres saber/);
    assert.match(v(ask(s, "dinero")), /sola no me dice qué quieres saber/);
    assert.doesNotMatch(v(ask(s, "plata")), /En total tienes/);
  });
  it("H8 · las preguntas abiertas sirven con su alcance declarado", () => {
    const s = libroPrueba();
    assert.match(v(ask(s, "cómo voy")), /Este mes:/);
    assert.match(v(ask(s, "cuánto llevo")), /En este mes gastaste/);
    assert.match(v(ask(s, "queda plata")), /En total tienes/);
  });
  it("H9 · el desglose nombra lo sin categoría aparte y no lo cuenta como categoría", () => {
    let s = libroPrueba();
    s = upsertLine(s, linea({ id: "sc-1", kind: "expense-variable", concept: "Arreglo del techo", amountMinor: 150000 }));
    const r = v(ask(s, "en qué se me fue más este mes"));
    assert.match(r, /en 10 categorías/);
    assert.match(r, /Lo mayor del periodo es lo sin categoría: \$1,500, que no es una categoría/);
    assert.doesNotMatch(r, /categorías: {2}/);
  });
  it("H9 · el ranking: lo sin categoría primero con su nombre, y la mayor verdadera después", () => {
    let s = libroPrueba();
    s = upsertLine(s, linea({ id: "sc-1", kind: "expense-variable", concept: "Arreglo del techo", amountMinor: 150000 }));
    const r = v(ask(s, "cuál es mi categoría de mayor gasto este mes"));
    assert.match(r, /lo que más se lleva no es una categoría: es lo sin categoría, \$1,500/);
    assert.match(r, /La mayor categoría verdadera es Casa: \$1,085\.99/);
  });
  it("H10 · las dos «Transporte» se sirven con lo que las distingue", () => {
    const s0 = libroPrueba();
    const s1 = JSON.parse(JSON.stringify(s0)) as typeof s0;
    const casa = (s1.structure.categories as unknown as Array<{ id: string; subs: Array<Record<string, string>> }>).find((c) => c.id === "f-casa");
    casa?.subs.push({ id: "f.casa.transporte", nameKey: "transporte", customName: "Transporte" });
    (s1.months["2026-11"].lines as Array<Record<string, unknown>>).push({ id: "tr-casa", seriesId: "tr-casa", monthKey: "2026-11", kind: "expense-variable", concept: "Bus de la casa", amountMinor: 9900, currency: "USD", active: true, note: "", categoryId: "f-casa", subId: "f.casa.transporte", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", history: [], bookedOn: "2026-11-09" });
    const r = v(ask(s1, "cuánto gasté en transporte este mes"));
    assert.match(r, /hay 2 «Transporte» en tu libro/);
    assert.match(r, /\$99 en «Transporte» \(la subcategoría de Casa\)/);
    assert.match(r, /\$110 en «Transporte» \(de los gastos fijos\)/);
    assert.match(r, /en total \$209/);
  });
  it("H10 · sin homónimo con cifra, la pregunta sirve su cifra de siempre", () => {
    const s = libroPrueba();
    assert.match(v(ask(s, "cuánto gasté en transporte este mes")), /gastaste \$110 en Transporte \(2 gastos\)/);
    assert.match(v(ask(s, "cuánto gasté en comida este mes")), /\$80 en Comida \(2 gastos\)/);
  });
});
