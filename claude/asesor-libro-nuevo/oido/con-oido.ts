/* CON OÍDO · repite ask-box.tsx con la mente instalada: si el motor calla, oye y decide. Las voces vienen ya oídas (oir.ts).
 * QUE=libro|piloto|x12 VOCES=voces.json SALIDA=x.jsonl PARTE PARTES; con FALTAN=lista.json solo junta los textos que hay que oír. */
import { readFileSync, writeFileSync } from "node:fs";
import { decidir } from "@/lib/faro/oido/decidir.ts";
import { familiaDelBanco } from "@/lib/faro/oido/mapa.ts";
import { sinMuletillas } from "@/lib/faro/acuse.ts";
const { QUE, VOCES, SALIDA, FALTAN, X12, PARTE = "0", PARTES = "1" } = process.env as any;
const x12 = QUE === "x12", dir = x12 ? new URL(`file://${X12}/`) : new URL("../", import.meta.url);
const { Caja, plano } = await import(new URL("correr.ts", dir).href);
const leer = (f: string) => readFileSync(new URL(f, dir), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const voces = VOCES ? JSON.parse(readFileSync(VOCES, "utf8")) : {}, faltan = new Set<string>();
let nueva: (t: any) => any, idioma: (t: any) => string, T: any[];
if (x12) {
  const { PERFILES, libroDe } = await import(new URL("perfiles.ts", dir).href); const P = new Map(PERFILES.map((p: any) => [p.id, p])), Ls = new Map();
  const callados = new Set(JSON.parse(readFileSync(process.env.CALLADOS!, "utf8"))); const g = (t: any) => (t.cadena ? t.perfil + "|" + t.cadena : t.id);
  T = leer("turnos.jsonl"); const ses = new Set(T.filter((t) => callados.has(t.id)).map(g)); T = T.filter((t) => ses.has(g(t)));
  idioma = (t) => (P.get(t.perfil) as any).lang; nueva = (t) => { if (!Ls.has(t.perfil)) Ls.set(t.perfil, libroDe(P.get(t.perfil))); return new Caja(Ls.get(t.perfil), idioma(t)); };
} else {
  const { LIBROS, libroDe } = await import(new URL("libros.ts", dir).href); const Ls = new Map();
  T = leer(QUE === "piloto" ? "piloto-turnos.jsonl" : "turnos.jsonl"); const B = (t: any) => LIBROS.find((x: any) => x.id === t.libro);
  idioma = (t) => B(t).lang; nueva = (t) => { const k = t.libro + t.hoy + JSON.stringify(t.opts ?? {}); if (!Ls.has(k)) Ls.set(k, libroDe(B(t), t.hoy, t.opts)); return new Caja(Ls.get(k), B(t).lang, t.hoy, t.modo); };
}
const grupo = (t: any) => (t.cadena ? (t.perfil ?? "") + "|" + t.cadena : t.id), gs = new Map([...new Set(T.map(grupo))].map((g, i) => [g, i])); const cajas = new Map<string, any>(), out: string[] = [];
const copia = (c: any) => { const d = Object.create(Object.getPrototypeOf(c)); for (const k of Object.keys(c)) d[k] = ["L", "names", "HOY", "KEY", "modo", "lang"].includes(k) || typeof c[k] === "function" ? c[k] : structuredClone(c[k]); return d; };
const di = (c: any, q: string) => { try { return plano(c.turno(q)); } catch (e: any) { return { via: "error", kind: "error", v: String(e?.stack ?? e).slice(0, 300) }; } };
for (const t of T) {
  if (gs.get(grupo(t))! % +PARTES !== +PARTE) continue;
  let c = t.cadena ? cajas.get(grupo(t)) : null; if (!c) { c = nueva(t); if (t.cadena) cajas.set(grupo(t), c); }
  const r = di(c, t.q), fila: any = { id: t.id, r };
  if (r.kind === "unknown" && (r.via === "cascada" || r.via === "seguimiento")) {
    const q = sinMuletillas(t.q.trim()), v = voces[q];
    if (!v) { faltan.add(q); if (!FALTAN) throw new Error("sin voz: " + q); }
    else {
      const d = decidir(v.map(([familia, p]: any) => ({ familia, p }))), cands: any[] = [];
      for (const f of d.familias) { const fam = familiaDelBanco(f.familia); if (!fam || cands.some((x) => x.fam === fam.id)) continue; cands.push({ oido: f.familia, fam: fam.id, p: +f.p.toFixed(3), canon: (idioma(t) === "en" ? fam.canonical.en : fam.canonical.es)[0] }); }
      const modo = d.modo === "NO ENTENDI" ? "NO ENTENDI" : !cands.length ? "SIN PUENTE" : d.modo;
      for (const x of cands) x.r = di(modo === "UNICA" ? c : copia(c), x.canon);
      fila.oido = { modo, voz: v.slice(0, 3).map(([f, p]: any) => [f, +p.toFixed(3)]), cands };
    }
  }
  out.push(JSON.stringify(fila));
}
if (FALTAN) { writeFileSync(FALTAN, JSON.stringify([...faltan])); console.log(QUE, "textos por oír", faltan.size); }
else { writeFileSync(SALIDA, out.join("\n") + "\n"); console.log(QUE, PARTE, out.length, "turnos"); }
