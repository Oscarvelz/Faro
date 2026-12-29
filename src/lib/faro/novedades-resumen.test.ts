import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NEWS, cmpVersion, summaryFor } from "./novedades.ts";

/* 1.3.533 · EL RESUMEN DEL TRAMO SIN GRANDES (fallo de Oscar): un tramo de
 * puras menores ya no calla — se presenta una vez, como el cambio de una
 * versión a la otra. Con una grande dentro manda la serie de grandes;
 * sin nada nuevo, silencio. Los casos corren contra las notas reales de
 * novedades.ts.
 * ENMIENDA DE LA OLA DE NOVEDADES (2026-12-29): el resumen ya no funde
 * los títulos en UN punto — cada cambio lleva su línea propia
 * (summaryLinesFor), con su clase marcada cuando la nota la trae. Los
 * pins de la fusión («tres menores en un solo punto», el corte «y más
 * cambios menores», y la gramática de la coma de la frase fundida, la
 * 857) se re-fijan o se retiran aquí con su razón escrita: guardaban la
 * forma que la ola cura. */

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
  assert.deepEqual(s.points.es, ["Preguntar «¿Cuánto debo en la Visa?» ya no responde el total de todo: responde el saldo de esa tarjeta, el que su último corte dice."]);
  assert.deepEqual(s.points.en, ["Asking “How much do I owe on the Visa?” no longer answers the total of everything: it answers that card's balance, the one its latest statement gives."]);
});

test("resumen · redundancia cero: ningún tramo de una sola menor repite su título como línea (1.3.892)", () => {
  const norm = (x: string) => x.replace(/[.\s]+$/, "").toLowerCase();
  for (let i = 0; i + 1 < NEWS.length; i++) {
    const s = summaryFor(NEWS[i + 1].version, NEWS[i].version);
    if (!s) continue;
    for (const l of s.points.es) assert.notEqual(norm(l), norm(s.title.es), `ES ${NEWS[i].version}: la línea repite el título`);
    for (const l of s.points.en) assert.notEqual(norm(l), norm(s.title.en), `EN ${NEWS[i].version}: la línea repite el título`);
  }
  const s891 = summaryFor("1.3.890", "1.3.891");
  assert.ok(s891);
  assert.match(s891.points.es[0], /^Entrar al Asesor/);
});

test("resumen · tres menores: una línea por cambio, de la más vieja a la más nueva (ola de Novedades)", () => {
  const s = summaryFor("1.3.524", "1.3.527");
  assert.ok(s, "hay resumen");
  assert.deepEqual(s.points.es, [
    "El examen de conversaciones cazó cifras que no cuadraban con el libro y ya están curadas: el conteo de tarjetas cuenta solo las tuyas, la cuota de un préstamo ya no se confunde con una suscripción, y preguntar por un préstamo por su prestamista trae su cuota, lo pagado y lo que queda.",
    "La tarjeta «La vigilancia» ya no ocupa el espacio de arriba: vive al final de Central, debajo de tu lista.",
    "Preguntar «¿Cuánto debo en la Visa?» ya no responde el total de todo: responde el saldo de esa tarjeta, el que su último corte dice.",
  ]);
  assert.deepEqual(s.points.en, [
    "The conversation exam caught figures that did not match the book, and they are cured: the card count counts only yours, a loan payment is no longer confused with a subscription, and asking about a loan by its lender brings its payment, what you have paid and what is left.",
    "The “Watch” card no longer takes the space at the top: it lives at the end of Central, below your list.",
    "Asking “How much do I owe on the Visa?” no longer answers the total of everything: it answers that card's balance, the one its latest statement gives.",
  ]);
});

test("resumen · con una grande dentro, calla: manda la serie de grandes", () => {
  assert.equal(summaryFor("1.3.527", "1.3.533"), null);
  assert.equal(summaryFor("1.3.400", "1.3.533"), null);
});

test("resumen · sin nada nuevo, silencio", () => {
  assert.deepEqual(summaryFor("1.3.533", "1.3.533"), null);
});

test("resumen · un tramo largo: cinco líneas propias y una que cuenta las demás sin fundirlas (ola de Novedades)", () => {
  const s = summaryFor("1.3.472", "1.3.527");
  assert.ok(s, "hay resumen");
  assert.equal(s.points.es.length, 6, "cinco líneas de cambio y la del resto");
  assert.match(s.points.es[5], /cada uno con su línea en Ajustes, en Novedades\.$/, `cierre ES: ${s.points.es[5]}`);
  assert.match(s.points.en[5], /each with its own line in Settings/, `cierre EN: ${s.points.en[5]}`);
  assert.ok(!s.points.es.join(" ").includes("y más cambios menores"), "la frase fundida no vuelve");
});

test("resumen · el shell lo presenta cuando no hay grandes sin ver", () => {
  const shell = readFileSync(new URL("../../components/faro/shell.tsx", import.meta.url), "utf8");
  assert.match(shell, /summaryFor\(seen, FARO_VERSION\)/, "el shell consulta el resumen con la marca del aparato");
  assert.match(shell, /announcementsFor\(seen, FARO_VERSION\)/, "la serie de grandes sigue siendo la primera vía");
});

/* La prueba 857 («la coma no lleva mayúscula») se retiró con la ola de
 * Novedades (2026-12-29): guardaba la gramática de la frase FUNDIDA del
 * resumen, y esa frase ya no existe — cada cambio lleva su línea propia,
 * escrita por su autor, sin gramática de fusión que guardar. */

import { visibleNews } from "./novedades.ts";
test("858 · nadie hereda la historia", () => {
  // ENMIENDA 1.3.1000: el filtro comparaba versiones como texto; con el
  // parche de cuatro dígitos («1.3.1000») el texto ordena mal y la cerca
  // heredaba la historia que niega. Compara con la ley de la casa.
  assert.equal(visibleNews("1.3.857", "1.3.857").filter((n) => cmpVersion(n.version, "1.3.857") <= 0).length, 0);
  assert.ok(visibleNews(null).length >= 10);
});
