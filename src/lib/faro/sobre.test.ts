/**
 * sobre — LA BATERÍA DE CIFRAS DE LA CUENTA (1.3.948; diseño de
 * registro ~/workspace/faro-sobres/diseno.md §3 y §7). Las cifras se
 * fijaron antes de construir, del diseño: la suma de dos pisos (la
 * parte manda, la subparte desglosa, nada se suma dos veces), la
 * parte a mano sin conteo fingido, la parte a mano que cuenta por sus
 * subpartes atadas, lo no convertido sin tasa declarado, la cerca de
 * solapes nombrada, el cierre sellado que no se mueve, la precedencia
 * de Queda a mitad de mes (el menor entre el resto del tope y el
 * resto de la parte) y la prueba de recarga del libro.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial, isLedgerDeep } from "./defaults.ts";
import { quedaFigure } from "./queda.ts";
import { envelopeFigure, sealClose, sealDueEnvelopes, tieConflict } from "./sobre.ts";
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
  ledger.months["2026-12"] = {
    lines: [
      line({ id: "d1", kind: "expense-variable" as LineKind, concept: "Súper", amountMinor: 12000, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-03" }),
      line({ id: "h1", kind: "expense-variable" as LineKind, concept: "Jabón", amountMinor: 3000, categoryId: FOOD, subId: HIGIENE, bookedOn: "2026-12-05" }),
      line({ id: "ho1", kind: "expense-variable" as LineKind, concept: "Hotel", amountMinor: 15000, categoryId: VIAJES, subId: HOTEL, bookedOn: "2026-12-10" }),
      line({ id: "off", kind: "expense-variable" as LineKind, concept: "Inactivo", amountMinor: 77700, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-06", active: false }),
      line({ id: "rst", kind: "expense-variable" as LineKind, concept: "En descanso", amountMinor: 55500, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-06", rest: true }),
    ],
  };
  ledger.months["2027-01"] = {
    lines: [
      line({ id: "fuera", kind: "expense-variable" as LineKind, concept: "Fuera de rango", amountMinor: 99900, categoryId: FOOD, subId: DESPENSA, bookedOn: "2027-01-05", monthKey: "2027-01" }),
    ],
  };
  ledger.settings.display = "USD";
  ledger.settings.rateE4 = 366243;
  ledger.envelopes = [viaje()];
  return ledger;
}

describe("sobre · la cuenta de dos pisos", () => {
  it("la parte manda y la subparte desglosa: nada se suma dos veces", () => {
    const f = envelopeFigure(fixture(), viaje());
    const comida = f.parts[0];
    assert.equal(comida.spentMinor, 15000, "la parte cuenta su categoría entera");
    assert.equal(comida.subs[0].spentMinor, 12000, "despensa desglosa dentro de la parte");
    assert.equal(comida.subs[1].spentMinor, 3000, "higiene desglosa dentro de la parte");
    assert.equal(comida.unassignedMinor, 5000, "lo no repartido dentro de la parte: 400 − 350");
    assert.equal(f.parts[2].spentMinor, 15000, "la parte atada a una subcategoría cuenta esa sub");
    assert.equal(f.spentMinor, 30000, "el sobre suma partes: 150 + 150, nunca las subpartes por su lado");
    assert.equal(f.allocatedMinor, 90000);
    assert.equal(f.unassignedMinor, 10000, "sin repartir del sobre: 1000 − 900");
    assert.equal(f.leftMinor, 70000);
  });

  it("la parte a mano no finge conteo: spentMinor null", () => {
    const f = envelopeFigure(fixture(), viaje());
    assert.equal(f.parts[1].spentMinor, null);
    assert.equal(f.parts[1].leftMinor, 30000, "a mano, lo que le queda es su monto entero");
  });

  it("la parte a mano con subparte atada cuenta por su subparte", () => {
    const env = viaje();
    env.parts[0].tie = undefined;
    env.parts[0].subs = [env.parts[0].subs[0]];
    const f = envelopeFigure(fixture(), env);
    assert.equal(f.parts[0].spentMinor, 12000, "solo la despensa atada; la higiene sin atadura no entra");
  });

  it("sin tasa, lo de la otra moneda queda sin contar y declarado", () => {
    const ledger = fixture();
    ledger.settings.rateE4 = 0;
    ledger.months["2026-12"].lines.push(
      line({ id: "nio1", kind: "expense-variable" as LineKind, concept: "Mercado", amountMinor: 36600, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-07", currency: "NIO" }),
    );
    const f = envelopeFigure(ledger, viaje());
    assert.equal(f.parts[0].spentMinor, 15000, "la línea en córdobas no se inventa en dólares");
    assert.deepEqual(f.uncounted, [{ currency: "NIO", minor: 36600, count: 1 }]);
  });

  it("con tasa, convierte por línea y lo declara", () => {
    const ledger = fixture();
    ledger.months["2026-12"].lines.push(
      line({ id: "nio1", kind: "expense-variable" as LineKind, concept: "Mercado", amountMinor: 366243, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-07", currency: "NIO" }),
    );
    const f = envelopeFigure(ledger, viaje());
    assert.equal(f.converted, true);
    assert.equal(f.parts[0].spentMinor, 15000 + 10000, "C$3,662.43 a 36.6243 = $100");
  });
});

describe("sobre · la cerca de solapes", () => {
  it("la misma categoría en dos sobres con fechas cruzadas: conflicto nombrado", () => {
    const ledger = fixture();
    const hit = tieConflict(ledger, { from: "2026-12-15", to: "2027-01-15", envelopeId: "otro" }, { kind: "cat", categoryId: FOOD });
    assert.ok(hit && hit.envelopeName === "Viaje a Nicaragua" && hit.partName === "Comida");
  });

  it("fechas que no se cruzan: no hay conflicto", () => {
    const ledger = fixture();
    const hit = tieConflict(ledger, { from: "2027-02-01", to: "2027-02-28", envelopeId: "otro" }, { kind: "cat", categoryId: FOOD });
    assert.equal(hit, null);
  });

  it("una parte a la categoría y otra a su subcategoría en el mismo sobre: conflicto", () => {
    const ledger = fixture();
    const hit = tieConflict(ledger, { from: "2026-12-01", to: "2026-12-31", envelopeId: "sobre1" }, { kind: "sub", categoryId: FOOD, subId: HIGIENE }, { partId: "nueva" });
    assert.ok(hit, "la categoría ya está atada en este sobre");
  });

  it("dos subcategorías distintas de la misma categoría: legítimo", () => {
    const ledger = fixture();
    ledger.envelopes = [{
      id: "sx", name: "X", totalMinor: 1000, currency: "USD", from: "2026-12-01", to: "2026-12-31", state: "live",
      parts: [{ id: "px", name: "Despensa", amountMinor: 500, tie: { kind: "sub", categoryId: FOOD, subId: DESPENSA }, subs: [] }],
    }];
    const hit = tieConflict(ledger, { from: "2026-12-01", to: "2026-12-31", envelopeId: "sx" }, { kind: "sub", categoryId: FOOD, subId: HIGIENE }, { partId: "py" });
    assert.equal(hit, null);
  });

  it("la parte contra sus propias subpartes no choca: son su desglose (banco 948)", () => {
    const ledger = fixture();
    // Editar la atadura de Comida (categoría Alimentos) teniéndola ya:
    // sus subpartes Despensa e Higiene atan subs de esa categoría y
    // son el segundo piso de la misma parte, no un solape.
    const hit = tieConflict(ledger, { from: "2026-12-01", to: "2026-12-31", envelopeId: "sobre1" }, { kind: "cat", categoryId: FOOD }, { partId: "p-comida" });
    assert.equal(hit, null);
    // Y al revés: editar la subparte Despensa contra la atadura de
    // su propia parte tampoco choca.
    const hit2 = tieConflict(ledger, { from: "2026-12-01", to: "2026-12-31", envelopeId: "sobre1" }, { kind: "sub", categoryId: FOOD, subId: DESPENSA }, { partId: "p-comida", subId: "s-despensa" });
    assert.equal(hit2, null);
  });

  it("dos subpartes hermanas atadas al mismo sub: conflicto (duplicado exacto)", () => {
    const ledger = fixture();
    const hit = tieConflict(ledger, { from: "2026-12-01", to: "2026-12-31", envelopeId: "sobre1" }, { kind: "sub", categoryId: FOOD, subId: DESPENSA }, { partId: "p-comida", subId: "s-nueva" });
    assert.ok(hit, "Despensa ya está atada dentro de la misma parte");
  });

  it("el sobre archivado no ocupa: su atadura queda libre", () => {
    const ledger = fixture();
    ledger.envelopes = [{ ...viaje(), state: "archived" }];
    const hit = tieConflict(ledger, { from: "2026-12-01", to: "2026-12-31", envelopeId: "otro" }, { kind: "cat", categoryId: FOOD });
    assert.equal(hit, null);
  });
});

describe("sobre · el cierre sellado", () => {
  it("el resumen nace con las cifras del momento y no se mueve", () => {
    const ledger = fixture();
    const close = sealClose(ledger, viaje(), "2027-01-01");
    assert.equal(close.spentMinor, 30000);
    assert.equal(close.parts[0].spentMinor, 15000);
    assert.equal(close.parts[1].spentMinor, null, "la parte a mano entra separada, sin conteo");
    ledger.months["2026-12"].lines[0].amountMinor = 99000;
    assert.equal(close.spentMinor, 30000, "corregir el libro después no mueve el sello");
  });

  it("al pasar el fin, el sobre se sella solo y deja su evento", () => {
    const ledger = fixture();
    const env = { ...viaje(), from: "2026-11-01", to: "2026-11-30" };
    ledger.envelopes = [env];
    const next = sealDueEnvelopes(ledger, "2026-12-01");
    assert.equal(next.envelopes?.[0].state, "closed");
    assert.ok(next.envelopes?.[0].close, "con su resumen sellado");
    assert.ok((next.envelopeEvents ?? []).some((e) => e.kind === "closed" && e.envelopeId === "sobre1"));
    const again = sealDueEnvelopes(next, "2026-12-02");
    assert.equal(again, next, "sellar dos veces no duplica");
  });
});

describe("sobre · Queda y el menor de los dos restos", () => {
  const KEY = "2026-10";
  const TODAY = "2026-10-22";
  function qFixture(withEnvelope: boolean): LedgerState {
    const ledger = createInitial("es", "oscuro");
    const food = ledger.structure.categories.find((c) => c.id === FOOD);
    if (!food) throw new Error("missing food");
    food.capMinor = 50000;
    food.capCurrency = "USD";
    ledger.months[KEY] = {
      lines: [
        line({ id: "sal", kind: "income-fixed" as LineKind, concept: "Salario", amountMinor: 200000, bookedOn: "2026-10-05", monthKey: KEY }),
        line({ id: "g1", kind: "expense-variable" as LineKind, concept: "Súper", amountMinor: 25000, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-10-08", monthKey: KEY }),
      ],
    };
    ledger.settings.display = "USD";
    ledger.settings.rateE4 = 366243;
    if (withEnvelope) {
      ledger.envelopes = [{
        id: "sq", name: "Mes", totalMinor: 30000, currency: "USD", from: "2026-10-01", to: "2026-10-31", state: "live",
        parts: [{ id: "pq", name: "Comida", amountMinor: 30000, tie: { kind: "cat", categoryId: FOOD }, subs: [] }],
      }];
    }
    return ledger;
  }

  it("sin sobre, la reserva es el resto del tope: $250", () => {
    const q = quedaFigure(qFixture(false), KEY, "es", TODAY);
    assert.equal(q.budgets.find((b) => b.catId === FOOD)?.left, 25000);
  });

  it("con sobre vivo y hoy dentro, la reserva es el menor: el resto de la parte, $50", () => {
    const q = quedaFigure(qFixture(true), KEY, "es", TODAY);
    assert.equal(q.budgets.find((b) => b.catId === FOOD)?.left, 5000, "min(resto del tope 250, resto de la parte 50)");
  });
});

describe("sobre · el peso de la cuenta (la cura del lag no se deshace)", () => {
  it("un libro grande se cuenta en una pasada, sin filas cuadráticas", () => {
    const ledger = createInitial("es", "oscuro");
    // 36 meses × 300 líneas de gasto en la categoría atada.
    for (let m = 0; m < 36; m++) {
      const y = 2024 + Math.floor(m / 12), mm = String((m % 12) + 1).padStart(2, "0");
      const key = `${y}-${mm}`;
      ledger.months[key] = {
        lines: Array.from({ length: 300 }, (_, i) => line({
          id: `${key}-${i}`, kind: "expense-variable" as LineKind, concept: "Gasto", amountMinor: 100,
          categoryId: FOOD, subId: DESPENSA, bookedOn: `${key}-15`, monthKey: key,
        })),
      };
    }
    ledger.settings.rateE4 = 366243;
    const env: Envelope = {
      id: "big", name: "Grande", totalMinor: 99999999, currency: "USD",
      from: "2024-01-01", to: "2026-12-31", state: "live",
      parts: [{ id: "pb", name: "Comida", amountMinor: 9999999, tie: { kind: "cat", categoryId: FOOD }, subs: [{ id: "sb", name: "Despensa", amountMinor: 999999, tie: { kind: "sub", categoryId: FOOD, subId: DESPENSA } }] }],
    };
    const t0 = performance.now();
    const f = envelopeFigure(ledger, env);
    const ms = performance.now() - t0;
    assert.equal(f.spentMinor, 36 * 300 * 100);
    assert.ok(ms < 900, `la pasada tardó ${ms.toFixed(0)} ms sobre 10.800 líneas`);
  });
});

describe("sobre · la ruta B: el gasto nombra su tipo y su clase (Oscar, 2026-12-20)", () => {
  it("una clase sin atadura cuenta lo que se le asienta por nombre, y el destino manda sobre la atadura", () => {
    const ledger = fixture();
    const env = viaje();
    env.parts[1].subs = [
      { id: "s-recuerdos", name: "Recuerdos", amountMinor: 5000 },
      { id: "s-vuelos", name: "Vuelos", amountMinor: 7000 },
    ];
    ledger.envelopes = [env];
    ledger.months["2026-12"].lines.push(
      line({ id: "r1", kind: "expense-variable" as LineKind, concept: "Imán", amountMinor: 2750, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-08", partRef: { envId: "sobre1", partId: "p-gustos", subId: "s-recuerdos" } }),
      line({ id: "r2", kind: "expense-variable" as LineKind, concept: "Tour", amountMinor: 1000, categoryId: FOOD, subId: "", bookedOn: "2026-12-09", partRef: { envId: "sobre1", partId: "p-gustos" } }),
    );
    const f = envelopeFigure(ledger, env);
    const gustos = f.parts[1];
    assert.equal(gustos.spentMinor, 3750, "el tipo sin atadura cuenta lo asentado a su nombre (2750 + 1000)");
    assert.equal(gustos.subs[0].spentMinor, 2750, "la clase cuenta su línea asentada");
    assert.equal(gustos.subs[0].leftMinor, 2250, "a la clase le quedan 2250 de 5000");
    assert.equal(gustos.subs[1].spentMinor, null, "la clase sin atadura y sin asientos sigue a mano: no finge conteo");
    assert.equal(f.parts[0].spentMinor, 15000, "la parte atada no roba las líneas asentadas a otro destino (12000 + 3000)");
    assert.equal(f.spentMinor, 15000 + 3750 + 15000, "el total del plan suma tipos, una sola vez");
  });
  it("la línea con destino sobrevive a la puerta de carga del libro", () => {
    const ledger = fixture();
    ledger.months["2026-12"].lines.push(
      line({ id: "r9", kind: "expense-variable" as LineKind, concept: "Imán", amountMinor: 100, categoryId: FOOD, subId: DESPENSA, bookedOn: "2026-12-08", partRef: { envId: "sobre1", partId: "p-gustos", subId: "s-recuerdos" } }),
    );
    const back = JSON.parse(JSON.stringify(ledger)) as LedgerState;
    assert.equal(isLedgerDeep(back), true, "el libro con destinos pasa la puerta");
    assert.equal(back.months["2026-12"].lines.find((l) => l.id === "r9")?.partRef?.subId, "s-recuerdos", "el destino llega entero");
  });
});

describe("sobre · la recarga del libro", () => {
  it("crear, guardar, cerrar y reabrir: el sobre sigue ahí entero", () => {
    const ledger = fixture();
    ledger.envelopeEvents = [{ id: "e1", envelopeId: "sobre1", envelopeName: "Viaje a Nicaragua", at: "2026-12-01", kind: "created" }];
    const raw = JSON.stringify(ledger);
    const back = JSON.parse(raw) as LedgerState;
    assert.equal(isLedgerDeep(back), true, "el libro con sobres pasa la puerta de carga");
    assert.equal(back.envelopes?.[0].parts[0].subs.length, 2);
    assert.equal(back.envelopeEvents?.length, 1);
  });
});
