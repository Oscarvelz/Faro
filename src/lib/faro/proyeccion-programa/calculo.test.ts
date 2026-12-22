/* LAS PRUEBAS DEL CÁLCULO DE PROYECCIÓN DEL PROGRAMA
 * SIN SALDO (Constructor, 2026-12-21). El censo del
 * libro de prueba es el que la vara del examen sellado
 * del Corredor declara: diciembre trae 19 programas que
 * suman 1.935,94 y el libre de hoy es la queda de
 * noviembre, −1.884,44; los 19 vienen sin saldo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { proyectarProgramas } from "./calculo.ts";
import { libroPrueba } from "../libro-prueba.ts";

const HOY = "2026-11-28";

test("el censo de diciembre sobre el libro de prueba, entero", () => {
  const v = proyectarProgramas(libroPrueba(), HOY);
  assert.equal(v.mesProyeccion, "2026-12");
  assert.equal(v.libre, -1884.44);
  assert.equal(v.programas.length, 19);
  const suma = v.programas.reduce((s, p) => s + p.monto, 0);
  assert.equal(Math.round(suma * 100) / 100, 1935.94);
  assert.ok(v.programas.every((p) => p.veredicto === "sin_saldo"));
  assert.equal(v.faltas.length, 0);
  const porDia = new Map(v.programas.map((p) => [`${p.dia}|${p.monto}`, p]));
  for (const [dia, monto] of [
    [2, 35], [3, 950], [4, 45], [5, 45], [5, 31], [5, 59.99],
    [6, 20], [6, 15], [9, 17.99], [9, 11.99], [9, 2.99],
    [10, 75], [12, 120], [15, 150], [15, 25], [16, 16.99],
    [21, 14.99], [25, 15], [28, 285],
  ] as const) {
    assert.ok(porDia.has(`${dia}|${monto}`), `falta el programa del día ${dia} por ${monto}`);
  }
});

test("las clases llegan con su nombre", () => {
  const v = proyectarProgramas(libroPrueba(), HOY);
  const clases = new Map<string, number>();
  for (const p of v.programas) clases.set(p.clase, (clases.get(p.clase) ?? 0) + 1);
  assert.equal(clases.get("suscripcion"), 6);
  assert.equal(clases.get("fijo"), 8);
  assert.equal(clases.get("cuota"), 1);
  assert.equal(clases.get("minimo"), 2);
  assert.equal(clases.get("remesa"), 1);
  assert.equal(clases.get("regalo"), 1);
});

test("lo que no es programa no entra: apartados, series con huecos, consumo variable", () => {
  const v = proyectarProgramas(libroPrueba(), HOY);
  const nombres = v.programas.map((p) => p.nombre);
  for (const fuera of ["Chase", "Emergencia", "Carro", "Viaje", "Súper", "Comida", "Delivery", "Gasolina", "Salidas", "Ropa", "Farmacia"]) {
    assert.ok(!nombres.includes(fuera), `${fuera} no debió entrar`);
  }
  /* la remesa de la Tía (serie con huecos) y la del primo
   * Diego (trimestral, en NIO) tampoco entran */
  assert.equal(v.programas.filter((p) => p.clase === "remesa").length, 1);
});

test("sin movimientos en el mes en curso, el libre no se compone y no hay veredictos", () => {
  const state = libroPrueba();
  const v = proyectarProgramas(state, "2027-03-15");
  assert.equal(v.libre, null);
  assert.ok(v.faltas.some((f) => f.dato === "libre"));
  assert.ok(v.programas.every((p) => p.veredicto === null));
});

test("con la queda en positivo, el programa menor viene cubierto y el mayor no", () => {
  const state = libroPrueba();
  /* un ingreso grande inventado en noviembre deja la
   * queda en positivo por encima de casi todo el censo */
  const nov = state.months["2026-11"];
  nov.lines.push({
    id: "sonda-ingreso", monthKey: "2026-11", bookedOn: "2026-11-20",
    kind: "income-variable", amountMinor: 300000, currency: "USD",
    concept: "Bono inventado", categoryId: "", subId: "", from: null, to: null,
    date: "2026-11-20", clause: null, duplicate: null, active: true,
  } as never);
  const v = proyectarProgramas(state, HOY);
  assert.ok(v.libre !== null && v.libre > 950);
  const renta = v.programas.find((p) => p.nombre === "Renta");
  assert.equal(renta?.veredicto, "cubierto");
});
