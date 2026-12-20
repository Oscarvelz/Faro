/* EL ASIENTO DE LOS LECTORES (❄️, 2026-12-20):
 * convivencia de los cuatro lectores con el relato de
 * la casa. El de cifras SIRVE en español (el toque
 * firmado): la coma de miles, la forma mixta entera y
 * la europea nula, contra el control inglés intacto.
 * Los otros tres leen en sombra: su lectura viaja con
 * el resultado y no asienta nada por ella. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { parseRelato } from "./relato.ts";

function relato(texto: string, lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  return parseRelato(state, KEY_PRUEBA, lang, names, texto, HOY_PRUEBA);
}

describe("lectores · asiento", () => {
  test("el toque: la coma de miles en español se lee entera", () => {
    const r = relato("gaste 2,400 dolares en el super");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].amountMinor, 240000);
  });

  test("el toque: la forma mixta se lee entera, como el fallo mandó", () => {
    const r = relato("gaste 1,250.50 dolares en el super");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].amountMinor, 125050);
  });

  test("el toque: el punto decimal en español entra", () => {
    const r = relato("gaste 142.35 dolares en el super");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].amountMinor, 14235);
  });

  test("el toque: el punto en grupos de tres lee miles en español", () => {
    /* ENMIENDA DE CANON (1.3.964): este clavo nació al revés
     * («la forma europea no es una cifra») y el fallo del
     * comandante lo revirtió: gana la cerca de la casa de la
     * ola 702, y «2.400» se asienta como 2,400. */
    const r = relato("gaste 2.400 dolares en el super");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].amountMinor, 240000);
  });

  test("el control inglés no se mueve", () => {
    const r = relato("i spent 2,400 dollars at the store", "en");
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].amountMinor, 240000);
  });

  test("la sombra de los lectores viaja con el resultado", () => {
    const r = relato("la cuota es de 120 dolares");
    assert.ok(r.sombraLectores, "la sombra viaja");
    assert.equal(r.sombraLectores?.cuota, true);
    const r2 = relato("gaste 50 dolares en el super");
    assert.equal(r2.sombraLectores?.cuota, false);
  });
});
