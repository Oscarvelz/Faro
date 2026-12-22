/**
 * captura994 — LA HORA DE «TU DÍA EN BREVE» SE ELIGE EN LA CASA
 * (orden de Oscar, 2026-12-21, con su captura del menú del sistema).
 *
 * Los ajustes del resumen nacieron en la 984 con un <select>
 * nativo para las dos horas, y en su teléfono ese selector abre
 * el menú gris de Android, vetado en Faro desde el 2026-12-20.
 * La 994 lo elimina: la hora se elige en la hoja de la casa
 * (PickSheet), y la nota explicativa del pliegue queda corta.
 * Esta cerca fija las dos cosas en la fuente.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";

const ajustes = readFileSync(new URL("../../components/faro/resumen-ajustes.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../../components/faro/manual.css", import.meta.url), "utf8");

describe("captura994 · la hora en la hoja de la casa, la nota corta", () => {
  test("ningún selector nativo vive en los ajustes del resumen", () => {
    assert.ok(!/<select[\s>]/.test(ajustes), "resumen-ajustes.tsx no debe contener un <select>");
    assert.ok(!/rd-hour"/.test(ajustes), "la clase del selector nativo no se usa");
  });

  test("la hora abre la hoja de la casa y guarda al tocar", () => {
    assert.ok(ajustes.includes('test="resumen-hora-sheet"'), "la hoja de horas es la PickSheet de la casa");
    assert.ok(ajustes.includes('className="field rd-hourbtn"'), "el botón de la hora viste de campo");
    assert.ok(ajustes.includes("setHoraAbierta(clave)"), "el botón abre la hoja");
    assert.ok(ajustes.includes('set({ [clave]: id }'), "tocar una hora la guarda en el acto");
    assert.ok(css.includes(".rd-hourbtn"), "el botón tiene su ropa en manual.css");
  });

  test("la nota explicativa es la corta; la larga no existe", () => {
    assert.ok(ajustes.includes("Un resumen corto al abrir el Asesor por primera vez en el día, a tu hora"));
    assert.ok(!ajustes.includes("El saludo no cambia"), "la nota larga de la 984 quedó fuera");
  });
});
