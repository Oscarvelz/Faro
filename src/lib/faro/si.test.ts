// @ts-nocheck
/* LA CURA DE LOS «SÍ» (2026-12-28): el dictado que el
 * relato no leía y la libreta sí caía en la confirmación
 * de la libreta («¿Lo asiento?») y su «sí» contestaba
 * «asentado» sin que nada escribiera el libro, con la
 * moneda «USD» por defecto en libros de córdobas. La
 * cura: el acto de la libreta se vuelve borrador del
 * relato por el puente (tarjeta, moneda del libro), la
 * libreta deja de confirmar lo que no puede asentar, su
 * «sí» recibe la falta verdadera, y la vuelta del gasto
 * compartido no nace ingreso (fallo 10). */
import test from "node:test";
import assert from "node:assert/strict";
import { parseRelato } from "./relato.ts";
import { actoDelDictado, veredictoFaltaSoltado } from "./libreta.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

test("el puente: el dictado que solo la libreta leía nace tarjeta del relato, en la moneda del libro", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const rr: any = parseRelato(state, KEY_PRUEBA, "es", names, "envié 1000 de remesa", HOY_PRUEBA);
  assert.equal(rr.kind, "drafts");
  assert.equal(rr.drafts.length, 1);
  assert.equal(rr.drafts[0].op, "gasto");
  assert.equal(rr.drafts[0].amountMinor, 100000);
  assert.equal(rr.drafts[0].currency, "USD");
  assert.equal(rr.drafts[0].concept, "Remesa");
});

test("el puente cede lo que no puede asentar: la devolución sin préstamo vivo no se vuelve borrador", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const rr: any = parseRelato(state, KEY_PRUEBA, "es", names, "mi hermano me devolvió 400", HOY_PRUEBA);
  assert.notEqual(rr.kind, "drafts");
});

test("la vuelta del gasto compartido no nace ingreso (fallo 10)", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const rr: any = parseRelato(state, KEY_PRUEBA, "es", names, "mi roommate me pagó su mitad de la renta, 1200", HOY_PRUEBA);
  assert.notEqual(rr.kind, "drafts");
  /* El pago a secas, sin la parte nombrada, no se toca. */
  const rr2: any = parseRelato(state, KEY_PRUEBA, "es", names, "juan me pagó 50", HOY_PRUEBA);
  assert.equal(rr2.kind, "drafts");
  assert.equal(rr2.drafts[0].op, "ingreso");
});

test("la falta del «sí» sin tarjeta dice la verdad: no quedó asentado", () => {
  const acto: any = actoDelDictado("mi roommate me pagó su mitad de la renta, 1200");
  assert.ok(acto);
  const v = veredictoFaltaSoltado({ acto, via: "sin-tarjeta" }, "es");
  assert.match(v.verdict, /no quedó asentado/);
  assert.match(v.verdict, /no entró a tu libro/);
  assert.doesNotMatch(v.verdict, /^.*: asentado/);
});
