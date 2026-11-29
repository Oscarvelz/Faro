// ESPACIO LÓGICO DE LOS 50 · T09 ENTRADA Y DUPLICADOS — las sondas
// del banco-t09. Las puertas leen con desconfianza (quickadd.ts,
// bankparse.ts) y el duplicado se juzga por identidad antes que
// por parecido. Cifras fijadas a mano ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildReview, fromFaroPdf, parseDate, parseMoney } from "../src/lib/faro/bankparse.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import { parseAmount } from "../src/lib/faro/money.ts";
import { ingestQuick, parseQuickEntries, type QuickEntry } from "../src/lib/faro/quickadd.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const entry = (p: Partial<QuickEntry>): Record<string, unknown> => ({
  id: "widget-12345678", sign: "out", minor: 1500, cur: "USD", day: "2026-11-15", ...p,
});
const parse = (arr: unknown[]): QuickEntry[] => parseQuickEntries(JSON.stringify(arr));

describe("T09 · La cola del widget se lee con desconfianza", () => {
  it("L9-01 la pieza mala muere sola y la buena pasa entera", () => {
    const out = parse([entry({}), entry({ id: "corto" }), entry({ sign: "sideways" }), entry({ cur: "EUR" })]);
    assert.equal(out.length, 1);
    assert.equal(out[0]!.minor, 1500);
  });
  it("L9-02 la forma no es el día: el día imposible se descarta", () => {
    assert.equal(parse([entry({ day: "2026-02-31" })]).length, 0);
    assert.equal(parse([entry({ day: "2026-13-45" })]).length, 0);
    assert.equal(parse([entry({ day: "2024-02-29" })]).length, 1);
  });
  it("L9-03 el monto es entero, positivo y con techo", () => {
    assert.equal(parse([entry({ minor: 0 })]).length, 0);
    assert.equal(parse([entry({ minor: -5 })]).length, 0);
    assert.equal(parse([entry({ minor: 100_000_000_000 })]).length, 0);
    assert.equal(parse([entry({ minor: 100.6 })])[0]!.minor, 101);
  });
  it("L9-04 la casa rota degrada el apunte, no lo mata", () => {
    const out = parse([entry({ cat: 42 as never, concept: "  mucho    texto  " })]);
    assert.equal(out.length, 1);
    assert.equal(out[0]!.cat, "");
    assert.equal(out[0]!.concept, "mucho texto");
  });
  it("L9-05 lo que no es una lista no es una cola", () => {
    assert.deepEqual(parseQuickEntries("esto no es json"), []);
    assert.deepEqual(parseQuickEntries("{\"a\":1}"), []);
    assert.deepEqual(parseQuickEntries(""), []);
  });
});

describe("T09 · La recogida del widget", () => {
  const qe = (p: Partial<QuickEntry>): QuickEntry => ({
    id: "widget-12345678", sign: "out", minor: 1500, cur: "USD", day: "2026-10-31", ...p,
  });
  const book = (): LedgerState => createInitial("es", "claro");
  it("L9-06 recoger dos veces actualiza la misma línea", () => {
    const once = ingestQuick(book(), [qe({})], "es");
    const twice = ingestQuick(once, [qe({ minor: 2000 })], "es");
    const lines = Object.values(twice.months).flatMap((b) => b.lines).filter((l) => l.id === "widget-12345678");
    assert.equal(lines.length, 1);
    assert.equal(lines[0]!.amountMinor, 2000);
  });
  it("L9-07 la línea cae en el mes del día del apunte", () => {
    const after = ingestQuick(book(), [qe({})], "es");
    assert.equal(after.months["2026-10"]!.lines.some((l) => l.id === "widget-12345678"), true);
    assert.equal(after.months["2026-11"], undefined);
  });
  it("L9-08 la casa muerta cae sin categoría, jamás en un lugar equivocado", () => {
    const after = ingestQuick(book(), [qe({ cat: "c-muerta" })], "es");
    const l = after.months["2026-10"]!.lines.find((x) => x.id === "widget-12345678")!;
    assert.equal(l.categoryId, "");
  });
  it("L9-09 tu palabra es el concepto; sin ella, el genérico", () => {
    const withWord = ingestQuick(book(), [qe({ concept: "Taxi" })], "es");
    assert.equal(withWord.months["2026-10"]!.lines[0]!.concept, "Taxi");
    const bare = ingestQuick(book(), [qe({})], "es");
    assert.equal(bare.months["2026-10"]!.lines[0]!.concept, "Apunte rápido");
  });
});

describe("T09 · Los lectores de la importación", () => {
  it("L9-10 la forma de allá: 1,234.56", () =>
    assert.equal(parseMoney("1,234.56"), 123456));
  it("L9-11 la forma de aquí, y el millar de un solo punto", () => {
    assert.equal(parseMoney("1.234,56"), 123456);
    assert.equal(parseMoney("1.234"), 123400);
  });
  it("L9-12 los negativos de contabilidad nacen negativos", () => {
    assert.equal(parseMoney("(12.50)"), -1250);
    assert.equal(parseMoney("12,50-"), -1250);
  });
  it("L9-13 lo que no es número nace nada, no cero", () =>
    assert.equal(parseMoney("palabras"), null));
  it("L9-14 los dos lectores de montos leen lo mismo", () => {
    for (const [raw, cents] of [["1.234", 123400], ["1,234.56", 123456], ["500", 50000], ["12.50", 1250]] as const) {
      assert.equal(parseMoney(raw), cents, raw);
      assert.equal(parseAmount(raw), cents, raw);
    }
  });
  it("L9-15 la fecha obedece el orden declarado", () => {
    assert.equal(parseDate("29/11/2026", true), "2026-11-29");
    assert.equal(parseDate("11/29/2026", false), "2026-11-29");
    assert.equal(parseDate("20261129"), "2026-11-29");
  });
  it("L9-16 el nombre del mes también es fecha", () => {
    assert.equal(parseDate("29 de noviembre de 2026"), "2026-11-29");
    assert.equal(parseDate("ningún día"), "");
  });
});

describe("T09 · El PDF propio vuelve con identidad", () => {
  const live = line({ id: "L-1", kind: "expense-variable", concept: "Mercado", amountMinor: 4200, bookedOn: "2026-11-10" });
  const bookWith = (lines: Line[]): LedgerState => {
    const s = createInitial("es", "claro");
    return { ...s, months: { "2026-11": { lines } } };
  };
  const reviewOf = (state: LedgerState, rows: Parameters<typeof fromFaroPdf>[1]["rows"]) =>
    buildReview(state, [fromFaroPdf("vuelta.pdf", { rows, copy: "exact", months: ["2026-11"] })], [""], makeNamer(state.structure, "es"), "es");
  it("L9-17 la fila idéntica a su línea viva nace duplicada exacta y apagada", () => {
    const rv = reviewOf(bookWith([live]), [{ date: "2026-11-10", amount: -4200, desc: "Mercado", flow: "spend", line: live }]);
    assert.equal(rv.rows[0]!.dup, "exact");
    assert.equal(rv.rows[0]!.include, false);
  });
  it("L9-18 la línea editada desde la exportación vuelve juzgada distinta", () => {
    const edited: Line = { ...live, amountMinor: 4300 };
    const rv = reviewOf(bookWith([edited]), [{ date: "2026-11-10", amount: -4200, desc: "Mercado", flow: "spend", line: live }]);
    assert.equal(rv.rows[0]!.dup, "fuzzy");
  });
  it("L9-19 la línea que ya no vive no acusa duplicado", () => {
    const rv = reviewOf(bookWith([]), [{ date: "2026-11-10", amount: -4200, desc: "Mercado", flow: "spend", line: live }]);
    assert.equal(rv.rows[0]!.dup, "");
  });
});
