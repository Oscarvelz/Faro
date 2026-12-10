// Banco de construcción (NO sellado) de la capa de lenguaje del Expediente.
// Grupos del acta: 1 entrega y forma, 2 destino, 3 choques, 6 espacio
// negativo, 7 negación, 8 diccionario de variantes.
// Estado honesto: banco de construcción parcial; las 15 selladas de otra
// mano por grupo NO existen todavía y ningún grupo se declara cerrado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analizarEntrega, type Salida } from "./mapa-entrega.ts";

const casos: Array<[string, Salida, string]> = [
  // Grupo 1: entrega y forma
  ["Exporta mis gastos a Excel", "tarjeta", "g1"],
  ["Descarga el registro de mis deudas en PDF", "tarjeta", "g1"],
  ["Pásame el historial de movimientos en un archivo", "tarjeta", "g1"],
  ["Quiero una copia de mis cuentas", "tarjeta", "g1"],
  ["Dame un reporte de mis ingresos", "tarjeta", "g1"],
  ["Export my expenses to Excel", "tarjeta", "g1-en"],
  ["Share my debts in a file", "tarjeta", "g1-en"],
  ["Necesito una tabla con mis presupuestos", "tarjeta", "g1"],
  // Grupo 2: destino y encargo
  ["Exporta todo para que lo analice otra IA", "tarjeta", "g2"],
  ["Prepara mis números para ChatGPT", "tarjeta", "g2"], // 'prepara' no suma; ia=4 + ? -> ver nota
  ["Descarga mis gastos para analizarlos en mi computadora", "tarjeta", "g2"],
  ["Mándame el archivo de mis cuentas a mi correo", "tarjeta", "g2"],
  // Grupo 3: choques con familias viejas
  ["Manda 200 a Carlos", "contestar", "g3-dinero"],
  ["Reporta un gasto de 50 en gasolina", "contestar", "g3-anotar"],
  ["Anota un ingreso de 300", "contestar", "g3-anotar"],
  ["¿Qué dice el registro de la persona?", "contestar", "g3-registro"],
  ["Manda el archivo de mis gastos", "tarjeta", "g3-archivo-desempata"],
  // Grupo 6: espacio negativo (se contesta, no se exporta)
  ["¿Cuánto gasté el mes pasado?", "contestar", "g6"],
  ["¿Cuántas deudas tengo?", "contestar", "g6"],
  ["¿Cuánto tengo en ahorros?", "contestar", "g6"],
  ["¿Cuánto me recomiendas ahorrar?", "contestar", "g6"],
  // Grupo 7: negación
  ["No exportes mis gastos", "bloqueado", "g7-prohibicion"],
  ["No lo mandes a ninguna IA", "bloqueado", "g7-prohibicion"],
  ["Nunca compartas mis cuentas", "bloqueado", "g7-prohibicion"],
  ["Exporta mis gastos sin las deudas", "tarjeta", "g7-exclusion"],
  ["Sin nombres, exporta mis cuentas", "tarjeta", "g7-exclusion"],
  ["El PDF no, dame el Excel", "tarjeta", "g7-sustitucion"],
  ["No todo, solo diciembre: exporta mis gastos", "tarjeta", "g7-alcance"],
  ["No es para otra IA, es para mí: dame el PDF de mis deudas", "tarjeta", "g7-destino"],
  // Grupo 8: diccionario de variantes (deslice, sonido, acento, letras)
  ["Esporta mis gastos a ecsel", "tarjeta", "g8-sonido"],
  ["Exporta mis gastos a un archibo", "tarjeta", "g8-sonido"],
  ["Descarga el regisrto de deudas", "tarjeta", "g8-movidas"],
  ["Esporta mi historial de movimientos", "tarjeta", "g8-comida"],
  // Ambigüedad: distancia corta, se pregunta
  ["Dame mis gastos", "preguntar", "desempate"],
  ["Pásame las deudas", "preguntar", "desempate"],
  // Grupo 8b: coloquialismos (oído, nunca voz de Faro)
  ["Tírame el archivo de mis deudas", "tarjeta", "g8-coloquial"],
  ["Shoot me the file with my expenses", "tarjeta", "g8-coloquial-en"],
  ["Send it over: my debts in a file", "tarjeta", "g8-coloquial-en"],
  ["Mándame el registro de la plata en Excel", "tarjeta", "g8-coloquial"],
  ["¿Cuánta plata tengo en ahorros?", "contestar", "g8-coloquial-pregunta"],
  ["¿Cuánta lana gasté este mes?", "contestar", "g8-coloquial-pregunta"],
  ["Tengo 500 en plata y nada más", "contestar", "g8-coloquial-sin-entrega"],
];

for (const [frase, esperada, grupo] of casos) {
  test(`${grupo}: ${frase}`, () => {
    const r = analizarEntrega(frase);
    assert.equal(r.salida, esperada, `puntaje=${JSON.stringify(r.puntaje)} neg=${JSON.stringify(r.negaciones)}`);
  });
}

test("g7 exclusion declara lo excluido", () => {
  const r = analizarEntrega("Exporta mis gastos sin las deudas");
  assert.equal(r.negaciones.find((n) => n.tipo === "exclusion")?.detalle, "deudas");
});

test("g7 sustitucion fija la forma pedida", () => {
  const r = analizarEntrega("El PDF no, dame el Excel");
  assert.equal(r.formaPedida, "excel");
});

test("g8 la variante se declara como variante", () => {
  const r = analizarEntrega("Esporta mis gastos a ecsel");
  assert.equal(r.viaVariante, true);
});

test("dichos: tirar la casa por la ventana no es entrega", () => {
  const r = analizarEntrega("Quiero tirar la casa por la ventana este mes");
  assert.equal(r.salida, "contestar");
  assert.deepEqual(r.dichos, ["tirar-la-casa"]);
});

test("dichos: el dicho no bloquea una entrega de verdad en la misma frase", () => {
  const r = analizarEntrega("Estoy pelado, exporta mis cuentas a Excel");
  assert.equal(r.salida, "tarjeta");
  assert.deepEqual(r.dichos, ["pelado"]);
});

test("dichos: estoy hasta el cuello se contesta y el dicho queda nombrado", () => {
  const r = analizarEntrega("Estoy hasta el cuello con las deudas");
  assert.equal(r.salida, "contestar");
  assert.deepEqual(r.dichos, ["deuda-pesada"]);
});

test("dichos: drowning in debt con entrega en inglés", () => {
  const r = analizarEntrega("I'm drowning in debt, send me the file");
  assert.equal(r.salida, "tarjeta");
  assert.deepEqual(r.dichos, ["deuda-pesada"]);
});

test("dichos: no me alcanza no dispara la prohibición", () => {
  const r = analizarEntrega("No me alcanza para exportar nada este mes");
  assert.deepEqual(r.dichos, ["no-alcanza"]);
});

test("g1 territorio detectado", () => {
  const r = analizarEntrega("Exporta mis gastos a Excel");
  assert.deepEqual(r.territorios, ["gastos"]);
});
