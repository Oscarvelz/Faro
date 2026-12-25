/* LA MEDIDA · cada fila por todos los sistemas, sobre el mismo libro y con el motor real 1.3.1060. No juzga: deja las respuestas.
 * QUE=examen|piloto|mapa|tajadas VOCES=voces.json SALIDA=x.jsonl [PARTE PARTES] medir.ts · FALTAN=lista.json solo junta lo que ha de oír la cabeza grande. Todo por entorno. */
import { readFileSync, writeFileSync } from "node:fs";
import { decidir } from "@/lib/faro/oido/decidir.ts"; import { familiaDelBanco } from "@/lib/faro/oido/mapa.ts"; import { sinMuletillas } from "@/lib/faro/acuse.ts";
import { Caja, plano } from "../asesor-libro-nuevo/correr.ts"; import { nombresDe, tajada as vieja } from "../tajadas-oido/tajadas.ts";
import * as MIO from "./examen/libros.ts"; import * as SUYO from "../tajadas-oido/examen/libros.ts"; import { historia } from "./manos.ts"; import { mira } from "./puente.ts"; import { tajada } from "./tajadas.ts";
const { QUE, VOCES, SALIDA, FALTAN, PARTE = "0", PARTES = "1" } = process.env as any, otro = QUE === "tajadas", X: any = otro ? SUYO : MIO, HOY = X.HOY;
const FIJA: any = { mede: "deudas", debo: "deudas", deudas: "deudas", gastos: "historia", historia: "historia", entradas: "historia" };
if (QUE) {
  const F = readFileSync(new URL(otro ? "../tajadas-oido/examen/examen.jsonl" : `examen/${QUE}.jsonl`, import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((_, i) => i % +PARTES === +PARTE);
  if (FALTAN) writeFileSync(FALTAN, JSON.stringify([...new Set(F.map((f) => sinMuletillas(f.q.trim())))]));
  else {
    const voces = JSON.parse(readFileSync(VOCES, "utf8")), Ls = new Map<string, any>(X.LIBROS.map((L: any) => [L.id, X.libroDe(L)])), Ms = new Map([...Ls].map(([k, L]) => [k, mira(L)])), Vs = new Map([...Ls].map(([k, L]) => [k, nombresDe(L)])), out: string[] = [];
    const di = (f: any, q: string, antes = true) => { const c = new Caja(Ls.get(f.libro), f.lang, HOY); if (antes) c.turno(f.q); try { return plano(c.turno(q)); } catch (e: any) { return { via: "error", kind: "error", v: String(e?.message ?? e).slice(0, 200) }; } }, pon = (f: any, x: any) => (x.pregunta ? { clase: x.clase ?? x.tema, pregunta: x.pregunta, r: di(f, x.pregunta) } : { calla: x.calla ?? x.por });
    for (const f of F) {
      const v = voces[sinMuletillas(f.q.trim())]; if (!v) throw new Error("sin voz: " + f.q); const d = decidir(v.map(([familia, p]: any) => ({ familia, p }))), cands: any[] = [];
      for (const x of d.familias) { const fam = familiaDelBanco(x.familia); if (!fam || cands.some((y) => y.fam === fam.id)) continue; const canon = (f.lang === "en" ? fam.canonical.en : fam.canonical.es)[0]; cands.push({ oido: x.familia, fam: fam.id, p: +x.p.toFixed(3), canon, r: di(f, canon) }); }
      const grande = { modo: d.modo === "NO ENTENDI" ? "NO ENTENDI" : !cands.length ? "SIN PUENTE" : d.modo, voz: v.slice(0, 3).map(([a, p]: any) => [a, +p.toFixed(3)]), cands }, L = Ms.get(f.libro)!; const fila: any = { id: f.id, grande };
      if (QUE === "mapa") { const fam = familiaDelBanco(f.fam), canon = (f.lang === "en" ? fam!.canonical.en : fam!.canonical.es)[0]; fila.solo = di(f, f.q, false); fila.fija = { canon, r: di(f, canon) }; }
      else { const fam = familiaDelBanco(FIJA[f.taj] ?? "historia")!, canon = (f.lang === "en" ? fam.canonical.en : fam.canonical.es)[0]; fila.fija = { pregunta: canon, r: di(f, canon) }; for (const t of ["mede", "gastos"]) fila[t] = pon(f, tajada(t, f.q, f.lang, L, HOY)); for (const t of ["deudas", "gastos"]) fila["vieja_" + t] = pon(f, vieja(t, f.q, f.lang, Vs.get(f.libro))); const h = historia(f.q, f.lang, L, HOY); fila.historia = pon(f, h); fila.compuerta = v[0][0] === "historia" ? fila.historia : { calla: "familia" }; }
      out.push(JSON.stringify(fila));
    }
    writeFileSync(SALIDA, out.join("\n") + "\n"); console.log(QUE, PARTE, out.length, "filas");
  }
}
