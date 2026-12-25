import { test } from "node:test"; import assert from "node:assert/strict"; import { cuenta } from "./pieza.ts"; import { M } from "./material.ts";
for (const [a, q, n] of M) test(q, () => assert.equal(cuenta(q, a)?.n ?? null, n));
