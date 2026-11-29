import { test } from "node:test";
import assert from "node:assert/strict";
import { birthChoiceCount, birthChoiceStructure, createInitial, defaultStructure } from "./defaults.ts";
import type { Category } from "./types.ts";

/**
 * LA PUERTA DE CATEGORÍAS (1.3.529) — la cerca de su lógica pura: la
 * elección de nacimiento poda el catálogo y nada más. Las reglas son las
 * del mecanismo copiado: todas encendidas al entrar; solo nacen las
 * encendidas; las creadas en la puerta nunca se podan; todas apagadas =
 * catálogo completo.
 */

const ALL = defaultStructure().categories.map((c) => c.id);
const own = (id: string, group: "fixed" | "variable"): Category => ({ id, nameKey: "", customName: "Mía", icon: "Circle", hidden: false, order: 99, group, role: "", subs: [] });

test("529 · sin apagar nada, la estructura queda intacta y el conteo es el catálogo", () => {
  const s = createInitial("es", "claro").structure;
  assert.equal(birthChoiceStructure(s, []), s);
  assert.equal(birthChoiceCount(s, []), ALL.length);
});

test("529 · las apagadas no nacen; las demás quedan en su orden y con sus subs", () => {
  const s = createInitial("es", "claro").structure;
  const out = birthChoiceStructure(s, ["f-casa", "v-viajes"]);
  assert.equal(out.categories.length, ALL.length - 2);
  assert.ok(!out.categories.some((c) => c.id === "f-casa"));
  assert.ok(!out.categories.some((c) => c.id === "v-viajes"));
  const alimentos = out.categories.find((c) => c.id === "f-alimentos");
  assert.ok(alimentos && alimentos.subs.length > 0);
  // compras y catálogo de tiendas no se tocan
  assert.equal(out.purchases, s.purchases);
  assert.equal(out.catalog, s.catalog);
  assert.equal(birthChoiceCount(s, ["f-casa", "v-viajes"]), ALL.length - 2);
});

test("529 · todas apagadas: nace el catálogo completo, no un libro vacío", () => {
  const s = createInitial("es", "claro").structure;
  const out = birthChoiceStructure(s, ALL);
  assert.equal(out.categories.length, ALL.length);
  assert.equal(birthChoiceCount(s, ALL), ALL.length);
});

test("529 · la creada en la puerta nunca se poda y suma al conteo", () => {
  const base = createInitial("es", "claro").structure;
  const s = { ...base, categories: [...base.categories, own("c-escuela1", "fixed")] };
  const out = birthChoiceStructure(s, ["f-casa"]);
  assert.ok(out.categories.some((c) => c.id === "c-escuela1"));
  assert.equal(out.categories.length, ALL.length); // 18 − 1 apagada + 1 creada
  assert.equal(birthChoiceCount(s, ["f-casa"]), ALL.length);
  const outAll = birthChoiceStructure(s, ALL);
  assert.equal(outAll.categories.length, ALL.length + 1);
  assert.equal(birthChoiceCount(s, ALL), ALL.length + 1);
});

test("529 · un id que no es del catálogo no apaga nada", () => {
  const s = createInitial("es", "claro").structure;
  assert.equal(birthChoiceStructure(s, ["zzz", "c-otra"]), s);
  assert.equal(birthChoiceCount(s, ["zzz"]), ALL.length);
});
