/* Captura 947 · las cabezas calladas (fallos de Oscar, 2026-12-19,
 * con sus capturas, en cuatro puntos):
 * 1. El marco de las placas: la placa base no trae borde; los trajes
 *    se lo cosían dentro de las filas y del Archivo (Tron: borde y
 *    resplandor; Naturaleza: anillo; Cyberpunk: anillo interior) y
 *    «llama demasiado la atención». Ningún tema enmarca estas
 *    placas: quedan su lavado y su glifo, la forma universal.
 * 2. La cabeza de la tarjeta del período: un día solo no se titula
 *    «1 dic – 1 dic»; se escribe entero, «1 de diciembre», en una
 *    línea, sin el año (el año vive en la línea de contexto).
 * 3. «Tu número flexible» acortado a «Número flexible»: con el
 *    título entero los iconos de la cabeza se encaramaban sobre la
 *    ayuda «?».
 * 4. «La regla 50 · 30 · 20» acortada a «Regla 50 · 30 · 20»: la
 *    cabeza es una línea, no dos. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

test("947 · ningún tema enmarca las placas de filas y Archivo", () => {
  const css = read("../../components/faro/hist-temas.css");
  assert.ok(!/tron"\] :is\(\.hist-row, \.arch-card\) \.piece-plate \{\s*border/.test(css), "Tron sin borde en la placa");
  assert.ok(!css.includes("0 0 10px color-mix(in oklab, var(--t-teal) 22%, transparent);\n}"), "Tron sin el resplandor de la placa");
  const nat = css.match(/naturaleza"\] :is\(\.hist-row, \.arch-card\) \.piece-plate \{[^}]*\}/);
  assert.ok(nat && !/border:/.test(nat[0]), "Naturaleza sin el anillo");
  const cyb = css.match(/cyberpunk"\] :is\(\.hist-row, \.arch-card\) \.piece-plate \{[^}]*\}/);
  assert.ok(cyb && !/box-shadow/.test(cyb[0]), "Cyberpunk sin el anillo interior");
});

test("947 · la cabeza del período lleva su nombre o el título universal, nunca la fecha", () => {
  const src = read("../../components/faro/archivo.tsx");
  assert.match(src, /const spanTitle = \(e: RestingEntry\) => e\.span\.label \|\| t\("arch\.spans\.one"\)/, "el título es el nombre de fuente o el universal «Período oculto» (Oscar, 2026-12-25: la fecha ya vive en cada tarjeta)");
  assert.match(src, /<strong className="arch-name">\{spanTitle\(e\)\}<\/strong>/, "la cabeza usa spanTitle");
});

test("947 · los títulos cortos de las dos tarjetas", () => {
  const bud = read("../../components/faro/budgets-card.tsx");
  assert.match(bud, /L\(lang, "Número flexible", "Flexible number"\)/, "la tarjeta del número flexible, corta");
  assert.ok(!bud.includes('"Tu número flexible"'), "fuera el título largo de la tarjeta");
  const pano = read("../../components/faro/panorama.tsx");
  assert.ok(pano.includes('rule: "Regla 50 · 30 · 20"') && pano.includes('rule: "50 · 30 · 20 rule"'), "la cabeza de la regla, corta en los dos idiomas");
  assert.ok(!pano.includes("La regla 50 · 30 · 20"), "fuera el título largo en Panorama");
  const scr = read("../../components/faro/screens.tsx");
  assert.ok(scr.includes('"Regla 50 · 30 · 20"') && scr.includes('"Número flexible"'), "la lista de Estudio nombra las tarjetas con su nombre corto");
  assert.ok(!scr.includes('"Tu número flexible"') && !scr.includes('"La regla 50 · 30 · 20"'), "ningún nombre largo queda en la lista");
});
