import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canonicalMerchant, parseScan } from "./receiptparse.ts";

/* 974 · PUBLIX CON MAYÚSCULA (orden de Oscar, 2026-12-20:
 * «Enséñale al escáner a reconocer a Publix con mayúscula») y
 * LA CÁMARA INTERNA (su fallo de campo: la puerta nativa perdía
 * la foto). El logotipo de Publix va en minúscula y la lectura
 * lo trae como se lee; el concepto nace canónico. La cámara
 * vive dentro de Faro: ningún input capture queda en la
 * superficie del escaneo. */

const TODAY = "2026-12-20";

const PUBLIX_MIN = `publix
1234 Example Rd
Miami, FL 33157
Bananas 1.29
Milk Whole Gal 4.59
Subtotal 5.88
Sales Tax 0.00
Grand Total 5.88
Cash 20.00
Change 14.12
12/19/2026 09:41`;

test("974 · el recibo de Publix leído en minúscula nace «Publix»", () => {
  const [d] = parseScan(PUBLIX_MIN, TODAY);
  assert.equal(d.concept, "Publix");
  assert.equal(d.amountMinor, 588);
});

test("974 · la tabla canónica: casa sin mirar mayúsculas y no toca lo demás", () => {
  assert.equal(canonicalMerchant("publix"), "Publix");
  assert.equal(canonicalMerchant("PUBLIX"), "Publix");
  assert.equal(canonicalMerchant("Publix"), "Publix");
  assert.equal(canonicalMerchant("publix #441"), "Publix #441");
  assert.equal(canonicalMerchant("Marathon 125"), "Marathon 125");
  assert.equal(canonicalMerchant("Corner Coffee Co."), "Corner Coffee Co.");
  assert.equal(canonicalMerchant(""), "");
});

test("974 · la cámara es interna: getUserMedia vive en la superficie y ningún capture queda", () => {
  const tsx = readFileSync(new URL("../../components/faro/receipt-scan.tsx", import.meta.url), "utf8");
  assert.ok(tsx.includes("getUserMedia"), "el visor vive dentro de Faro");
  assert.ok(tsx.includes("ScanCamera"), "la hoja de la cámara existe");
  assert.ok(!/capture=/.test(tsx), "la puerta nativa que perdía la foto salió de la superficie");
  assert.ok(tsx.includes("Continuar") || tsx.includes('"Continue"'), "el lote se entrega con Continuar");
});
