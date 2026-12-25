import { test } from "node:test"; import assert from "node:assert/strict"; import { cuenta } from "./pieza.ts"; import { M } from "./material.ts";
for (const [a, q, n] of M) test(q, () => assert.equal(cuenta(q, a)?.n ?? null, n));
import { readFileSync } from "node:fs"; test("el «$1» está en 58 filas de la corrida, y por eso no se propone", () => assert.equal(readFileSync(new URL("corrida/examen-1.3.1074.jsonl", import.meta.url), "utf8").split("\n").filter((l) => /"respuesta":"[^"]*(?:C\$|\$)1 (?:son|is|por|times|con|with|más|plus)/.test(l)).length, 58));
