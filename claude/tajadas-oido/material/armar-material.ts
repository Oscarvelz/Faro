/* ARMA EL MATERIAL y levanta la cerca. Uso: X12=<carpeta del ×12> armar-material.ts → material/<tajada>.jsonl.gz [q, idioma, clase, forma, ajuste].
 * Cerca: (1) ninguna forma igual o casi igual (Jaccard ≥ 0,75 de palabras) a una del examen; ni igual a una del piloto; (2) ninguna frase igual a un turno
 * del ×12, del libro nuevo o de su piloto. Una de cada cinco gramáticas se aparta para ajustar («ajuste»): no entrena. */
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { AJENA, DENTRO, VECINA } from "../examen/frases.ts";
import * as PIL from "../examen/piloto-frases.ts";
import { pliega, type Lang } from "../manos.ts";
import { CRUCE, CRUCE_DINERO } from "./cruce.ts";
import { GENERAL, GRAMATICA, HUECOS } from "./gramatica.ts";
let s = 77001; const azar = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32), uno = <T>(a: T[]) => a[Math.floor(azar() * a.length)];
export const llano = (q: string) => pliega(q).replace(/[^a-z0-9$@{}]+/g, " ").trim(); export const esqueleto = (f: string) => new Set(llano(f.replace(/\{\w+\}/g, " ")).split(" ").filter(Boolean));
export const jaccard = (a: Set<string>, b: Set<string>) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i || 1); };
const formas = (D: any, V: any, A: any) => [...Object.values(D).flatMap((x: any) => [...x.es, ...x.en].map((f: any) => f[1])), ...Object.values(V).flatMap((x: any) => [...x.es, ...x.en]), ...A.es, ...A.en] as string[];
export const EXAMEN = formas(DENTRO, VECINA, AJENA).map(esqueleto); const PILOTO = new Set(formas(PIL.DENTRO, PIL.VECINA, PIL.AJENA).map((f) => [...esqueleto(f)].join(" ")));
export function sellados(): Set<string> { const L = (u: any) => readFileSync(u, "utf8").trim().split("\n").map((l) => llano(JSON.parse(l).q)); return new Set([...L(`${process.env.X12}/turnos.jsonl`), ...L(new URL("../../asesor-libro-nuevo/turnos.jsonl", import.meta.url)), ...L(new URL("../../asesor-libro-nuevo/piloto-turnos.jsonl", import.meta.url)), ...L(new URL("../examen/examen.jsonl", import.meta.url))]); }
const MONTO = () => uno(["10", "20", "25", "40", "60", "75", "99", "120", "200", "350", "500", "900", "1,000", "1500", "3,200", "8000", "12.50", "47.25"]), TASA = () => uno(["35.90", "36", "36.60", "36.75", "37.10", "37.25", "38"]);
function muestra(g: string, l: Lang): { q: string; f: string } {
  const f = g.replace(/\(([^()]*\|[^()]*)\)/g, (_, x) => uno(x.split("|"))).replace(/\s+/g, " ").trim(); const X = l === "es" ? HUECOS.X : HUECOS.Xen, H = HUECOS as any;
  let q = f.replace(/\{A\}/g, MONTO).replace(/\{T\}/g, TASA).replace(/\{N\}/g, () => uno(["5", "7", "15", "20"])).replace(/\{P\}/g, () => uno(H.P[l])).replace(/\{C\}/g, () => uno(H.C[l])).replace(/\{F\}/g, () => uno(H.F[l])).replace(/\{X\}/g, () => uno(X)).replace(/\{O\}/g, () => uno(H.O[l])).replace(/\s+([,?])/g, "$1").replace(/\s+/g, " ").replace(/^, |,$/g, "").trim();
  q = uno((HUECOS.relleno as any)[l]) + q; if (azar() < 0.35) q = q.normalize("NFD").replace(/\p{Mn}/gu, ""); if (azar() < 0.3) q = (l === "es" ? "¿" : "") + q + "?"; if (azar() < 0.05 && q.length > 12) { const i = 3 + Math.floor(azar() * (q.length - 6)); if (/[a-z]/.test(q[i])) q = q.slice(0, i) + q.slice(i + 1); } return { q, f };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const SEL = sellados(), fuera = { examen: 0, piloto: 0, sellado: 0 }, casi = new Map<string, boolean>(), POR = 90;
  const saca = (g: string, l: Lang, n: number) => { const out = new Map<string, string>(); for (let i = 0; i < n * 4 && out.size < n; i++) { const { q, f } = muestra(g, l); if (!q) continue; let c = casi.get(f); if (c === undefined) { const e = esqueleto(f); c = e.size > 0 && EXAMEN.some((x) => jaccard(e, x) >= 0.75); casi.set(f, c); } if (c) { fuera.examen++; continue; } if (esqueleto(f).size && PILOTO.has([...esqueleto(f)].join(" "))) { fuera.piloto++; continue; } if (SEL.has(llano(q))) { fuera.sellado++; continue; } out.set(q, f); } return [...out]; };
  /* la cabeza vota el territorio; total o concepto, ingreso o fuente, lo deciden las manos */
  const JUNTA: any = { entradas: { ingreso: "entra", fuente: "entra" }, gastos: { total: "gasto", concepto: "gasto" } }, une = (t: string, c: string) => JUNTA[t]?.[c] ?? c;
  for (const t of Object.keys(GRAMATICA)) {
    const filas: any[] = []; for (const l of ["es", "en"] as const) {
      for (const [c, gs] of Object.entries(GRAMATICA[t][l])) gs.forEach((g, i) => { for (const [q, f] of saca(g, l, POR)) filas.push([q, l, une(t, c), f, i % 5 === 4 ? 1 : 0]); });
      if (t === "deudas") CRUCE[l].forEach(([c, g], i) => { for (const [q, f] of saca(g, l, c === "fuera" ? 16 : 22)) filas.push([q, l, c, f, i % 5 === 4 ? 1 : 0]); });
      if (t !== "conversion") CRUCE_DINERO[l].forEach(([c, g], i) => { const mia = c === "fuera" ? "fuera" : t === "gastos" ? (c === "gasto" ? c : "fuera") : t === "entradas" && c !== "gasto" ? c : "fuera"; for (const [q, f] of saca(g, l, t === "deudas" ? 6 : mia === "fuera" ? 12 : 30)) filas.push([q, l, mia, f, i % 5 === 4 ? 1 : 0]); });
      GENERAL[l].forEach((g, i) => { for (const [q, f] of saca(g, l, 25)) filas.push([q, l, "fuera", f, i % 5 === 4 ? 1 : 0]); });
      for (const o of Object.keys(GRAMATICA)) if (o !== t) for (const [c, gs] of Object.entries(GRAMATICA[o][l])) if (c !== "fuera") gs.forEach((g, i) => { for (const [q, f] of saca(g, l, 25)) filas.push([q, l, "fuera", f, i % 5 === 4 ? 1 : 0]); });
    }
    writeFileSync(new URL(t + ".jsonl.gz", import.meta.url), gzipSync(filas.map((f) => JSON.stringify(f)).join("\n") + "\n")); const c: any = {}; for (const f of filas) c[f[2]] = (c[f[2]] ?? 0) + 1; console.log(t, filas.length, "frases,", filas.filter((f) => f[4]).length, "de ajuste", JSON.stringify(c));
  }
  console.log("echadas por la cerca", fuera);
}
