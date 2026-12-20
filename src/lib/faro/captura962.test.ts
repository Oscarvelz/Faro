// CAPTURA 962 · la lista nueva de Oscar sobre presupuestos y
// sobres (2026-12-20): la brecha de la hoja a la mitad, el
// párrafo tras el «?», los textos de ayuda cortos, la carpeta
// del Archivo que no nace vacía, las tarjetas de presupuesto
// con editar y quitar, «Te quedan» con mayúscula y el conteo
// de abiertos, y los sobres bajo su categoría.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const sobres = read("../../components/faro/sobres.tsx");
const sobresCss = read("../../components/faro/sobres.css");
const budgets = read("../../components/faro/budgets-card.tsx");
const screens = read("../../components/faro/screens.tsx");
const types = read("./types.ts");
const sobreTs = read("./sobre.ts");

describe("captura 962 · la brecha a la mitad", () => {
  test("la hoja de crear baja su suelo y la brecha se parte", () => {
    assert.ok(sobresCss.includes("min-height: min(74dvh, 628px)"), "el suelo nuevo de la hoja");
    assert.ok(!sobresCss.includes("min(78dvh, 700px)"), "el suelo viejo salió");
  });
});

describe("captura 962 · el párrafo tras el «?» y los textos cortos", () => {
  test("la chip ya no carga el párrafo: su cabeza lleva la ayuda", () => {
    assert.ok(!budgets.includes("bud-chip-empty"), "el párrafo de la chip vacía salió del cuerpo");
    assert.ok(budgets.includes("bud-chip-headrow"), "la cabeza de la chip es fila");
    const head = budgets.slice(budgets.indexOf("bud-chip-headrow"), budgets.indexOf("bud-chip-body"));
    assert.ok(head.includes('<Hint topic="presupuestos" />'), "el «?» vive en la cabeza de la chip");
  });
  test("la tarjeta de dos caminos dice lo mismo en menos palabras", () => {
    assert.ok(sobres.includes("Deja de contar y se guarda en el Archivo con su resumen."), "el camino de archivar, corto");
    assert.ok(!sobres.includes("en la carpeta Presupuestos, con su resumen de cierre. Cuando quieras"), "la frase larga salió");
    assert.ok(sobres.includes("Se borra con sus partes y sus montos, sin vuelta atrás"), "el camino de borrar, corto");
  });
  test("el pliegue de sobres ya no se presenta con un párrafo largo", () => {
    assert.ok(!sobres.includes("el viaje, la fiesta, el mes de diciembre"), "el ejemplo largo salió");
    assert.ok(sobres.includes("Un sobre vive bajo una categoría"), "la presentación corta dice lo nuevo");
  });
});

describe("captura 962 · el espacio vacío no nace", () => {
  test("la carpeta de Presupuestos no se enseña sin sobres archivados", () => {
    const group = sobres.slice(sobres.indexOf("export function SobresArchivoGroup"));
    assert.ok(group.includes("if (!archived.length) return null;"), "sin archivados, la carpeta no nace");
    assert.ok(!group.includes("Todavía no hay ninguno"), "la tarjeta vacía con su párrafo salió");
    assert.ok(group.includes("Los sobres que archivas viven aquí"), "con archivados, su línea es breve y con bombilla");
  });
});

describe("captura 962 · el tope se edita y se quita en su fila", () => {
  test("la fila lleva su puerta de editar y su editor con guardar y quitar", () => {
    assert.ok(budgets.includes('data-anchor="budgets-row-edit"'), "la puerta de editar vive en la fila");
    assert.ok(budgets.includes('data-anchor="budgets-row-save"'), "el editor guarda en el sitio");
    assert.ok(budgets.includes('data-anchor="budgets-row-remove"'), "el editor quita el presupuesto");
    assert.ok(budgets.includes("capMinor: undefined, capCurrency: undefined"), "quitar limpia el tope de la categoría");
  });
});

describe("captura 962 · «Te quedan» y el conteo de abiertos", () => {
  test("las frases abren con mayúscula en las tres superficies", () => {
    assert.ok(budgets.includes('"Te quedan", "You have left"'), "la fila del tope");
    assert.ok(budgets.includes('"Te quedan", "Left"'), "el número flexible y el resumen");
    assert.ok(!budgets.includes('"te quedan"'), "ninguna «te quedan» suelta queda en budgets-card");
    assert.ok(sobres.includes('"Te quedan", "Left"'), "la línea de la chip de sobres");
  });
  test("el conteo de abiertos vive en las cabezas de Presupuestos", () => {
    assert.ok(budgets.includes('className="bud-count num"'), "la tarjeta de Central cuenta los abiertos");
    assert.ok(screens.includes('className="bud-count num"'), "el pliegue de Estudio cuenta los abiertos");
  });
});

describe("captura 962 · el sobre vive bajo su categoría", () => {
  test("el dato nace aditivo en el sobre y su hecho en el registro", () => {
    assert.ok(types.includes("categoryId?: string"), "el sobre guarda su categoría");
    assert.ok(types.includes('"category"'), "el hecho de la categoría existe");
    assert.ok(sobreTs.includes("Ahora vive bajo la categoría"), "el registro lo cuenta en palabras");
  });
  test("la hoja elige o crea la categoría y el modo de seguirla", () => {
    assert.ok(sobres.includes('test="sobre-cat"'), "el selector de categoría vive en la hoja");
    assert.ok(sobres.includes('data-anchor="sobre-newcat-door"'), "crear una categoría sin salir de la hoja");
    assert.ok(sobres.includes('data-anchor="sobre-mode-total"'), "seguir el total");
    assert.ok(sobres.includes('data-anchor="sobre-mode-partes"'), "seguir por partes");
    assert.ok(sobres.includes("(!editing && !catId)"), "sin categoría, el sobre nuevo no nace");
  });
  test("seguir el total nace con una sola parte atada a la categoría", () => {
    assert.ok(sobres.includes('tie: { kind: "cat", categoryId: catId }'), "la parte única ata la categoría entera");
  });
  test("por partes, las ataduras se atan solo dentro de su categoría", () => {
    assert.ok(sobres.includes("scopeCatId={catId || undefined}"), "la hoja pasa su alcance al selector de atar");
    assert.ok(sobres.includes("scopeCatId?: string"), "el selector de atar sabe de alcance");
  });
  test("el pliegue agrupa los sobres bajo la cabeza de su categoría", () => {
    assert.ok(sobres.includes("sob-cat-head"), "la cabeza de categoría vive en el pliegue");
    assert.ok(sobres.includes("sob-chip-cat"), "la línea de Central nombra su categoría");
  });
});
