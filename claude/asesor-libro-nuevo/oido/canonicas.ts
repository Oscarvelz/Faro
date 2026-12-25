/* Pregunta al motor, en sesión nueva, las canónicas de todas las familias a las que el oído puede llevar. */
import { readFileSync, writeFileSync } from "node:fs";
import { familiaDelBanco } from "@/lib/faro/oido/mapa.ts";
import { LIBROS, libroDe } from "../libros.ts";
import { Caja, plano } from "../correr.ts";
const fam = new Map(); for (const c of JSON.parse(readFileSync(process.env.OIDO_DIR + "/cabeza.json", "utf8")).clases) { const f = familiaDelBanco(c); if (f) fam.set(f.id, f); }
const out: any[] = [];
for (const B of LIBROS as any[]) for (const f of fam.values()) { const q = f.canonical[B.lang === "en" ? "en" : "es"][0]; let r: any; try { r = plano(new Caja(libroDe(B, B.hoy ?? "2026-12-17"), B.lang, B.hoy ?? "2026-12-17").turno(q)); } catch (e: any) { r = { kind: "error", v: String(e).slice(0, 80) }; } out.push({ libro: B.id, lang: B.lang, fam: f.id, q, kind: r.kind, v: String(r.v ?? r.q2 ?? "").slice(0, 160) }); }
writeFileSync(process.env.SALIDA!, out.map((x) => JSON.stringify(x)).join("\n") + "\n");
const m: any = {}; for (const x of out) if (x.kind !== "answer") (m[x.fam + " · " + x.q] ??= []).push(x.libro + ":" + x.kind); console.log(fam.size, "familias", LIBROS.length, "libros"); console.log(m);
