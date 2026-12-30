import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseRelato } from "./relato.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { addLoan } from "./loans.ts";
import type { LedgerState } from "./types.ts";

/* LA CONTINUACIÓN DE LA ESCRITURA (frente de los libros de
 * aquel banco, 2026-12-24): las especies del estudio
 * ESTUDIO-ESCRITURA-CONT.md, una por una, sobre el libro de la
 * casa. Lo que el estudio declaró sin cura («500 del sueldo»,
 * ingreso por su fuente) y sin suelo («borrowed / me prestaron /
 * pedí prestado» ya preguntan) entra como control. */

function draftsOf(state: LedgerState, raw: string, lang: "es" | "en" = "es") {
  const names = makeNamer(state.structure, lang);
  const r: any = parseRelato(state, KEY_PRUEBA, lang, names, raw, HOY_PRUEBA);
  return r;
}

describe("continuación de la escritura · el préstamo tomado (superficie)", () => {
  it("«saqué un préstamo de 300» pregunta quién prestó", () => {
    const r = draftsOf(libroPrueba(), "saqué un préstamo de 300");
    assert.equal(r.kind, "ask");
    assert.match(r.question, /Quién te prestó/);
  });
  it("«saqué un préstamo de 300 en el banco» asienta debo con persona Banco", () => {
    const r = draftsOf(libroPrueba(), "saqué un préstamo de 300 en el banco");
    assert.equal(r.kind, "drafts");
    assert.equal(r.drafts[0].op, "prestamo");
    assert.equal(r.drafts[0].debtSide, "debo");
    assert.equal(r.drafts[0].concept, "Banco");
  });
  it("«hice un préstamo de 300» y «agarré un préstamo de 300» preguntan", () => {
    for (const raw of ["hice un préstamo de 300", "agarré un préstamo de 300", "tomé un préstamo de 300"]) {
      const r = draftsOf(libroPrueba(), raw);
      assert.equal(r.kind, "ask", raw);
      assert.match(r.question, /Quién te prestó/, raw);
    }
  });
});

describe("continuación de la escritura · la cooperativa (fallo 31)", () => {
  it("con su préstamo vivo, «gasté en la cooperativa» es su pago, atado y nombrado", () => {
    let s = libroPrueba();
    s = addLoan(s, { id: "loan-coop", lender: "Cooperativa", amountMinor: 80000, dueDay: 15, book: "fixed", takenOn: "2026-06-01" } as any);
    const r = draftsOf(s, "gasté 200 en la cooperativa");
    assert.equal(r.kind, "drafts");
    assert.equal(r.drafts[0].loanId, "loan-coop");
    assert.equal(r.drafts[0].concept, "Pago a Cooperativa");
  });
  it("sin préstamo, «gasté en la cooperativa» queda gasto", () => {
    const r = draftsOf(libroPrueba(), "gasté 200 en la cooperativa");
    assert.equal(r.kind, "drafts");
    assert.equal(r.drafts[0].concept, "Cooperativa");
    assert.equal(r.drafts[0].loanId, undefined);
  });
});

describe("continuación de la escritura · alguien del trabajo (fallo 27)", () => {
  it("pregunta el nombre en los dos lados", () => {
    for (const raw of ["le presté 200 a alguien del trabajo", "me prestó 200 alguien del trabajo"]) {
      const r = draftsOf(libroPrueba(), raw);
      assert.equal(r.kind, "ask", raw);
      assert.match(r.question, /Cómo se llama/, raw);
    }
  });
  it("«mi comadre» (fallo 30) sigue asentando en los dos lados", () => {
    const a = draftsOf(libroPrueba(), "le presté 150 a mi comadre");
    assert.equal(a.drafts[0].concept, "Comadre");
    const b = draftsOf(libroPrueba(), "mi comadre me prestó 150");
    assert.equal(b.drafts[0].debtSide, "debo");
  });
});

describe("continuación de la escritura · el «di» (fallo 28) y el depósito (fallo 25)", () => {
  it("«le di 100 a Alvin» pregunta préstamo o pago", () => {
    const r = draftsOf(libroPrueba(), "le di 100 a Alvin");
    assert.equal(r.kind, "ask");
    assert.match(r.question, /préstamo o un pago/);
  });
  it("«le di 100 a Alvin de gasolina» asienta gasto Gasolina con su categoría", () => {
    const r = draftsOf(libroPrueba(), "le di 100 a Alvin de gasolina");
    assert.equal(r.kind, "drafts");
    assert.equal(r.drafts[0].op, "gasto");
    assert.equal(r.drafts[0].concept, "Gasolina");
    assert.equal(r.drafts[0].categoryId, "f-transporte");
  });
  it("«drivenow deposit 588.90» pregunta antes de asentar", () => {
    const r = draftsOf(libroPrueba(), "drivenow deposit 588.90");
    assert.equal(r.kind, "ask");
    assert.match(r.question, /ingreso o un depósito en garantía/);
  });
  it("controles: «me depositaron 500 del sueldo» asienta ingreso; «500 del sueldo» también", () => {
    const a = draftsOf(libroPrueba(), "me depositaron 500 del sueldo");
    assert.equal(a.kind, "drafts");
    assert.equal(a.drafts[0].op, "ingreso");
    const b = draftsOf(libroPrueba(), "500 del sueldo");
    assert.equal(b.drafts[0].op, "ingreso");
    assert.equal(b.drafts[0].concept, "Sueldo");
  });
});

describe("continuación de la escritura · paycheck y las deformaciones (restos del corte 2)", () => {
  it("«guarda 500 del paycheck» va a la familia del movimiento, no a ingreso", () => {
    const r = draftsOf(libroPrueba(), "guarda 500 del paycheck");
    assert.equal(r.kind, "ask");
    assert.match(r.question, /De dónde salió/);
  });
  it("«gyarda» y «guarsa» del sueldo van a la misma familia", () => {
    for (const raw of ["gyarda 500 del sueldo", "guarsa 500 del sueldo"]) {
      const r = draftsOf(libroPrueba(), raw);
      assert.equal(r.kind, "ask", raw);
      assert.match(r.question, /De dónde salió/, raw);
    }
  });
  it("controles sin suelo: «borrowed», «me prestaron» y «pedí prestado» ya preguntan", () => {
    for (const raw of ["borrowed 300", "me prestaron 300", "pedí prestado 300"]) {
      const r = draftsOf(libroPrueba(), raw);
      assert.equal(r.kind, "ask", raw);
      assert.match(r.question, /Quién te prestó/, raw);
    }
  });
});
