/* ARMA el examen o el piloto: frases × libros × huecos. Deja solo lo que el motor calla (lo demás nunca llega a una tajada); en el mapa entra todo, y se anota si el motor lo contestó solo.
 * QUE_A=examen|piloto armar.ts (por entorno: correr.ts del libro arranca si ve un argumento). No abre ninguna cabeza ni ninguna mano. */
import { writeFileSync } from "node:fs";
import { Caja, plano } from "../../asesor-libro-nuevo/correr.ts";
import { CAT, CON, FTE, HOY, LIBROS, PER, libroDe, suma, type Lang, type Libro } from "./libros.ts";
import { MAPA } from "./mapa.ts";
const pil = process.env.QUE_A === "piloto", F = (await import(pil ? "./piloto-frases.ts" : "./frases.ts")) as typeof import("./frases.ts");
let sem = pil ? 555 : 20261119; const azar = () => ((sem = (Math.imul(sem, 1103515245) + 12345) >>> 0) / 2 ** 32), uno = <T>(a: T[]) => a[Math.floor(azar() * a.length)];
const Ls = LIBROS.filter((l) => (l.id[0] === "G") === pil), B = new Map(Ls.map((l) => [l.id, libroDe(l)])), filas: any[] = [], cuenta: any = {};
const calla = (L: Libro, q: string) => { const r = plano(new Caja(B.get(L.id), L.lang, HOY).turno(q)); return r.kind === "unknown" && (r.via === "cascada" || r.via === "seguimiento"); };
const op = (c: string) => (["gasto", "total", "concepto", "categoria"].includes(c) ? "gasto" : "ingreso") as "gasto" | "ingreso", FACIL = Object.keys(PER).filter((p) => !PER[p].duro), TODO = Object.keys(PER).filter((p) => p !== "nada");
/** taj = territorio; tope = filas por forma, libro y lengua; il = lengua de la pregunta. */
function mete(taj: string, tipo: string, clase: string, forma: string, L: Libro, il: Lang, tope: number) {
  const c = ((cuenta[taj] ??= {})[tipo] ??= { probadas: 0, mudas: 0 }), vistas = new Set<string>(); let n = 0; const P = taj === "historia" ? TODO : FACIL;
  for (let i = 0; i < tope * 7 && n < tope; i++) {
    const h: any = {}; if (/\{P\}/.test(forma)) h.p = uno(P); if (/\{C\}/.test(forma)) h.C = uno(L.gas); if (/\{K\}/.test(forma)) { const k = Object.keys(CAT).filter((x) => CAT[x].ks.filter((y) => L.gas.includes(y)).length > 1); if (!k.length) return; h.K = uno(k); }
    if (/\{F\}/.test(forma)) h.F = uno(L.fte.filter((x) => x !== "ventas")); if (clase === "ventas" && !L.fte.includes("ventas")) return;
    if (/\{X\}/.test(forma)) { const D = taj === "debo" ? L.debo : L.medeben; if (!D.length) return; h.X = uno(D).quien; }
    const q = forma.replace("{P}", h.p ? uno(PER[h.p].di[il]) : "").replace("{C}", h.C ? uno(CON[h.C].di[il]) : "").replace("{K}", h.K ? CAT[h.K][il] : "").replace("{F}", h.F ? uno(FTE[h.F].di[il]) : "").replace("{X}", h.X ?? "").replace(/\bde el\b/g, "del").replace(/\ba el\b/g, "al").replace(/\bmy the\b/, "my").replace(/\s+([,?])/g, "$1").trim();
    if (vistas.has(q)) continue; vistas.add(q); c.probadas++; if (!calla(L, q)) continue; c.mudas++; n++; let clave: any = { t: "callar" };
    if (tipo === "dentro" && (taj === "mede" || taj === "debo")) { const D = taj === "debo" ? L.debo : L.medeben; clave = clase === "quien" ? { t: "nombres", lado: taj, n: D.map((d) => d.quien) } : { t: "deuda", lado: taj, minor: D.filter((d) => clase === "total" || d.quien === h.X).reduce((s, d) => s + d.amt * 100, 0), ...(clase === "pers" ? { n: h.X } : {}) }; }
    else if (tipo === "dentro") { const ks = h.C ? [h.C] : h.K ? CAT[h.K].ks : h.F ? [h.F] : clase === "ventas" ? ["ventas"] : []; clave = { t: "celda", op: op(clase), per: h.p, k: h.C ?? h.K ?? h.F ?? (clase === "ventas" ? "ventas" : null), v: [...new Set(PER[h.p].r.map(([a, b]) => suma(L, op(clase), a, b, ks)))] }; }
    filas.push({ id: `${pil ? "P" : "E"}-${taj.slice(0, 3)}-${String(filas.length).padStart(4, "0")}`, taj, tipo, clase, libro: L.id, lang: L.lang, il, ...(PER[h.p]?.duro ? { duro: true } : {}), forma, q, clave });
  }
}
for (const L of Ls) {
  const l = L.lang; for (const [c, f] of F.MEDE[l]) mete("mede", "dentro", c, f, L, l, 2); for (const [c, f] of F.DEBO[l]) mete("debo", "dentro", c, f, L, l, 1); for (const f of F.VECINA_MEDE[l]) mete("mede", "vecina", "", f, L, l, 1);
  for (const il of ["es", "en"] as Lang[]) { for (const [c, f] of F.GASTOS[il]) mete("gastos", "dentro", c, f, L, il, 2); for (const f of F.VECINA_GASTOS[il]) mete("gastos", "vecina", "", f, L, il, 1); }
  for (const [c, f] of F.HISTORIA[l]) mete("historia", "dentro", c, f, L, l, 6); for (const f of F.VECINA_HISTORIA[l]) mete("historia", "vecina", "", f, L, l, 2);
}
for (const il of ["es", "en"] as const) for (const f of F.AJENA[il]) mete("ninguna", "ajena", "", f, Ls.find((x) => x.lang === il)!, il, 1);
writeFileSync(new URL(pil ? "piloto.jsonl" : "examen.jsonl", import.meta.url), filas.map((f) => JSON.stringify(f)).join("\n") + "\n");
for (const t in cuenta) for (const k in cuenta[t]) { const x = filas.filter((f) => f.taj === t && f.tipo === k); console.log(t, k, "filas", x.length, "formas", new Set(x.map((f) => f.forma)).size, "cruzadas", x.filter((f) => f.il !== f.lang).length, "duras", x.filter((f) => f.duro).length, JSON.stringify(cuenta[t][k])); }
if (!pil) {
  const M: any[] = [], L = { es: Ls.find((x) => x.id === "M1")!, en: Ls.find((x) => x.id === "M3")! };
  for (const [fam, x] of Object.entries(MAPA)) for (const l of ["es", "en"] as const) x[l].forEach(([marca, q], i) => M.push({ id: `MAPA-${fam}-${l}${i + 1}`, fam, marca, libro: L[l].id, lang: l, q }));
  writeFileSync(new URL("mapa.jsonl", import.meta.url), M.map((f) => JSON.stringify(f)).join("\n") + "\n"); console.log("mapa", M.length, "filas,", Object.keys(MAPA).length, "familias");
}
