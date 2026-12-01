/* PARES DE CONTRASTE · RONDA 2 — las curas del examen de
 * contraste ciego (fallos de Oscar, 2026-11-30, sobre el
 * veredicto de Hark: bien 109 · mal 50 · silencio 99 de 258;
 * aquel examen está GASTADO y ninguna frase suya vive aquí —
 * los especímenes se escriben desde sus patrones contados).
 *
 * Cuatro piezas, cada una con su cerca:
 * 1. LA REGLA DE LA FRONTERA cuenta-origen/ahorros: la
 *    cuenta-origen oye solo dinero en movimiento (lo que sale,
 *    se cobra, se saca, o qué cuenta cubre un pago); el dinero
 *    en reposo, lo guardado en una cuenta, es de ahorros.
 * 2. LA EXCLUSIÓN EN EL TOTAL: «solo lo guardado, sin lo que me
 *    deben» no es el total — la palabra que excluye manda; y la
 *    totalidad dicha contando o sumando todo entra entera.
 * 3. EL «WOULD» DEL CONTRAFACTUAL: «would I have / would my /
 *    would be» vuelven a su forma en inglés; la pista de
 *    respaldo se protege en su puerta temprana, no en esta
 *    sordera.
 * 4. LA HIGIENE DE ETIQUETAS: ninguna sub-etiqueta heredada
 *    (spend, free, left, how, reach) sale del clasificador;
 *    cada una sale con el nombre de su familia madre.
 * Meta y falta NO se tocan en esta ronda (fallo de Oscar): su
 * banco de diseño viene de otra mano. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createInitial, makeNamer } from "./defaults.ts";
import { addLent } from "./debts.ts";
import { addRemitPerson } from "./remit-people.ts";
import { answerBankQuestion } from "./ask2.ts";
import type { ParseCtx } from "./textparse.ts";
import type { LedgerState } from "./types.ts";

const KEY = "2026-10";
const TODAY = "2026-10-22";
function line(partial: Partial<import("./types.ts").Line> & Pick<import("./types.ts").Line, "id" | "kind" | "concept" | "amountMinor">): import("./types.ts").Line {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}
function libroPares(): LedgerState {
  let l = createInitial("es", "oscuro");
  for (const mk of ["2026-08", "2026-09", KEY]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", recurring: true, bookedOn: `${mk}-01`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `gas-${mk}`, kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: `${mk}-15`, monthKey: mk }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `int-${mk}`, kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: `${mk}-28`, monthKey: mk, nextDue: mk === KEY ? "2026-10-28" : "", recurring: true }),
      line({ id: `rem-${mk}`, kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: `${mk}-10`, monthKey: mk, to: "mama" }),
    ] };
  }
  l.months[KEY].lines.push(line({ id: "sup-x", kind: "expense-fixed", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14" }));
  l = addRemitPerson(l, "Mamá", "mama").state;
  l = addLent(l, { id: "len-1", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  return l;
}
function familia(book: LedgerState, frase: string, lang: "es" | "en"): string {
  const ctx: ParseCtx = { ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` };
  const r = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), frase, ctx, TODAY);
  return r.kind === "unknown" ? "·sin respuesta·" : r.family;
}
const SUBETIQUETAS = ["spend", "free", "left", "how", "reach"];

describe("pares ronda 2 · la regla de la frontera: reposo contra movimiento", () => {
  const book = libroPares();
  it("el dinero en reposo es de ahorros", () => {
    assert.equal(familia(book, "¿En qué cuenta está guardado mi fondo de emergencia?", "es"), "ahorros");
    assert.equal(familia(book, "Which account is my emergency fund in?", "en"), "ahorros");
  });
  it("el dinero en movimiento sigue siendo de la cuenta-origen", () => {
    assert.equal(familia(book, "¿De qué cuenta sale el pago de la renta?", "es"), "cuenta-origen");
    assert.equal(familia(book, "Which account should I pay the rent from?", "en"), "cuenta-origen");
  });
});

describe("pares ronda 2 · la exclusión y la totalidad en el total", () => {
  const book = libroPares();
  it("«solo lo guardado, sin…» es de ahorros, no del total", () => {
    assert.equal(familia(book, "¿Cuánto tengo solo en lo guardado, sin contar lo que me deben?", "es"), "ahorros");
    assert.equal(familia(book, "Solo lo guardado, sin lo que me deben, ¿cuánto es?", "es"), "ahorros");
    assert.equal(familia(book, "Just what's saved, not counting what they owe me, how much is it?", "en"), "ahorros");
    assert.equal(familia(book, "How much do I have in savings only, excluding what I'm owed?", "en"), "ahorros");
  });
  it("la totalidad contando o sumando todo es del total", () => {
    assert.equal(familia(book, "Contando todo, ¿cuánto tengo?", "es"), "total");
    assert.equal(familia(book, "Sumando todo, ¿cuánto junto?", "es"), "total");
    assert.equal(familia(book, "Counting everything, how much do I have?", "en"), "total");
  });
  it("la conservación: el guardado a secas es de ahorros y el gasto contado es su historia", () => {
    assert.equal(familia(book, "¿Cuánto tengo guardado?", "es"), "ahorros");
    assert.notEqual(familia(book, "¿Cuánto gasté contando todo el mes?", "es"), "total");
  });
});

describe("pares ronda 2 · el would del contrafactual en inglés", () => {
  const book = libroPares();
  it("el condicional en pasado se oye como contrafactual", () => {
    assert.equal(familia(book, "How much would I have if I hadn't bought the car?", "en"), "contrafactual");
    assert.equal(familia(book, "What would my savings be if I hadn't spent that money?", "en"), "contrafactual");
    assert.equal(familia(book, "How much would I have saved if I hadn't eaten out so much?", "en"), "contrafactual");
    assert.equal(familia(book, "¿Cuánto tendría ahorrado si no hubiera gastado en gasolina?", "es"), "contrafactual");
  });
  it("la conservación: la pista en inglés sigue siendo de respaldo", () => {
    assert.equal(familia(book, "How many months would my savings last?", "en"), "respaldo");
  });
  it("la conservación: el would hacia adelante («if I add…») sigue siendo de ahorros", () => {
    assert.equal(familia(book, "If I add $100 more to my emergency fund, how much would I have in emergencies?", "en"), "ahorros");
  });
});

describe("pares ronda 2 · la higiene de etiquetas", () => {
  const book = libroPares();
  it("cada sub-etiqueta sale con el nombre de su familia madre", () => {
    assert.equal(familia(book, "¿Cuánto me queda hoy?", "es"), "total");
    assert.equal(familia(book, "¿Cuánto puedo sacar sin tocar mis ahorros?", "es"), "total");
    assert.equal(familia(book, "¿Puedo gastar $100 en zapatos?", "es"), "factibilidad");
    assert.equal(familia(book, "¿Cómo voy?", "es"), "sintesis");
    assert.equal(familia(book, "¿Llego al día 30?", "es"), "proyeccion");
  });
  it("ninguna sub-etiqueta sale en todo el material de diseño de los pares", () => {
    type Par = { lang: "es" | "en"; v: string; n: string };
    const bancos = [
      JSON.parse(readFileSync(new URL("./pares-banco.json", import.meta.url), "utf8")) as Par[],
      JSON.parse(readFileSync(new URL("./pares-banco-respaldo.json", import.meta.url), "utf8")) as Par[],
    ];
    for (const banco of bancos) {
      for (const p of banco) {
        for (const frase of [p.v, p.n]) {
          const f = familia(book, frase, p.lang);
          assert.ok(!SUBETIQUETAS.includes(f), `«${frase}» salió como ${f}`);
        }
      }
    }
  });
});
