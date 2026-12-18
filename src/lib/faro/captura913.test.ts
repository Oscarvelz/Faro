import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* OLA 913 · EL ESCÁNER NO LEÍA LOS RECIBOS (fallo de Oscar, 2026-12-18,
 * con su foto de la hoja de revisión: «No se leyó · No encontré montos.
 * Prueba otra foto»). La causa, medida en el banco con cinco imágenes
 * inventadas corridas por el mismo motor y los mismos datos que la app
 * (captura limpia, recibo limpio, foto fácil, foto dura con letra chica
 * desvanecida y una banda de sombra, captura oscura de suscripciones):
 * el lector corría con la segmentación automática de Tesseract (PSM 3),
 * que trata el recibo como una página de dos columnas: lee los nombres
 * como un bloque y la columna de precios como otro, y parte los montos
 * por la mitad («C$ 185.» en un bloque, «50» en otro). El parser trabaja
 * renglón por renglón, así que ningún renglón traía un monto entero y la
 * hoja se rendía. Con PSM 3 fallaron o salieron revueltas tres de cinco;
 * con PSM 6 (un solo bloque uniforme, cada renglón entero) las cinco
 * leyeron, y más rápido. La foto dura reproduce el fallo exacto de
 * Oscar bajo la configuración vieja (0 montos) y lee sus 8 montos y el
 * total bajo la nueva. La prueba de extremo a extremo en la app real,
 * antes y después, vive en el banco (ocr-bench); esta cerca clava la
 * configuración para que no retroceda en silencio: la primera pasada de
 * Escanear lee en bloque uniforme, la automática queda como segunda
 * hipótesis puntuada, y el lector de estados de cuenta lee igual. */

const scanrun = readFileSync(new URL("./scanrun.ts", import.meta.url), "utf8");
const ocrrun = readFileSync(new URL("./ocrrun.ts", import.meta.url), "utf8");

test("913 · la primera pasada de Escanear lee en bloque uniforme (PSM 6)", () => {
  assert.match(scanrun, /let psm: "6" \| "3" = "6";/);
  assert.match(scanrun, /tessedit_pageseg_mode: psm/);
});

test("913 · la segmentación automática queda como segunda hipótesis y gana la lectura más fuerte", () => {
  assert.match(scanrun, /readCanvas\(canvas, "3"\)/);
  assert.match(scanrun, /if \(stronger\(alt, best\)\) \{ best = alt; psm = "3"; \}/);
  assert.match(scanrun, /readCanvas\(rc, psm\)/);
});

test("913 · el lector de estados de cuenta lee en bloque uniforme (PSM 6)", () => {
  assert.match(ocrrun, /setParameters\(\{ tessedit_pageseg_mode: "6" \}\)/);
});
