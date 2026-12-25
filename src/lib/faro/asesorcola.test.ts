/**
 * La mitad del libro de la cola del Asesor: el parseo desconfía de la
 * cola, la línea cae en el mes del asiento, recoger dos veces nunca
 * duplica, la casa se resuelve por nombre contra la Estructura viva y
 * lo dañado se devuelve con su razón en vez de confirmarse.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ingestAsesor, parseAsesorEntries, type AsesorEntry } from "./asesorcola.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import type { LedgerState } from "./types.ts";

const blank = () => ({ revision: 1, updatedAt: "2026-12-25T00:00:00.000Z", settings: { lang: "es" }, months: {}, structure: { categories: [] } }) as unknown as LedgerState;

const GOOD = {
  id: "a-12345678-ab", via: "asesor", sign: "out", minor: 3250, cur: "USD",
  concept: "Comida fuera", cat: "", libro: "variable", day: "2026-11-30",
  at: "2026-11-30T21:41:00.000Z", mono: 12345, intentos: 0,
};

describe("la cola del Asesor, mitad del libro", () => {
  it("parsea la cola: lo bueno entra, lo dañado se devuelve con razón", () => {
    const raw = JSON.stringify([
      GOOD,
      { ...GOOD, id: "a-87654321-cd", minor: 0 },
      { ...GOOD, id: "a-87654321-ce", minor: -5 },
      { ...GOOD, id: "a-87654321-cf", cur: "EUR" },
      { ...GOOD, id: "a-87654321-cg", day: "2026-02-31" },
      { ...GOOD, id: "a-87654321-ch", sign: "sideways" },
      { ...GOOD, id: "x" },
      "basura", null,
    ]);
    const { ok, bad } = parseAsesorEntries(raw, "es");
    assert.equal(ok.length, 1);
    assert.equal(ok[0]?.id, GOOD.id);
    assert.equal(ok[0]?.concept, "Comida fuera");
    assert.equal(ok[0]?.fijo, false);
    assert.deepEqual(bad.map((b) => b.id), ["a-87654321-cd", "a-87654321-ce", "a-87654321-cf", "a-87654321-cg", "a-87654321-ch"]);
    assert.ok(bad.every((b) => b.why.includes("dañado")));
    assert.deepEqual(parseAsesorEntries("", "es"), { ok: [], bad: [] });
    assert.deepEqual(parseAsesorEntries("{no json", "es"), { ok: [], bad: [] });
  });

  it("lo ya rechazado no se vuelve a marcar", () => {
    const raw = JSON.stringify([{ ...GOOD, id: "a-87654321-cd", minor: 0, rechazo: "No se pudo asentar: el dato llegó dañado.", intentos: 1 }]);
    const { ok, bad } = parseAsesorEntries(raw, "es");
    assert.equal(ok.length, 0);
    assert.equal(bad.length, 0);
  });

  it("la línea cae en el mes del asiento y recoger dos veces no duplica", () => {
    const { ok } = parseAsesorEntries(JSON.stringify([GOOD]), "es");
    const once = ingestAsesor(blank(), ok, "es");
    const twice = ingestAsesor(once, ok, "es");
    const lines = twice.months["2026-11"]?.lines ?? [];
    assert.equal(lines.length, 1);
    assert.equal(lines[0]?.id, GOOD.id);
    assert.equal(lines[0]?.seriesId, GOOD.id);
    assert.equal(lines[0]?.kind, "expense-variable");
    assert.equal(lines[0]?.amountMinor, 3250);
    assert.equal(lines[0]?.bookedOn, "2026-11-30");
    assert.equal(lines[0]?.note, "Widget");
  });

  it("sin casa, el libro de la tarjeta manda en el kind", () => {
    const e: AsesorEntry = { id: "a-11111111-aa", sign: "in", minor: 5000, cur: "USD", day: "2026-12-01", concept: "", cat: "", fijo: true };
    const s = ingestAsesor(blank(), [e], "es");
    const l = s.months["2026-12"]?.lines[0];
    assert.equal(l?.kind, "income-fixed");
    assert.equal(l?.concept, "Asiento rápido");
  });

  it("la casa se resuelve por nombre y su grupo manda en el kind", () => {
    const state = createInitial("es") as LedgerState;
    const names = makeNamer(state.structure, "es");
    const cat = state.structure.categories.find((c) => c.role !== "savings" && c.subs.length > 0);
    assert.ok(cat);
    const sub = cat.subs[0]!;
    const e: AsesorEntry = {
      id: "a-22222222-bb", sign: "out", minor: 8640, cur: "USD", day: "2026-12-20",
      concept: "Luz", cat: `${names.cat(cat.id)} · ${names.sub(sub.id)}`, fijo: false,
    };
    const s = ingestAsesor(state, [e], "es");
    const l = s.months["2026-12"]?.lines.find((x) => x.id === e.id);
    assert.equal(l?.categoryId, cat.id);
    assert.equal(l?.subId, sub.id);
    assert.equal(l?.kind, `expense-${cat.group}`);
  });

  it("una casa que ya no existe cae sin categoría y el dinero no se pierde", () => {
    const e: AsesorEntry = { id: "a-33333333-cc", sign: "out", minor: 1000, cur: "NIO", day: "2026-12-21", concept: "Algo", cat: "Categoría Borrada", fijo: false };
    const s = ingestAsesor(createInitial("es") as LedgerState, [e], "es");
    const l = s.months["2026-12"]?.lines.find((x) => x.id === e.id);
    assert.equal(l?.categoryId, "");
    assert.equal(l?.amountMinor, 1000);
    assert.equal(l?.kind, "expense-variable");
  });
});
