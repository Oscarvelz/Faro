import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createInitial } from "./defaults.ts";
import { CARD_CATALOG, productOf } from "./card-catalog.ts";
import { accounts, addAccount, editAccount, ISSUERS } from "./bankbook.ts";

/* OLA 846: el selector verificado y las cuatro condiciones de
 * Oscar. El motor no ve el campo; lo condicional se muestra y
 * no se calcula; cada tarjeta lleva su fecha; una clave
 * desconocida no rompe nada. */

test("846 · el catálogo: claves cerradas, fecha, enlace oficial, cuota como es", () => {
  assert.equal(new Set(CARD_CATALOG.map((p) => p.key)).size, CARD_CATALOG.length);
  for (const p of CARD_CATALOG) {
    assert.ok(ISSUERS.some((x) => x.value === p.bank), `${p.key}: banco sin clave cerrada`);
    assert.ok(p.verified && p.url.startsWith("https://") && p.fee.es && p.fee.en && p.cond.es && p.cond.en, p.key);
  }
  assert.ok(productOf("bogota-visa-infinite")!.fee.es.includes("sin confirmar")); // 1.3.871 forma A de Oscar: sin periodo, sin cifra
  assert.equal(CARD_CATALOG.length, 98); assert.ok(productOf("truist-future")); assert.equal(productOf("banpro-visa-clasica"), null);
  assert.ok(productOf("chile-visa-platinum")!.fee.es.includes("UF"));
  assert.equal(productOf("usbank-shopper"), null);
  assert.ok(productOf("wf-reflect")); // 1.3.862: fallo de Oscar, las sin recompensas entran si la data es verídica
  assert.ok(productOf("citizens-spring") && productOf("citizens-amp"));
  assert.ok(!productOf("discover-it-cash-back")!.cond.es.includes("$1,500"));
});

test("846 · lo condicional no entra en las tasas", () => {
  const flex = productOf("chase-freedom-flex")!;
  assert.equal(flex.rates.other, 100);
  assert.ok(!Object.values(flex.rates).includes(500));
  assert.equal(productOf("usbank-smartly")!.rates.other, 200);
  assert.equal(productOf("citi-strata-elite")!.rates.dining, 300);
});

test("846 · el campo viaja, la clave desconocida no rompe, sin campo como siempre", () => {
  const l = createInitial("es", "oscuro");
  const { state, id } = addAccount(l, { name: "Chase · Freedom Flex", kind: "card", bank: "chase", rates: { other: 100 }, product: "chase-freedom-flex" });
  const back = JSON.parse(JSON.stringify(state));
  assert.equal(accounts(back).find((a) => a.id === id)!.product, "chase-freedom-flex");
  const rara = editAccount(back, id, { product: "tarjeta-del-futuro" });
  assert.equal(productOf(accounts(rara).find((a) => a.id === id)!.product), null);
  assert.equal(accounts(rara).find((a) => a.id === id)!.rates.other, 100);
  const limpia = editAccount(rara, id, { product: null });
  assert.equal(accounts(limpia).find((a) => a.id === id)!.product, undefined);
});

test("846 · el motor no ve el campo", () => {
  for (const f of ["ask2.ts", "ask.ts", "advisor.ts"]) {
    const src = readFileSync(new URL(`./${f}`, import.meta.url), "utf8");
    assert.ok(!/\.product\b|card-catalog/.test(src), `${f} lee el producto`);
  }
});
