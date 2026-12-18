import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assembleLines, type PaddleItem } from "./ppocr";

/* OLA 916 · EL MOTOR NUEVO DEL ESCÁNER (orden de Oscar, 2026-12-18:
 * «Fix engine first»). El lector de Tesseract, aun curado en la 913, es
 * una generación vieja para fotos de recibos: en el banco independiente
 * de 190 fotos reales encuentra el 37,6 % de las palabras en fotos de
 * recibos, contra 94,8 % de PaddleOCR, y con el mismo analizador saca
 * el total de 5 recibos de 18 contra 15. El motor nuevo es PP-OCRv6 tiny
 * (PaddleOCR), con su SDK oficial de JavaScript sobre ONNX Runtime Web:
 * corre en el teléfono, sin subir la foto, en español, y sus bienes
 * (32 MB) viven en public/ocr2 y bajan solo al primer escaneo. En el
 * banco de la casa (8 recibos inventados, de la captura limpia a la foto
 * en perspectiva) encontró todo el texto en los 8 y el total en los 8;
 * su único fallo medido fue del armado de líneas por altura simple, que
 * en fotos torcidas casa un monto con el renglón vecino: por eso el
 * armado de producción proyecta sobre el ángulo dominante de la foto, y
 * estas pruebas lo clavan con la geometría de ese fallo. El lector viejo
 * queda de respaldo entero: si el motor nuevo no corre o no halla
 * montos, corre la escalera de siempre, rotaciones incluidas. */

const scanrun = readFileSync(new URL("./scanrun.ts", import.meta.url), "utf8");
const ppocr = readFileSync(new URL("./ppocr.ts", import.meta.url), "utf8");

/** A fragment box, axis-aligned when deg = 0, else rotated about its own centre. */
function frag(text: string, x: number, y: number, w: number, h: number, deg = 0): PaddleItem {
  const cx = x + w / 2, cy = y + h / 2;
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const pt = (px: number, py: number): [number, number] => [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c];
  return { text, poly: [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)] };
}

test("916 · el armado casa cada monto con su renglón en una foto torcida", () => {
  // The bench's tilted photo: at -8°, the right end of each line sits ~90 px
  // above its left end, so height grouping pairs each amount with the line
  // above. Projected onto the dominant angle, the pairs hold.
  const items = [
    frag("Cafe molido 1 lb", 100, 300, 320, 34, -8),
    frag("$ 8.50", 700, 209, 110, 34, -8),
    frag("Azucar 2 lb", 100, 390, 260, 34, -8),
    frag("$ 3.75", 700, 299, 110, 34, -8),
    frag("TOTAL", 100, 480, 120, 38, -8),
    frag("$ 22.40", 700, 389, 130, 38, -8),
  ];
  const lines = assembleLines(items).map((l) => l.text);
  assert.deepEqual(lines, ["Cafe molido 1 lb $ 8.50", "Azucar 2 lb $ 3.75", "TOTAL $ 22.40"]);
});

test("916 · el armado ordena los fragmentos de un renglón por su eje", () => {
  const items = [frag("$17.01", 620, 500, 110, 34), frag("TOTAL", 60, 500, 110, 34), frag("Coffee", 60, 420, 130, 34), frag("$3.25", 620, 420, 100, 34)];
  const lines = assembleLines(items).map((l) => l.text);
  assert.deepEqual(lines, ["Coffee $3.25", "TOTAL $17.01"]);
});

test("916 · sin fragmentos no hay renglones, y un fragmento solo es su renglón", () => {
  assert.deepEqual(assembleLines([]), []);
  assert.deepEqual(assembleLines([frag("TOTAL $ 22.40", 10, 10, 300, 36)]).map((l) => l.text), ["TOTAL $ 22.40"]);
});

test("916 · el motor nuevo lee primero y el viejo queda de respaldo entero", () => {
  const paddleAt = scanrun.indexOf("paddleLines(canvas)");
  const bootAt = scanrun.indexOf("await boot()");
  assert.ok(paddleAt > 0 && bootAt > paddleAt, "PP-OCR se intenta antes de arrancar Tesseract");
  // ENMIENDA 1.3.920: el arbitraje es el mismo, pero su línea ahora
  // también asienta qué lector ganó (reader), porque la hoja lo nombra.
  assert.match(scanrun, /if \(paddle && stronger\(paddle, best\)\) \{ best = \{ \.\.\.paddle, canvas \}; reader = "new"; \}/);
  assert.match(scanrun, /for \(const deg of \[90, 270, 180\] as const\)/);
});

test("916 · el motor es PP-OCRv6 tiny, local y con los bienes de ocr2", () => {
  assert.match(ppocr, /PP-OCRv6_tiny_det/);
  assert.match(ppocr, /PP-OCRv6_tiny_rec/);
  assert.match(ppocr, /new URL\("\.\/ocr2\/", import\.meta\.url\)/);
  assert.match(ppocr, /wasmPaths: `\$\{base\}ort\/`/);
});
