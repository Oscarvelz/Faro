import { readFileSync } from "node:fs";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
// Réplica del conteo de pares-encargo4.test.ts, con el detalle por fila.
const testSrc = readFileSync(new URL("../src/lib/faro/pares-encargo4.test.ts", import.meta.url), "utf8");
const bookMod = await import("../src/lib/faro/pares-libro.mjs").catch(() => null);
// El libro y las constantes viven en el propio test: se extraen por su nombre.
const m = testSrc.match(/libroPares|from "(\.\/[^"]+)"/g);
console.log("imports del test:", m);
