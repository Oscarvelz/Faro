import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createInitial } from "./defaults.ts";
import { sampleResidue, stripSample, withAugustSample } from "./sample.ts";
import type { LedgerState } from "./types.ts";

/* 975 · LA MUESTRA LEGADA SALE DEL LIBRO PERSONAL (decisión de
 * Oscar, 2026-12-20: solo el Piso 1; el modo de ejemplo intacto).
 * La carga quita el residuo por su identidad, sin pedir pureza:
 * el libro de Oscar — la muestra de agosto viva entre sus datos,
 * con su copia ya impura contra la plantilla de hoy — queda con
 * solo lo suyo, sin que él toque nada. Su tope de $500 no es
 * mobiliario de la semilla (los topes exactos de la casa son en
 * córdobas) y no se toca. */

test("975 · el libro mezclado de Oscar: residuo sí, y la quita deja solo lo suyo", () => {
  let led: LedgerState = withAugustSample(createInitial("es")).ledger;
  // Su copia dejó de ser pura: una fila de la muestra cambió de cifra
  // (así la encontró la 971: viva, impura, intocable para la puerta vieja).
  const ago = Object.keys(led.months).find((k) => (led.months[k]?.lines ?? []).some((l) => l.id.startsWith("demo-ago-")))!;
  led = {
    ...led,
    months: {
      ...led.months,
      [ago]: { lines: (led.months[ago]?.lines ?? []).map((l, i) => (i === 0 ? { ...l, amountMinor: l.amountMinor + 1 } : l)) },
      "2026-12": { lines: [{ id: "suya-1", seriesId: "suya-1", monthKey: "2026-12", kind: "expense-variable", concept: "Su gasto", amountMinor: 12345, currency: "USD", active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [] } as never] },
    },
  };
  assert.equal(sampleResidue(led), true, "hay residuo aunque el libro ya no se lea puro");
  const clean = stripSample(led);
  const left = Object.values(clean.months).flatMap((m) => m?.lines ?? []);
  assert.deepEqual(left.map((l) => l.id), ["suya-1"], "queda solo su fila: ni una de la muestra");
  assert.equal(sampleResidue(clean), false, "sin residuo tras la quita");
});

test("975 · el tope del usuario con otra cifra no es residuo ni se quita", () => {
  const led = createInitial("es");
  const casa = led.structure.categories[0]!;
  const withCap: LedgerState = {
    ...led,
    structure: { ...led.structure, categories: led.structure.categories.map((c) => (c.id === casa.id ? { ...c, capMinor: 50000, capCurrency: "USD" } : c)) },
  };
  assert.equal(sampleResidue(withCap), false, "un tope propio de $500 no es mobiliario de la semilla");
  const clean = stripSample(withCap);
  assert.equal(clean.structure.categories.find((c) => c.id === casa.id)?.capMinor, 50000, "y la quita lo deja intacto");
});

test("975 · la puerta de pureza salió de la carga y el botón salió de la tarjeta", () => {
  const provider = readFileSync(new URL("../../components/faro/provider.tsx", import.meta.url), "utf8");
  assert.ok(provider.includes("sampleResidue(ledger)"), "la carga pregunta por el residuo");
  assert.ok(!provider.includes("isPureSample(ledger)"), "la pureza ya no es la puerta del libro personal");
  const card = readFileSync(new URL("../../components/faro/sample-mode.tsx", import.meta.url), "utf8");
  assert.ok(!card.includes("Quitar filas de ejemplo"), "el botón cuya razón murió salió de la tarjeta");
  assert.ok(card.includes("Reiniciar ejemplo"), "el modo conserva su reinicio: el Piso 2 no se tocó");
});
