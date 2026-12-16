// Ola 895: las preguntas de lugar de Oscar en su teléfono.
// «¿Dónde reinicio mi libro?» no tenía puerta: la cascada callaba
// y el oído del teléfono contestaba la pregunta canónica de la
// familia faro-mismo, cambiándole la pregunta a la persona. La
// cura es de la tabla cerrada de tareas (casaHowTo72): el libro
// no se reinicia (verdad negativa con su puerta verdadera) y la
// Papelera dice su casa. Controles: el cero de las tarjetas no
// es el del libro; borrar una línea no es borrar el libro; el
// dinero no se mueve.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
// @ts-ignore
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-canon-a.mjs";

type Res = { kind: string; family?: string; verdict?: string };
function ask(q: string, lang: "es" | "en" = "es"): Res {
  const s = fixture() as never;
  const ctx = { ledger: s, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => new Date("2026-10-22T12:00:00.000Z") } as never;
  return answerBankQuestion(s, KEY, lang, makeNamer((s as { structure: never }).structure, lang), q, ctx, TODAY, undefined, undefined, undefined) as Res;
}

describe("captura895 · el libro no se reinicia, y su puerta verdadera se nombra", () => {
  it("las formas del reinicio caen en faro-mismo con la verdad negativa", () => {
    for (const q of ["¿Dónde reinicio mi libro?", "¿Dónde puedo reiniciar mi libro?", "¿Cómo reinicio mi libro?", "¿Dónde borro mi libro?", "¿Cómo empiezo de cero?", "¿Dónde se reinicia el libro?"]) {
      const r = ask(q);
      assert.equal(r.family, "faro-mismo", q);
      assert.ok((r.verdict ?? "").includes("no tiene botón de reinicio"), q);
      assert.ok((r.verdict ?? "").includes("Eliminar cuenta"), q);
    }
    const en = ask("Where do I reset my book?", "en");
    assert.equal(en.family, "faro-mismo");
    assert.ok((en.verdict ?? "").includes("no reset button"));
    assert.ok((en.verdict ?? "").includes("Delete account"));
  });

  it("la papelera dice su casa", () => {
    const r = ask("¿Dónde está la papelera?");
    assert.equal(r.family, "faro-mismo");
    assert.ok((r.verdict ?? "").includes("La Papelera vive en Ajustes"));
    const en = ask("Where is the trash?", "en");
    assert.equal(en.family, "faro-mismo");
    assert.ok((en.verdict ?? "").includes("Trash") && (en.verdict ?? "").includes("Settings"), en.verdict);
  });

  it("controles: el cero de las tarjetas no es el del libro, ni borrar una línea es borrar el libro", () => {
    const cards = ask("¿Cómo empiezo de cero con las tarjetas?");
    assert.ok(!(cards.verdict ?? "").includes("no tiene botón de reinicio"), cards.verdict);
    const line = ask("¿Cómo borro una línea?");
    assert.ok(!(line.verdict ?? "").includes("Eliminar cuenta"), line.verdict);
  });

  it("controles: el dinero y las puertas vecinas no se mueven", () => {
    assert.notEqual(ask("¿Cuánto tengo en mi libro?").family, "faro-mismo");
    assert.equal(ask("¿Dónde cambio el idioma?").family, "faro-mismo");
    assert.ok((ask("¿Dónde cambio el idioma?").verdict ?? "").includes("El idioma vive en Ajustes"));
    assert.notEqual(ask("¿Quién me debe más?").family, "faro-mismo");
  });
});
