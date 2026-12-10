// OLA 833-834: los botones cerrados y los quince bancos.
// Ninguna propuesta que escribe carece de Cambiar, y el selector
// guarda quince claves cerradas con el Otro al final.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ISSUERS as BANKS, BANK_COLOR } from "./bankbook.ts";
import { ISSUERS as MARKS, issuerIn } from "./cards.ts";

test("833 · toda puerta que escribe trae su Cambiar", () => {
  const src = readFileSync(new URL("../../components/faro/ask-box.tsx", import.meta.url), "utf8");
  for (const a of ["ask-relato-change", "ask-programa-change", "ask-orden-change", "ask-crear-change", "ask-rename-change", "ask-person-change", "ask-register-change", "ask-register-no"]) {
    assert.ok(src.includes(`data-anchor="${a}"`), a);
  }
  assert.ok(src.includes("function cambiarPropuesta"));
});

test("834 · quince bancos con clave cerrada y el Otro al final", () => {
  assert.equal(BANKS.length, 16);
  assert.equal(BANKS[15].value, "other");
  const keys = BANKS.slice(0, 15).map((b) => b.value);
  assert.equal(new Set(keys).size, 15);
  for (const k of ["usbank", "pnc", "truist", "td", "goldmansachs", "citizens"]) {
    assert.ok(keys.includes(k), k);
    assert.ok(BANK_COLOR[k], `color ${k}`);
    assert.ok(MARKS.some((m) => m.mark === k), `marca ${k}`);
  }
  assert.equal(issuerIn("mi tarjeta de Truist"), "truist");
  assert.equal(issuerIn("Goldman Sachs"), "goldmansachs");
  assert.equal(issuerIn("Apple Card"), "apple");
});
