// Ola 884: los restos de la verificación 883 (cacería 2026-12-12).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
// @ts-ignore
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-canon-a.mjs";

type Res = { kind: string; family?: string; verdict?: string };
function ask(q: string, libro?: unknown): Res {
  const s = (libro ?? fixture()) as never;
  const ctx = { ledger: s, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => new Date("2026-10-22T12:00:00.000Z") } as never;
  return answerBankQuestion(s, KEY, "es", makeNamer((s as { structure: never }).structure, "es"), q, ctx, TODAY, undefined, undefined, undefined) as Res;
}
function fu(q1: string, q2: string): Res {
  // El camino de la app: seguimiento primero; si calla, la cascada con
  // el convo vivo (la caja hace exactamente esto).
  const s = fixture() as never;
  const ctx = { ledger: s, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => new Date("2026-10-22T12:00:00.000Z") } as never;
  const nm = makeNamer((s as { structure: never }).structure, "es");
  const first = answerBankQuestion(s, KEY, "es", nm, q1, ctx, TODAY, undefined, undefined, undefined) as Res & { convo?: unknown; frame?: unknown };
  const seg = answerFollowUp(s, KEY, "es", nm, q2, ctx, TODAY, (first.frame ?? null) as never) as Res | null;
  if (seg && seg.kind === "answer") return seg;
  return answerBankQuestion(s, KEY, "es", nm, q2, ctx, TODAY, undefined, undefined, undefined, (first.convo ?? null) as never, (first.frame ?? null) as never) as Res;
}

describe("captura884 · los restos de la cadena", () => {
  it("la continuación tras su madre, por el seguimiento puro", () => {
    const r = fu("¿Cuánto me queda hoy?", "¿Y el mes pasado?");
    assert.equal(r.kind, "answer", JSON.stringify(r));
    const r2 = fu("¿Qué pagos tengo pendientes?", "¿Y cuánto falta en total?");
    assert.equal(r2.kind, "answer", JSON.stringify(r2));
  });
  it("el centro: deícticos, genéricos, nota atada y autoría", () => {
    assert.equal(ask("¿Cuántas veces pasó eso?").family, "frecuencia");
    assert.equal(ask("¿Qué pagos vuelven todos los meses?").family, "frecuencia");
    assert.equal(ask("¿Eso se repite?").family, "frecuencia");
    assert.equal(ask("Aquiéneslesdebo").family, "deudas");
    assert.equal(ask("¿Cuándo termina usted de pagar la tarjeta?").family, "deudas");
    assert.equal(ask("¿Cuánto debía del préstamo el mes pasado?").family, "deudas");
    assert.equal(ask("¿Cuánto deberé del préstamo en un año?").family, "deudas");
    assert.equal(ask("¿Cuál es el límite de mi tarjeta?").family, "deudas");
    assert.equal(ask("¿Qué tendría que cambiar para ahorrar 200 más al mes?").family, "sintesis");
  });
});
