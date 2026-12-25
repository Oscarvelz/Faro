/* No es una pieza: son las manos perfectas. Si la fila tiene una mejor forma que el motor contesta, la hace. Marca el techo de lo que se podría ganar en cada familia. */
import { readFileSync } from "node:fs"; const M = new Map(readFileSync(new URL("examen/examen.jsonl", import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l)).map((f) => [f.lang + f.q, f.clave.dice ? f.clave.buena : null] as [string, string | null]));
export const PIEZAS = { techo: (q: string, a: "es" | "en") => { const b = M.get(a + q); return b ? { pregunta: b } : { pregunta: null, por: "no hay forma" }; } };
