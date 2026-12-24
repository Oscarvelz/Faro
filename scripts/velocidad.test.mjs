/*
 * LO QUE HACE VOLAR A FARO NO SE PIERDE EN SILENCIO (24 dic 2026).
 * La 1.3.1040 se compuso sobre una copia vieja y se llevó, sin aviso, la regla [data-late]: el código seguía marcando las
 * tarjetas de abajo y nadie las hacía esperar, y volver a Estudio pasó a costar el doble. Aquí queda atado cada par.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const bare = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const FARO = "src/components/faro/";
const sheets = ["src/styles.css", ...readdirSync(new URL(`../${FARO}`, import.meta.url)).filter((f) => f.endsWith(".css")).map((f) => FARO + f)];
const css = sheets.map((f) => bare(read(f))).join("\n");

test("las tarjetas de abajo esperan: la marca de late-cards.ts tiene su regla", () => {
  assert.match(read("src/lib/faro/late-cards.ts"), /setAttribute\("data-late"/);
  assert.match(css, /(^|\n)\s*\[data-late\]\s*\{[^}]*content-visibility:\s*hidden[^}]*contain-intrinsic-block-size:\s*var\(--late-h/);
});

test("la cara que no se ve no se dibuja", () => {
  assert.match(css, /\.is-face-away\s*\{[^}]*content-visibility:\s*hidden/);
});

test("la tarjeta del faro es un grupo cerrado: su haz se funde solo dentro", () => {
  assert.match(css, /(^|\n)\.a2-tower\s*\{[^}]*isolation:\s*isolate/);
});

test("el brillo de la barra de Central mueve su capa, no su fondo", () => {
  for (const name of ["tron-scan", "day-sheen"]) {
    const body = css.match(new RegExp(`@keyframes ${name}\\s*\\{((?:[^{}]*\\{[^}]*\\})*)`))?.[1];
    assert.ok(body, name);
    assert.match(body, /transform/);
    assert.doesNotMatch(body, /background-position/);
  }
});

test("los nombres de mes y las fechas de los sobres usan el formateador guardado", () => {
  for (const f of ["src/lib/faro/i18n.ts", "src/components/faro/sobres.tsx"]) assert.doesNotMatch(read(f), /new Intl\.DateTimeFormat/, f);
});

test("Cyberpunk: una animación que ya terminó no se queda con una capa", () => {
  for (const name of ["cp-stream", "cp-cells-power", "pano-pop"]) {
    const uses = css.match(new RegExp(`animation:[^;}]*${name}[^;}]*`, "g")) ?? [];
    assert.ok(uses.length, name);
    for (const use of uses) assert.doesNotMatch(use, /\b(both|forwards)\b/, use);
  }
});

test("Cyberpunk: el reloj de los tics conoce a todos los que mueve y está dado de alta", () => {
  const clock = read(FARO + "cp-ticks.ts");
  for (const name of ["cp-brand-a", "cp-brand-b", "cp-ship-idle", "cp-tab-idle", "cp-tick-chase-desk", "cp-tick-chase-lens", "cp-hazard-march"]) {
    assert.ok(clock.includes(`"${name}"`), name);
    assert.match(css, new RegExp(`@keyframes ${name}\\b`), name);
  }
  assert.match(read(FARO + "cp-city.ts"), /startCpTicks\(\);/);
});

test("Cyberpunk: el reloj despierta justo en el siguiente cambio de dibujo", async () => {
  const { cutsOf, nextCut } = await import("../src/components/faro/cp-ticks.ts");
  const cuts = cutsOf([0, 0.9, 0.91, 0.93, 0.95, 1], 7000);
  assert.deepEqual(cuts.map(Math.round), [0, 6300, 6370, 6510, 6650]);
  assert.equal(nextCut(0, 1820, 7000, cuts), 1820);
  assert.equal(nextCut(1820.1, 1820, 7000, cuts), 8120);
  assert.equal(Math.round(nextCut(1820 + 6651, 1820, 7000, cuts)), 8820);
});
