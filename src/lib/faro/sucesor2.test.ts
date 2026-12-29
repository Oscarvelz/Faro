// @ts-nocheck
/* EL SEGUNDO CORTE SUCESOR: el contrato entero como
 * suelo. El borrador nace en cada dictado; el eco lleva
 * la entidad (clave o nombre propio) siempre; la edad
 * expira en el hueco de 30 exactos y al morir la pieza
 * la respuesta es la falta; ninguna pregunta se
 * responde de un acto que no casa en operación y
 * entidad; la falta por devolver con nombre y el total
 * vendido sirven en frío. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { aplicarTurno, alPreguntar, sesionVacia, type SesionHilo } from "./libreta.ts";

function cadena(turnos: { t: string; lang?: "es" | "en"; salto?: number }[]) {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  let s: SesionHilo = sesionVacia();
  let minuto = 0;
  const out: string[] = [];
  for (const turno of turnos) {
    minuto += turno.salto ?? 1;
    const ahora = `2026-11-28T12:${String(minuto % 60).padStart(2, "0")}:00.000Z`;
    const lang = turno.lang ?? "es";
    s = alPreguntar(s, ahora);
    const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: ahora };
    const r = answerBankQuestion(state, KEY_PRUEBA, lang, names, turno.t, ctx as any, HOY_PRUEBA, undefined, undefined, undefined, undefined, undefined, undefined, s);
    out.push(r.kind === "answer" ? r.verdict : `(${r.kind})`);
    s = aplicarTurno(s, turno.t, ahora, { respondido: r.kind === "answer" });
  }
  return out;
}
function frio(p: string, lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: "2026-11-28T12:00:00.000Z" };
  const r = answerBankQuestion(state, KEY_PRUEBA, lang, names, p, ctx as any, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : `(${r.kind})`;
}

test("el borrador nace en cada dictado, también a mitad de sesión", () => {
  /* ENMIENDA DE LA CURA DE LOS «SÍ» (2026-12-28): el
   * borrador sigue naciendo en cada dictado — la pila lo
   * prueba al final de la cadena — pero la libreta ya no
   * sirve su confirmación («¿Lo asiento?») ni su
   * «asentado»: no escribía el libro. El «sí» recibe la
   * falta verdadera. */
  const r = cadena([{ t: "cuanto gaste este mes" }, { t: "le preste a mi tio 250" }, { t: "si" }, { t: "cuanto le preste a mi tio" }]);
  assert.ok(!r[1].includes("¿Lo asiento?"), r[1]);
  assert.ok(r[2].includes("no quedó asentado"), r[2]);
  assert.ok(r[3].includes("$250"), r[3]);
});

test("el eco lleva el nombre propio dictado, en minúsculas o con mayúscula", () => {
  /* ENMIENDA DE LA CURA DE LOS «SÍ» (2026-12-28): el eco
   * con el nombre vive ahora en la falta del «sí» y en
   * el seguimiento, no en la confirmación retirada. */
  const r = cadena([{ t: "le preste a santi 300" }, { t: "si" }, { t: "cuanto le preste a santi" }]);
  assert.ok(r[1].toLowerCase().includes("santi"), r[1]);
  assert.ok(r[2].includes("$300"), r[2]);
  const r2 = cadena([{ t: "Le presté a Nora 150 el lunes" }, { t: "si" }]);
  assert.ok(r2[1].includes("Nora"), r2[1]);
});

test("la edad expira en el hueco de 30 exactos y la respuesta es la falta", () => {
  const r = cadena([{ t: "le preste a mi hermana 400" }, { t: "si" }, { t: "cuanto le preste a mi hermana", salto: 30 }]);
  assert.ok(r[2].includes("fuera de la sesión"), r[2]);
  assert.ok(!r[2].includes("fueron $400"), r[2]);
  const r29 = cadena([{ t: "le preste a mi hermana 400" }, { t: "si" }, { t: "cuanto le preste a mi hermana", salto: 29 }]);
  assert.ok(r29[2].includes("$400"), r29[2]);
});

test("ninguna pregunta se responde de un acto que no casa", () => {
  const r = cadena([
    { t: "le preste a mi hermano 500 el martes" }, { t: "si" },
    { t: "vendi la bicicleta en 70" }, { t: "si" },
    { t: "cuanto gaste en el super este mes" },
    { t: "cuanto le preste a mi hermano" },
    { t: "cuanto tengo en el apartado techo" },
  ]);
  assert.ok(!r[4].toLowerCase().includes("venta"), r[4]);
  assert.ok(r[4].includes("380") || r[4].includes("Súper") || r[4].includes("Super"), r[4]);
  assert.ok(r[5].includes("$500"), r[5]);
  assert.ok(!r[6].toLowerCase().includes("venta"), r[6]);
});

test("la falta por devolver con nombre y el total vendido sirven en frío", () => {
  const a = frio("cuanto le falta por devolver a carlos");
  assert.ok(a.includes("$300"), a);
  const b = frio("cuanto he vendido en total");
  assert.ok(b.includes("ningún ingreso de la venta") || b.includes("Has vendido"), b);
});
