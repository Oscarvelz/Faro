/* ARMA el examen o el piloto: frases × libros × huecos, y deja solo las que el motor calla (las demás nunca llegarían a una cabeza).
 * Uso: QUE=examen|piloto armar.ts (por entorno: correr.ts del libro arranca si ve un argumento). El piloto toma sus frases de piloto-frases.ts, nunca de las del examen. Reparto por semilla fija: hasta TOPE filas por forma. No abre ninguna cabeza. */
import { writeFileSync } from "node:fs";
import { Caja, plano } from "../../asesor-libro-nuevo/correr.ts";
import { CON, FTE, HOY, LIBROS, PER, libroDe, suma, type Libro } from "./libros.ts";
const { AJENA, DENTRO, DICE, VECINA } = (await import(process.env.QUE === "piloto" ? "./piloto-frases.ts" : "./frases.ts")) as typeof import("./frases.ts");
let sem = 20261225; const azar = () => ((sem = (Math.imul(sem, 1103515245) + 12345) >>> 0) / 2 ** 32); const uno = <T>(a: T[]) => a[Math.floor(azar() * a.length)];
const que = process.env.QUE!, Ls = LIBROS.filter((l) => l.id[0] === (que === "piloto" ? "P" : "X")), TOPE = que === "piloto" ? 3 : 8;
const MONTOS = que === "piloto" ? ["45", "310", "1,800"] : ["35", "72", "180", "450", "1,250", "2300", "64.50"], TASAS = que === "piloto" ? ["36.10", "37"] : ["36.95", "37.40", "36.5"];
const libros = new Map(Ls.map((l) => [l.id, libroDe(l)])); const cuenta: any = {}, filas: any[] = [];
const calla = (L: Libro, q: string) => { const r = plano(new Caja(libros.get(L.id), L.lang, HOY).turno(q)); return r.kind === "unknown" && (r.via === "cascada" || r.via === "seguimiento"); };
const num = (s: string) => Number(s.replace(/,/g, ""));
function clave(taj: string, c: string, L: Libro, h: any): any {
  if (taj === "conversion") { const a = num(h.A), t = c[1] === "t" ? num(h.T) : L.tasa, u = c[0] === "u"; return { t: "cifra", minor: Math.round((u ? a * t : a / t) * 100), cur: u ? "NIO" : "USD", ...(c[1] === "t" ? { tasa: true } : {}) }; }
  if (taj === "deudas") { const [lado, x] = c.split("."), D = lado === "debo" ? L.debo : L.medeben; return x === "quien" ? { t: "nombres", lado, n: D.map((d) => d.quien) } : { t: "deuda", lado, minor: D.filter((d) => x === "total" || d.quien === h.X).reduce((s, d) => s + d.amt * 100, 0), ...(x === "pers" ? { n: h.X } : {}) }; }
  const p = PER[h.p], k = c === "ventas" ? "ventas" : h.F ?? h.C, op = taj === "gastos" ? "gasto" : "ingreso", v = [suma(L, op, p.a, p.b, k)]; if (h.p === "nada") v.unshift(suma(L, op, PER.mes.a, PER.mes.b, k)); return { t: "celda", op, per: h.p, k: k ?? null, v };
}
function mete(taj: string, tipo: string, clase: string, forma: string, L: Libro) {
  const c = (cuenta[taj] ??= {})[tipo] ??= { formas: 0, formasMudas: 0, probadas: 0, mudas: 0 }; c.formas++; let n = 0; const vistas = new Set<string>(), tope = tipo === "dentro" ? TOPE / 2 : tipo === "vecina" ? 2 : 1;
  for (let i = 0; i < tope * 6 && n < tope; i++) {
    const h: any = {}; if (/\{A\}/.test(forma)) h.A = uno(MONTOS); if (/\{T\}/.test(forma)) h.T = uno(TASAS); if (/\{P\}/.test(forma)) { h.p = uno(Object.keys(DICE)); h.P = uno(DICE[h.p][L.lang]); }
    if (/\{C\}/.test(forma)) h.C = uno(L.gas); if (/\{F\}/.test(forma)) { const f = L.fte.filter((x) => x !== "ventas" && !(/las \{F\}/.test(forma) && ["salario", "costura"].includes(x))); if (!f.length) return; h.F = uno(f); }
    if (/\{X\}/.test(forma)) { const D = clase.startsWith("debo") ? L.debo.filter((d) => !d.ent) : clase.startsWith("mede") ? L.medeben : [...L.debo.filter((d) => !d.ent), ...L.medeben]; if (!D.length) return; h.X = uno(D).quien; }
    if (clase === "ventas" && !L.fte.includes("ventas")) return;
    const q = forma.replace("{A}", h.A).replace("{T}", h.T).replace("{X}", h.X).replace("{C}", h.C && CON[h.C][L.lang]).replace("{F}", h.F && FTE[h.F][L.lang]).replace("{P}", h.P).replace(/\s+([,?])/g, "$1").trim();
    if (vistas.has(q)) continue; vistas.add(q); c.probadas++; if (!calla(L, q)) continue; c.mudas++; n++;
    filas.push({ id: `${que[0].toUpperCase()}-${taj.slice(0, 3)}-${String(filas.length).padStart(4, "0")}`, taj, tipo, clase, libro: L.id, lang: L.lang, forma, q, clave: tipo === "dentro" ? clave(taj, clase, L, h) : { t: "callar" } });
  }
  if (n) c.formasMudas++;
}
for (const taj of Object.keys(DENTRO)) for (const L of Ls) { for (const [c, f] of DENTRO[taj][L.lang]) mete(taj, "dentro", c, f, L); }
for (const taj of Object.keys(VECINA)) for (const L of Ls) for (const f of VECINA[taj][L.lang]) mete(taj, "vecina", "", f, L);
for (const l of ["es", "en"] as const) for (const f of AJENA[l]) mete("ninguna", "ajena", "", f, Ls.find((x) => x.lang === l)!);
writeFileSync(new URL(que + ".jsonl", import.meta.url), filas.map((f) => JSON.stringify(f)).join("\n") + "\n");
for (const t in cuenta) for (const k in cuenta[t]) { const fs = filas.filter((f) => f.taj === t && f.tipo === k); console.log(t, k, "filas", fs.length, "formas distintas", new Set(fs.map((f) => f.forma)).size, JSON.stringify(cuenta[t][k])); }
