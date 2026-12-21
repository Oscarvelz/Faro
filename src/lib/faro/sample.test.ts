import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildSampleArc, countSampleRows, isPureArcSample, isPureArcSampleV5, isPureLegacySample, isPureSample, sampleArcLines, sampleResidue, stripSample, withAugustSample, withSampleArc } from "./sample.ts";
import { copyRecurring } from "./reducer.ts";
import { createInitial } from "./defaults.ts";
import { summarize } from "./engine.ts";
import { paceReading } from "./patron.ts";
import { duesWindow } from "./dues.ts";
import { savingsStock } from "./savings.ts";
import { loanState } from "./loans.ts";
import { netBalance } from "./debts.ts";
import { rewardsMonth } from "./bankbook.ts";
import type { LedgerState, Line } from "./types.ts";

/* Línea «Windows», 2026-11-13 — Oscar: «Cuando quito los datos de ejemplo, lo desactivo e
   incluso elimino la información, todavía veo información que queda en Tengo y otras
   carpetas… debería quedar como nueva.» Causa: copyRecurring acuña un id nuevo (uid) a
   cada copia arrastrada y solo conserva el seriesId; contar/quitar por id veía únicamente
   los originales de agosto. Estas pruebas fijan la quita por LINAJE (id o seriesId). */

function ownLine(): Line {
  return {
    id: "mio-1", seriesId: "mio-1", monthKey: "2026-11", kind: "income-variable",
    concept: "Mi trabajo", amountMinor: 50000, currency: "NIO", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "",
    productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null,
    balanceCurrency: "NIO", icon: "", history: [],
  };
}

function bookWithCarriedSample(): LedgerState {
  let led = withAugustSample(createInitial("es")).ledger;
  // Los meses ruedan: las recurrentes del ejemplo se arrastran sep → oct → nov.
  for (const [from, to] of [["2026-08", "2026-09"], ["2026-09", "2026-10"], ["2026-10", "2026-11"]] as const) {
    led = copyRecurring(led, from, to).state;
  }
  // Una fila del propio usuario convive en noviembre.
  const nov = led.months["2026-11"] ?? { lines: [] };
  return { ...led, months: { ...led.months, "2026-11": { lines: [...nov.lines, ownLine()] } } };
}

const allLines = (led: LedgerState) => Object.values(led.months).flatMap((m) => m?.lines ?? []);
const clone = (s: LedgerState): LedgerState => JSON.parse(JSON.stringify(s)) as LedgerState;

describe("ejemplo: la quita es por linaje, no por id", () => {
  it("el arrastre de meses deja descendientes con id anónimo y seriesId del ejemplo", () => {
    const led = bookWithCarriedSample();
    const nov = led.months["2026-11"]?.lines ?? [];
    const carried = nov.filter((l) => l.id !== "mio-1");
    assert.ok(carried.length > 0, "noviembre recibió copias del ejemplo");
    assert.ok(carried.every((l) => !l.id.startsWith("demo-ago-")), "las copias ya no llevan el id del ejemplo");
    assert.ok(carried.every((l) => l.seriesId.startsWith("demo-ago-")), "pero conservan su linaje en seriesId");
  });

  it("contar ve originales y descendientes; quitar no deja ni uno y no toca lo del usuario", () => {
    const led = bookWithCarriedSample();
    const total = allLines(led).length;
    assert.equal(countSampleRows(led), total - 1, "la cuenta promete todo lo que la quita va a quitar (menos la fila propia)");
    const clean = stripSample(led);
    const left = allLines(clean);
    assert.deepEqual(left.map((l) => l.id), ["mio-1"], "queda solo la fila del usuario: el libro, como nuevo");
    assert.equal(countSampleRows(clean), 0, "sin resto que la tarjeta vuelva a ofrecer quitar");
  });

  it("tras quitar, el arrastre a diciembre ya no resucita el ejemplo", () => {
    const clean = stripSample(bookWithCarriedSample());
    const dec = copyRecurring(clean, "2026-11", "2026-12").state;
    assert.equal(allLines(dec).filter((l) => l.seriesId.startsWith("demo-ago-")).length, 0);
  });

  it("un libro con solo descendientes NO es 'muestra pura', y desde la 975 la carga lo limpia igual: el residuo manda, no la pureza", () => {
    const led = bookWithCarriedSample();
    const onlyDescendants: LedgerState = { ...led, months: { "2026-11": { lines: (led.months["2026-11"]?.lines ?? []).filter((l) => l.id !== "mio-1") } } };
    assert.equal(isPureSample(onlyDescendants), false, "la pureza sigue diciendo que no es la muestra exacta");
    assert.equal(sampleResidue(onlyDescendants), true, "pero el residuo sí está: la ley de carga de la 975 lo quita por su linaje");
    assert.equal(countSampleRows(stripSample(onlyDescendants)), 0, "y la quita no deja ni un descendiente");
  });

  it("la muestra pura de agosto sigue reconociéndose (el reconocimiento vive para la regla de ascenso del modo; la puerta de carga ya no depende de él)", () => {
    const led = withAugustSample(createInitial("es")).ledger;
    assert.equal(isPureSample(led), true);
    assert.equal(isPureLegacySample(led), true);
  });
});

/* 1.3.280 — «El ejemplo habita» (censo faro-sample-study/CENSUS.md). El arco jun→nov es la
 * semilla del modo ejemplo; estas cercas fijan su forma, sus cifras cruzadas (§2.4), la
 * pureza de doble plantilla y la regla de ascenso (§3.3). */

const arc = buildSampleArc(createInitial("es"));
const TODAY = new Date(2026, 10, 14); // el «hoy» del censo

describe("ejemplo 280: la forma del arco", () => {
  it("128 filas jun–nov (116 del arco 280 + la Meta partida en dos fondos + la cuenta, 1.3.291), linaje demo-ago- en id Y seriesId, sin rest, todas «Muestra»", () => {
    const lines = sampleArcLines();
    assert.equal(lines.length, 128);
    assert.ok(lines.every((l) => l.id.startsWith("demo-ago-") && (l.seriesId ?? "").startsWith("demo-ago-")));
    assert.ok(lines.every((l) => !l.rest));
    assert.ok(lines.every((l) => l.note === "Muestra"));
    assert.equal(new Set(lines.map((l) => l.id)).size, lines.length);
  });

  it("cada fila de salida: cargos fechados que suman EXACTO su importe y bookedOn en su mes", () => {
    const out = sampleArcLines().filter((l) => l.kind.startsWith("expense") || l.kind === "purchase" || l.kind === "subscription");
    assert.ok(out.every((l) => l.history.reduce((s, c) => s + c.amountMinor, 0) === l.amountMinor));
    assert.ok(out.every((l) => !!l.bookedOn && l.bookedOn.startsWith(l.monthKey)));
  });

  it("las colecciones de estado que la semilla vieja nunca escribía", () => {
    assert.equal(arc.cards?.length, 1);
    assert.equal(arc.loans?.length, 1);
    assert.equal(arc.lent?.length, 1);
    assert.equal(arc.people?.length, 1);
    assert.equal(arc.remitPeople?.length, 1);
    assert.equal(arc.settings.widgetPins?.length, 2);
    assert.ok(arc.settings.seeds?.includes("sample-v2"), "la marca v2 se sigue escribiendo: una app ≤1.3.290 no re-siembra sobre la casa nueva");
    assert.ok(arc.settings.seeds?.includes("sample-v3"));
  });

  it("la quita por linaje vacía el libro del arco en un gesto", () => {
    assert.equal(countSampleRows(arc), 128);
    const clean = stripSample(arc);
    assert.equal(allLines(clean).length, 0);
    assert.equal(countSampleRows(clean), 0);
  });

  it("el arrastre a diciembre conserva el linaje y la quita lo sigue vaciando", () => {
    const dec = copyRecurring(arc, "2026-11", "2026-12").state;
    assert.ok(countSampleRows(dec) > 128);
    assert.equal(countSampleRows(stripSample(dec)), 0);
  });
});

describe("ejemplo 280: las cifras del censo (§2.4)", () => {
  it("totales por mes — la tabla del censo omitía en octubre el mes de MetroPCS (C$650); manda §2.2. 1.3.291: el gasto crece con lo que entra a la cuenta de la casa cada mes (su fila es de ahorro: el ingreso y el resto no se mueven)", () => {
    const totals: Record<string, [number, number, number]> = {
      "2026-06": [3364100, 2966000, 398100], "2026-07": [3684600, 2786000, 898600],
      "2026-08": [3818100, 3636000, 182100], "2026-09": [3379100, 3296000, 83100],
      "2026-10": [3992000, 3842900, 149100], "2026-11": [3547600, 3438000, 109600],
    };
    for (const [k, [inc, exp, left]] of Object.entries(totals)) {
      const s = summarize(arc, k, "es");
      assert.deepEqual([s.income, s.expense, s.opportunity], [inc, exp, left], k);
    }
  });

  it("el flujo de ahorro: el del censo más lo que entra a la cuenta (1.3.291); los fondos aterrizan en Casa 3,750 / Viaje 2,550 / Retiro 14,700 / Emergencia 9,900 y la cuenta en 15,400", () => {
    const flow = [890000, 690000, 670000, 660000, 840000, 880000];
    ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"].forEach((k, i) => assert.equal(summarize(arc, k, "es").savingsFlow, flow[i], k));
    const stock = savingsStock(arc, "2026-11");
    assert.equal(stock.total, 4630000);
    assert.equal(stock.series.get("demo-ago-ahorro-casa")?.minor, 375000);
    assert.equal(stock.series.get("demo-ago-ahorro-viaje")?.minor, 255000);
    assert.equal(stock.series.get("demo-ago-ahorro-retiro")?.minor, 1470000);
    assert.equal(stock.series.get("demo-ago-ahorro-emergencia")?.minor, 990000);
    assert.equal(stock.series.get("demo-ago-cuenta")?.minor, 1540000);
  });

  it("el Patrón nace graduado y juzga «on» en agosto (2 meses) y en noviembre (5 meses, 107%)", () => {
    const aug = paceReading(arc, "2026-08", TODAY);
    assert.deepEqual([aug.status, aug.verdict, aug.monthsUsed, aug.spentMinor, aug.expectedMinor], ["ready", "on", 2, 2007500, 2007500]);
    const nov = paceReading(arc, "2026-11", TODAY);
    assert.deepEqual([nov.status, nov.verdict, nov.monthsUsed, nov.spentMinor, nov.expectedMinor], ["ready", "on", 5, 2152500, 2007500]);
  });

  it("los seis vencimientos del censo están en la ventana — y el préstamo a Carlos viaja con ellos", () => {
    const dues = duesWindow(arc, 31, "2026-11-14");
    const has = (kind: string, name: string, on: string, amt: number | null) => dues.some((d) => d.kind === kind && d.name === name && d.on === on && d.amt === amt);
    assert.ok(has("loan", "Banco", "2026-11-15", null), "préstamo");
    assert.ok(has("cuota", "MetroPCS", "2026-11-18", 65000), "MetroPCS");
    assert.ok(has("card", "PayPal Cashback World Mastercard", "2026-11-21", 91561), "tarjeta US$25 al cambio");
    assert.ok(has("cuota", "Google One", "2026-11-25", 12000), "Google One");
    assert.ok(has("cuota", "Tarjetas (tablets)", "2026-12-05", 129900), "Tarjetas");
    assert.ok(has("cuota", "Internet", "2026-12-08", 50000), "Internet");
    assert.ok(has("lent", "Carlos (hermano)", "2026-12-10", 500000), "Carlos, C$5,000 por devolver");
  });

  it("el préstamo devenga interés simple: al 14-nov van dos pagos y quedan C$27,012.05 (el «22,500» del censo era solo principal)", () => {
    const loan = loanState(arc, arc.loans![0], "2026-11-14");
    assert.deepEqual([loan.paid, loan.interest, loan.left], [500000, 201205, 2701205]);
    const nb = netBalance(arc, "2026-11-14");
    assert.equal(nb.lent, 500000, "a Carlos le quedan C$5,000 tras el abono de octubre");
    assert.equal(nb.loans, 2701205);
    assert.equal(nb.cards, 1538221, "el saldo completo de la tarjeta, US$420 al cambio");
  });

  it("las recompensas ganan 70.50 / 74.99 / 43.50 en sep–nov", () => {
    assert.equal(rewardsMonth(arc, "2026-09", "NIO", arc.settings.rateE4)?.earned, 7050);
    assert.equal(rewardsMonth(arc, "2026-10", "NIO", arc.settings.rateE4)?.earned, 7499);
    assert.equal(rewardsMonth(arc, "2026-11", "NIO", arc.settings.rateE4)?.earned, 4350);
  });
});

describe("ejemplo 280: pureza de plantillas y regla de ascenso (§3.3)", () => {
  it("el libro del arco es muestra pura por la plantilla nueva", () => {
    assert.equal(isPureSample(arc), true);
    assert.equal(isPureArcSample(arc), true);
    assert.equal(isPureLegacySample(arc), false);
  });

  it("cualquier edición — una fila, la tarjeta, una fila propia — rompe la pureza del arco", () => {
    const a = clone(arc); a.months["2026-09"].lines[0].amountMinor += 100;
    assert.equal(isPureSample(a), false);
    const b = clone(arc); b.cards = [];
    assert.equal(isPureSample(b), false);
    const c = clone(arc); c.months["2026-11"].lines.push(ownLine());
    assert.equal(isPureSample(c), false);
  });

  // 1.3.540: la generación que manda es la v5 (relativa al mes en curso);
  // las aserciones de ascenso apuntan a su pureza, no a la v4 congelada.
  it("(d) un namespace fresco recibe el arco directo; (b) la casa v5 al día es no-op", () => {
    const fresh = withSampleArc(createInitial("es"));
    assert.equal(fresh.added, true);
    assert.equal(isPureArcSampleV5(fresh.ledger), true);
    assert.equal(isPureSample(fresh.ledger), true);
    assert.equal(withSampleArc(fresh.ledger).added, false);
  });

  it("(a) la muestra legada pura se reemplaza entera por el arco", () => {
    const legacy = withAugustSample(createInitial("es")).ledger;
    const up = withSampleArc(legacy);
    assert.equal(up.added, true);
    assert.equal(isPureArcSampleV5(up.ledger), true);
    assert.equal(countSampleRows(up.ledger), 128);
  });

  it("(a') el arco v4 puro también asciende a la casa v5", () => {
    const up = withSampleArc(arc);
    assert.equal(up.added, true);
    assert.equal(isPureArcSampleV5(up.ledger), true);
  });

  it("(c) la caja de arena editada — de cualquiera de las generaciones — queda intacta", () => {
    const sandbox = clone(arc);
    sandbox.settings = { ...sandbox.settings, seeds: (sandbox.settings.seeds ?? []).filter((s) => s !== "sample-v2" && s !== "sample-v3") };
    sandbox.months["2026-08"].lines[0].amountMinor += 500;
    assert.equal(withSampleArc(sandbox).added, false);
    const playedLegacy = withAugustSample(createInitial("es")).ledger;
    playedLegacy.months["2026-08"].lines[0].concept = "Mi salario";
    assert.equal(withSampleArc(playedLegacy).added, false);
  });
});
