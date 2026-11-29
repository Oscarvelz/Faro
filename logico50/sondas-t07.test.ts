// ESPACIO LÓGICO DE LOS 50 · T07 COMPARTIR — las sondas del banco-t07.
// La mesa y la financiación son ley pura del cliente (share.ts,
// funding.ts); el servidor (shared.sql, memberships.sql) se censó
// para las entradas de código. Cifras fijadas a mano ANTES.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { applyMirror, funderOf, fundingMapOf, makeMirror, stampFunding } from "../src/lib/faro/funding.ts";
import { canInvite, emptyMesa, mesaKey, plausibleEmail, previewFor, previewStale, type MesaState } from "../src/lib/faro/share.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const state = createInitial("es", "claro");
const CATS = state.structure.categories.map((c) => c.id);
const mesa = (p: Partial<MesaState>): MesaState => ({ ...emptyMesa, ...p });

describe("T07 · Compartir — la mesa", () => {
  it("L7-01 sin papel no hay trato", () =>
    assert.equal(mesaKey(mesa({ email: "ana@x.co", scope: { all: true }, role: null })), null));
  it("L7-02 áreas elegidas pero ninguna marcada tampoco es trato", () =>
    assert.equal(mesaKey(mesa({ email: "ana@x.co", scope: { cats: [] }, role: "note" })), null));
  it("L7-03 la identidad del trato es su sustancia, no su escritura", () => {
    const a = mesaKey(mesa({ email: " Ana@X.co ", scope: { cats: ["b", "a"] }, role: "note" }));
    const b = mesaKey(mesa({ email: "ana@x.co", scope: { cats: ["a", "b"] }, role: "note" }));
    assert.ok(a !== null);
    assert.equal(a, b);
  });
  it("L7-04 invitar tiene una sola puerta y pasa por la vista previa", () => {
    const m = mesa({ email: "ana@x.co", scope: { all: true }, role: "view" });
    assert.equal(canInvite(m), false);
    assert.equal(canInvite({ ...m, previewed: mesaKey(m) }), true);
  });
  it("L7-05 tocar un paso mata la vista previa", () => {
    const m = mesa({ email: "ana@x.co", scope: { all: true }, role: "view" });
    const seen = { ...m, previewed: mesaKey(m) };
    const touched = { ...seen, role: "note" as const };
    assert.equal(previewStale(touched), true);
    assert.equal(canInvite(touched), false);
  });
  it("L7-06 sin vista previa no hay nada viejo", () =>
    assert.equal(previewStale(emptyMesa), false));
  it("L7-07 el correo plausible es de forma", () => {
    assert.equal(plausibleEmail("a@b.co"), true);
    assert.equal(plausibleEmail("a@b"), false);
    assert.equal(plausibleEmail("a@c"), false);
    assert.equal(plausibleEmail("a b@c.co"), false);
  });
  it("L7-17 «todo» y «todas marcadas» no son el mismo trato", () => {
    const all = mesaKey(mesa({ email: "ana@x.co", scope: { all: true }, role: "note" }));
    const each = mesaKey(mesa({ email: "ana@x.co", scope: { cats: [...CATS] }, role: "note" }));
    assert.ok(all !== null && each !== null);
    assert.notEqual(all, each);
  });
});

describe("T07 · Compartir — la cuenta de la vista previa", () => {
  it("L7-08 la previa parte la estructura en dos, sin resto", () => {
    const p = previewFor(state, { cats: [CATS[0]!, CATS[2]!] }, "view");
    assert.deepEqual(p.seesCats, [CATS[0], CATS[2]]);
    assert.equal(p.seesCats.length + p.notSeesCats.length, CATS.length);
    assert.ok(p.notSeesCats.every((id) => !p.seesCats.includes(id)));
  });
  it("L7-09 el papel se lee en capacidades", () => {
    assert.deepEqual([...previewFor(state, { all: true }, "view").canDo].sort(), ["advisor-own-world", "read-lines"]);
    assert.deepEqual([...previewFor(state, { all: true }, "note").canDo].sort(), ["advisor-own-world", "note-lines", "own-drafts", "sign-lines"]);
  });
  it("L7-10 ni con alcance total viaja lo que nunca viaja", () => {
    const p = previewFor(state, { all: true }, "note");
    assert.deepEqual([...p.neverTravels].sort(), ["audit", "drafts", "settings"]);
    assert.deepEqual(p.notSeesCats, []);
    assert.equal(p.seesCats.length, CATS.length);
  });
  it("L7-11 la previa dice quién financia cada área", () => {
    const st: LedgerState = { ...state, funding: { [CATS[0]!]: "cuenta-de-ana" } };
    const p = previewFor(st, { cats: [CATS[0]!, CATS[1]!] }, "view");
    assert.equal(p.fundedBy.find((f) => f.cat === CATS[0])!.by, "cuenta-de-ana");
    assert.equal(p.fundedBy.find((f) => f.cat === CATS[1])!.by, "owner");
  });
});

describe("T07 · Compartir — la financiación y el reflejo", () => {
  it("L7-12 el mapa se lee con desconfianza", () => {
    const st = (funding: LedgerState["funding"]): LedgerState => ({ ...state, funding });
    assert.equal(funderOf(st({ [CATS[0]!]: 42 as never }), CATS[0]!), null);
    assert.equal(funderOf(st({ [CATS[0]!]: "  " }), CATS[0]!), null);
    assert.equal(funderOf(st({ [CATS[0]!]: "cuenta-de-ana" }), CATS[0]!), "cuenta-de-ana");
  });
  it("L7-13 el sello del dinero manda al nacer, y el mapa retira el viejo", () => {
    const st: LedgerState = { ...state, funding: { [CATS[0]!]: "cuenta-de-ana" } };
    const born = stampFunding(line({ id: "s1", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-11-02", categoryId: CATS[0]! }), st);
    assert.equal(born.fundedBy, "cuenta-de-ana");
    const stale = stampFunding(line({ id: "s2", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-11-02", categoryId: CATS[1]!, fundedBy: "cuenta-vieja" }), st);
    assert.equal(stale.fundedBy, undefined);
  });
  it("L7-14 el reflejo nace una sola vez", () => {
    const her = createInitial("es", "claro");
    const shared = line({ id: "sh1", kind: "expense-variable", concept: "mercado", amountMinor: 5000, bookedOn: "2026-10-05", categoryId: CATS[0]!, fundedBy: "cuenta-de-ana" });
    const once = applyMirror(her, shared, "libro-del-dueno", () => "m1");
    assert.equal(once.months["2026-10"]!.lines.length, 1);
    const twice = applyMirror(once, shared, "libro-del-dueno", () => "m2");
    assert.equal(twice, once);
  });
  it("L7-15 el reflejo es su línea: sin marca, identidad nueva, categoría si existe", () => {
    const her = createInitial("es", "claro");
    const shared = line({ id: "sh9", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-10-05", categoryId: "c-no-existe", fundedBy: "cuenta-de-ana" });
    let n = 0;
    const mirror = makeMirror(shared, her, "libro-del-dueno", () => `n${++n}`);
    assert.equal(mirror.categoryId, "");
    assert.equal(mirror.fundedBy, undefined);
    assert.notEqual(mirror.id, shared.id);
    assert.deepEqual(mirror.mirrorOf, { book: "libro-del-dueno", line: "sh9" });
  });
  it("L7-16 el mapa entero se lee de una vez", () => {
    const st: LedgerState = { ...state, funding: { [CATS[0]!]: "cuenta-de-ana" } };
    const map = fundingMapOf(st);
    assert.equal(map.length, CATS.length);
    assert.equal(map.find((f) => f.cat === CATS[0])!.by, "cuenta-de-ana");
    assert.ok(map.filter((f) => f.cat !== CATS[0]).every((f) => f.by === "owner"));
  });
  it("L7-18 el reflejo crea la cubeta de su mes si falta", () => {
    const her = createInitial("es", "claro");
    assert.equal(her.months["2026-10"], undefined);
    const shared = line({ id: "sh2", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-10-05", categoryId: CATS[0]! });
    const after = applyMirror(her, shared, "libro-del-dueno", () => "m9");
    assert.equal(after.months["2026-10"]!.lines.length, 1);
  });
});
