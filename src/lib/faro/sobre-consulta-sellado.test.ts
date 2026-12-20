/**
 * sobre-consulta — LA REGLA DE 50, mitad SELLADA (1.3.948; diseño
 * ~/workspace/faro-sobres/diseno.md §5). Quince preguntas escritas
 * solo desde el diseño, sin mirar las respuestas del módulo, con
 * sus respuestas fijadas de antemano. Se corren UNA vez, al cerrar
 * la pieza, y al leerse se queman: un fallo aquí es un hallazgo que
 * se declara, no una respuesta que se reescribe en silencio.
 *
 * Libro fijado: el mismo de la mitad de construcción (sobre «Viaje
 * a Nicaragua» $1,000 con Comida $400/Despensa $250/Higiene $100,
 * Gustos $300 a mano, Hotel $200; gastado $300) más las variantes
 * que cada pregunta declara en su propio cuerpo.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial } from "./defaults.ts";
import { responderSobre } from "./sobre-consulta.ts";
import { sealClose } from "./sobre.ts";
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
    ],
  };
  ledger.settings.display = "USD";
  ledger.settings.rateE4 = 366243;
  ledger.envelopes = [viaje()];
  return ledger;
}

const names = {
  cat: (id: string) => (id === FOOD ? "Alimentos" : id === VIAJES ? "Viajes" : id),
  sub: (id: string) => (id === DESPENSA ? "Despensa" : id === HIGIENE ? "Higiene" : id === HOTEL ? "Hotel" : id),
};
const OPTS = { lang: "es" as const, names, display: "USD" as const, today: "2026-12-19" };
const ask = (s: LedgerState, q: string) => responderSobre(s, q, OPTS);
const askEn = (s: LedgerState, q: string) => responderSobre(s, q, { ...OPTS, lang: "en" as const });

describe("sobre-consulta · LAS 15 SELLADAS (se corren una vez)", () => {
  it("S01 el sobre en córdobas se cuenta en córdobas y no trae piezas en dólares", () => {
    const s = fixture();
    s.envelopes = [{ id: "s-nio", name: "Cuota del barrio", totalMinor: 3662430, currency: "NIO", from: "2026-12-01", to: "2026-12-31", state: "live", parts: [{ id: "p-nio", name: "Materiales", amountMinor: 3662430, tie: { kind: "cat", categoryId: FOOD }, subs: [] }] }];
    const r = ask(s, "¿Cuánto llevo en el sobre Cuota del barrio?");
    assert.ok(r && r.verdict.includes("C$") && r.verdict.includes("$150") === false && r.pieces.length === 0, r?.verdict);
  });
  it("S02 la parte atada a una subcategoría responde sin nombrar el sobre entero", () => {
    const r = ask(fixture(), "¿cuánto llevo en el hotel del viaje?");
    assert.ok(r && r.verdict.includes("$150") && r.verdict.includes("$50"), r?.verdict);
  });
  it("S03 el sobre repartido de más lo declara al preguntar por él", () => {
    const s = fixture();
    const env = viaje();
    env.parts[1] = { ...env.parts[1], amountMinor: 50000 };
    s.envelopes = [env];
    const r = ask(s, "¿Cuánto queda sin repartir en el sobre Viaje a Nicaragua?");
    assert.ok(r && /repartido de más/.test(r.verdict) && r.verdict.includes("$100"), r?.verdict);
  });
  it("S04 las subpartes repartidas de más que su parte se declaran", () => {
    const s = fixture();
    const env = viaje();
    env.parts[0] = { ...env.parts[0], subs: env.parts[0].subs.map((x) => ({ ...x, amountMinor: 30000 })) };
    s.envelopes = [env];
    const r = ask(s, "¿Cuánto queda sin repartir dentro de Comida?");
    assert.ok(r && /de más/.test(r.verdict) && r.verdict.includes("$200"), r?.verdict);
  });
  it("S05 «¿qué cambió?» en un sobre sin registro lo dice sin inventar", () => {
    const s = fixture();
    s.envelopeEvents = [];
    const r = ask(s, "¿Qué cambió en el sobre Viaje a Nicaragua?");
    assert.ok(r && /no tiene cambios registrados/.test(r.verdict), r?.verdict);
  });
  it("S06 la parte a mano de un sobre cerrado se cuenta del sello, como a mano", () => {
    const s = fixture();
    const env = viaje();
    s.envelopes = [{ ...env, state: "closed", close: sealClose(s, env, "2027-01-02") }];
    const r = ask(s, "¿Cuánto gastó Gustos en el sobre Viaje a Nicaragua?");
    assert.ok(r && /a mano/.test(r.verdict) && r.verdict.includes("$300"), r?.verdict);
  });
  it("S07 how did the envelope close? — el sello, en inglés", () => {
    const s = fixture();
    const env = viaje();
    s.envelopes = [{ ...env, state: "closed", close: sealClose(s, env, "2027-01-02") }];
    const r = askEn(s, "How did the Viaje a Nicaragua envelope close?");
    assert.ok(r && /sealed/.test(r.verdict) && r.verdict.includes("$300"), r?.verdict);
  });
  it("S08 sin nombre y con dos sobres vivos, el sin repartir nombra a los dos", () => {
    const s = fixture();
    s.envelopes = [viaje(), { id: "sobre2", name: "Fiesta", totalMinor: 50000, currency: "USD", from: "2026-12-01", to: "2026-12-31", state: "live", parts: [] }];
    const r = ask(s, "¿Cuánto queda sin repartir en mis sobres?");
    assert.ok(r && r.verdict.includes("Fiesta") && r.verdict.includes("Viaje a Nicaragua"), r?.verdict);
  });
  it("S09 la orden de archivar con nombre de sobre calla: no es consulta", () => {
    assert.equal(ask(fixture(), "Archiva el sobre Viaje a Nicaragua"), null);
  });
  it("S10 la subparte de un sobre cerrado se cuenta del sello", () => {
    const s = fixture();
    const env = viaje();
    s.envelopes = [{ ...env, state: "closed", close: sealClose(s, env, "2027-01-02") }];
    const r = ask(s, "¿Cuánto gastó Despensa?");
    assert.ok(r && /sellado/.test(r.verdict) && r.verdict.includes("$120"), r?.verdict);
  });
  it("S11 nombrando el sobre, su parte gana aunque comparta nombre con otra cosa", () => {
    const r = ask(fixture(), "En el sobre Viaje a Nicaragua, ¿cuánto va la parte Comida?");
    assert.ok(r && r.verdict.includes("$150") && r.verdict.includes("Comida"), r?.verdict);
  });
  it("S12 el nombre del sobre a secas, sin pregunta, calla", () => {
    assert.equal(ask(fixture(), "El sobre Viaje a Nicaragua"), null);
  });
  it("S13 «¿cuánto me queda del sobre?» da lo que queda del total", () => {
    const r = ask(fixture(), "¿Cuánto me queda del sobre Viaje a Nicaragua?");
    assert.ok(r && r.verdict.includes("$700"), r?.verdict);
  });
  it("S14 el contrafactual en inglés calla", () => {
    assert.equal(askEn(fixture(), "If I hadn't spent in the Viaje a Nicaragua envelope, how much would I have?"), null);
  });
  it("S15 la pregunta por el sobre en inglés trae su cuenta entera", () => {
    const r = askEn(fixture(), "How much have I spent in the Viaje a Nicaragua envelope, and how much is left?");
    assert.ok(r && r.verdict.includes("$300") && r.verdict.includes("$700"), r?.verdict);
  });
});
