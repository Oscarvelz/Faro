/* EL FRENTE DE LOS LIBROS SELLADOS · CORTE 2 · LA ESCRITURA DEL
 * LIBRO (2026-12-24). La batería del corte: las cuatro especies
 * con suelo del estudio (ESTUDIO-ESCRITURA.md) en sus formas, los
 * controles de la ley del frente (los fallos 1, 6 y 7) y los
 * controles del mes pasado verdadero (la especie 5, declarada sin
 * suelo: sus puertas sirven el mes pasado real y no se mueven).
 * Todo sobre el libro de prueba de la casa y formas inventadas. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRelato, parsePrograma } from "./relato.ts";
import { parseOrden } from "./orden.ts";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

const s = () => libroPrueba();
const R = (state: any, raw: string, lang: "es" | "en" = "es"): any => parseRelato(state, KEY_PRUEBA, lang, makeNamer(state.structure, lang), raw, HOY_PRUEBA);
const P = (state: any, raw: string, lang: "es" | "en" = "es"): any => parsePrograma(state, KEY_PRUEBA, lang, makeNamer(state.structure, lang), raw, HOY_PRUEBA);
const O = (state: any, raw: string, lang: "es" | "en" = "es"): any => parseOrden(state, KEY_PRUEBA, lang, makeNamer(state.structure, lang), raw, HOY_PRUEBA);
const ops = (d: any) => (d.kind === "drafts" ? d.drafts.map((x: any) => x.op) : []);

test("especie 1 · el verbo de apartar con fuente gobernada no asienta ingreso: va al mover", () => {
  for (const t of ["guarda 500 del sueldo", "aparta 500 del sueldo", "reservé 500 del sueldo", "guarde 500 del sueldo", "guarda 500 de la venta", "aparta 500 de la cuenta"]) {
    const d = R(s(), t);
    assert.notEqual(d.kind, "drafts", t);
    assert.match(d.question ?? "", /De dónde salió/, t);
  }
  const en = R(s(), "save 500 from my salary", "en");
  assert.notEqual(en.kind, "drafts");
  assert.match(en.question ?? "", /Where did it come from/);
});

test("especie 1 · sacar de un sitio de guarda es movimiento; de una fuente de ganancia, ingreso (fallos 1 y 7)", () => {
  for (const t of ["saqué 500 de la cuenta", "saqué 500 del banco", "retiré 200 del bolsillo", "saqué 500 de los ahorros"]) {
    const d = R(s(), t);
    assert.notEqual(d.kind, "drafts", t);
    assert.match(d.question ?? "", /De dónde salió/, t);
  }
  for (const t of ["saqué 500 del sueldo", "saqué 500 de las ventas"]) {
    const d = R(s(), t);
    assert.deepEqual(ops(d), ["ingreso"], t);
  }
  // Los controles neutros no se mueven: la anotación sin verbo de
  // apartar y la frase desnuda nombran el ingreso por su fuente.
  assert.deepEqual(ops(R(s(), "anota 500 del sueldo")), ["ingreso"]);
  assert.deepEqual(ops(R(s(), "500 del sueldo")), ["ingreso"]);
  assert.deepEqual(ops(R(s(), "gasté 200 en comida")), ["gasto"]);
});

test("especie 1 · el «take out» del fallo 26 cae bajo los fallos 1 y 7", () => {
  for (const t of ["take out 200 from my account", "take out 200 from the bank", "take out 200 from my pocket", "took out 200 from my account"]) {
    const d = R(s(), t, "en");
    assert.notEqual(d.kind, "drafts", t);
    assert.match(d.question ?? "", /Where did it come from/, t);
  }
  assert.deepEqual(ops(R(s(), "take out 200 from my salary", "en")), ["ingreso"]);
});

test("especie 2 · borrar usa la referencia entera: el día separa y el monto que no casa se declara", () => {
  const miss = O(s(), "borra el gasto de 200 en comida");
  assert.equal(miss.kind, "note");
  assert.match(miss.text, /No encuentro en tu libro un movimiento que case con esa referencia entera/);
  const del9 = O(s(), "borra el gasto de comida del 9");
  assert.equal(del9.kind, "order");
  assert.equal(del9.order.date, "2026-11-09");
  const delMartes = O(s(), "borra el gasto de comida del martes");
  assert.equal(delMartes.kind, "order");
  assert.equal(delMartes.order.date, "2026-06-23");
  const conMonto = O(s(), "borra el gasto de 38 en comida");
  assert.equal(conMonto.kind, "order");
  assert.equal(conMonto.order.amountMinor, 3800);
  const sinDia = O(s(), "borra el gasto de comida");
  assert.equal(sinDia.kind, "order");
  assert.equal(sinDia.order.date, "2026-11-23");
  const ultimo = O(s(), "borra el último gasto");
  assert.equal(ultimo.kind, "order");
});

test("especie 3 · la forma de límite no se programa: cede a la puerta del tope", () => {
  assert.equal(P(s(), "monthly limit of 250 on fuel", "en").kind, "unknown");
  assert.equal(P(s(), "pon un límite mensual de 250 en gasolina").kind, "unknown");
  const o = O(s(), "monthly limit of 250 on fuel", "en");
  assert.equal(o.kind, "ask");
  assert.equal(o.missing, "moneda");
  // El programa de verdad sigue programando.
  assert.equal(P(s(), "gasta 100 en comida cada semana").kind, "schedules");
  assert.equal(P(s(), "programa 200 de renta cada mes").kind, "schedules");
});

test("especie 4 · el préstamo recibido (got a loan, pedí) nace del lado debo y sin persona pregunta", () => {
  const bare = R(s(), "got a loan of 300", "en");
  assert.equal(bare.kind, "ask");
  assert.match(bare.question ?? "", /Who lent you the money\?/);
  const bank = R(s(), "got a loan of 300 from the bank", "en");
  assert.deepEqual(bank.drafts.map((x: any) => [x.op, x.debtSide, x.concept]), [["prestamo", "debo", "Bank"]]);
  const pedi = R(s(), "pedí un préstamo de 300");
  assert.equal(pedi.kind, "ask");
  assert.match(pedi.question ?? "", /¿Quién te prestó\?/);
  const pediBanco = R(s(), "pedí un préstamo de 300 al banco");
  assert.deepEqual(pediBanco.drafts.map((x: any) => [x.op, x.debtSide, x.concept]), [["prestamo", "debo", "Banco"]]);
  const prestado = R(s(), "pedí prestado 300 a mi hermano");
  assert.deepEqual(prestado.drafts.map((x: any) => [x.op, x.debtSide, x.concept]), [["prestamo", "debo", "Hermano"]]);
  // Los lados de siempre no se mueven.
  assert.equal(R(s(), "le presté 200 a Alvin").drafts[0].debtSide, "me-deben");
  assert.equal(R(s(), "Alvin me prestó 150").drafts[0].debtSide, "debo");
});

test("especie 5 · control: el mes pasado sirve el mes pasado verdadero (declarada sin suelo)", () => {
  const q = (raw: string) => {
    const st = s();
    const ctx = { ledger: st, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
    const r: any = answerBankQuestion(st, KEY_PRUEBA, "es", makeNamer(st.structure, "es"), raw, ctx, HOY_PRUEBA);
    return r.kind === "answer" ? String(r.verdict) : `(${r.kind})`;
  };
  /* RE-FIJADO en el corte de lectura (2026-12-24): el control
   * nació fijando la cifra bruta del mes ($2,609.44 / $3,434.44)
   * cuando la cuota aún entraba en el gasto. El fallo 9 del
   * frente la sacó (corte 3, grupo A): el mes servido sigue
   * siendo el mes pasado verdadero — que es lo que este control
   * guarda — y la cifra es la del gasto sin la cuota, con la
   * cuota nombrada aparte. */
  assert.match(q("cuánto gasté el mes pasado"), /2,324\.44/);
  assert.match(q("cuánto gasté el mes pasado"), /cuotas de préstamo del periodo suman \$285/);
  assert.match(q("cuánto gasté este mes"), /3,149\.44/);
});
