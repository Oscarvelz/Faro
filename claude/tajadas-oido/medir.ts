/* LA MEDIDA · cada fila del examen por los cinco sistemas, sobre el mismo libro y con el motor real 1.3.1060. No juzga: deja las respuestas.
 * QUE=examen|piloto VOCES=voces.json SALIDA=x.jsonl PARTE PARTES medir.ts · con FALTAN=lista.json solo junta los textos que ha de oír la cabeza grande.
 * Todo por entorno: correr.ts del libro arranca si ve un argumento. */
import { readFileSync, writeFileSync } from "node:fs";
import { decidir } from "@/lib/faro/oido/decidir.ts";
import { familiaDelBanco } from "@/lib/faro/oido/mapa.ts";
import { sinMuletillas } from "@/lib/faro/acuse.ts";
import { Caja, plano } from "../asesor-libro-nuevo/correr.ts";
import { HOY, LIBROS, libroDe } from "./examen/libros.ts";
import { TAJADAS, nombresDe, tajada } from "./tajadas.ts";
import { cabeza } from "./tajadas.ts";
import { vota } from "./cabeza.ts";
const { QUE, VOCES, SALIDA, FALTAN, PARTE = "0", PARTES = "1" } = process.env as any;
/** Las familias del oído que son de cada territorio, para la pieza suelta «cabeza grande con las manos». */
export const FAMILIA: Record<string, string[]> = { conversion: ["conversor"], deudas: ["deudas"], entradas: ["historia"], gastos: ["historia"] };
if (QUE) {
  const F = readFileSync(new URL(`examen/${QUE}.jsonl`, import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((_, i) => i % +PARTES === +PARTE);
  if (FALTAN) writeFileSync(FALTAN, JSON.stringify([...new Set(F.map((f) => sinMuletillas(f.q.trim())))]));
  else {
    const voces = JSON.parse(readFileSync(VOCES, "utf8")), Ls = new Map(LIBROS.map((L) => [L.id, libroDe(L)])), out: string[] = [], Ns = new Map([...Ls].map(([k, L]) => [k, nombresDe(L)]));
    const di = (f: any, q: string) => { const c = new Caja(Ls.get(f.libro), f.lang, HOY); c.turno(f.q); try { return plano(c.turno(q)); } catch (e: any) { return { via: "error", kind: "error", v: String(e?.message ?? e).slice(0, 200) }; } };
    for (const f of F) {
      const v = voces[sinMuletillas(f.q.trim())]; if (!v) throw new Error("sin voz: " + f.q);
      const d = decidir(v.map(([familia, p]: any) => ({ familia, p }))), cands: any[] = [];
      for (const x of d.familias) { const fam = familiaDelBanco(x.familia); if (!fam || cands.some((y) => y.fam === fam.id)) continue; const canon = (f.lang === "en" ? fam.canonical.en : fam.canonical.es)[0]; cands.push({ oido: x.familia, fam: fam.id, p: +x.p.toFixed(3), canon, r: di(f, canon) }); }
      const fila: any = { id: f.id, grande: { modo: d.modo === "NO ENTENDI" ? "NO ENTENDI" : !cands.length ? "SIN PUENTE" : d.modo, voz: v.slice(0, 3).map(([a, p]: any) => [a, +p.toFixed(3)]), cands }, tajada: {}, mixta: {}, manos: {} };
      for (const t of Object.keys(TAJADAS)) {
        const x = tajada(t, f.q, f.lang, Ns.get(f.libro)); fila.tajada[t] = { clase: x.clase, p: +x.p.toFixed(3), ...(x.pregunta ? { pregunta: x.pregunta, r: di(f, x.pregunta) } : { calla: x.calla }) };
        /* las piezas sueltas: la clase es la mejor que no sea «fuera», y las manos hacen lo suyo */
        const c = cabeza(t), z = vota({ ...c, b: c.b.map((b, k) => (c.clases[k] === "fuera" ? -1e9 : b)) }, f.q, f.lang).clase, q = TAJADAS[t].manos(z, f.q, f.lang), r = q ? di(f, q) : null;
        fila.manos[t] = q ? { pregunta: q, r } : { calla: "manos" }; fila.mixta[t] = !(FAMILIA[t].includes(v[0][0]) && v[0][1] >= 0.6) ? { calla: "familia" } : fila.manos[t];
      }
      out.push(JSON.stringify(fila));
    }
    writeFileSync(SALIDA, out.join("\n") + "\n"); console.log(QUE, PARTE, out.length, "filas");
  }
}
