import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
test("la salida guardada no trae ninguna corrida distinta y llega al final", () => { const s = readFileSync(new URL("salida.txt", import.meta.url), "utf8"); assert.ok(!/DISTINTA/.test(s)); assert.match(s, /11528 filas, 0 distintas/); assert.match(s, /FIN\s*$/); });
