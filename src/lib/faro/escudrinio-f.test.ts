/**
 * FARO — ESCUDRIÑIO · FRENTE F: el espacio de probabilidades del
 * trato (2026-12-04). Los frentes C y D nacieron con repertorio
 * (el trato social, la edad); este banco mide la VARIEDAD REAL de
 * las superficies que quedaban con una sola redacción: el menú de
 * capacidades, la frontera de límites, el nombre del Asesor, el
 * nombre de la persona, la primera reparación del seguimiento y
 * el acuse de la caja. La regla: el dato no cambia, la forma sí —
 * ante la misma entrada, el índice de la sesión trae otra forma,
 * y ninguna forma se repite seguida.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp, type AskFrame, type BankResult, type ConvoFrame } from "./ask2.ts";
// @ts-ignore — el fixture es un módulo .mjs de la granja de bancos (regla50-familias); no forma parte del programa de tipos de la app.
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-seguimiento.mjs";
import { makeNamer } from "./defaults.ts";
import { whoamiLine } from "./personname.ts";
import { acuseLine } from "./acuse.ts";
import type { LedgerState } from "./types.ts";

const ledger = fixture() as unknown as LedgerState;
function ask(lang: "es" | "en", raw: string, callIndex: number): BankResult {
  const names = makeNamer(ledger.structure, lang);
  const c = { ledger, lang, today: TODAY, display: "USD" as const, makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
  return answerBankQuestion(ledger, KEY, lang, names, raw, c, TODAY, undefined, "completo", undefined, null, null, { callIndex });
}
const verdict = (r: BankResult) => (r.kind === "answer" || r.kind === "ask-back" ? (r as { verdict: string }).verdict : "");

function repair(lang: "es" | "en", callIndex: number): string {
  const names = makeNamer(ledger.structure, lang);
  const c = { ledger, lang, today: TODAY, display: "USD" as const, makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
  const self = { callIndex };
  const st: { frame: AskFrame | null; convo: ConvoFrame | null } = { frame: null, convo: null };
  const first = answerBankQuestion(ledger, KEY, lang, names, "Si ahorro el 10% de mi salario, ¿cuánto sería eso?", c, TODAY, undefined, "completo", undefined, null, null, self);
  if (first.kind === "answer") { st.frame = (first as { frame?: AskFrame }).frame ?? null; st.convo = first.convo ?? null; }
  const fu = answerFollowUp(ledger, KEY, lang, names, lang === "es" ? "¿Y Ana?" : "And Ana?", c, TODAY, st.frame, "completo");
  const r = fu ?? answerBankQuestion(ledger, KEY, lang, names, lang === "es" ? "¿Y Ana?" : "And Ana?", c, TODAY, undefined, "completo", undefined, st.convo, st.frame, self);
  return verdict(r);
}

describe("escudriñio · frente F: variedad real del trato", () => {
  it("capacidades: tres marcos distintos en la sesión, la cuenta exacta en todos, la lista intacta", () => {
    const vs = [0, 1, 2].map((i) => ask("es", "¿Qué puedes hacer?", i));
    const texts = vs.map(verdict);
    assert.equal(new Set(texts).size, 3, texts.join(" | "));
    for (const r of vs) {
      assert.match(verdict(r), /62/);
      assert.equal((r as { pieces: unknown[] }).pieces.length, (vs[0] as { pieces: unknown[] }).pieces.length);
    }
    const en = [0, 1, 2].map((i) => verdict(ask("en", "What can you do?", i)));
    assert.equal(new Set(en).size, 3);
  });

  it("límites: dos marcos distintos, la misma frontera (las piezas no cambian)", () => {
    const a = ask("es", "¿Qué no puedes hacer?", 0);
    const b = ask("es", "¿Qué no puedes hacer?", 1);
    assert.notEqual(verdict(a), verdict(b));
    assert.deepEqual((a as { pieces: unknown }).pieces, (b as { pieces: unknown }).pieces);
  });

  it("el nombre del Asesor: el dato fijo, dos formas — las dos abren con «Me llamo»", () => {
    const a = verdict(ask("es", "¿Cómo te llamas?", 0));
    const b = verdict(ask("es", "¿Cómo te llamas?", 1));
    assert.notEqual(a, b);
    assert.match(a, /^Me llamo Asesor/);
    assert.match(b, /^Me llamo Asesor/);
  });

  it("el nombre de la persona: tres formas, el nombre exacto en todas", () => {
    const forms = [0, 1, 2].map((i) => whoamiLine("es", "Oscar", i));
    assert.equal(new Set(forms).size, 3);
    for (const f of forms) assert.match(f ?? "", /Oscar/);
    const en = [0, 1, 2].map((i) => whoamiLine("en", "Oscar", i));
    assert.equal(new Set(en).size, 3);
  });

  it("la primera reparación: el índice par trae la forma canónica del Frente D; el impar, la segunda — las dos cortas y sin cita", () => {
    const a = repair("es", 0);
    assert.match(a, /^Ese cambio no logro aplicarlo tal como vino\./);
    const b = repair("es", 1);
    assert.notEqual(a, b);
    assert.match(b, /no lo puedo aplicar/);
    for (const t of [a, b]) {
      assert.doesNotMatch(t, /ahorro el 10%|«|»/);
      assert.ok(t.split(". ").length <= 3, t);
    }
    const en = repair("en", 1);
    assert.match(en, /can't apply that change the way it arrived/);
  });

  it("el acuse: «gracias» y la frustración tienen tres formas cada una; el «ok» sigue en silencio", () => {
    const g = [0, 1, 2].map((i) => acuseLine("gracias", "es", i));
    assert.equal(new Set(g).size, 3);
    assert.equal(g[0], "Con gusto.");
    const f = [0, 1, 2].map((i) => acuseLine("frustracion", "en", i));
    assert.equal(new Set(f).size, 3);
    assert.equal(acuseLine("ok", "es", 0), null);
  });

  it("sin repetición seguida: en cada superficie, dos índices seguidos nunca dan la misma forma", () => {
    const surfaces: [string, (i: number) => string][] = [
      ["capacidades", (i) => verdict(ask("es", "¿Qué puedes hacer?", i))],
      ["nombre-asesor", (i) => verdict(ask("es", "¿Cómo te llamas?", i))],
      ["whoami", (i) => whoamiLine("es", "Oscar", i) ?? ""],
      ["acuse", (i) => acuseLine("gracias", "es", i) ?? ""],
    ];
    for (const [name, fn] of surfaces) {
      for (let i = 0; i < 6; i++) assert.notEqual(fn(i), fn(i + 1), `${name} repite en ${i}`);
    }
  });
});
