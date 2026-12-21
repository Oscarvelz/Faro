// CAPTURA 958 · las dos listas de Oscar sobre los sobres
// (2026-12-20): la ayuda junto a la cabecera, el aire de Total,
// la suma en celdas, las mayúsculas, el contraste y la altura;
// y la segunda lista: la placa con su glifo, el selector «A mano»
// que abre sobre la hoja, el ejemplo universal, el calendario
// de la casa y la edición de los sobres.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const sobres = read("../../components/faro/sobres.tsx");
const css = read("../../components/faro/sobres.css");
const icons = read("../../components/faro/icons.tsx");
const sobreTs = read("./sobre.ts");

describe("captura 958 · la ayuda junto a la cabecera (lista 1, punto 1)", () => {
  test("la hoja de crear lleva la ayuda tras su título, en la cabeza is-create", () => {
    const head = sobres.slice(sobres.indexOf('sob-sheet-head is-create'), sobres.indexOf('sob-sheet-body'));
    assert.ok(head.includes('<Hint topic="sobres" />'), "la ayuda vive en la cabeza de la hoja");
    assert.ok(head.indexOf("</h2>") < head.indexOf("<Hint"), "la ayuda va junto al título, no en la esquina");
  });
  test("el título del pliegue no empuja la ayuda al borde (la ley de la flexible)", () => {
    assert.ok(css.includes(".bud-card.sob-fold .bud-head h2 { flex: none; }"), "el h2 del pliegue no empuja");
  });
});

describe("captura 958 · aire, suma y botones (lista 1, puntos 2 y 3)", () => {
  test("el bloque de Total respira sobre el campo de arriba", () => {
    assert.ok(/\.sob-two \{[^}]*margin-top: 14px/.test(css), "sob-two con margen superior");
  });
  test("la suma lee en tres celdas con su nombre y su cifra", () => {
    assert.equal(sobres.split("sob-sum-cell").length - 1 >= 3, true, "tres celdas en el JSX");
    assert.ok(sobres.includes('className="sob-sum-lab"'), "cada celda lleva su nombre");
    assert.ok(css.includes("grid-template-columns: 1fr 1fr 1fr"), "la fila es una rejilla de tres");
    assert.ok(css.includes(".sob-sum-cell.is-over"), "el exceso se pinta de malo");
  });
  test("los botones del fondo tienen altura de toque", () => {
    assert.ok(css.includes(".sob-sheet-actions .bud-quiet-btn, .sob-sheet-actions .bud-chip-cta { min-height: 44px"), "44px en las acciones");
  });
});

describe("captura 958 · las frases abren con mayúscula (lista 1, punto 4)", () => {
  test("ninguna frase suelta de sobres abre en minúscula", () => {
    assert.ok(sobres.includes('"A mano: guarda su monto, sin conteo."'), "la frase de a mano, con mayúscula y punto");
    assert.ok(!sobres.includes('"a mano: guarda'), "la minúscula salió");
    assert.ok(sobres.includes('className="sob-figs is-head"'), "las cifras de la cabeza viven en su banda (la línea suelta «Llevas…» salió el 2026-12-20; la cabeza asentada por Oscar lleva su anillo y su banda de dos celdas porque se lee mejor en vertical; la cerca guarda su intención: ninguna frase suelta abre en minúscula — las etiquetas de celda son etiquetas, no frases)");
    assert.ok(!sobres.includes('<span className="bud-fig">{L(lang, "llevas"'), "la línea de cifras de la parte ya no abre en minúscula (la «llevas» cosida a la línea de «Repartido…» salió de la cabeza el 2026-12-20, por apreciación ciega: hoy «Llevas» abre su propia línea, con mayúscula)");
    assert.ok(sobres.includes('"Gastado", "Spent"'), "el resumen del cierre abre con mayúscula");
    assert.ok(sobres.includes('"A mano", "By hand")'), "la parte cerrada a mano, con mayúscula");
  });
});

describe("captura 958 · contraste y altura de la ventana (lista 1, punto 5)", () => {
  test("el telón oscurece más y la hoja se despega con borde y sombra", () => {
    assert.ok(css.includes("background: rgba(6, 8, 10, .62)"), "telón al 62%");
    assert.ok(css.includes("box-shadow: 0 18px 50px rgba(0, 0, 0, .5)"), "la hoja lleva su sombra");
    assert.ok(css.includes('.sob-sheet[data-anchor="sobre-create"] { min-height: min(74dvh, 628px); }'), "la hoja de crear nace con altura (su medida la ajustó la 962: la brecha a la mitad, por orden de Oscar)");
  });
});

describe("captura 958 · la placa, el selector y el ejemplo (lista 2, puntos 1 a 3)", () => {
  test("el glifo del sobre abierto vive en el mapa de iconos", () => {
    const map = icons.slice(icons.indexOf("const MAP"));
    assert.ok(map.includes("MailOpen,"), "MailOpen está en el MAP: la placa ya no sale vacía");
  });
  test("el telón de sobres vive bajo el selector de la casa", () => {
    assert.ok(css.includes("z-index: 75"), "sob-scrim en 75, bajo el fit-scrim (80) del selector en portal");
    assert.ok(!/\.sob-scrim \{[^}]*z-index: 90/.test(css), "el 90 que tapaba el selector salió");
  });
  test("el ejemplo del nombre es universal", () => {
    assert.ok(sobres.includes('placeholder={L(lang, "Vacaciones", "Vacation")}'), "el campo propone «Vacaciones»");
    assert.ok(!sobres.includes("Trip to Nicaragua"), "el ejemplo atado a un viaje salió");
  });
});

describe("captura 958 · el calendario de la casa (lista 2, punto 4)", () => {
  test("ningún campo de fecha de sobres es el selector del sistema", () => {
    assert.ok(!sobres.includes('type="date"'), "cero type=date en sobres.tsx");
  });
  test("el campo de fecha propio existe y se usa en las tres superficies", () => {
    assert.ok(sobres.includes("export function SobDateField"), "el campo propio existe");
    assert.ok((sobres.match(/<SobDateField/g) ?? []).length >= 6, "hoja, tarjeta y base del Archivo lo usan");
    assert.ok(css.includes(".sob-cal-day.is-sel"), "el día elegido se pinta en el calendario");
  });
});

describe("captura 958 · los sobres se dejan editar (lista 2, punto 1)", () => {
  test("la tarjeta lleva la puerta de editar y la hoja sabe guardar cambios", () => {
    assert.ok(sobres.includes('data-anchor="sobre-edit-door"'), "la puerta «Editar» vive en la tarjeta");
    assert.ok(sobres.includes("editing?: Envelope"), "la hoja recibe el sobre a editar");
    assert.ok(sobres.includes('"Guardar los cambios", "Save the changes"'), "el guardado de la edición se nombra");
    assert.ok(sobres.includes('"Editar el plan", "Edit the plan"'), "la cabeza de la edición se nombra (la escalera firmada el 2026-12-20: el sobre es hoy un plan)");
  });
  test("el renombre de una parte tiene su frase en el registro", () => {
    assert.ok(sobreTs.includes("El tipo se renombró de"), "eventPhrase compone el renombre del tipo (la escalera de la 1.3.973: la parte se llama tipo)");
  });
  test("la línea de Central lleva a la tarjeta del sobre", () => {
    assert.ok(sobres.includes('data-anchor="sobre-chip-go"'), "la línea es puerta a Estudio");
  });
});
