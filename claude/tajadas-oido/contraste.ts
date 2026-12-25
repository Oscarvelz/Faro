/* EL CONTRASTE, que no decide y NO es ciego · las tajadas (y sus manos sin cabeza) en los turnos que el motor calló en el libro nuevo o en el ×12.
 * QUE_C=libro|x12 X12=<carpeta del ×12> CALLADOS=lista.json SALIDA=x.jsonl PARTE PARTES contraste.ts · el hilo de las cadenas sigue como en oido/con-oido.ts */
import { readFileSync, writeFileSync } from "node:fs";
import { vota } from "./cabeza.ts";
import { TAJADAS, cabeza, nombresDe, tajada } from "./tajadas.ts";
const { QUE_C: QUE, SALIDA, X12, PARTE = "0", PARTES = "1" } = process.env as any, x12 = QUE === "x12", dir = x12 ? new URL(`file://${X12}/`) : new URL("../asesor-libro-nuevo/", import.meta.url);
const { Caja, plano } = await import(new URL("correr.ts", dir).href);
const leer = (f: string) => readFileSync(new URL(f, dir), "utf8").trim().split("\n").map((l) => JSON.parse(l));
let nueva: (t: any) => any, idioma: (t: any) => string, T: any[];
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
const grupo = (t: any) => (t.cadena ? (t.perfil ?? "") + "|" + t.cadena : t.id), gs = new Map([...new Set(T.map(grupo))].map((g, i) => [g, i])); const cajas = new Map<string, any>(), out: string[] = [];
const copia = (c: any) => { const d = Object.create(Object.getPrototypeOf(c)); for (const k of Object.keys(c)) d[k] = ["L", "names", "HOY", "KEY", "modo", "lang"].includes(k) || typeof c[k] === "function" ? c[k] : structuredClone(c[k]); return d; };
const di = (c: any, q: string) => { try { return plano(c.turno(q)); } catch (e: any) { return { via: "error", kind: "error", v: String(e?.stack ?? e).slice(0, 300) }; } };
const Ns = new Map<any, any>(), nombres = (L: any) => { if (!Ns.has(L)) Ns.set(L, nombresDe(L)); return Ns.get(L); }; let callados = 0;
for (const t of T) {
  if (gs.get(grupo(t))! % +PARTES !== +PARTE) continue;
  let c = t.cadena ? cajas.get(grupo(t)) : null; if (!c) { c = nueva(t); if (t.cadena) cajas.set(grupo(t), c); }
  const r = di(c, t.q); if (!(r.kind === "unknown" && (r.via === "cascada" || r.via === "seguimiento"))) continue; callados++; const l = idioma(t) as any;
  for (const x of Object.keys(TAJADAS)) {
    const a = tajada(x, t.q, l, nombres(c.L)); if (a.pregunta) out.push(JSON.stringify({ id: t.id, s: "tajada", t: x, q: t.q, pregunta: a.pregunta, r: di(copia(c), a.pregunta) }));
    const h = cabeza(x), z = vota({ ...h, b: h.b.map((b, k) => (h.clases[k] === "fuera" ? -1e9 : b)) }, t.q, l).clase, m = TAJADAS[x].manos(z, t.q, l); if (m) out.push(JSON.stringify({ id: t.id, s: "manos", t: x, q: t.q, pregunta: m, r: m === a.pregunta ? "=" : di(copia(c), m) }));
  }
}
writeFileSync(SALIDA, out.join("\n") + "\n"); console.log(QUE, PARTE, "callados", callados, "respuestas", out.length);
