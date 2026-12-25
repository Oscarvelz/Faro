/* Arma turnos.json y claves.json del libro ×10. */
import { writeFileSync } from "node:fs";
import { PERFILES } from "./libros2.ts";
import { clavesPreguntas, clavesOrdenes } from "./claves2.ts";
const claves: Record<string, any> = {}, montos: Record<string, Record<string, string>> = {};
for (const p of PERFILES) {
  claves[p.id] = { ...clavesPreguntas(p), ...clavesOrdenes(p) };
  const f = (m: any) => (m.cur === "USD" ? `$${m.minor / 100}` : `${m.minor / 100}`);
  montos[p.id] = { X: f(claves[p.id].Q18.monto), Y: f(claves[p.id].Q19.monto) };
}
(globalThis as any).__MONTOS = montos;
const { libroX10 } = await import("./preguntas2.ts");
const t = libroX10();
writeFileSync(new URL("./turnos.json", import.meta.url), JSON.stringify(t, null, 1));
writeFileSync(new URL("./claves.json", import.meta.url), JSON.stringify(claves, null, 1));
console.log(t.length, "turnos", t.filter((x) => x.tipo === "pregunta").length, "preguntas", t.filter((x) => x.tipo === "orden").length, "órdenes");
