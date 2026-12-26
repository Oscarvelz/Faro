/* COMPRUEBA que el examen de ../compra no pierde ninguna con `compra-2` delante. Hace falta ../lineas-2/hook.mjs. */
import { readFileSync } from "node:fs"; import * as MO from "../monto/examen/libros.ts"; import { Charla78 } from "./junto.ts"; import { juzga } from "../compra/juez.ts";
const F: any[] = readFileSync(new URL("../compra/examen/examen.jsonl", import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l)); let b = 0, c = 0;
for (const f of F) { const z: any = new Charla78(MO.libroDe((MO.LIBROS as any[]).find((x) => x.id === f.libro)), f.lang, MO.HOY, "todo").turno(f.q); if (f.clave) { c++; const j = juzga(f, z.r)[0]; b += +(j === "bien"); if (j !== "bien") console.log(j, "|", f.q, "|", z.de); } else if (/^compra-2/.test(z.de)) console.log("trampa", f.q, "|", String(z.r.v).slice(0, 150)); }
console.log(`examen de compra: bien, ${b} de ${c}`);
