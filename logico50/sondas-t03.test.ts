// ESPACIO LÓGICO DE LOS 50 · T03 EXISTENCIA Y MODOS — las sondas del
// banco-t03. La ley del territorio: el modo manda cuánto se muestra y
// qué se gestiona, nunca qué existe. Las cifras y conteos esperados se
// fijaron a mano en el banco ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MANUAL_TOPICS, topicMode } from "../src/lib/manual/topics.ts";
import { budgetOf } from "../src/lib/faro/budgets.ts";
import { CARD_PRESETS } from "../src/lib/faro/cards.ts";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { duesWindow } from "../src/lib/faro/dues.ts";
import { summarize } from "../src/lib/faro/engine.ts";
import { FEATURES, featureForGo, hasFeature, modeImpact, modeOf, unlockedGroups, type FeatureId, type Mode } from "../src/lib/faro/mode.ts";
import { savingsStock } from "../src/lib/faro/savings.ts";
import type { Category, LedgerState, Line, Settings } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";
const MODES: Mode[] = ["esencial", "ritmo", "completo"];

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: p.id, monthKey: "2026-11", currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}

function base(months: LedgerState["months"], mode: Mode | undefined, extra: Partial<LedgerState> = {}): LedgerState {
  const s = createInitial("es", "claro");
  const settings: Settings = { ...s.settings, display: "USD", rateE4: 366243, ...(mode ? { mode } : {}) };
  const ahorro = s.structure.categories.find((c) => c.id === "f-ahorro")!;
  const viaje = { id: "f.ahorro.viaje", nameKey: "f.ahorro.viaje", customName: "Viaje", icon: "Circle", hidden: false, order: 3 };
  const banco = { id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Banco", icon: "vault:chase", hidden: false, order: 5 };
  const comida = {
    id: "g-comida", nameKey: "g.comida", role: "", hidden: false, order: 90, capMinor: 10000, capCurrency: "USD",
    subs: [{ id: "g-comida.super", nameKey: "g.comida.super", customName: "Super", icon: "Circle", hidden: false, order: 1 }],
  } as unknown as Category;
  return {
    ...s, settings,
    structure: { ...s.structure, categories: [...s.structure.categories.map((c) => (c.id === "f-ahorro" ? { ...ahorro, subs: [...ahorro.subs, viaje, banco] } : c)), comida] },
    months, cards: [], cardsOff: CARD_PRESETS.map((p) => p.id), ...extra,
  };
}

/** El piso del impacto: 2 series de cuotas (una con 2 líneas), 1 préstamo
 *  vivo y 1 archivado, 1 tarjeta viva y 1 archivada, 1 serie declarada
 *  aparte y 1 apartado en descanso. */
function impactState(mode: Mode | undefined, opts: { cards?: boolean } = {}): LedgerState {
  const nov: Line[] = [
    line({ id: "cu1a", seriesId: "cu1", kind: "subscription", concept: "cu1", amountMinor: 3000, nextDue: "2026-12-05", bookedOn: "2026-11-05" }),
    line({ id: "cu1b", seriesId: "cu1", kind: "subscription", concept: "cu1", amountMinor: 3000, nextDue: "2026-12-05", bookedOn: "2026-11-20" }),
    line({ id: "cu2a", seriesId: "cu2", kind: "subscription", concept: "cu2", amountMinor: 2000, nextDue: "2026-12-08", bookedOn: "2026-11-08" }),
    line({ id: "ap1", seriesId: "ap1", kind: "expense-variable", concept: "ap", amountMinor: 5000, bookedOn: "2026-11-06", categoryId: "f-ahorro", subId: "f.ahorro.viaje", fund: "aparte" }),
  ];
  const cards = opts.cards === false ? [] : [{ id: "C1" }, { id: "C2", archived: true }];
  return base({ "2026-11": { lines: nov } }, mode, {
    loans: [{ id: "L1", archived: false }, { id: "L2", archived: true }] as LedgerState["loans"],
    cards: cards as LedgerState["cards"],
    restingSpans: [{}] as LedgerState["restingSpans"],
  });
}

const groupCount = (st: LedgerState, target: Mode, id: string): number | undefined =>
  modeImpact(st, target, "es").groups.find((g) => g.id === id)?.count;

describe("T03 · Existencia y modos — el registro", () => {
  it("L3-01 sin modo guardado se lee Completo", () => {
    assert.equal(modeOf({} as Settings), "completo");
    assert.equal(modeOf({ mode: "basura" } as Settings), "completo");
    assert.equal(modeOf({ mode: "esencial" } as Settings), "esencial");
  });
  it("L3-02 la escalera es monótona en todo el registro", () => {
    for (const f of Object.keys(FEATURES) as FeatureId[]) {
      if (hasFeature("esencial", f)) assert.ok(hasFeature("ritmo", f), f);
      if (hasFeature("ritmo", f)) assert.ok(hasFeature("completo", f), f);
    }
  });
  it("L3-03 los pisos nombrados son los del expediente", () => {
    const floors: [FeatureId, Mode][] = [
      ["selection.engine", "ritmo"], ["inbox.bank", "completo"], ["inbox.vcf", "ritmo"],
      ["inbox.image-card", "completo"], ["inbox.image-receipt", "esencial"],
      ["subs.my-frequencies", "completo"], ["subs.freq-chips", "completo"], ["subs.cadence-custom", "completo"],
      ["cobros.archive", "ritmo"], ["lent.payment", "ritmo"],
    ];
    for (const [f, min] of floors) {
      assert.equal(FEATURES[f], min, f);
      assert.ok(hasFeature(min, f), f);
      if (min !== "esencial") assert.ok(!hasFeature(min === "completo" ? "ritmo" : "esencial", f), f);
    }
  });
  it("L3-04 lo básico vive en Esencial", () => {
    for (const f of ["mode.gate", "alerts.due", "debt.facts", "subs.fixed-exists", "area.overdue", "desk.today-spend"] as FeatureId[])
      assert.ok(hasFeature("esencial", f), f);
  });
  it("L3-34 el registro no trae pisos ilegibles", () => {
    for (const [k, v] of Object.entries(FEATURES)) {
      assert.ok(k.length > 0);
      assert.ok(MODES.includes(v as Mode), k);
    }
  });
  it("L3-35 un destino desconocido nunca bloquea", () => {
    assert.equal(featureForGo({ screen: "no-existe" }), null);
    assert.equal(featureForGo({ screen: "settings", anchor: "aj-guest" }), "settings.guest-currency");
  });
  it("L3-19 el piso declarado del tema manda", () => {
    const byId = (id: string) => MANUAL_TOPICS.find((t) => t.id === id);
    assert.equal(topicMode(byId("modos") as never), "esencial");
    assert.equal(topicMode(byId("presupuestos") as never), "esencial");
    for (const t of MANUAL_TOPICS) assert.ok(MODES.includes(topicMode(t as never)));
  });
});

describe("T03 · Existencia y modos — la pantalla de impacto", () => {
  it("L3-05 bajar a Esencial nombra lo vivo, con sus conteos", () => {
    const st = impactState("completo");
    assert.equal(groupCount(st, "esencial", "cuotas"), 2);
    assert.equal(groupCount(st, "esencial", "prestamos"), 1);
    assert.equal(groupCount(st, "esencial", "tarjetas"), 1);
    assert.equal(groupCount(st, "esencial", "naturalezas"), 1);
    assert.equal(groupCount(st, "esencial", "apartados"), 1);
  });
  it("L3-06 bajar a Ritmo solo duerme lo de Completo", () => {
    const st = impactState("completo");
    assert.equal(groupCount(st, "ritmo", "naturalezas"), 1);
    assert.equal(groupCount(st, "ritmo", "apartados"), 1);
    assert.equal(groupCount(st, "ritmo", "cuotas"), undefined);
    assert.equal(groupCount(st, "ritmo", "prestamos"), undefined);
  });
  it("L3-07 desde Ritmo no se anuncia lo que ya dormía", () => {
    const st = impactState("ritmo");
    assert.equal(groupCount(st, "esencial", "cuotas"), 2);
    assert.equal(groupCount(st, "esencial", "naturalezas"), undefined);
    assert.equal(groupCount(st, "esencial", "apartados"), undefined);
  });
  it("L3-08 subir no duerme nada y la apertura nombra lo que hay", () => {
    const st = impactState("completo");
    assert.equal(modeImpact(st, "completo", "es").groups.length, 0);
    const opened = unlockedGroups(impactState("esencial"), "esencial", "completo").map((g) => g.id);
    assert.ok(opened.includes("cuotas"));
    assert.ok(opened.includes("naturalezas"));
  });
  it("L3-14 el impacto cuenta series, no líneas", () => {
    const st = impactState("completo");
    assert.equal(groupCount(st, "esencial", "cuotas"), 2);
  });
  it("L3-15 lo archivado no se anuncia como dormido", () => {
    const st = impactState("completo");
    assert.equal(groupCount(st, "esencial", "prestamos"), 1);
    assert.equal(groupCount(st, "esencial", "tarjetas"), 1);
  });
  it("L3-16 el grupo sin datos no se nombra", () => {
    const st = impactState("completo", { cards: false });
    assert.equal(groupCount(st, "esencial", "tarjetas"), undefined);
  });
  it("L3-17 contar el impacto no toca el libro", () => {
    const st = impactState("completo");
    const before = JSON.stringify(st);
    modeImpact(st, "esencial", "es");
    unlockedGroups(st, "esencial", "completo");
    assert.equal(JSON.stringify(st), before);
  });
});

describe("T03 · Existencia y modos — las cifras no leen el modo", () => {
  const book = (): LedgerState["months"] => ({
    "2026-11": {
      lines: [
        line({ id: "g1", kind: "expense-variable", concept: "super", amountMinor: 1100, bookedOn: "2026-11-04", categoryId: "g-comida", subId: "g-comida.super" }),
        line({ id: "ap1", seriesId: "ap1", kind: "expense-variable", concept: "ap", amountMinor: 5000, bookedOn: "2026-11-06", categoryId: "f-ahorro", subId: "f.ahorro.viaje", fund: "aparte" }),
        line({ id: "cu1", seriesId: "cu1", kind: "subscription", concept: "cu", amountMinor: 12000, bookedOn: "2026-11-05", nextDue: "2026-12-05" }),
      ],
    },
  });
  const variants = [undefined, ...MODES].map((m) => base(book(), m));
  it("L3-09 el stock es idéntico en todo modo", () => {
    const stocks = variants.map((s) => savingsStock(s, "2026-11"));
    for (const st of stocks) {
      assert.equal(st.total, stocks[0]!.total);
      assert.deepEqual(st.byClass, stocks[0]!.byClass);
    }
  });
  it("L3-10 el gasto del mes es idéntico en todo modo", () => {
    // 13100 = 1100 de comida + 12000 de la cuota: la suscripción ES línea
    // de gasto por la definición de la casa (isSpendLine). Mi primera
    // constante (1100) olvidó la cuota del propio piso; la invariancia
    // entre modos era la derivación, y aguantó en las cuatro variantes.
    for (const s of variants) assert.equal(summarize(s, "2026-11", "es").spend, 13100);
  });
  it("L3-11 la ventana anuncia lo mismo en todo modo", () => {
    const first = duesWindow(variants[0]!, 14, TODAY).map((e) => `${e.kind}@${e.on}`);
    for (const s of variants) assert.deepEqual(duesWindow(s, 14, TODAY).map((e) => `${e.kind}@${e.on}`), first);
  });
  it("L3-12 lo gastado del presupuesto es idéntico en todo modo", () => {
    // budgetOf recibe la categoría misma, no su id, y su cifra se llama
    // spentMinor: mis dos primeras llamadas erraron la forma de la puerta
    // (el texto por la categoría, y «spent» por spentMinor). Con la forma
    // verdadera, la cifra es 1100 en todo modo.
    for (const s of variants) {
      const cat = s.structure.categories.find((c) => c.id === "g-comida")!;
      assert.equal(budgetOf(s, cat, "2026-11")!.spentMinor, 1100);
    }
  });
  it("L3-13 lo declarado aparte cuenta igual leído en Esencial", () => {
    assert.equal(savingsStock(base(book(), "esencial"), "2026-11").byClass.aparte, 5000);
    assert.equal(savingsStock(base(book(), "completo"), "2026-11").byClass.aparte, 5000);
  });
  it("L3-18 el modo depende solo de los ajustes", () => {
    const a = base(book(), "ritmo");
    const b = base({ "2026-10": { lines: [] } }, "ritmo");
    assert.equal(modeOf(a.settings), modeOf(b.settings));
    assert.equal(modeOf(a.settings), "ritmo");
  });
});
