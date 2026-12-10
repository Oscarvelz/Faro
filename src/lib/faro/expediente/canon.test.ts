import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial } from "../defaults.ts";
import { summarize } from "../engine.ts";
import { analizarEntrega } from "./mapa-entrega.ts";
import { construirVivo, pickDelPlan, planExpediente } from "./canon.ts";

/* EL EXPEDIENTE EN EL CANON (1.3.839): la lengua de la rama atada al
 * libro vivo. El cuadre del acta al centavo contra summarize, el
 * corte que el motor de exportación no corta se pregunta, y la
 * pregunta viva de los bancos no se secuestra. */

function libro() {
  const l = createInitial("es", "oscuro");
  const line = (partial: Record<string, unknown>) => ({
    seriesId: partial.id, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  });
  l.months["2026-11"] = { lines: [
    line({ id: "s11", kind: "income-fixed", concept: "Salario", amountMinor: 300000, bookedOn: "2026-11-05", monthKey: "2026-11" }),
    line({ id: "r11", kind: "expense-fixed", concept: "Renta", amountMinor: 120000, categoryId: "f-casa", bookedOn: "2026-11-01", monthKey: "2026-11" }),
    line({ id: "a11", kind: "expense-fixed", concept: "Apartado", amountMinor: 40000, categoryId: "f-ahorro", bookedOn: "2026-11-06", monthKey: "2026-11" }),
    line({ id: "x11", kind: "expense-variable", concept: "Borrado", amountMinor: 99900, active: false, bookedOn: "2026-11-07", monthKey: "2026-11" }),
  ] } as never;
  l.settings.display = "USD";
  return l;
}

test("839 · la orden de entrega arma su plan y el cuadre es al centavo", () => {
  const l = libro();
  const a = analizarEntrega("exporta mis gastos del mes pasado a Excel");
  assert.equal(a.salida, "tarjeta");
  const r = planExpediente(a, "2026-12-10");
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.plan.scope, "month");
  assert.equal(r.plan.key, "2026-11");
  assert.deepEqual(r.plan.territorios, ["gastos"]);
  const vivo = construirVivo(l, r.plan, "es", "2026-12-10");
  const s = summarize(l, "2026-11", "es");
  assert.equal(vivo.secciones[0].total, s.spend, "el gasto del expediente es el del Asesor, al centavo");
  assert.equal(vivo.secciones[0].filas.length, 1, "lo borrado no sale y el apartado no es gasto");
  assert.equal(vivo.secciones[0].filas[0].concepto, "Renta");
  assert.equal(pickDelPlan(r.plan).scope, "month");
});

test("839 · todo es todo lo anotado, y el corte fino se pregunta", () => {
  const todo = planExpediente(analizarEntrega("pásame todo mi libro a Excel"), "2026-12-10");
  assert.ok(todo.ok && todo.plan.scope === "all");
  if (todo.ok) assert.deepEqual(todo.plan.territorios, ["ingresos", "gastos", "ahorros", "deudas"]);
  for (const q of ["exporta mis gastos de la semana pasada", "descarga mis últimos 20 gastos a Excel"]) {
    const a = analizarEntrega(q);
    assert.equal(a.salida, "tarjeta", q);
    const r = planExpediente(a, "2026-12-10");
    assert.ok(!r.ok && r.falta === "corte", `${q}: el motor no corta eso y se pregunta`);
  }
  const elegido = planExpediente(analizarEntrega("exporta mis gastos de la semana pasada"), "2026-12-10", "month");
  assert.ok(elegido.ok && elegido.plan.scope === "month");
});

test("839 · la pregunta viva no se secuestra y la prohibición bloquea", () => {
  for (const q of [
    "¿Cómo marco un gasto como compartido?",
    "Am I saving a bigger share than usual?",
    "how much money have I got altogether?",
    "Will I be able to cover everything I've got scheduled this month?",
    "¿Cuánto gasté este mes?",
  ]) assert.equal(analizarEntrega(q).salida, "contestar", q);
  assert.equal(analizarEntrega("¿puedes exportar mis gastos?").salida, "tarjeta");
  assert.equal(analizarEntrega("can you export my expenses to Excel?").salida, "tarjeta");
  assert.equal(analizarEntrega("no exportes mis gastos").salida, "bloqueado");
  assert.equal(analizarEntrega("no tengo deudas, exporta mis gastos").salida, "tarjeta");
});

test("839 · la exclusión y el territorio sin hoja se declaran", () => {
  const r = planExpediente(analizarEntrega("exporta todo sin las deudas"), "2026-12-10");
  assert.ok(r.ok);
  if (r.ok) assert.ok(!r.plan.territorios.includes("deudas"));
  const c = planExpediente(analizarEntrega("exporta mis gastos y mis cuentas a Excel"), "2026-12-10");
  assert.ok(c.ok);
  if (c.ok) assert.deepEqual(c.plan.fuera, ["cuentas"], "lo que no lleva se dice en la tarjeta");
});
