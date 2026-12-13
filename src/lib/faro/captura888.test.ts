// Ola 888: el pulido de la nota del préstamo. La cerca de deícticos de la
// puerta de notas casaba subcadenas: «prestamo» lleva «esta» dentro
// (pr-esta-mo) y la rama que declara la ausencia de la línea citada se
// saltaba, sirviendo la lista general en el libro con notas. La cerca
// casa ahora palabras enteras (\b). El libro compartido se construye
// como en cadena-2026-12-12/verificacion-compartido/corredor-autoria.mjs:
// clon de seguimiento, firmas alternas, dos notas.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
// @ts-ignore
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-seguimiento.mjs";

type Res = { kind: string; family?: string; verdict?: string };

function libroCompartido() {
  const ledger = fixture();
  const lines = ledger.months[KEY].lines;
  let i = 0;
  for (const l of lines) {
    if (i % 2 === 1) { l.by = "otra"; l.byName = "La Otra Inventada"; }
    else { l.by = "dueno"; l.byName = "El Dueño Inventado"; }
    i++;
  }
  const conNota = lines.filter((l: { active?: boolean }) => l.active !== false).slice(0, 2);
  if (conNota[0]) conNota[0].note = "me lo pagó en efectivo";
  if (conNota[1]) { conNota[1].note = "compré lo del taller"; conNota[1].by = "otra"; conNota[1].byName = "La Otra Inventada"; }
  return ledger;
}

function askLibro(s: unknown, q: string): Res {
  const ctx = { ledger: s, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => new Date("2026-10-22T12:00:00.000Z") } as never;
  return answerBankQuestion(s as never, KEY, "es", makeNamer((s as { structure: never }).structure, "es"), q, ctx, TODAY, undefined, undefined, undefined) as Res;
}

describe("captura888 · la nota del préstamo declara su ausencia en el libro compartido", () => {
  it("las tres formas de la casa declaran la línea ausente, no la lista", () => {
    for (const q of ["¿Qué anoté en la nota del préstamo?", "Qué anoté en la nota del préstamo?", "¿Que anote en la nota del prestamo?"]) {
      const r = askLibro(libroCompartido(), q);
      assert.equal(r.family, "historia", q);
      assert.ok((r.verdict ?? "").includes("No tienes ninguna línea de «prestamo» este mes"), q + " => " + r.verdict);
    }
  });
  it("la misma ausencia se declara en el libro sin notas", () => {
    const r = askLibro(fixture(), "¿Qué anoté en la nota del préstamo?");
    assert.ok((r.verdict ?? "").includes("No tienes ninguna línea de «prestamo» este mes"), r.verdict);
  });
  it("otra palabra con «esta» dentro («fiesta») también declara su ausencia", () => {
    const r = askLibro(libroCompartido(), "¿Qué dice la nota de la fiesta?");
    assert.ok((r.verdict ?? "").includes("No tienes ninguna línea de «la fiesta» este mes"), r.verdict);
  });
  it("la cerca sigue viva: el deíctico entero («ese gasto») sirve la lista, no la ausencia", () => {
    const r = askLibro(libroCompartido(), "¿Qué puse en la nota de ese gasto?");
    assert.ok((r.verdict ?? "").startsWith("Tienes 2 notas este mes"), r.verdict);
  });
  it("la línea que existe sin nota sigue declarando su ausencia propia", () => {
    const r = askLibro(libroCompartido(), "¿Qué dice la nota del súper?");
    assert.ok((r.verdict ?? "").includes("no trae nota anotada"), r.verdict);
  });
});
