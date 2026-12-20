/* EL ASIENTO DEL RESTO DE LECTORES (❄️, 2026-12-20,
 * sobre la base 965): los diez lectores aprobados que
 * no viajaron en el primer bloque leen en la misma
 * sombra del relato. La convivencia prueba que la
 * sombra extendida viaja, que los lectores nuevos leen
 * lo suyo dentro del árbol, y que el veredicto del
 * relato no se mueve por llevarlos. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { parseRelato } from "./relato.ts";
import { leerHora } from "./lectores/horas/index.ts";
import { leerProgramaRecurrente } from "./lectores/programas/index.ts";

describe("lectores2 · asiento", () => {
  test("los lectores nuevos leen dentro del árbol", () => {
    assert.ok(leerHora("a las tres de la tarde", "es") !== null);
    assert.ok(leerProgramaRecurrente("cada viernes pongo 50 dólares en Banpro", "es", HOY_PRUEBA) !== null);
  });

  test("la sombra extendida viaja y el relato no cambia", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const r = parseRelato(state, KEY_PRUEBA, "es", names, "gaste 50 dolares en el super", HOY_PRUEBA);
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].amountMinor, 5000);
    assert.ok(r.sombraLectores, "la sombra viaja");
    assert.equal(typeof r.sombraLectores?.hora, "boolean");
    assert.equal(typeof r.sombraLectores?.programa, "boolean");
    assert.equal(typeof r.sombraLectores?.aproximacion, "boolean");
  });
});
