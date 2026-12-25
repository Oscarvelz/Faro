/* EL CONTRASTE, que no decide y NO es ciego · manos (versión 1) y manos2 (la propuesta) en los turnos que el motor calló en el libro nuevo y en el ×12. Mismo recorrido que ../mina-oido/contraste.ts; juzga ../tajadas-oido/contraste.py.
 * QUE_C=libro|x12 X12=<carpeta del ×12> CALLADOS=lista.json SALIDA=x.jsonl PARTE PARTES contraste.ts */
import { readFileSync, writeFileSync } from "node:fs";
import { manos } from "./manos.ts"; import { manos as manos2 } from "./manos2.ts"; import { contexto } from "./contexto.ts";
const { QUE_C: QUE, SALIDA, X12, PARTE = "0", PARTES = "1" } = process.env as any, x12 = QUE === "x12", dir = x12 ? new URL(`file://${X12}/`) : new URL("../asesor-libro-nuevo/", import.meta.url);
const { Caja, plano } = await import(new URL("correr.ts", dir).href);
const leer = (f: string) => readFileSync(new URL(f, dir), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const HOYX: string = x12 ? (await import(new URL("perfiles.ts", dir).href)).HOY : ""; let nueva: (t: any) => any, idioma: (t: any) => string, T: any[];
if (x12) {
  const { PERFILES, libroDe } = await import(new URL("perfiles.ts", dir).href); const P = new Map(PERFILES.map((p: any) => [p.id, p])), Ls = new Map();
  const callados = new Set(JSON.parse(readFileSync(process.env.CALLADOS!, "utf8"))); const g = (t: any) => (t.cadena ? t.perfil + "|" + t.cadena : t.id);
  T = leer("turnos.jsonl"); const ses = new Set(T.filter((t) => callados.has(t.id)).map(g)); T = T.filter((t) => ses.has(g(t)));
  idioma = (t) => (P.get(t.perfil) as any).lang; nueva = (t) => { if (!Ls.has(t.perfil)) Ls.set(t.perfil, libroDe(P.get(t.perfil))); return new Caja(Ls.get(t.perfil), idioma(t)); };
} else {
  const { LIBROS, libroDe } = await import(new URL("libros.ts", dir).href); const Ls = new Map();
  T = leer("turnos.jsonl"); const B = (t: any) => LIBROS.find((x: any) => x.id === t.libro);
  idioma = (t) => B(t).lang; nueva = (t) => { const k = t.libro + t.hoy + JSON.stringify(t.opts ?? {}); if (!Ls.has(k)) Ls.set(k, libroDe(B(t), t.hoy, t.opts)); return new Caja(Ls.get(k), B(t).lang, t.hoy, t.modo); };
}
const grupo = (t: any) => (t.cadena ? (t.perfil ?? "") + "|" + t.cadena : t.id), gs = new Map([...new Set(T.map(grupo))].map((g, i) => [g, i])); const libros = new Map<string, any>(), ctx = (t: any) => { const k = (t.perfil ?? t.libro) + (t.hoy ?? "") + JSON.stringify(t.opts ?? {}); if (!libros.has(k)) libros.set(k, contexto(nueva(t).L)); return libros.get(k); };
/* El motor solo corre en las conversaciones donde alguna de las dos hablaría. */
const hablan = new Set(T.filter((t) => { const l = idioma(t) as any, h = x12 ? HOYX : t.hoy; return manos(t.q, l, h, ctx(t)).pregunta || manos2(t.q, l, h, ctx(t)).pregunta; }).map((t: any) => (t.cadena ? (t.perfil ?? "") + "|" + t.cadena : t.id))); const cajas = new Map<string, any>(), out: string[] = [];
const copia = (c: any) => { const d = Object.create(Object.getPrototypeOf(c)); for (const k of Object.keys(c)) d[k] = ["L", "names", "HOY", "KEY", "modo", "lang"].includes(k) || typeof c[k] === "function" ? c[k] : structuredClone(c[k]); return d; };
const di = (c: any, q: string) => { try { return plano(c.turno(q)); } catch (e: any) { return { via: "error", kind: "error", v: String(e?.stack ?? e).slice(0, 300) }; } };
let callados = 0;
for (const t of T) {
  if (gs.get(grupo(t))! % +PARTES !== +PARTE || !hablan.has(grupo(t))) continue;
  let c = t.cadena ? cajas.get(grupo(t)) : null; if (!c) { c = nueva(t); if (t.cadena) cajas.set(grupo(t), c); }
  const r = di(c, t.q); if (!(r.kind === "unknown" && (r.via === "cascada" || r.via === "seguimiento"))) continue; callados++; const l = idioma(t) as any;
  const hoy = x12 ? HOYX : t.hoy, piezas: [string, { pregunta: string | null }][] = [["manos", manos(t.q, l, hoy, ctx(t))], ["manos2", manos2(t.q, l, hoy, ctx(t))]];
  for (const [x, a] of piezas) if (a.pregunta) out.push(JSON.stringify({ id: t.id, s: "tajada", t: x, q: t.q, pregunta: a.pregunta, r: di(copia(c), a.pregunta) }));
}
writeFileSync(SALIDA, out.map((x) => x + "\n").join("")); console.log(QUE, PARTE, "callados mirados", callados, "respuestas", out.length);
