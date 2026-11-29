// ESPACIO LÓGICO DE LOS 50 · T11 COPIAS Y DISPOSITIVOS — las sondas
// del banco-t11. Las puertas de carga viven en defaults.ts (isLedger
// e isLedgerDeep) y el sobre de la copia en vault.ts. Las funciones
// de aparato (IndexedDB, red) se censaron para las entradas de
// código. Cifras fijadas a mano ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial, isLedger, isLedgerDeep } from "../src/lib/faro/defaults.ts";
import { backupBlob, gunzip } from "../src/spa/vault.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

const book = (): LedgerState => createInitial("es", "claro");
const asRec = (x: unknown): Record<string, unknown> => x as Record<string, unknown>;
function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const withLine = (l: unknown): LedgerState => ({ ...book(), months: { "2026-11": { lines: [l] } } } as LedgerState);

describe("T11 · Las puertas de carga", () => {
  it("L11-01 la forma del libro: versión, estructura, meses, ajustes", () => {
    assert.equal(isLedger(book()), true);
    assert.equal(isLedger({ ...book(), v: 2 }), false);
    const noMonths = { ...book() } as Record<string, unknown>;
    delete noMonths.months;
    assert.equal(isLedger(noMonths), false);
  });
  it("L11-02 la revisión es un entero que el servidor sostiene", () => {
    const at = (revision: number) => isLedger({ ...book(), revision });
    assert.equal(at(0), true);
    assert.equal(at(2147483647), true);
    assert.equal(at(1.5), false);
    assert.equal(at(-1), false);
    assert.equal(at(3_000_000_000), false);
  });
  it("L11-03 la puerta profunda juzga el contenido, no la presencia", () => {
    const corrupt = { ...book(), months: { "2026-11": { lines: "corrupt-string" } } } as unknown as LedgerState;
    assert.equal(isLedger(corrupt), true);
    assert.equal(isLedgerDeep(corrupt), false);
  });
  it("L11-04 el saldo guardado como texto muere en la puerta profunda", () => {
    const l = { ...line({ id: "a", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-11-02" }), balanceMinor: "9000" };
    assert.equal(isLedgerDeep(withLine(l)), false);
  });
  it("L11-05 la forma vieja sigue siendo un libro: la preservación manda", () => {
    const old = asRec(book());
    delete old.loans; delete old.cards; delete old.people; delete old.imports;
    assert.equal(isLedgerDeep(old), true);
  });
  it("L11-06 la subcategoría: sin icono pasa, sin id o sin ser objeto muere", () => {
    const st = book();
    const cat = st.structure.categories[0]!;
    const sub = cat.subs[0]!;
    const variant = (subs: unknown): LedgerState => ({
      ...st, structure: { ...st.structure, categories: [{ ...cat, subs }, ...st.structure.categories.slice(1)] },
    } as LedgerState);
    const noIcon = { ...sub } as Record<string, unknown>;
    delete noIcon.icon;
    assert.equal(isLedgerDeep(variant([noIcon])), true);
    const noId = { ...sub } as Record<string, unknown>;
    delete noId.id;
    assert.equal(isLedgerDeep(variant([noId])), false);
    assert.equal(isLedgerDeep(variant(["texto"])), false);
  });
  it("L11-07 la cubeta que no es objeto con líneas muere en la profunda", () =>
    assert.equal(isLedgerDeep({ ...book(), months: { "2026-11": 42 } } as unknown as LedgerState), false));
  it("L11-12 el libro de ejemplo pasa las dos puertas", () => {
    assert.equal(isLedger(book()), true);
    assert.equal(isLedgerDeep(book()), true);
  });
  it("L11-13 sin sello de cambio no hay puerta profunda", () => {
    const noStamp = asRec(book());
    delete noStamp.updatedAt;
    assert.equal(isLedgerDeep(noStamp), false);
  });
  it("L11-14 la firma y el reflejo traen su forma o mueren", () => {
    const base = line({ id: "a", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-11-02" });
    assert.equal(isLedgerDeep(withLine({ ...base, by: "cuenta-1", byName: "Ana" })), true);
    assert.equal(isLedgerDeep(withLine({ ...base, by: 42 })), false);
    assert.equal(isLedgerDeep(withLine({ ...base, mirrorOf: { book: 1, line: "x" } })), false);
  });
  it("L11-15 la tasa guardada como texto muere en la puerta", () =>
    assert.equal(isLedgerDeep(withLine({ ...line({ id: "a", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-11-02" }), aprBps: "1200" })), false));
});

describe("T11 · El sobre de la copia", () => {
  it("L11-08 la copia es un sobre con nombre y el libro entero dentro", async () => {
    const parsed = JSON.parse(await gunzip(await backupBlob(book()))) as Record<string, unknown>;
    assert.equal(parsed.app, "FARO");
    assert.equal(parsed.v, 1);
    assert.equal(typeof parsed.exportedAt, "string");
    const ledger = parsed.ledger as LedgerState;
    assert.ok(ledger.months && ledger.structure && ledger.settings);
  });
  it("L11-09 las secciones hermanas viajan fuera del libro", async () => {
    const withDevice = JSON.parse(await gunzip(await backupBlob(book(), { "faro-theme": "tron" }))) as Record<string, unknown>;
    assert.deepEqual(withDevice.device, { "faro-theme": "tron" });
    assert.equal("device" in (withDevice.ledger as Record<string, unknown>), false);
    const bare = JSON.parse(await gunzip(await backupBlob(book()))) as Record<string, unknown>;
    assert.equal("device" in bare, false);
  });
  it("L11-10 el viaje de la copia cierra palabra por palabra", async () => {
    const text = JSON.stringify({ app: "FARO", v: 1, nota: "cierre" });
    const { gzip } = await import("../src/spa/vault.ts");
    assert.equal(await gunzip(await gzip(text)), text);
  });
  it("L11-11 la copia sin comprimir también se lee", async () => {
    const plain = new TextEncoder().encode("texto plano de una copia vieja");
    assert.equal(await gunzip(plain), "texto plano de una copia vieja");
  });
});
