/**
 * ultima-compra — EL ESPACIO LÓGICO DE LA ÚLTIMA COMPRA (1.3.539,
 * captura de Oscar, 2026-11-30): Oscar preguntó en su teléfono
 * «Que fue lo último que compre?» — sin acentos y sin signo de
 * apertura — y el Asesor no respondió. La sonda del espacio
 * entero mostró la causa doble:
 *
 *  1. LA RAMA: recencia solo miraba las líneas de la clase
 *     «purchase», y el libro de una persona anota sus compras
 *     como salidas — la rama quedaba vacía y la familia callaba.
 *     Con compras de esa clase, mandan ellas; sin ellas, la
 *     última compra es la última salida.
 *  2. LA PUERTA: el gatillo de la familia no oía «my last
 *     purchase», «my last expense», «what did I buy last», «la
 *     compra más reciente» ni «most recently» — morían antes de
 *     llegar.
 *
 * Lo que esta cerca clava: el espacio ES y EN responde con la
 * última salida del libro de prueba («Café», $6, el 21 de
 * octubre), las formas vecinas que ya vivían (último gasto,
 * último pago) no se mueven, y un libro CON líneas de la clase
 * compra sigue respondiendo con la última de esa clase.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerBankQuestion, type BankResult } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { addLent } from "./debts.ts";
import { addRemitPerson } from "./remit-people.ts";
import type { ParseCtx } from "./textparse.ts";
import type { LedgerState, Line, LineKind } from "./types.ts";

const KEY = "2026-10";
const TODAY = "2026-10-22";

function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

function fixture(): LedgerState {
  let ledger = createInitial("es", "oscuro");
  ledger.months[KEY] = {
    lines: [
      line({ id: "salario", kind: "income-fixed" as LineKind, concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
      line({ id: "renta", kind: "expense-fixed" as LineKind, concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01" }),
      line({ id: "super", kind: "expense-variable" as LineKind, concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10" }),
      line({ id: "gasolina", kind: "expense-variable" as LineKind, concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15" }),
      line({ id: "apartado", kind: "expense-fixed" as LineKind, concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", bookedOn: "2026-10-10" }),
      line({ id: "internet", kind: "subscription" as LineKind, concept: "Internet", amountMinor: 4999, categoryId: "f-casa", recurring: true, nextDue: "2026-10-28", bookedOn: "2026-09-28" }),
      line({ id: "remesa", kind: "expense-fixed" as LineKind, concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", bookedOn: "2026-10-10", to: "mama" }),
      line({ id: "ayer", kind: "expense-variable" as LineKind, concept: "Café", amountMinor: 600, categoryId: "f-alimentos", bookedOn: "2026-10-21" }),
    ],
  };
  ledger = addRemitPerson(ledger, "Mamá", "mama").state;
  ledger = addLent(ledger, { id: "lent1", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  ledger.settings.display = "USD";
  return ledger;
}

function ctx(ledger: LedgerState): ParseCtx {
  return { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
}

function ask(ledger: LedgerState, q: string, lang: "es" | "en"): BankResult {
  return answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), q, ctx(ledger), TODAY);
}

const ES_COMPRA = [
  "Que fue lo último que compre?",
  "¿Qué fue lo último que compré?",
  "¿Cuál fue mi última compra?",
  "¿Qué compré último?",
  "lo último que compré",
  "¿Qué fue lo ultimo que compre",
  "¿Cuál es mi compra más reciente?",
  "mi última compra",
  "¿Qué es lo último que compré?",
  "ultima compra",
  "¿Cuál fue la última cosa que compré?",
  "¿Qué fue mi última compra?",
];

const EN_COMPRA = [
  "What was the last thing I bought?",
  "What did I buy last?",
  "What was my last purchase?",
  "What did I last buy?",
  "What's the last thing I bought?",
  "my last purchase",
  "What did I buy most recently?",
];

describe("ultima-compra · el espacio de la última compra (1.3.539)", () => {
  test("el espacio español responde con la última salida, en su familia", () => {
    const ledger = fixture();
    for (const q of ES_COMPRA) {
      const r = ask(ledger, q, "es");
      assert.equal(r.kind, "answer", `responde: ${q}`);
      if (r.kind === "answer") {
        assert.equal(r.family, "recencia", `su familia: ${q}`);
        assert.match(r.verdict, /última compra/, `dice compra: ${q} → ${r.verdict}`);
        assert.match(r.verdict, /Café/, `la última es el Café: ${q} → ${r.verdict}`);
      }
    }
  });

  test("el espacio inglés responde con la última salida, en su familia", () => {
    const ledger = fixture();
    for (const q of EN_COMPRA) {
      const r = ask(ledger, q, "en");
      assert.equal(r.kind, "answer", `answers: ${q}`);
      if (r.kind === "answer") {
        assert.equal(r.family, "recencia", `its family: ${q}`);
        assert.match(r.verdict, /last purchase/, `says purchase: ${q} → ${r.verdict}`);
        assert.match(r.verdict, /Café/, `the last one is the Café: ${q} → ${r.verdict}`);
      }
    }
    const exp = ask(ledger, "What was my last expense?", "en");
    assert.equal(exp.kind, "answer", "last expense también entra");
    if (exp.kind === "answer") assert.match(exp.verdict, /last expense/);
  });

  test("las vecinas que ya vivían no se mueven: último gasto y último pago", () => {
    const ledger = fixture();
    const gasto = ask(ledger, "¿Cuál fue mi último gasto?", "es");
    assert.equal(gasto.kind, "answer");
    if (gasto.kind === "answer") assert.match(gasto.verdict, /último gasto/);
    const pago = ask(ledger, "¿Qué fue lo último que pagué?", "es");
    assert.equal(pago.kind, "answer");
    if (pago.kind === "answer") assert.match(pago.verdict, /último pago/);
  });

  test("con líneas de la clase compra, la última compra es de esa clase", () => {
    const ledger = fixture();
    ledger.months[KEY].lines.push(line({ id: "zapatos", kind: "purchase" as LineKind, concept: "Zapatos", amountMinor: 4000, categoryId: "v-personales", bookedOn: "2026-10-18", storeId: "" }));
    const r = ask(ledger, "¿Cuál fue mi última compra?", "es");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.match(r.verdict, /Zapatos/, "la compra de clase manda sobre la salida posterior");
      const g = ask(ledger, "¿Cuál fue mi último gasto?", "es");
      assert.equal(g.kind, "answer");
      if (g.kind === "answer") assert.match(g.verdict, /Café/, "el gasto sigue siendo la última salida");
    }
  });
});
