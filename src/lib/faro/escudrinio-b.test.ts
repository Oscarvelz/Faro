/**
 * FARO — ESCUDRIÑIO · FRENTE B: el ruteo (2026-12-04).
 * Dos preguntas caían en otra familia: el crédito disponible
 * recibía la suma del dinero, y el porcentaje bajo condición
 * recibía la tasa real. Cada caso entra con su respuesta
 * esperada escrita antes de corregir, y sus controles: la tasa
 * nombrada sigue en la tasa y la suma del dinero sigue en el
 * total. Libro mínimo: salario $1,500 al mes (dos meses), una
 * Visa con límite $1,000 y saldo $200 — disponible $800; el 10%
 * del ingreso típico es $150.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import type { LedgerState } from "./types.ts";

const KEY = "2026-10";
const TODAY = "2026-10-22";

function libro(): LedgerState {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  const line = (monthKey: string, day: string, amountMinor: number, kind: string, categoryId: string, concept: string) => {
    (l.months[monthKey] ??= { lines: [] }).lines.push({
      id: `${monthKey}-${concept}-${day}`, concept, bookedOn: `${monthKey}-${day}`, monthKey, active: true,
      amountMinor, currency: "USD", kind, categoryId, subId: "", storeId: "", seriesId: "",
      note: "", loanId: "", lentId: "", cardId: "", person: "", source: "manual", createdAt: `${monthKey}-${day}T12:00:00.000Z`,
    } as never);
  };
  for (const mk of ["2026-09", "2026-10"]) {
    line(mk, "05", 150000, "income-fixed", "i-salario", "Salario");
    line(mk, "10", 20000, "expense-variable", "f-alimentos", "Súper");
  }
  l.cards = [{ id: "visa", name: "Visa", issuer: "Banco", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 100000, dueDay: 28, aprBps: 0, autopay: null, rewards: "", snaps: [{ on: "2026-10-01", at: "2026-10-01T00:00:00.000Z", balanceMinor: 20000, minMinor: 2500, src: "manual" }] } as never];
  return l;
}

function ask(lang: "es" | "en", raw: string): { family: string; verdict: string } {
  const l = libro();
  const r = answerBankQuestion(l, KEY, lang, makeNamer(l.structure, lang), raw,
    { ledger: l, lang, today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" }, TODAY);
  return r as unknown as { family: string; verdict: string };
}

describe("escudriñio · frente B: el crédito disponible es límite menos usado", () => {
  it("«¿Cuál es el total de mi crédito disponible?»: NO es la suma del dinero — es el disponible de la tarjeta", () => {
    const r = ask("es", "¿Cuál es el total de mi crédito disponible?");
    assert.equal(r.family, "deudas");
    assert.match(r.verdict, /\$800(?!\d|\.\d|,\d{3})/);
    assert.match(r.verdict, /\$1,000(?!\d|\.\d|,\d{3})/);
    assert.match(r.verdict, /\$200(?!\d|\.\d|,\d{3})/);
  });
  it("EN: «What is my total available credit?» — the same figure, not the money total", () => {
    const r = ask("en", "What is my total available credit?");
    assert.equal(r.family, "deudas");
    assert.match(r.verdict, /\$800(?!\d|\.\d|,\d{3})/);
  });
  it("«¿Cuánto me queda de crédito?» / «How much credit do I have left?»: la misma puerta sin la palabra total", () => {
    assert.match(ask("es", "¿Cuánto me queda de crédito?").verdict, /\$800(?!\d|\.\d|,\d{3})/);
    assert.match(ask("en", "How much credit do I have left?").verdict, /\$800(?!\d|\.\d|,\d{3})/);
  });
  it("control: «¿Cuánto dinero tengo en total?» sigue siendo la suma de las bolsas", () => {
    const r = ask("es", "¿Cuánto dinero tengo en total?");
    assert.equal(r.family, "total");
  });
});

describe("escudriñio · frente B: el porcentaje bajo condición es una cuenta, no la tasa", () => {
  it("«Si ahorro el 10% de mi salario, ¿cuánto sería eso?»: la cuenta — el 10% del ingreso típico", () => {
    const r = ask("es", "Si ahorro el 10% de mi salario, ¿cuánto sería eso?");
    assert.equal(r.family, "hipotetico");
    assert.match(r.verdict, /\$150(?!\d|\.\d|,\d{3})/);
    assert.match(r.verdict, /\$1,500(?!\d|\.\d|,\d{3})/);
  });
  it("EN: «If I save 10% of my salary, how much would that be?» — the same math", () => {
    const r = ask("en", "If I save 10% of my salary, how much would that be?");
    assert.equal(r.family, "hipotetico");
    assert.match(r.verdict, /\$150(?!\d|\.\d|,\d{3})/);
  });
  it("control: «¿Cuál es mi tasa de ahorro?» sigue en la tasa — la pregunta que nombra la tasa no se mueve", () => {
    const r = ask("es", "¿Cuál es mi tasa de ahorro?");
    assert.equal(r.family, "tasa");
  });
  it("control: el porcentaje suelto sin condición ni dato del libro sigue siendo de la calculadora", () => {
    const r = ask("es", "¿Cuánto es el 10% de 500?");
    assert.equal(r.family, "calculadora");
    assert.match(r.verdict, /\$50(?!\d|\.\d|,\d{3})/);
  });
});
