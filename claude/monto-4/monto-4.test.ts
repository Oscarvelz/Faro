import { test } from "node:test"; import assert from "node:assert/strict"; import { freno } from "./pieza.ts"; import { CALLA, HABLA } from "./material.ts";
for (const [a, q] of HABLA) test("habla: " + q, () => assert.equal(freno(q, a), null)); for (const [a, q] of CALLA) test("calla: " + q, () => assert.ok(freno(q, a)));
