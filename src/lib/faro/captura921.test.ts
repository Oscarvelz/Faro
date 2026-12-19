import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Ola 1.3.921 (Oscar, 2026-12-18): probó la 920 en su teléfono con el
// mismo recibo y la hoja volvió a decir «No se leyó», sin más. La foto
// gigante equivalente se lee entera en el banco, así que el mecanismo
// exacto de su teléfono no se reproduce desde aquí; lo que sí se cura
// es la fragilidad compartida y el silencio: la apertura de la foto va
// en escalera de tres caminos, la lectura que muere se reintenta a
// 960 px, y todo fallo total viaja en el resultado con su razón (la
// foto no se pudo abrir / ningún lector pudo), para que la hoja lo
// diga en llano en vez del «No se leyó» mudo de antes.

const scanrun = readFileSync(new URL("./scanrun.ts", import.meta.url), "utf8");
const sheet = readFileSync(new URL("../../components/faro/receipt-scan.tsx", import.meta.url), "utf8");

test("921 · la apertura de la foto es una escalera de tres caminos", () => {
  assert.match(scanrun, /createImageBitmap\(form, \{ imageOrientation: "from-image" \}/);
  assert.match(scanrun, /createImageBitmap\(form\)/);
  assert.match(scanrun, /URL\.createObjectURL\(form\)/);
  assert.match(scanrun, /foto-no-abre/);
});

test("921 · la lectura que muere se reintenta a 960 y el fallo lleva su razón", () => {
  assert.match(scanrun, /for \(const cap of \[1280, 960\]\)/);
  assert.match(scanrun, /draw\(work, cap\)/);
  assert.match(scanrun, /fail\?: "open" \| "reader" \| "format"/);
  assert.match(scanrun, /newFailed: true, fail, /);
});

test("921 · la hoja marca el fallo con su razón y la línea vacía lo dice en llano", () => {
  assert.match(sheet, /failWhy\?: "open" \| "reader" \| "format"/);
  assert.match(sheet, /if \(img\.fail\)/);
  assert.match(sheet, /Faro no pudo abrir esa foto/);
  assert.match(sheet, /Ningún lector pudo con esa foto/);
  assert.match(sheet, /No encontré montos\. Prueba otra foto\./);
});
