/**
 * FARO — ESCUDRIÑIO · FRENTE E: el título de Novedades (2026-12-04).
 * La tarjeta del tramo sin grandes decía arriba «Novedades · 1.3.546»
 * y su título grande repetía «De la 1.3.545 a la 1.3.546»: números
 * dos veces y ningún tema. La regla nueva: el título nombra de qué
 * tratan los cambios (una menor, su título; varias del mismo tema,
 * el nombre del tema; varias mezcladas, «Cambios menores» y el
 * punto las nombra), y la versión vive solo en el encabezado.
 * «De la X a la Y» queda prohibido como título en cualquier tramo.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NEWS, summaryFor } from "./novedades.ts";

const VERSION_IN_TITLE = /1\.3\.\d+|De la |From .* to /;

describe("escudriñio · frente E: el título nombra el tema", () => {
  it("una sola menor: el título es el tema de la nota, en los dos idiomas", () => {
    const s = summaryFor("1.3.526", "1.3.527");
    assert.ok(s);
    assert.equal(s.title.es, "El saldo de una tarjeta, por su nombre");
    assert.equal(s.title.en, "A card's balance, by its name");
  });

  it("varias menores mezcladas: el título es el tema común (cambios menores) y cada una lleva su línea (ola de Novedades)", () => {
    const s = summaryFor("1.3.524", "1.3.527");
    assert.ok(s);
    assert.equal(s.title.es, "Cambios menores");
    assert.equal(s.title.en, "Smaller changes");
    /* ENMIENDA DE LA OLA DE NOVEDADES (2026-12-29): el punto fundido
     * que nombraba los títulos murió; cada cambio se nombra en su
     * propia línea, con su primer punto verdadero. */
    assert.equal(s.points.es.length, 3);
    assert.match(s.points.es[2], /responde el saldo de esa tarjeta/);
  });

  it("ningún tramo de menores, corto o largo, lleva un número de versión en el título", () => {
    const spans: [string, string][] = [["1.3.526", "1.3.527"], ["1.3.524", "1.3.527"], ["1.3.472", "1.3.527"], ["1.3.580", "1.3.581"]];
    for (const [a, b] of spans) {
      const s = summaryFor(a, b);
      if (!s) continue;
      assert.doesNotMatch(s.title.es, VERSION_IN_TITLE, `título ES del tramo ${a}→${b}: ${s.title.es}`);
      assert.doesNotMatch(s.title.en, VERSION_IN_TITLE, `título EN del tramo ${a}→${b}: ${s.title.en}`);
    }
  });

  it("las notas grandes ya nacían con título de tema: ninguna lleva el tramo de versiones", () => {
    for (const n of NEWS.filter((x) => x.level === "grande").slice(0, 12)) {
      assert.doesNotMatch(n.title.es, VERSION_IN_TITLE, n.version);
      assert.doesNotMatch(n.title.en, VERSION_IN_TITLE, n.version);
    }
  });

  it("control: con una grande en el tramo el resumen sigue callando (manda la serie de grandes)", () => {
    assert.equal(summaryFor("1.3.527", "1.3.533"), null);
    assert.equal(summaryFor("1.3.610", "1.3.611"), null);
  });
});
