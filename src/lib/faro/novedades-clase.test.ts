// @ts-nocheck
/* LA OLA DE NOVEDADES (fallo de Oscar del 2026-12-25): cada
 * cambio lleva su línea propia con su contexto, y su clase
 * marcada — «fix» para lo solucionado o arreglado, añadidura
 * o trabajo hecho para lo demás. La hoja fundía los cambios
 * de varias versiones en una sola línea bajo «Cambios
 * menores» y no se sabía qué cambió ni de qué clase era.
 * Aquí se fija: la clase vive en el dato y se nombra en los
 * dos idiomas; el resumen da una línea por cambio, con la
 * clase delante; ninguna línea se funde con otra; y desde
 * NEWS_CLASS_SINCE toda nota nueva trae su clase. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NEWS, NEWS_CLASS_SINCE, cmpVersion, newsClassLabel, summaryLinesFor } from "./novedades.ts";

const nota = (version, clase, puntoEs, puntoEn) => ({
  version, date: "2026-12-29", level: "menor", clase,
  title: { es: `Título ${version}`, en: `Title ${version}` },
  points: { es: [puntoEs], en: [puntoEn] },
});

test("la clase se nombra en los dos idiomas, con las palabras de Oscar", () => {
  assert.equal(newsClassLabel("fix", "es"), "fix");
  assert.equal(newsClassLabel("anadidura", "es"), "añadidura");
  assert.equal(newsClassLabel("trabajo", "es"), "trabajo hecho");
  assert.equal(newsClassLabel("fix", "en"), "fix");
  assert.equal(newsClassLabel("anadidura", "en"), "new");
  assert.equal(newsClassLabel("trabajo", "en"), "work done");
});

test("cada cambio lleva su línea propia, con su clase marcada delante", () => {
  const fresh = [
    nota("1.3.900", "fix", "El saldo de la Visa ya sale bien.", "The Visa balance now comes out right."),
    nota("1.3.899", "anadidura", "Ya puedes preguntar «¿qué cambió este mes?»", "You can now ask “what changed this month?”"),
    nota("1.3.898", undefined, "Una nota vieja, sin clase.", "An old note, with no class."),
  ];
  const es = summaryLinesFor(fresh, "es");
  assert.deepEqual(es, [
    "Una nota vieja, sin clase.",
    "añadidura · Ya puedes preguntar «¿qué cambió este mes?»",
    "fix · El saldo de la Visa ya sale bien.",
  ], "de la más vieja a la más nueva, una por cambio, la clase delante y la vieja sin inventarle clase");
});

test("ninguna línea se funde: el tramo largo cuenta las demás y dice dónde vive cada una", () => {
  const fresh = Array.from({ length: 8 }, (_, i) => nota(`1.3.90${i}`, "trabajo", `Punto ${i}.`, `Point ${i}.`));
  const es = summaryLinesFor(fresh, "es");
  assert.equal(es.length, 6);
  assert.match(es[5], /^y 3 cambios más, cada uno con su línea en Ajustes, en Novedades\.$/);
  assert.ok(!es.join(" ").includes("y más cambios menores"), "la frase fundida de la captura no vuelve");
  assert.ok(!es.join(" ").includes("Punto 0., Punto"), "ninguna línea lleva dos cambios dentro");
});

test("desde la versión de la ola, toda nota nueva trae su clase", () => {
  for (const n of NEWS) {
    if (cmpVersion(n.version, NEWS_CLASS_SINCE) > 0) {
      assert.ok(n.clase === "fix" || n.clase === "anadidura" || n.clase === "trabajo", `${n.version}: nota sin clase tras la ola`);
    }
  }
});

test("el pliegue de Ajustes nombra la clase junto a la versión y la fecha", () => {
  const screens = readFileSync(new URL("../../components/faro/screens.tsx", import.meta.url), "utf8");
  assert.match(screens, /newsClassLabel\(n\.clase, lang\)/, "la línea de la nota lleva su clase");
});
