import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import type { Envelope, LineKind } from "./types.ts";

/* 973 · LA ESCALERA EN LA VOZ DEL ASESOR (corrección de Oscar,
 * 2026-12-20: «Ya no se llaman sobres»). El presupuesto se
 * nombra por su categoría, la madre; la parte es el TIPO y la
 * subparte es la CLASE. Las formas de la escalera (por
 * categoría, por tipo, por clase) se contestan desde la única
 * cuenta, y la forma del tope («¿cuánto me queda de mi
 * presupuesto de X?») sigue siendo de la familia del tope. */

const FOOD = "f-alimentos"; const DESPENSA = "f.alimentos.despensa"; const HIGIENE = "f.alimentos.higiene";
const VIAJES = "v-viajes"; const HOTEL = "v.viajes.hotel";

function line(partial: Record<string, unknown>) {
  return {
    seriesId: partial.id, monthKey: "2026-12", currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  } as never;
}

function viaje(conCategoria = false): Envelope {
  return {
    id: "sobre1", name: "Viaje a Nicaragua", totalMinor: 100000, currency: "USD",
    from: "2026-12-01", to: "2026-12-31", state: "live",
    ...(conCategoria ? { categoryId: FOOD } : {}),
    parts: [
      { id: "p-comida", name: "Comida", amountMinor: 40000, tie: { kind: "cat", categoryId: FOOD },
        subs: [
          { id: "s-despensa", name: "Despensa", amountMinor: 25000, tie: { kind: "sub", categoryId: FOOD, subId: DESPENSA } },
          { id: "s-higiene", name: "Higiene", amountMinor: 10000, tie: { kind: "sub", categoryId: FOOD, subId: HIGIENE } },
        ] },
      { id: "p-gustos", name: "Gustos", amountMinor: 30000, subs: [] },
      { id: "p-hotel", name: "Hotel", amountMinor: 20000, tie: { kind: "sub", categoryId: VIAJES, subId: HOTEL }, subs: [] },
    ],
  } as Envelope;
}

function fixture(conCategoria = false) {
  const ledger = createInitial("es", "oscuro");
  ledger.months["2026-12"] = { lines: [
    line({ id: "d1", kind: "expense-variable" as LineKind, concept: "Súper", amountMinor: 12000, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-03" }),
    line({ id: "h1", kind: "expense-variable" as LineKind, concept: "Jabón", amountMinor: 3000, categoryId: FOOD, subId: HIGIENE, bookedOn: "2026-12-05" }),
    line({ id: "ho1", kind: "expense-variable" as LineKind, concept: "Hotel", amountMinor: 15000, categoryId: VIAJES, subId: HOTEL, bookedOn: "2026-12-10" }),
  ] } as never;
  ledger.settings.display = "USD";
  ledger.settings.rateE4 = 366243;
  ledger.envelopes = [viaje(conCategoria)];
  return ledger;
}

function ask(raw: string, conCategoria = false) {
  const ledger = fixture(conCategoria);
  return answerBankQuestion(ledger, "2026-12", "es", makeNamer(ledger.structure, "es"), raw,
    { ledger, lang: "es", today: "2026-12-15", display: "USD", makeId: () => "q1", now: "2026-12-15T12:00:00.000Z" } as never, "2026-12-15");
}

test("973 · el presupuesto se nombra presupuesto, y el tipo y la clase con su sustantivo", () => {
  const r1 = ask("¿Cuánto llevo en el presupuesto de Viaje a Nicaragua?");
  assert.equal(r1.kind, "answer");
  if (r1.kind === "answer") {
    assert.match(r1.verdict, /El presupuesto «Viaje a Nicaragua»/);
    assert.match(r1.verdict, /\$300 gastados/);
    assert.ok(!/\bsobre\b/i.test(r1.verdict), r1.verdict);
    assert.ok(r1.source.includes("presupuestos.cuenta"), "la cita nombra la cuenta de presupuestos");
  }
  const r2 = ask("¿Cuánto llevo en el tipo Comida?");
  assert.equal(r2.kind, "answer");
  if (r2.kind === "answer") {
    assert.match(r2.verdict, /El tipo «Comida» del presupuesto/);
    assert.match(r2.verdict, /\$150 gastados de \$400/);
    assert.match(r2.verdict, /entre sus clases/);
    assert.ok(!/\bparte\b/i.test(r2.verdict), r2.verdict);
  }
  const r3 = ask("¿Cuánto gasté en la clase Despensa?");
  assert.equal(r3.kind, "answer");
  if (r3.kind === "answer") {
    assert.match(r3.verdict, /La clase «Despensa» de «Comida»/);
    assert.match(r3.verdict, /\$120 gastados de \$250/);
    assert.match(r3.verdict, /dentro del de su tipo/);
    assert.ok(!/\bsubparte\b/i.test(r3.verdict), r3.verdict);
  }
});

test("973 · el presupuesto se encuentra y se nombra por su categoría, la madre", () => {
  const r = ask("¿Cómo va el presupuesto de Alimentos?", true);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.equal(r.family, "sobres");
    assert.match(r.verdict, /El presupuesto de Alimentos/);
    assert.match(r.verdict, /\$300 gastados/);
  }
});

test("973 · la forma del tope no se roba: «¿cuánto me queda de mi presupuesto de Alimentos?» calla en esta puerta", () => {
  const r = ask("¿Cuánto me queda de mi presupuesto de Alimentos?", true);
  assert.ok(r.kind !== "answer" || r.family !== "sobres", JSON.stringify(r).slice(0, 200));
});
