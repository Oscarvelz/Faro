import { test } from "node:test"; import assert from "node:assert/strict"; import { vigila } from "../taller/vigila.ts"; import { prueba } from "../taller/prueba.ts"; import { manos } from "./manos.ts"; import { MATERIAL } from "./material.ts";
vigila(import.meta.url, MATERIAL.map((m) => m[1])); test("todo el material sale como se pide", () => assert.equal(prueba(MATERIAL, manos), 0));
