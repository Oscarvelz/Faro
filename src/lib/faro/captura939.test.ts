// captura939 — la cura del lag del Asesor (queja de Oscar desde su
// teléfono, 2026-12-19: «navegar a la pestaña del Asesor se atasca»;
// prioridad alzada por él el mismo día: «sin ese arreglo, Faro no es
// conveniente»). La medida del banco señaló el costo: los filtros de
// brillo de la cara en Tron (126 elementos con filter; sin filtros, el
// mismo scroll caía de ~1.840 ms a ~310 ms en tareas largas). La cura
// conserva la luz y baja el costo:
// 1. La torre del faro: cada pieza llevaba dos drop-shadow en Tron
//    (~17 nodos). El cuerpo de la torre viaja ahora en UN grupo
//    (.a2-tower-body) y el resplandor se pinta una vez sobre el grupo,
//    con las mismas dos capas. El haz queda fuera del grupo, sin teñir.
//    La lámpara conserva su brillo ámbar: es un solo nodo.
// 2. Las marcas mayores del medidor y los segmentos del panorama
//    pierden su sombra por pieza (son decenas); el bisel, la aguja y
//    el segmento elegido conservan la suya.
// 3. La barra de tres colores de la tarjeta del mes: su resplandor
//    salía BLANCO porque currentColor era el color del texto (Oscar,
//    sobre su captura de la barra: «el blanco no luce bien; usa el
//    color de cada uno con blanco»). Cada segmento trae ahora su
//    color (color: en panorama.tsx) y el halo es ese color mezclado
//    con blanco, un poco atenuado.
// El medidor NO se toca: una primera lectura de la orden cayó sobre
// él y Oscar la corrigió («eso estaba perfecto»); sus bandas y su
// aguja blanca quedan fijados aquí tal como estaban.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("../../", import.meta.url).pathname;
const read = (rel: string) => readFileSync(join(SRC, rel), "utf8");

test("captura939 · la torre pinta su resplandor una sola vez, sobre el grupo", () => {
  const adv = read("components/faro/advisor2.tsx");
  assert.ok(adv.includes('<g className="a2-tower-body">'), "el cuerpo de la torre viaja en un solo grupo");
  const beamAt = adv.indexOf('className="a2-beam"');
  const bodyAt = adv.indexOf('<g className="a2-tower-body">');
  assert.ok(beamAt > -1 && bodyAt > beamAt, "el haz queda fuera del grupo, como siempre");
  const tron = read("components/faro/tron.css");
  assert.match(tron, /\[data-theme="tron"\] \.a2-tower-body \{ filter: drop-shadow\(0 0 1px #7fe9ff\) drop-shadow\(0 0 5px rgba\(63, 214, 245, \.5\)\); \}/, "el resplandor vive en el grupo, con sus dos capas de siempre");
  assert.ok(!tron.includes(".a2-tower-art > :is(path, rect"), "ninguna pieza de la torre lleva ya su propia sombra");
  assert.ok(!tron.includes(".a2-tower-art > :is(.a2-lantern, .a2-mullion)"), "la linterna y su rejilla se pliegan al resplandor del grupo");
});

test("captura939 · las decenas del medidor y del panorama pierden la sombra por pieza", () => {
  const tron = read("components/faro/tron.css");
  assert.ok(!/\.t-tick\.is-major \{[^}]*filter:/.test(tron), "las marcas mayores ya no llevan sombra una a una");
  assert.ok(!/\[data-theme="tron"\] \.pano-seg \{ filter:/.test(tron), "los segmentos del panorama ya no llevan sombra uno a uno");
  assert.match(tron, /\[data-theme="tron"\] \.pano-seg\.is-pick \{ filter: drop-shadow/, "el segmento elegido conserva la suya: es un solo nodo");
});

test("captura939 · el resplandor de la barra es el color de cada segmento con blanco", () => {
  const pano = read("components/faro/panorama.tsx");
  assert.ok(pano.includes("background: b.id === \"free\" ? undefined : b.color, color: b.color"), "cada segmento de la barra trae su propio color");
  const tron = read("components/faro/tron.css");
  assert.match(tron, /\[data-theme="tron"\] \.coach-bar i \{ box-shadow: 0 0 6px color-mix\(in oklab, currentColor 55%, #fff\); \}/, "el halo es el color de cada uno mezclado con blanco, atenuado");
});

test("captura939 · el medidor queda como estaba: bandas puras y aguja blanca", () => {
  const pano = read("components/faro/panorama.tsx");
  assert.ok(pano.includes('const band = (p: number) => (p < 40 ? "var(--bad)" : p < 70 ? "var(--warn)" : "var(--good)");'), "las bandas del medidor son los tokens puros, sin mezcla");
  const tron = read("components/faro/tron.css");
  assert.match(tron, /\[data-theme="tron"\] \.t-needle path \{ fill: #fff; \}/, "la aguja del medidor sigue blanca, como Oscar la dio por buena");
});
