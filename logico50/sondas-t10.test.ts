// ESPACIO LÓGICO DE LOS 50 · T10 DESHACER Y CICLO DE VIDA — las
// sondas del banco-t10. La máquina de historia vive en reducer.ts:
// cuatro puertas de aterrizaje, dos pilas con tope y una frontera
// de modo. Cifras fijadas a mano ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { blankSession, commit, commitAnnounced, commitFinal, commitGuarded, redo, undo, upsertLine, type Session } from "../src/lib/faro/reducer.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const fresh = (): Session => blankSession(createInitial("es", "claro"));
const addLine = (id: string, minor = 500) => (s: LedgerState): LedgerState =>
  upsertLine(s, line({ id, kind: "expense-variable", concept: id, amountMinor: minor, bookedOn: "2026-11-10" }));
const setMode = (mode: "esencial" | "completo") => (s: LedgerState): LedgerState =>
  ({ ...s, settings: { ...s.settings, mode } });

describe("T10 · Deshacer — las puertas y las pilas", () => {
  it("L10-01 cada aterrizaje enmarca: revisión, entrada, foto y futuro vacío", () => {
    const s0 = fresh();
    const r0 = s0.ledger.revision;
    const s1 = commit(s0, addLine("a"), "alta de a");
    assert.equal(s1.ledger.revision, r0 + 1);
    assert.equal(s1.past.length, 1);
    assert.equal(s1.future.length, 0);
    assert.equal(s1.ledger.audit.length, s0.ledger.audit.length + 1);
    assert.equal(s1.ledger.audit[0]!.detail, "alta de a");
    assert.equal(s1.dirty, true);
  });
  it("L10-02 deshacer restaura el contenido y la revisión sigue subiendo", () => {
    const s1 = commit(fresh(), addLine("a"), "alta");
    const s2 = undo(s1);
    assert.equal(s2.ledger.months["2026-11"], undefined);
    assert.equal(s2.ledger.revision, s1.ledger.revision + 1);
    assert.equal(s2.future.length, 1);
  });
  it("L10-03 rehacer repone lo deshecho", () => {
    const s1 = commit(fresh(), addLine("a"), "alta");
    const s3 = redo(undo(s1));
    assert.equal(s3.ledger.months["2026-11"]!.lines.length, 1);
    assert.equal(s3.future.length, 0);
  });
  it("L10-04 un aterrizaje nuevo mata el rehacer pendiente", () => {
    const s1 = commit(fresh(), addLine("a"), "alta");
    const s2 = commit(undo(s1), addLine("b"), "otra");
    assert.equal(s2.future.length, 0);
  });
  it("L10-05 sin pasado, deshacer vuelve la misma sesión", () => {
    const s0 = fresh();
    assert.equal(undo(s0), s0);
  });
  it("L10-06 la frontera del modo detiene el deshacer", () => {
    const s1 = commit(fresh(), setMode("completo"), "base");
    const s2 = commit(s1, setMode("esencial"), "bajar de modo");
    const s3 = undo(s2);
    assert.equal(s3, s2);
    assert.equal(s3.ledger.settings.mode, "esencial");
  });
  it("L10-07 la frontera también detiene el rehacer", () => {
    const completo = commit(fresh(), setMode("completo"), "base").ledger;
    const esencial = commit(fresh(), setMode("esencial"), "base").ledger;
    const s: Session = { ledger: esencial, past: [], future: [completo], dirty: false };
    assert.equal(redo(s), s);
  });
  it("L10-08 la puerta final vacía pasado y futuro enteros", () => {
    const s2 = commit(commit(fresh(), addLine("a"), "alta"), addLine("b"), "otra");
    const s3 = commitFinal(s2, addLine("c"), "borrado final");
    assert.equal(s3.past.length, 0);
    assert.equal(s3.future.length, 0);
  });
  it("L10-09 la puerta final que se niega no vacía nada", () => {
    const s1 = commit(fresh(), addLine("a"), "alta");
    const s2 = commitFinal(s1, (s) => s, "nada");
    assert.equal(s2.past.length, 1);
    assert.equal(s2.ledger.revision, s1.ledger.revision);
    assert.equal(s2.ledger.audit.length, s1.ledger.audit.length);
  });
  it("L10-10 la puerta guardada que aborta no acuña nada", () => {
    const s0 = fresh();
    const s1 = commitGuarded(s0, () => null, "no pasó");
    assert.equal(s1.ledger, s0.ledger);
    assert.equal(s1.past.length, 0);
    assert.equal(s1.dirty, false);
  });
  it("L10-11 la puerta anunciada deja su entrada sin marco", () => {
    const s1 = commit(fresh(), addLine("a"), "alta");
    const s2 = commitAnnounced(s1, (s) => s, "la confirmación no aplicó");
    assert.equal(s2.ledger.audit.length, s1.ledger.audit.length + 1);
    assert.equal(s2.ledger.audit[0]!.announced, true);
    assert.equal(s2.ledger.revision, s1.ledger.revision);
    assert.equal(s2.past, s1.past);
  });
  it("L10-12 las entradas anunciadas sobreviven a la restauración", () => {
    const s1 = commit(fresh(), addLine("a"), "alta");
    const s2 = commitAnnounced(s1, (s) => s, "la confirmación no aplicó");
    const s3 = undo(s2);
    assert.equal(s3.ledger.months["2026-11"], undefined);
    assert.equal(s3.ledger.audit[0]!.detail, "la confirmación no aplicó");
    assert.equal(s3.ledger.audit[0]!.announced, true);
  });
  it("L10-13 la pila de deshacer guarda cuarenta fotos", () => {
    let s = fresh();
    for (let i = 0; i < 45; i++) s = commit(s, addLine(`l${i}`), `c${i}`);
    assert.equal(s.past.length, 40);
  });
  it("L10-14 el registro guarda ochenta entradas, la nueva primero", () => {
    let s = fresh();
    for (let i = 0; i < 85; i++) s = commit(s, addLine(`l${i}`), `c${i}`);
    assert.equal(s.ledger.audit.length, 80);
    assert.equal(s.ledger.audit[0]!.detail, "c84");
  });
  it("L10-15 la sesión fresca nace sin historia y sin sucio", () => {
    const s0 = fresh();
    assert.equal(s0.past.length, 0);
    assert.equal(s0.future.length, 0);
    assert.equal(s0.dirty, false);
  });
  it("L10-17 tras la puerta final, deshacer vuelve intacto", () => {
    const s2 = commit(commit(fresh(), addLine("a"), "alta"), addLine("b"), "otra");
    const s3 = commitFinal(s2, addLine("c"), "final");
    assert.equal(undo(s3), s3);
  });
  it("L10-18 la revisión nunca retrocede ni se repite", () => {
    const s1 = commit(fresh(), addLine("a"), "alta");
    const s2 = undo(s1);
    const s3 = redo(s2);
    const rs = [s1.ledger.revision, s2.ledger.revision, s3.ledger.revision];
    assert.ok(rs[0]! < rs[1]! && rs[1]! < rs[2]!);
  });
  it("L10-19 la puerta guardada que compone enmarca como la común", () => {
    const s0 = fresh();
    const s1 = commitGuarded(s0, addLine("a"), "alta guardada");
    assert.equal(s1.ledger.revision, s0.ledger.revision + 1);
    assert.equal(s1.past.length, 1);
    assert.equal(s1.ledger.audit[0]!.detail, "alta guardada");
  });
});

describe("T10 · El ciclo de vida de una línea", () => {
  it("L10-16 guardar por id añade una vez y sustituye en su sitio", () => {
    const s0 = createInitial("es", "claro");
    const one = upsertLine(s0, line({ id: "u1", kind: "expense-variable", concept: "x", amountMinor: 500, bookedOn: "2026-11-10" }));
    const two = upsertLine(one, line({ id: "u1", kind: "expense-variable", concept: "x", amountMinor: 900, bookedOn: "2026-11-10" }));
    const lines = two.months["2026-11"]!.lines.filter((l) => l.id === "u1");
    assert.equal(lines.length, 1);
    assert.equal(lines[0]!.amountMinor, 900);
  });
});
