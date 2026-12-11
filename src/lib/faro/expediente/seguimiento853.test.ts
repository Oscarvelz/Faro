import { test } from "node:test";
import assert from "node:assert/strict";
import { ajustarPlan, type PlanExpediente } from "./canon.ts";
const plan: PlanExpediente = { scope: "all", key: "2026-12", territorios: ["ingresos","gastos","ahorros","deudas"], fuera: [], formaPedida: null, sinNombres: false };
test("853 · la tarjeta se ajusta, la cifra no", () => {
  assert.deepEqual(ajustarPlan(plan, "solo los gastos", "2026-12-10")?.territorios, ["gastos"]);
  assert.ok(!ajustarPlan(plan, "sin las deudas", "2026-12-10")?.territorios.includes("deudas"));
  assert.equal(ajustarPlan(plan, "mejor el mes pasado", "2026-12-10")?.key, "2026-11");
  assert.equal(ajustarPlan(plan, "¿cuánto gasté este mes?", "2026-12-10"), null);
  assert.equal(ajustarPlan(plan, "¿y eso?", "2026-12-10"), null);
});
import { analizarEntrega } from "./mapa-entrega.ts";
import { planExpediente, pickDelPlan } from "./canon.ts";
test("855 · el filtro de monto llega al archivo", () => {
  const a = analizarEntrega("exporta mis gastos de más de 100");
  assert.equal(a.alcance.montoMin, 10000);
  const r = planExpediente(a, "2026-12-10");
  assert.ok(r.ok && r.plan.montoMin === 10000);
  if (r.ok) assert.equal(pickDelPlan(r.plan).minMinor, 10000);
});
