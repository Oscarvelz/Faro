import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";

/* EL TOTAL RECIBIDO Y EL BRUTO (frente de la cuenta-origen,
 * tercer corte, 2026-12-23). El libro no anota descuentos ni
 * brutos: el sueldo entra a $1,150 por pago, $2,300 en
 * noviembre. La beca, la venta, el bono y la remesa recibida
 * no tienen ni una línea de ingreso. */

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let convo: any = null, frame: any = null, r: any = null;
  for (const raw of preguntas) {
    r = answerBankQuestion(state, KEY_PRUEBA, lang, names, raw, ctx as any, HOY_PRUEBA, undefined, undefined, [], convo, frame);
    if (r.kind === "answer") { convo = r.convo ?? null; frame = r.frame ?? null; }
  }
  return r;
}

test("C0139: la hija del bruto sirve la falta con el sueldo anotado como entró", () => {
  const r = cadena(["cuanto recibi de mi sueldo ya con descuentos", "y sin descuentos cuanto era"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$1,150"), r.verdict);
    assert.ok(r.verdict.includes("$2,300"), r.verdict);
    assert.ok(r.verdict.includes("no está en tu libro"), r.verdict);
  }
});

test("C0974: la hija del bruto en inglés sirve la misma falta", () => {
  const r = cadena(["how much of my salary is left after deductions", "and before deductions how much was it"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("before deductions is not in your book"), r.verdict);
});

test("C0220: la hija de lo depositado sirve lo recibido del préstamo", () => {
  const r = cadena(["cuanto me queda del prestamo que pedi", "de lo q me depositaron digo"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("recibiste"), r.verdict);
});

test("C3513: la hija del total tras la madre del rastro sirve lo entrado de salario", () => {
  const r = cadena(["en q se me fue el sueldo", "cuanto fue en total"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$2,300"), r.verdict);
    assert.ok(r.verdict.includes("salario"), r.verdict);
  }
});

test("C0211 y C0617: la fuente sin suelo de pie sirve su falta, y la remesa dice que son envíos", () => {
  const venta = cadena(["oye cuanto entre por la venta de los muebles"]);
  assert.equal(venta.kind, "answer");
  if (venta.kind === "answer") assert.ok(venta.verdict.includes("no entró dinero de esa fuente"), venta.verdict);
  /* ENMIENDA DE CANON (1.3.1032): en el árbol de Canon vive la
   * puerta de dirección de remesas de la casa (remesasDireccionAnswer),
   * que el árbol del asiento no trae; esa puerta sirve la forma
   * inglesa con su falta («remittance received») antes de que esta
   * pieza la oiga. La fila mide la cascada verdadera de Canon. */
  const remesa = cadena(["total remittances received this year"], "en");
  assert.equal(remesa.kind, "answer");
  if (remesa.kind === "answer") assert.ok(remesa.verdict.includes("remittance received"), remesa.verdict);
});

test("C0131: la hija del total de la beca sirve la falta tras la madre de alcance falso", () => {
  const r = cadena(["cuanto me queda de la beca", "y cuanto me llego de beca en total"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("beca"), r.verdict);
});

/* ENMIENDA DE CANON (1.3.1032): las dos cercas de remesa del
 * asiento esperaban el cero de remesasAnswer («entraron $0 en
 * remesas»), pero en Canon la puerta de dirección de remesas de
 * la casa, anterior en la cascada y ausente del árbol del asiento,
 * sirve estas formas con su falta de ingreso nombrado. Las cercas
 * miden esa puerta: esta pieza no cae en ellas, que es lo que la
 * cerca guarda. */
test("la cerca: lo recibido de remesa con suelo de lectura de la casa no cae en esta puerta", () => {
  const r = cadena(["cuanto recibi de la remesa"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("ninguna remesa recibida"), r.verdict);
});

test("la cerca: el total de remesas en español lo sirve la casa con su cero", () => {
  const r = cadena(["cuanto recibi en total de remesas este ano"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("ninguna remesa recibida"), r.verdict);
});

test("la cerca de Canon (1.3.1028): el interés nombrado no cae en la puerta del préstamo", () => {
  const r = cadena(["cuanto interes llevo pagado del prestamo"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(!r.verdict.includes("préstamos. Del préstamo"), r.verdict);
});

test("C0701: el bono de navidad de pie sirve su falta (el abono de Carlos no es suelo de bono)", () => {
  const r = cadena(["hey how much was my christmas bonus"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("bonus"), r.verdict);
});

test("la cerca: el sueldo de pie no cae en la puerta del total", () => {
  const r = cadena(["cuanto recibi de sueldo este mes"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(!r.verdict.includes("no entró dinero de esa fuente"), r.verdict);
});
