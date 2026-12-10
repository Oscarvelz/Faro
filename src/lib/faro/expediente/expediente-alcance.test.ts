// Bancos de construcción de los grupos 4 (alcance) y 5 (seguimientos).
// Estado honesto: construcción, parcial. Las selladas de otra mano no
// existen todavía; ningún grupo se declara cerrado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analizarEntrega } from "./mapa-entrega.ts";
import { analizarSeguimiento, type TarjetaViva } from "./seguimiento.ts";

// ---------- Grupo 4: alcance y completitud ----------
test("g4: todos mis movimientos, todo declarado", () => {
  const r = analizarEntrega("Exporta todos mis movimientos");
  assert.equal(r.salida, "tarjeta");
  assert.equal(r.alcance.todo, true);
  assert.deepEqual(r.territorios, ["movimientos"]);
});

test("g4: gastos de diciembre", () => {
  const r = analizarEntrega("Exporta mis gastos de diciembre");
  assert.equal(r.alcance.periodo, "diciembre");
});

test("g4: deudas del mes pasado en PDF", () => {
  const r = analizarEntrega("Descarga mis deudas del mes pasado en PDF");
  assert.equal(r.alcance.periodo, "mes-pasado");
});

test("g4: solo mis deudas restringe el territorio", () => {
  const r = analizarEntrega("Exporta solo mis deudas");
  assert.equal(r.alcance.solo, "deudas");
});

test("g4: últimos 3 meses", () => {
  const r = analizarEntrega("Exporta mis ingresos de los últimos 3 meses");
  assert.equal(r.alcance.periodo, "ultimos-3-meses");
});

test("g4: todo mi libro es todo", () => {
  const r = analizarEntrega("Exporta todo mi libro");
  assert.equal(r.alcance.todo, true);
});

test("g4: gastos de este año", () => {
  const r = analizarEntrega("Exporta mis gastos de este año");
  assert.equal(r.alcance.periodo, "este-ano");
});

test("g4: sin corte declarado, período nulo y todo falso", () => {
  const r = analizarEntrega("Exporta mis cuentas");
  assert.equal(r.alcance.periodo, null);
  assert.equal(r.alcance.todo, false);
  assert.equal(r.alcance.solo, null);
});

// ---------- Grupo 5: seguimientos sobre la tarjeta viva ----------
const tarjeta: TarjetaViva = { territorios: ["gastos"], periodo: "este-mes", forma: "excel" };

test("g5: ¿y el mes pasado? ajusta el período del expediente", () => {
  const r = analizarSeguimiento("¿Y el mes pasado?", tarjeta);
  assert.equal(r.destino, "expediente");
  assert.deepEqual(r.ajuste, { tipo: "periodo", detalle: "mes-pasado" });
});

test("g5: ¿y en PDF? ajusta la forma", () => {
  const r = analizarSeguimiento("¿Y en PDF?", tarjeta);
  assert.deepEqual(r.ajuste, { tipo: "forma", detalle: "pdf" });
});

test("g5: sin las deudas excluye del expediente", () => {
  const r = analizarSeguimiento("Sin las deudas", { territorios: ["gastos", "deudas"], periodo: null, forma: null });
  assert.deepEqual(r.ajuste, { tipo: "exclusion", detalle: "deudas" });
});

test("g5: solo los gastos restringe el expediente", () => {
  const r = analizarSeguimiento("Solo los gastos", { territorios: ["gastos", "deudas"], periodo: null, forma: null });
  assert.deepEqual(r.ajuste, { tipo: "solo", detalle: "gastos" });
});

test("g5: una cifra la contesta el Asesor, no el expediente", () => {
  const r = analizarSeguimiento("¿Cuánto gasté en total?", tarjeta);
  assert.equal(r.destino, "asesor");
});

test("g5: un conteo lo contesta el Asesor", () => {
  const r = analizarSeguimiento("¿Cuántas deudas tengo?", tarjeta);
  assert.equal(r.destino, "asesor");
});

test("g5: sin tarjeta viva, el seguimiento es del Asesor", () => {
  const r = analizarSeguimiento("¿Y el mes pasado?", null);
  assert.equal(r.destino, "asesor");
});

test("g5: una orden nueva abre su propia tarjeta", () => {
  const r = analizarSeguimiento("Exporta también mis ingresos", tarjeta);
  assert.equal(r.destino, "expediente");
  assert.equal(r.ajuste?.tipo, "nuevo-territorio");
  assert.equal(r.ajuste?.detalle, "ingresos");
});

test("g5: el mismo período no ajusta nada", () => {
  const r = analizarSeguimiento("¿Y este mes?", tarjeta);
  assert.equal(r.destino, "asesor");
});
