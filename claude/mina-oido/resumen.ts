/* CUENTAS en filas por clase y por territorio. QUE_R=examen|piloto JUICIO=x.jsonl SALIDA_R=x.json resumen.ts */
import { readFileSync, writeFileSync } from "node:fs"; import { neto } from "./juez.ts";
const { QUE_R, JUICIO, SALIDA_R } = process.env as any; const L = (u: any) => readFileSync(u, "utf8").trim().split("\n").map((l) => JSON.parse(l));
if (QUE_R) {
  const F = L(new URL(`examen/${QUE_R}.jsonl`, import.meta.url)), J = new Map(L(JUICIO).map((x: any) => [x.id, x])), R: any = {};
  const cuenta = (fs: any[], s: string, da?: (j: any) => any) => { const c: any = { bien: 0, falso: 0, "otra pregunta": 0, mudo: 0 }; for (const f of fs) { const j: any = J.get(f.id); c[(da ? da(j) : j[s])[0]]++; } return { ...c, neto: neto(c) }; };
  /* la pregunta fija de la familia: siempre, y solo cuando la grande vota esa familia en primer lugar */
  const FAM: any = { mede: "deudas", gastos: "historia", historia: "historia" }, T: any = { mede: { dentro: ["mede"], fuera: ["debo"], s: ["mede", "vieja_deudas", "grande", "fija"] }, gastos: { dentro: ["gastos"], fuera: [], s: ["gastos", "vieja_gastos", "grande", "fija"] }, historia: { dentro: ["historia"], fuera: [], s: ["historia", "compuerta", "grande", "fija"] } };
  for (const t in T) { const D = F.filter((f: any) => T[t].dentro.includes(f.taj) && f.tipo === "dentro"), V = F.filter((f: any) => (T[t].dentro.includes(f.taj) && f.tipo === "vecina") || T[t].fuera.includes(f.taj) || f.tipo === "ajena"), partes: any = { territorio: [...D, ...V], dentro: D, fuera: V };
    if (t === "gastos") { partes["dentro, misma lengua"] = D.filter((f: any) => f.il === f.lang); partes["dentro, lengua cruzada"] = D.filter((f: any) => f.il !== f.lang); } if (t === "historia") { partes["dentro, periodo llano"] = D.filter((f: any) => !f.duro); partes["dentro, periodo duro"] = D.filter((f: any) => f.duro); }
    if (t === "mede") { partes["fuera: yo debo"] = V.filter((f: any) => f.taj === "debo"); for (const c of ["total", "quien", "pers"]) partes["dentro, " + c] = D.filter((f: any) => f.clase === c); } else for (const c of new Set(D.map((f: any) => f.clase))) partes["dentro, " + c] = D.filter((f: any) => f.clase === c);
    R[t] = {}; for (const p in partes) { R[t][p] = { filas: partes[p].length }; const fs = partes[p]; for (const s of T[t].s) { R[t][p][s] = cuenta(fs, s); } R[t][p]["fija cuando la grande lo vota"] = cuenta(fs, "", (j) => (j.voz === FAM[t] ? j.fija : ["mudo"])); R[t][p]["bien callado"] = Object.fromEntries(T[t].s.map((s: string) => [s, fs.filter((f: any) => V.includes(f) && (J.get(f.id) as any)[s][0] === "mudo").length])); }
  }
  if (SALIDA_R) writeFileSync(SALIDA_R, JSON.stringify(R, null, 1)); for (const t in R) for (const p in R[t]) { console.log(`\n${t} · ${p} · ${R[t][p].filas} filas`); for (const s in R[t][p]) if (s !== "filas" && s !== "bien callado") { const c = R[t][p][s]; console.log(`  ${s.padEnd(30)} bien ${c.bien}  falso ${c.falso}  otra ${c["otra pregunta"]}  mudo ${c.mudo}  neto ${c.neto}`); } }
}
