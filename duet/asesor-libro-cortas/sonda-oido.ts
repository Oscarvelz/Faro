import { readFileSync } from "node:fs";
import { cabezaOidoCargar, cabezaOidoVota } from "../src/lib/faro/cabeza-oido.ts";
cabezaOidoCargar(JSON.parse(readFileSync("/home/claude/faro/cabeza-oido/pesos.json","utf8")));
const qs = JSON.parse(readFileSync("libro/preguntas.json","utf8"));
const seen = new Set<string>();
for (const p of qs) { if (seen.has(p.q)) continue; seen.add(p.q); if (cabezaOidoVota(p.q) === "anotar") console.log(p.id, p.q); }
