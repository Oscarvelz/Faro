import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NEWS, cmpVersion, summaryFor } from "./novedades.ts";

/* 1.3.533 · EL RESUMEN DEL TRAMO SIN GRANDES (fallo de Oscar): un tramo de
 * puras menores ya no calla — se presenta una vez, resumido en UN punto,
 * como el cambio de una versión a la otra. Con una grande dentro manda la
 * serie de grandes; sin nada nuevo, silencio. Los casos corren contra las
 * notas reales de novedades.ts. */

test("resumen · una sola menor: el título es el tema de la nota, no el tramo de versiones (Frente E: «De la X a la Y» prohibido como título; la versión vive solo en el encabezado)", () => {
  const s = summaryFor("1.3.526", "1.3.527");
  assert.ok(s, "hay resumen");
  assert.equal(s.title.es, "El saldo de una tarjeta, por su nombre");
  assert.equal(s.title.en, "A card's balance, by its name");
  /* ENMIENDA 1.3.892 (fallo de Oscar, 2026-12-14, ley de envoltorio:
   * redundancia cero): esta cerca clavaba el punto igual al título
   * («El saldo de una tarjeta, por su nombre.» bajo el mismo título),
   * y en su teléfono la 891 se leyó «La app corre más ligera» arriba
   * y abajo. El punto de un tramo de una sola menor es el primer
   * punto verdadero de la nota. */
  assert.equal(s.point.es, "Preguntar «¿Cuánto debo en la Visa?» ya no responde el total de todo: responde el saldo de esa tarjeta, el que su último corte dice.");
  assert.equal(s.point.en, "Asking “How much do I owe on the Visa?” no longer answers the total of everything: it answers that card's balance, the one its latest statement gives.");
});

test("resumen · redundancia cero: ningún tramo de una sola menor repite su título como punto (1.3.892)", () => {
  const norm = (x: string) => x.replace(/[.\s]+$/, "").toLowerCase();
  for (let i = 0; i + 1 < NEWS.length; i++) {
    const s = summaryFor(NEWS[i + 1].version, NEWS[i].version);
    if (!s) continue;
    assert.notEqual(norm(s.point.es), norm(s.title.es), `ES ${NEWS[i].version}: el punto repite el título`);
    assert.notEqual(norm(s.point.en), norm(s.title.en), `EN ${NEWS[i].version}: el punto repite el título`);
  }
  const s891 = summaryFor("1.3.890", "1.3.891");
  assert.ok(s891);
  assert.match(s891.point.es, /^Entrar al Asesor/);
});

test("resumen · tres menores: los títulos de la más vieja a la más nueva, en un solo punto", () => {
  const s = summaryFor("1.3.524", "1.3.527");
  assert.ok(s, "hay resumen");
  assert.equal(s.point.es, "El Asesor responde lo que tu libro dice, y el Manual creció, la vigilancia vive al final de Central y se pliega y el saldo de una tarjeta, por su nombre.");
  assert.equal(s.point.en, "The Advisor answers what your book says, and the Manual grew, The watch lives at the end of Central and folds and A card's balance, by its name.");
});

test("resumen · con una grande dentro, calla: manda la serie de grandes", () => {
  assert.equal(summaryFor("1.3.527", "1.3.533"), null);
  assert.equal(summaryFor("1.3.400", "1.3.533"), null);
});

test("resumen · sin nada nuevo, silencio", () => {
  assert.deepEqual(summaryFor("1.3.533", "1.3.533"), null);
});

test("resumen · un tramo largo de menores se corta con «y más cambios menores»", () => {
  const s = summaryFor("1.3.472", "1.3.527");
  assert.ok(s, "hay resumen");
  assert.ok(s.point.es.endsWith("y más cambios menores."), `cierre ES: ${s.point.es}`);
  assert.ok(s.point.en.endsWith("and more smaller changes."), `cierre EN: ${s.point.en}`);
});

test("resumen · el shell lo presenta cuando no hay grandes sin ver", () => {
  const shell = readFileSync(new URL("../../components/faro/shell.tsx", import.meta.url), "utf8");
  assert.match(shell, /summaryFor\(seen, FARO_VERSION\)/, "el shell consulta el resumen con la marca del aparato");
  assert.match(shell, /announcementsFor\(seen, FARO_VERSION\)/, "la serie de grandes sigue siendo la primera vía");
});

test("857 · la coma no lleva mayúscula", () => {
  const s = summaryFor("1.3.849", "1.3.855");
  if (s) {
    assert.ok(!/, [A-ZÁÉÍÓÚÑ]/.test(s.point.es.replace(/, (Faro|Expediente|Tron|Ritmo|Completo|Central|Asesor|Bitácora|Manual|Novedades|Excel|PDF)/g, ", x")), s.point.es);
  }
});

import { visibleNews } from "./novedades.ts";
test("858 · nadie hereda la historia", () => {
  // ENMIENDA 1.3.1000: el filtro comparaba versiones como texto; con el
  // parche de cuatro dígitos («1.3.1000») el texto ordena mal y la cerca
  // heredaba la historia que niega. Compara con la ley de la casa.
  assert.equal(visibleNews("1.3.857", "1.3.857").filter((n) => cmpVersion(n.version, "1.3.857") <= 0).length, 0);
  assert.ok(visibleNews(null).length >= 10);
});
