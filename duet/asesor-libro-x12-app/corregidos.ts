/* TRAS EL SELLO: 24 turnos salieron con el texto roto por mi contracción («pulpería el mes» → «pulperíal mes»).
 * Corrige el texto en turnos.jsonl, los corre de nuevo y sustituye sus filas en corridas/. Lista en turnos-corregidos.json. */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { Caja, plano } from "./correr.ts";
import { PERFILES, libroDe } from "./perfiles.ts";
const A = new URL("./", import.meta.url), F = (n: string) => new URL(n, A);
if (existsSync(F("turnos-corregidos.json"))) throw new Error("ya corregidos");
const T = readFileSync(F("turnos.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)), P = new Map((PERFILES as any[]).map((p) => [p.id, p]));
const nuevo = new Map<string, any>(), lista: any[] = [];
for (const t of T) {
  const q = t.q.replace(/(pulper|reposter)([ií])al /gi, "$1$2a el ");
  if (q === t.q) continue;
  const p = P.get(t.perfil), antes = t.q; t.q = q;
  const s = plano(new Caja(libroDe(p), p.lang).turno(q));
  nuevo.set(t.id, { id: t.id, ...s }); lista.push({ id: t.id, anillo: t.anillo, sellado: antes, corregido: q });
}
for (const f of readdirSync(F("corridas/")).filter((f) => f.endsWith(".jsonl"))) {
  const L = readFileSync(F("corridas/" + f), "utf8").trim().split("\n"); let n = 0;
  const S = L.map((l) => { const id = JSON.parse(l).id; if (!nuevo.has(id)) return l; n++; return JSON.stringify(nuevo.get(id)); });
  if (n) { writeFileSync(F("corridas/" + f), S.join("\n") + "\n"); console.log(f, n); }
}
writeFileSync(F("turnos.jsonl"), T.map((t) => JSON.stringify(t)).join("\n") + "\n");
writeFileSync(F("turnos-corregidos.json"), JSON.stringify(lista, null, 1));
console.log(lista.length, "corregidos", (globalThis as any).__VOTOS);
