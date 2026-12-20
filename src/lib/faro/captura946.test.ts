/* Captura 946 · la tarjeta del período del Archivo, entera (fallo de
 * Oscar, 2026-12-19, con sus dos capturas: la acordada y la que su
 * teléfono le enseñó). Dos raíces:
 * 1. La placa de la cabecera solo se pintaba si el período traía
 *    nombre; sin nombre, la cabecera salía pelada, solo la fecha. La
 *    tarjeta sin nombre lleva ahora la marca del Archivo, y el glifo
 *    «Archive» existe en el mapa (sin él, el mapa cae a un círculo).
 * 2. El tinte de las placas (washForInk / nightPlate) solo sabía leer
 *    hex; los colores de las subcategorías llegan en hsl y toda placa
 *    en hsl caía al mismo lavado gris, mientras la pastilla del
 *    dinero sí tomaba el color de la línea: el color salía partido.
 *    La cura es de raíz en palette.ts: toHex lee hex, rgb() y hsl()
 *    por la única puerta de rgbOf. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { nightPlate, toHex, washForInk } from "./palette.ts";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

test("946 · toHex lee los tres formatos y rechaza lo que no es color", () => {
  assert.equal(toHex("#7c4dff"), "#7c4dff");
  assert.equal(toHex("rgb(124, 77, 255)"), "#7c4dff");
  assert.equal(toHex("hsl(262, 100%, 65%)"), "#8e4dff");
  assert.equal(toHex("var(--muted)"), null);
  assert.equal(toHex(undefined), null);
  assert.equal(toHex(""), null);
});

test("946 · el lavado de día ya distingue los colores en hsl", () => {
  const violeta = "hsl(265, 70%, 55%)";
  const verde = "hsl(140, 60%, 40%)";
  assert.notEqual(washForInk(violeta), washForInk(verde));
  assert.notEqual(washForInk(violeta), "#d7e6dc");
  // Y el lavado de un hsl es el de su mismo color en hex: un solo dato.
  assert.equal(washForInk(violeta), washForInk(toHex(violeta)!));
  // Lo que no es color sigue cayendo al lavado de la casa.
  assert.equal(washForInk("var(--muted)"), "#d7e6dc");
});

test("946 · la placa de noche ya distingue los colores en hsl", () => {
  const violeta = "hsl(265, 70%, 55%)";
  const verde = "hsl(140, 60%, 40%)";
  assert.notEqual(nightPlate(violeta).bg, nightPlate(verde).bg);
  assert.equal(nightPlate(violeta).bg, nightPlate(toHex(violeta)!).bg);
  assert.equal(nightPlate(violeta).ink, nightPlate(toHex(violeta)!).ink);
});

test("946 · la cabecera del período siempre abre con su placa", () => {
  const src = read("../../components/faro/archivo.tsx");
  assert.match(src, /icon="Landmark" \/> : <PiecePlate small color="var\(--muted\)" icon="Archive" \/>/, "sin nombre, la marca del Archivo; con nombre, el Landmark");
  const icons = read("../../components/faro/icons.tsx");
  assert.match(icons, /const MAP: Record<string, LucideIcon> = \{\n  Archive,/, "el glifo Archive vive en el mapa");
});
