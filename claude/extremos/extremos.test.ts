import { test } from "node:test"; import assert from "node:assert/strict"; import { vigila } from "../taller/vigila.ts"; import { HOY, libroDe, PILOTOS } from "../taller/libros.ts"; import { manos } from "./manos.ts"; import { MATERIAL } from "./material.ts";
vigila(import.meta.url, MATERIAL.map((m) => m[1])); const B = new Map(PILOTOS.map((l) => [l.id, [l, libroDe(l)] as const]));
test("todo el material sale como se pide", () => { for (const [id, q, w] of MATERIAL) { const [l, s] = B.get(id)!; assert.equal(manos(q, l.lang, HOY, s).pregunta, w, q); } });
