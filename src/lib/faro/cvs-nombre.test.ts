// El nombre CVS del escáner (orden de Oscar, 2026-12-25; cura
// construida y medida en copia el 2026-12-26, aterrizada en
// Canon con la 1.3.1091). Textos sintéticos solamente.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canonicalMerchant, parseScan } from "./receiptparse.ts";

describe("cvs-nombre", () => {
  it("la cola del logotipo sale del nombre", () => {
    assert.equal(canonicalMerchant("cvS pharmacy (R"), "CVS Pharmacy");
    assert.equal(canonicalMerchant("Publix (R)"), "Publix");
  });
  it("la forma fundida se parte solo con el genérico del oficio", () => {
    assert.equal(canonicalMerchant("cvSpharmacy"), "CVS Pharmacy");
    assert.equal(canonicalMerchant("cvsshop"), "cvsshop");
  });
  it("la forma llana y los comercios limpios no cambian", () => {
    assert.equal(canonicalMerchant("cvs pharmacy"), "CVS Pharmacy");
    assert.equal(canonicalMerchant("CVS Pharmacy"), "CVS Pharmacy");
    assert.equal(canonicalMerchant("Walgreens"), "Walgreens");
    assert.equal(canonicalMerchant("Walmart"), "Walmart");
  });
  it("los dos especímenes de Oscar, con su monto intacto", () => {
    const a = parseScan("cvS pharmacy (R\n0.59\nTotal 0.59", "2026-12-27")[0];
    assert.equal(a?.concept, "CVS Pharmacy");
    assert.equal(a?.amountMinor, 59);
    const b = parseScan("cvSpharmacy\n26.57\nTotal 26.57", "2026-12-27")[0];
    assert.equal(b?.concept, "CVS Pharmacy");
    assert.equal(b?.amountMinor, 2657);
  });
});
