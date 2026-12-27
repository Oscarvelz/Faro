// La ronda del medio nombrado (familia del hallazgo grave de
// la 1041; construida y medida en copia el 2026-12-26,
// aterrizada en Canon con la 1.3.1092). Textos sintéticos.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { makeNamer } from "./defaults.ts";
import { libroPrueba, KEY_PRUEBA, HOY_PRUEBA } from "./libro-prueba.ts";
import { parseRelato } from "./relato.ts";

type Draft = { op?: string; concept?: string; categoryId?: string };
const draftsOf = (texto: string, lang: "es" | "en"): Draft[] => {
  const l = libroPrueba();
  const r = parseRelato(l, KEY_PRUEBA, lang, makeNamer(l.structure, lang), texto, HOY_PRUEBA) as { drafts?: Draft[] };
  return r.drafts ?? [];
};

describe("ronda-medio", () => {
  it("el medio en gerundio no vuelve abono el gasto", () => {
    for (const [t, lang] of [["pagué 40 de uber usando la visa", "es"], ["paid 40 for uber using my visa", "en"]] as const) {
      const d = draftsOf(t, lang);
      assert.equal(d[0]?.op, "gasto", t);
      assert.equal(d[0]?.concept, "Uber", t);
    }
  });
  it("el modificador a tres palabras no aleja la marca", () => {
    for (const [t, lang] of [["pagué 40 de uber con mi nueva visa", "es"], ["paid 40 for uber with my new visa", "en"]] as const) {
      const d = draftsOf(t, lang);
      assert.equal(d[0]?.op, "gasto", t);
      assert.equal(d[0]?.concept, "Uber", t);
    }
  });
  it("el medio al frente y por últimos 4 archiva el concepto limpio", () => {
    const a = draftsOf("con la visa pagué 40 de uber", "es");
    assert.equal(a[0]?.op, "gasto");
    assert.equal(a[0]?.concept, "Uber");
    assert.equal(a[0]?.categoryId, "");
    const b = draftsOf("pagué 40 de uber con la 1234", "es");
    assert.equal(b[0]?.op, "gasto");
    assert.equal(b[0]?.concept, "Uber");
  });
  it("las contraformas siguen siendo abono", () => {
    for (const t of ["pagué 40 de la visa", "le pagué 40 a la visa", "deposité 200 a la tarjeta visa"]) {
      const d = draftsOf(t, "es");
      assert.equal(d[0]?.op, "abono", t);
    }
  });
});
