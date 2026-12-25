/* EL RESUMEN · aplica el criterio de DISENO.md al juicio. QUE=examen|piloto JUICIO=x.jsonl resumen.ts → tablas y, con SALIDA, un JSON. */
import { readFileSync, writeFileSync } from "node:fs";
import { neto } from "./juez.ts";
const { QUE_R: QUE, JUICIO, SALIDA_R } = process.env as any, L = (u: any) => readFileSync(u, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const F = L(new URL(`examen/${QUE}.jsonl`, import.meta.url)), J = L(JUICIO), T = ["conversion", "deudas", "entradas", "gastos"], cuenta = (xs: any[]) => { const c: any = {}; for (const x of xs) c[x[0]] = (c[x[0]] ?? 0) + 1; return c; }; const R: any = {};
for (const t of T) {
  const I = F.map((f: any, i: number) => ({ f, j: J[i] })), dentro = I.filter((x: any) => x.f.taj === t && x.f.tipo === "dentro"), fuera = I.filter((x: any) => !(x.f.taj === t && x.f.tipo === "dentro")), suyas = I.filter((x: any) => x.f.taj === t && x.f.tipo === "vecina"), otras = fuera.filter((x: any) => x.f.tipo === "dentro"), ajenas = fuera.filter((x: any) => x.f.tipo !== "dentro" && x.f.taj !== t); const r: any = (R[t] = { filas: { dentro: dentro.length, vecinas: suyas.length, otras: otras.length, ajenas: ajenas.length }, formasDentro: new Set(dentro.map((x: any) => x.f.forma)).size });
  for (const s of ["tajada", "grande", "mixta", "manos"]) {
    const v = (x: any) => (s === "grande" ? x.j.grande : x.j[s][t]), c = (a: any[]) => cuenta(a.map(v)), habla = (a: any[]) => a.filter((x) => v(x)[0] !== "mudo").length;
    const formas = new Map<string, boolean>(); for (const x of dentro) formas.set(x.f.forma, (formas.get(x.f.forma) ?? true) && ["bien", "tarjeta util"].includes(v(x)[0]));
    r[s] = { dentro: c(dentro), vecinas: c(suyas), otras: c(otras), ajenas: c(ajenas), contestaFuera: habla(fuera), netoTodo: neto(c([...dentro, ...fuera])), netoTerritorio: neto(c([...dentro, ...suyas])), netoDentro: neto(c(dentro)), formasEnterasBien: [...formas.values()].filter(Boolean).length };
  }
  const x = r.tajada, fd = (x.dentro.falso ?? 0) / dentro.length, cf = x.contestaFuera / fuera.length; r.criterio = { netoTodo: x.netoTodo, grande: r.grande.netoTodo, silencio: 0, falsosDentro: +fd.toFixed(4), contestaFuera: +cf.toFixed(4), netoTerritorio: x.netoTerritorio, grandeTerritorio: r.grande.netoTerritorio };
  r.sePropone = x.netoTodo > r.grande.netoTodo && x.netoTodo > 0 && fd <= 0.02 && cf <= 0.02 && x.netoTerritorio > r.grande.netoTerritorio && x.netoTerritorio > 0;
  console.log(`\n== ${t} · dentro ${dentro.length} (${r.formasDentro} formas), vecinas ${suyas.length}, otras tres ${otras.length}, ajenas ${ajenas.length} · se propone: ${r.sePropone ? "sí" : "NO"}`); console.log(JSON.stringify(r.criterio));
  for (const s of ["tajada", "grande", "mixta", "manos"]) console.log(s.padEnd(7), "dentro", JSON.stringify(r[s].dentro), "| vecinas", JSON.stringify(r[s].vecinas), "| otras", JSON.stringify(r[s].otras), "| ajenas", JSON.stringify(r[s].ajenas), "| neto todo", r[s].netoTodo, "territorio", r[s].netoTerritorio, "| formas enteras", r[s].formasEnterasBien);
}
if (SALIDA_R) writeFileSync(SALIDA_R, JSON.stringify(R, null, 1) + "\n");
