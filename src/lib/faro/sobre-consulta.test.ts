/**
 * sobre-consulta — LA REGLA DE 50, mitad de construcción (1.3.948;
 * diseño de registro ~/workspace/faro-sobres/diseno.md §5). Las
 * respuestas se fijaron antes de construir, del diseño: el sobre por
 * nombre, la parte por nombre, la subparte, el sin repartir de los
 * dos pisos, el pasado, el cierre sellado, el cambio, la doble
 * cuenta (tope y sobre en una respuesta, cada una con su período),
 * la parte a mano dicha a mano, el nombre ambiguo que nombra
 * candidatas y nunca adivina, y las formas que NO son consulta
 * (orden, contrafactual, crear por orden) saliendo por null.
 * Las 15 selladas viven en sobre-consulta-sellado.test.ts y se
 * corren una vez, al cerrar la pieza.
 *
 * Libro de la batería (fijado): el sobre «Viaje a Nicaragua»
 * ($1,000, diciembre 2026) con Comida $400 atada a Alimentos
 * (tope mensual $500) y sus subpartes Despensa $250 (gastado $120)
 * e Higiene $100 (gastado $30); Gustos $300 a mano; Hotel $200
 * atado a la subcategoría hotel (gastado $150). Gastado del sobre:
 * $300. Sin repartir del sobre: $100. Sin repartir de Comida: $50.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial } from "./defaults.ts";
import { responderSobre } from "./sobre-consulta.ts";
import { makeEvent, sealClose } from "./sobre.ts";
import type { Envelope, LedgerState, Line, LineKind } from "./types.ts";

const FOOD = "f-alimentos";
const DESPENSA = "f.alimentos.despensa";
const HIGIENE = "f.alimentos.higiene";
const VIAJES = "v-viajes";
const HOTEL = "v.viajes.hotel";

function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: "2026-12", currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

function viaje(): Envelope {
  return {
    id: "sobre1", name: "Viaje a Nicaragua", totalMinor: 100000, currency: "USD",
    from: "2026-12-01", to: "2026-12-31", state: "live",
    parts: [
      {
        id: "p-comida", name: "Comida", amountMinor: 40000, tie: { kind: "cat", categoryId: FOOD },
        subs: [
          { id: "s-despensa", name: "Despensa", amountMinor: 25000, tie: { kind: "sub", categoryId: FOOD, subId: DESPENSA } },
          { id: "s-higiene", name: "Higiene", amountMinor: 10000, tie: { kind: "sub", categoryId: FOOD, subId: HIGIENE } },
        ],
      },
      { id: "p-gustos", name: "Gustos", amountMinor: 30000, subs: [] },
      { id: "p-hotel", name: "Hotel", amountMinor: 20000, tie: { kind: "sub", categoryId: VIAJES, subId: HOTEL }, subs: [] },
    ],
  };
}

function fixture(): LedgerState {
  const ledger = createInitial("es", "oscuro");
  const food = ledger.structure.categories.find((c) => c.id === FOOD);
  if (food) { food.capMinor = 50000; food.capCurrency = "USD"; }
  ledger.months["2026-12"] = {
    lines: [
      line({ id: "d1", kind: "expense-variable" as LineKind, concept: "Súper", amountMinor: 12000, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-03" }),
      line({ id: "h1", kind: "expense-variable" as LineKind, concept: "Jabón", amountMinor: 3000, categoryId: FOOD, subId: HIGIENE, bookedOn: "2026-12-05" }),
      line({ id: "ho1", kind: "expense-variable" as LineKind, concept: "Hotel", amountMinor: 15000, categoryId: VIAJES, subId: HOTEL, bookedOn: "2026-12-10" }),
    ],
  };
  ledger.settings.display = "USD";
  ledger.settings.rateE4 = 366243;
  ledger.envelopes = [viaje()];
  ledger.envelopeEvents = [
    makeEvent(viaje(), "created", { at: "2026-12-01" }),
    makeEvent(viaje(), "amount", { at: "2026-12-04", partId: "p-comida", partName: "Comida", fromMinor: 35000, toMinor: 40000 }),
  ];
  return ledger;
}

const names = {
  cat: (id: string) => (id === FOOD ? "Alimentos" : id === VIAJES ? "Viajes" : id),
  sub: (id: string) => (id === DESPENSA ? "Despensa" : id === HIGIENE ? "Higiene" : id === HOTEL ? "Hotel" : id),
};
const OPTS = { lang: "es" as const, names, display: "USD" as const, today: "2026-12-19" };
const ask = (state: LedgerState, q: string) => responderSobre(state, q, OPTS);
const askEn = (state: LedgerState, q: string) => responderSobre(state, q, { ...OPTS, lang: "en" as const });

describe("sobre-consulta · el sobre por nombre", () => {
  it("ES01 ¿cuánto llevo en el sobre Viaje a Nicaragua?", () => {
    const r = ask(fixture(), "¿Cuánto llevo en el sobre Viaje a Nicaragua?");
    assert.ok(r && r.verdict.includes("$300") && r.verdict.includes("$700"), r?.verdict);
  });
  it("ES02 ¿cuánto he gastado en el viaje a nicaragua? (sin la palabra sobre)", () => {
    const r = ask(fixture(), "¿Cuánto he gastado en el Viaje a Nicaragua?");
    assert.ok(r && r.verdict.includes("$300"), r?.verdict);
  });
  it("ES03 ¿cómo va mi sobre? con un solo sobre vivo", () => {
    const r = ask(fixture(), "¿Cómo va mi sobre?");
    assert.ok(r && r.verdict.includes("Viaje a Nicaragua") && r.verdict.includes("$300"), r?.verdict);
  });
  it("EN01 how much have I spent in the Viaje a Nicaragua envelope?", () => {
    const r = askEn(fixture(), "How much have I spent in the Viaje a Nicaragua envelope?");
    assert.ok(r && r.verdict.includes("$300") && r.verdict.includes("$700"), r?.verdict);
  });
  it("ES04 el sobre dice su sin repartir en la misma respuesta", () => {
    const r = ask(fixture(), "¿Cuánto llevo en el sobre Viaje a Nicaragua?");
    assert.ok(r && r.verdict.includes("$100") && /sin repartir/.test(r.verdict), r?.verdict);
  });
});

describe("sobre-consulta · la parte y la subparte por nombre", () => {
  it("ES05 ¿cuánto llevo en la parte Comida del sobre?", () => {
    const r = ask(fixture(), "¿Cuánto llevo en la parte Comida del sobre?");
    assert.ok(r && r.verdict.includes("$150") && r.verdict.includes("$250"), r?.verdict);
  });
  it("ES06 la parte trae la DOBLE CUENTA: su tope mensual en la misma respuesta", () => {
    const r = ask(fixture(), "¿Cuánto llevo en la parte Comida del sobre?");
    assert.ok(r && /tope mensual/.test(r.verdict) && r.verdict.includes("$500") && r.verdict.includes("$350"), r?.verdict);
  });
  it("ES07 ¿cuánto gasté en Despensa?", () => {
    const r = ask(fixture(), "¿Cuánto gasté en Despensa?");
    assert.ok(r && r.verdict.includes("$120") && r.verdict.includes("$130"), r?.verdict);
  });
  it("ES08 la subparte declara que su gasto ya vive en su parte", () => {
    const r = ask(fixture(), "¿Cuánto gasté en Despensa?");
    assert.ok(r && /no se suma dos veces/.test(r.verdict), r?.verdict);
  });
  it("ES09 ¿cuánto queda del Hotel?", () => {
    const r = ask(fixture(), "¿Cuánto queda del Hotel?");
    assert.ok(r && r.verdict.includes("$150") && r.verdict.includes("$50"), r?.verdict);
  });
  it("EN02 how much is left in the Hotel part?", () => {
    const r = askEn(fixture(), "How much is left in the Hotel part?");
    assert.ok(r && r.verdict.includes("$50"), r?.verdict);
  });
  it("ES10 la parte A MANO se dice a mano, sin conteo fingido", () => {
    const r = ask(fixture(), "¿Cuánto llevo en Gustos?");
    assert.ok(r && /a mano/.test(r.verdict) && r.verdict.includes("$300") && !/llevas \$/.test(r.verdict), r?.verdict);
  });
  it("EN03 the by-hand part says so in English", () => {
    const r = askEn(fixture(), "How much have I spent in Gustos?");
    assert.ok(r && /by hand/.test(r.verdict) && /no spend count/.test(r.verdict), r?.verdict);
  });
});

describe("sobre-consulta · el sin repartir de los dos pisos", () => {
  it("ES11 ¿cuánto queda sin repartir en el sobre Viaje a Nicaragua?", () => {
    const r = ask(fixture(), "¿Cuánto queda sin repartir en el sobre Viaje a Nicaragua?");
    assert.ok(r && r.verdict.includes("$100") && r.verdict.includes("$900"), r?.verdict);
  });
  it("ES12 ¿cuánto queda sin repartir dentro de Comida?", () => {
    const r = ask(fixture(), "¿Cuánto queda sin repartir dentro de Comida?");
    assert.ok(r && r.verdict.includes("$50"), r?.verdict);
  });
  it("EN04 how much is unassigned in the Viaje a Nicaragua envelope?", () => {
    const r = askEn(fixture(), "How much is unassigned in the Viaje a Nicaragua envelope?");
    assert.ok(r && r.verdict.includes("$100"), r?.verdict);
  });
});

describe("sobre-consulta · el cambio y el cierre", () => {
  it("ES13 ¿qué cambió en el sobre Viaje a Nicaragua?", () => {
    const r = ask(fixture(), "¿Qué cambió en el sobre Viaje a Nicaragua?");
    assert.ok(r && /Comida/.test(r.verdict) && r.verdict.includes("$350") && r.verdict.includes("$400"), r?.verdict);
  });
  it("EN05 what changed in the Viaje a Nicaragua envelope?", () => {
    const r = askEn(fixture(), "What changed in the Viaje a Nicaragua envelope?");
    assert.ok(r && /Comida/.test(r.verdict) && /Changes/.test(r.verdict), r?.verdict);
  });
  it("ES14 ¿cómo cerró el sobre? se cuenta del resumen SELLADO", () => {
    const s = fixture();
    const env = s.envelopes![0];
    const closed: Envelope = { ...env, state: "closed", close: sealClose(s, env, "2027-01-02") };
    s.envelopes = [closed];
    // El libro se mueve después del cierre: la respuesta no se mueve.
    s.months["2026-12"].lines.push(line({ id: "tarde", kind: "expense-variable" as LineKind, concept: "Tarde", amountMinor: 99000, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-20" }));
    const r = ask(s, "¿Cómo cerró el sobre Viaje a Nicaragua?");
    assert.ok(r && /sellado/.test(r.verdict) && r.verdict.includes("$300") && !r.verdict.includes("$1,290"), r?.verdict);
  });
  it("ES15 la parte de un sobre cerrado se cuenta del sello, no del libro", () => {
    const s = fixture();
    const env = s.envelopes![0];
    s.envelopes = [{ ...env, state: "closed", close: sealClose(s, env, "2027-01-02") }];
    const r = ask(s, "¿Cuánto gastó la parte Comida del sobre Viaje a Nicaragua?");
    assert.ok(r && /sellado/.test(r.verdict) && r.verdict.includes("$150"), r?.verdict);
  });
});

describe("sobre-consulta · la ambigüedad se nombra, no se adivina", () => {
  it("ES16 dos sobres con una parte del mismo nombre: nombra a las candidatas", () => {
    const s = fixture();
    const otro: Envelope = { id: "sobre2", name: "Fiesta", totalMinor: 50000, currency: "USD", from: "2026-12-01", to: "2026-12-31", state: "live", parts: [{ id: "p2-comida", name: "Comida", amountMinor: 20000, subs: [] }] };
    s.envelopes = [viaje(), otro];
    const r = ask(s, "¿Cuánto llevo en Comida?");
    assert.ok(r && /más de un presupuesto/.test(r.verdict) && r.verdict.includes("Fiesta") && r.verdict.includes("Viaje a Nicaragua"), r?.verdict);
  });
  it("ES17 «mi sobre» con dos vivos: los nombra y pide cuál", () => {
    const s = fixture();
    s.envelopes = [viaje(), { id: "sobre2", name: "Fiesta", totalMinor: 50000, currency: "USD", from: "2026-12-01", to: "2026-12-31", state: "live", parts: [] }];
    const r = ask(s, "¿Cómo va mi sobre?");
    assert.ok(r && /2 presupuestos vivos/.test(r.verdict) && r.verdict.includes("Fiesta"), r?.verdict);
  });
  it("ES18 sin sobres, la pregunta que los nombra recibe la falta honesta", () => {
    const s = fixture();
    s.envelopes = [];
    const r = ask(s, "¿Cuánto llevo en mi sobre?");
    assert.ok(r && /Todavía no tienes presupuestos/.test(r.verdict), r?.verdict);
  });
});

describe("sobre-consulta · lo que NO es consulta sale por null", () => {
  it("ES19 crear por orden no nace: «crea un sobre para la fiesta» calla", () => {
    assert.equal(ask(fixture(), "Crea un sobre para la fiesta con $500"), null);
  });
  it("ES20 la orden de cambio calla: «sube Comida a $500»", () => {
    assert.equal(ask(fixture(), "Sube la parte Comida del sobre a $500"), null);
  });
  it("ES21 la orden de borrar calla: «borra el sobre Viaje a Nicaragua»", () => {
    assert.equal(ask(fixture(), "Borra el sobre Viaje a Nicaragua"), null);
  });
  it("ES22 el contrafactual calla: «si no hubiera gastado en el sobre…»", () => {
    assert.equal(ask(fixture(), "Si no hubiera gastado en el sobre Viaje a Nicaragua, ¿cuánto tendría?"), null);
  });
  it("ES23 una pregunta ajena calla: «¿cuánto debo de la Visa?»", () => {
    assert.equal(ask(fixture(), "¿Cuánto debo de la Visa?"), null);
  });
  it("ES24 una pregunta de tope a secas calla: es de la familia presupuesto", () => {
    assert.equal(ask(fixture(), "¿Cuánto me queda de mi presupuesto de Alimentos?"), null);
  });
  it("EN06 an order in English stays silent: delete the envelope", () => {
    assert.equal(askEn(fixture(), "Delete the Viaje a Nicaragua envelope"), null);
  });
  it("ES25 el saludo a secas calla: es de la cordialidad", () => {
    assert.equal(ask(fixture(), "Hola"), null);
  });
});

describe("sobre-consulta · el pasado se dice pasado", () => {
  it("ES26 la parte pasada por su exceso, con su cifra", () => {
    const s = fixture();
    s.months["2026-12"].lines.push(line({ id: "extra", kind: "expense-variable" as LineKind, concept: "Extra", amountMinor: 30000, categoryId: VIAJES, subId: HOTEL, bookedOn: "2026-12-15" }));
    const r = ask(s, "¿Me pasé en el Hotel del sobre?");
    assert.ok(r && /pasado por/.test(r.verdict) && r.verdict.includes("$250"), r?.verdict);
  });
  it("ES27 el sobre pasado se dice pasado en su respuesta entera", () => {
    const s = fixture();
    s.months["2026-12"].lines.push(line({ id: "extra2", kind: "expense-variable" as LineKind, concept: "Extra", amountMinor: 80000, categoryId: VIAJES, subId: HOTEL, bookedOn: "2026-12-15" }));
    const r = ask(s, "¿Cuánto llevo en el sobre Viaje a Nicaragua?");
    assert.ok(r && /pasaste/.test(r.verdict) && r.verdict.includes("$100"), r?.verdict);
  });
});
