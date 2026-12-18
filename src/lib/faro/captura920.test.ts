import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* OLA 920 · EL LECTOR NUEVO SE QUEDA, SE ANUNCIA Y SE NOMBRA (orden de
 * Oscar, 2026-12-18, con su recibo real en la mano): la 917 cambió el
 * motor del escáner, pero en su teléfono el lector nuevo nunca corrió.
 * Tres defectos de entrega, medidos: (1) los archivos de ./ocr2/ caían
 * en la caché de la generación, así que cada actualización de la app
 * tiraba los 32 MB y el siguiente escaneo pagaba la descarga otra vez;
 * (2) la descarga corría contra el reloj de lectura de 90 s y perdía en
 * silencio; (3) el respaldo entraba sin decirlo, así que Oscar no vio
 * señal alguna de descarga ni explicación. Su foto, corrida aquí por el
 * flujo publicado, se lee entera («Don Jediondo Sawgrass 1 · $50.01»):
 * el motor sirve; la entrega no servía. Estas pruebas clavan la forma
 * de la cura; el banco prueba la hoja. */

const sw = readFileSync(new URL("../../../public/sw.js", import.meta.url), "utf8");
const scanrun = readFileSync(new URL("./scanrun.ts", import.meta.url), "utf8");
const ppocr = readFileSync(new URL("./ppocr.ts", import.meta.url), "utf8");
const sheet = readFileSync(new URL("../../components/faro/receipt-scan.tsx", import.meta.url), "utf8");

test("920 · el lector nuevo tiene su propia caché que sobrevive a las versiones", () => {
  assert.match(sw, /url\.pathname\.includes\("\/ocr2\/"\)/);
  assert.match(sw, /caches\.open\("ocr2-1"\)/);
  const ocr2Branch = sw.slice(sw.indexOf('"/ocr2/"'), sw.indexOf('"/ocr2/"') + 600);
  assert.match(ocr2Branch, /cache\.match\(req, \{ ignoreSearch: true \}\)/);
  assert.match(ocr2Branch, /cache\.put\(req, res\.clone\(\)\)/);
});

test("920 · la descarga es una etapa propia, con su propio reloj, fuera del de lectura", () => {
  assert.match(scanrun, /export type ScanStage = "load" \| "read" \| "fetch";/);
  assert.match(scanrun, /export const ENGINE_LOAD_MS = 300_000;/);
  assert.match(scanrun, /onProgress\("fetch", 0\)/);
  assert.match(scanrun, /withOcrTimeout\(openPaddle\(\), ENGINE_LOAD_MS, \(\) => \{\}\)/);
  assert.match(sheet, /Descargando el lector nuevo/);
});

test("920 · la apertura va antes de la lectura y el motor declara cuándo está en casa", () => {
  const openAt = scanrun.indexOf("withOcrTimeout(openPaddle(), ENGINE_LOAD_MS");
  const readAt = scanrun.indexOf("withOcrTimeout(paddleLines(canvas), OCR_TIMEOUT_MS");
  assert.ok(openAt >= 0 && readAt > openAt, "primero se abre el motor (descarga), después se lee");
  assert.match(ppocr, /export function paddleReady\(\): boolean/);
  assert.match(ppocr, /readyFlag = true;/);
  assert.match(scanrun, /if \(!paddleReady\(\)\)/);
});

test("920 · cada foto leída declara su lector y si el nuevo no pudo abrirse", () => {
  assert.match(scanrun, /reader: "new" \| "backup"; newFailed: boolean/);
  assert.match(scanrun, /reader: "new", newFailed: false/);
  assert.match(scanrun, /newFailed = true/);
});

test("920 · la fábrica se lee del global de window, no del módulo (el motor nunca abría)", () => {
  assert.ok(!ppocr.includes("mod.__createPaddle"), "el namespace del bundle está vacío: esa lectura era el defecto");
  assert.match(ppocr, /await import\(\/\* @vite-ignore \*\/ `\$\{base\}paddle\.mjs`\);/);
  assert.match(ppocr, /window as unknown as \{ __createPaddle\?/);
  assert.match(ppocr, /if \(!create\) throw new Error\("paddle-bundle-sin-fabrica"\);/);
});

test("920 · la hoja nombra el lector y ofrece leer otra vez con el nuevo", () => {
  assert.match(sheet, /Leído con el lector nuevo\./);
  assert.match(sheet, /se leyó con el lector de respaldo\./);
  assert.match(sheet, /El lector nuevo no pudo descargarse esta vez/);
  assert.match(sheet, /Descargar el lector nuevo y leerlas otra vez/);
  assert.match(sheet, /rereadRef\.current\(failedIdx\)/);
  assert.match(sheet, /doPhoto\(again, i, true\)/);
});
