import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summaryFor } from "./novedades.ts";

/* 1.3.533 · EL RESUMEN DEL TRAMO SIN GRANDES (fallo de Oscar): un tramo de
 * puras menores ya no calla — se presenta una vez, resumido en UN punto,
 * como el cambio de una versión a la otra. Con una grande dentro manda la
 * serie de grandes; sin nada nuevo, silencio. Los casos corren contra las
 * notas reales de novedades.ts. */

test("resumen · una sola menor: su título, en un punto, con su marco de versiones", () => {
  const s = summaryFor("1.3.526", "1.3.527");
  assert.ok(s, "hay resumen");
  assert.equal(s.title.es, "De la 1.3.526 a la 1.3.527");
  assert.equal(s.title.en, "From 1.3.526 to 1.3.527");
  assert.equal(s.point.es, "El saldo de una tarjeta, por su nombre.");
  assert.equal(s.point.en, "A card's balance, by its name.");
});

test("resumen · tres menores: los títulos de la más vieja a la más nueva, en un solo punto", () => {
  const s = summaryFor("1.3.524", "1.3.527");
  assert.ok(s, "hay resumen");
  assert.equal(s.point.es, "El Asesor responde lo que tu libro dice, y el Manual creció, La vigilancia vive al final de Central y se pliega y El saldo de una tarjeta, por su nombre.");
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
