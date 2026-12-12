// Ola 885: la persona ausente, entera (restos del eje 5 del acta).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
// @ts-ignore
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-canon-a.mjs";

type Res = { kind: string; family?: string; verdict?: string };
function ask(q: string): Res {
  const s = fixture() as never;
  const ctx = { ledger: s, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => new Date("2026-10-22T12:00:00.000Z") } as never;
  return answerBankQuestion(s, KEY, "es", makeNamer((s as { structure: never }).structure, "es"), q, ctx, TODAY, undefined, undefined, undefined) as Res;
}

describe("captura885 · la nota se ata a su línea y la del plan cede", () => {
  it("la nota pedida por su línea va a historia; la nota-calificación sigue en el plan", () => {
    assert.equal(ask("¿Qué nota dejé en el pago de la luz?").family, "historia");
    assert.equal(ask("¿Qué nota dejé?").family, "historia");
    assert.equal(ask("¿Qué nota me pones?").family, "sintesis");
  });
});

describe("captura885 · los cuatro restos de la verificación de la 884", () => {
  it("prestarle oye la forma reparada (prestar) en todos los estados", () => {
    assert.equal(ask("¿Es buena idea prestarle a Carlos?").family, "sintesis");
    assert.equal(ask("¿Puedo prestarle a Carlos?").family, "sintesis");
  });
  it("la autoría por autora oye «qué pagos anotó» en su forma reparada", () => {
    const r = ask("¿Qué pagos anotó La Otra Inventada?");
    assert.equal(r.family, "identidad");
  });
  it("la continuación «cuántos fueron en total» se sirve por el camino de la app", () => {
    const s = fixture() as never;
    const ctx = { ledger: s, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => new Date("2026-10-22T12:00:00.000Z") } as never;
    const nm = makeNamer((s as { structure: never }).structure, "es");
    const fu = (previa: string, q: string): Res => {
      const r1 = answerBankQuestion(s, KEY, "es", nm, previa, ctx, TODAY, undefined, undefined, undefined) as Res & { convo?: unknown; frame?: unknown };
      const up = answerFollowUp(s, KEY, "es", nm, q, ctx, TODAY, r1.convo as never, r1.frame as never, undefined) as Res | null;
      if (up) return up;
      return answerBankQuestion(s, KEY, "es", nm, q, ctx, TODAY, undefined, undefined, undefined, r1.convo as never, r1.frame as never) as Res;
    };
    assert.equal(fu("¿Cuántos gastos tuve?", "¿Y cuántos fueron en total?").family, "historia");
  });
});

describe("captura885 · la persona ausente se declara en todas sus formas", () => {
  it("las tres formas del acta y sus vecinas", () => {
    for (const q of [
      "¿Sigue vivo el préstamo del Primo?",
      "Sin contar el cobro del Primo, ¿qué pago viene?",
      "¿Cuándo le devuelve el Primo su dinero?",
      "¿Está vivo el préstamo del Primo?",
      "¿Qué pago viene del Primo?",
    ]) {
      const r = ask(q);
      assert.equal(r.family, "identidad", q + " => " + JSON.stringify(r));
      assert.ok((r.verdict ?? "").includes("no está en tu libro"), q);
    }
  });
});
