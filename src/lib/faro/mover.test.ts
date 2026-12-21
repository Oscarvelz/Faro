/**
 * mover — MOVER TIPOS Y CLASES ENTRE CATEGORÍAS (orden de Oscar,
 * 2026-12-20): el tipo viaja entero a otra categoría sin recrearlo;
 * si la categoría no tiene plan, nace uno; las líneas asentadas al
 * tipo o a la clase lo siguen y la cuenta no se pierde.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial } from "./defaults.ts";
import { movePartToCategory, moveSubToPart } from "./mover.ts";
import { envelopeFigure, envelopesOf } from "./sobre.ts";
import type { Envelope, LedgerState, Line, LineKind } from "./types.ts";

const VIAJES = "v-viajes";
const CASA = "f-casa";
const HOTEL = "v.viajes.hotel";

function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: "2026-12", currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

function planViajes(): Envelope {
  return {
    id: "plan-viajes", name: "Trip", categoryId: VIAJES, totalMinor: 120000, currency: "USD",
    from: "2026-12-01", to: "2026-12-31", state: "live",
    parts: [
      {
        id: "p-transp", name: "Transporte", amountMinor: 40000, tie: { kind: "sub", categoryId: VIAJES, subId: "v.viajes.transporte" },
        subs: [
          { id: "s-maletas", name: "Maletas", amountMinor: 8000 },
          { id: "s-docs", name: "Documentos", amountMinor: 4000 },
        ],
      },
      { id: "p-hotel", name: "Hotel", amountMinor: 50000, tie: { kind: "sub", categoryId: VIAJES, subId: HOTEL }, subs: [] },
    ],
  };
}

function planCasa(): Envelope {
  return {
    id: "plan-casa", name: "Casa 2026", categoryId: CASA, totalMinor: 60000, currency: "USD",
    from: "2026-12-01", to: "2026-12-31", state: "live",
    parts: [{ id: "p-renta", name: "Renta", amountMinor: 60000, subs: [] }],
  };
}

function fixture(withCasa = true): LedgerState {
  const ledger = createInitial("es", "oscuro");
  ledger.months["2026-12"] = {
    lines: [
      line({ id: "l1", kind: "expense-variable" as LineKind, concept: "Fotocopias", amountMinor: 1825, categoryId: VIAJES, subId: "v.viajes.transporte", bookedOn: "2026-12-08", partRef: { envId: "plan-viajes", partId: "p-transp", subId: "s-docs" } }),
      line({ id: "l2", kind: "expense-variable" as LineKind, concept: "Hotel", amountMinor: 48620, categoryId: VIAJES, subId: HOTEL, bookedOn: "2026-12-09" }),
    ],
  };
  ledger.envelopes = withCasa ? [planViajes(), planCasa()] : [planViajes()];
  ledger.envelopeEvents = [];
  return ledger;
}

describe("mover · el tipo a otra categoría", () => {
  it("viaja entero al plan vivo de destino, con sus clases y su cuenta", () => {
    const after = movePartToCategory(fixture(), "plan-viajes", "p-transp", CASA, "Casa", "2026-12-20");
    const src = envelopesOf(after).find((e) => e.id === "plan-viajes")!;
    const dst = envelopesOf(after).find((e) => e.id === "plan-casa")!;
    assert.equal(src.parts.length, 1, "el origen se queda con Hotel");
    assert.equal(dst.parts.length, 2, "el destino gana el tipo");
    const moved = dst.parts.find((p) => p.id === "p-transp")!;
    assert.equal(moved.subs.length, 2, "las clases viajan con el tipo");
    assert.equal(moved.tie?.kind, "sub", "la atadura viaja: mira a la estructura, no al plan");
    const l1 = after.months["2026-12"].lines.find((l) => l.id === "l1")!;
    assert.equal(l1.partRef?.envId, "plan-casa", "la línea asentada sigue al tipo");
    const fig = envelopeFigure(after, dst);
    assert.equal(fig.parts.find((pf) => pf.part.id === "p-transp")!.subs.find((sf) => sf.sub.id === "s-docs")!.spentMinor, 1825, "la clase cuenta en su casa nueva");
  });
  it("si la categoría no tiene plan, nace uno con las fechas del origen", () => {
    const after = movePartToCategory(fixture(false), "plan-viajes", "p-hotel", CASA, "Casa", "2026-12-20");
    const born = envelopesOf(after).find((e) => e.categoryId === CASA)!;
    assert.ok(born, "el plan nace");
    assert.equal(born.name, "Casa");
    assert.equal(born.from, "2026-12-01");
    assert.equal(born.to, "2026-12-31");
    assert.equal(born.totalMinor, 50000, "su total es el monto del tipo que llega");
    assert.equal(born.parts[0].id, "p-hotel");
    assert.equal(envelopeFigure(after, born).spentMinor, 48620, "y cuenta desde su nacimiento");
  });
  it("no se mueve a su propia categoría ni a un plan de otra moneda", () => {
    const s = fixture();
    assert.equal(movePartToCategory(s, "plan-viajes", "p-hotel", VIAJES, "Viajes", "2026-12-20"), s);
  });
});

describe("mover · la clase a otro tipo", () => {
  it("viaja a otro plan y su línea la sigue", () => {
    const after = moveSubToPart(fixture(), "plan-viajes", "p-transp", "s-docs", "plan-casa", "p-renta", "2026-12-20");
    const dst = envelopesOf(after).find((e) => e.id === "plan-casa")!;
    assert.equal(dst.parts[0].subs[0].id, "s-docs");
    const l1 = after.months["2026-12"].lines.find((l) => l.id === "l1")!;
    assert.deepEqual(l1.partRef, { envId: "plan-casa", partId: "p-renta", subId: "s-docs" });
    assert.equal(envelopeFigure(after, dst).parts[0].subs[0].spentMinor, 1825, "la clase cuenta tras el viaje");
  });
  it("viaja a otro tipo del mismo plan", () => {
    const after = moveSubToPart(fixture(), "plan-viajes", "p-transp", "s-maletas", "plan-viajes", "p-hotel", "2026-12-20");
    const src = envelopesOf(after).find((e) => e.id === "plan-viajes")!;
    assert.equal(src.parts.find((p) => p.id === "p-transp")!.subs.length, 1);
    assert.equal(src.parts.find((p) => p.id === "p-hotel")!.subs[0].id, "s-maletas");
  });
});
