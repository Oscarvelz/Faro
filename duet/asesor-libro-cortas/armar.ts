/* Arma preguntas.json (con los montos de C14 sacados de las claves) y claves.json. */
import { writeFileSync } from "node:fs";
import { PERFILES } from "./libros.ts";
import { clavesDe } from "./claves.ts";
import { libroDePreguntas } from "./preguntas.ts";
const claves: Record<string, any> = {}, montos: Record<string, Record<string, string>> = {};
for (const p of PERFILES) {
  claves[p.id] = clavesDe(p);
  const m = claves[p.id].C14.monto;
  montos[p.id] = { C14: m.cur === "USD" ? `$${m.minor / 100}` : `${m.minor / 100}` };
}
const qs = libroDePreguntas(montos);
writeFileSync(new URL("./preguntas.json", import.meta.url), JSON.stringify(qs, null, 1));
writeFileSync(new URL("./claves.json", import.meta.url), JSON.stringify(claves, null, 1));
console.log(qs.length, "preguntas");
