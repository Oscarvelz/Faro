/* EL ASIENTO DEL COMPONEDOR (❄️, 2026-12-20):
 * convivencia del componedor de lectores con el relato
 * de la casa. La sombra compone la frase a la salida y
 * viaja con el resultado; el veredicto del relato no
 * se mueve por llevarla. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { parseRelato } from "./relato.ts";
import { leerComposicion } from "./componedor/index.ts";

describe("componedor · asiento", () => {
  test("el componedor lee sus piezas cerradas dentro del árbol", () => {
    const comp = leerComposicion("gasté 200 en gasolina, no, mejor dicho 300", "es", { hoy: HOY_PRUEBA });
    assert.ok(comp && comp.length >= 1);
    assert.ok(comp!.some((s) => s.lector === "correcciones" || s.lector === "cifras"));
  });

  test("la sombra viaja con el resultado y el relato no cambia", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const r = parseRelato(state, KEY_PRUEBA, "es", names, "gaste 50 dolares en el super", HOY_PRUEBA);
    assert.equal(r.kind, "drafts");
    if (r.kind === "drafts") assert.equal(r.drafts[0].amountMinor, 5000);
    assert.ok("sombraComposicion" in r);
  });
});
