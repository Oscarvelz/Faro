// 1.000 preguntas: mitad A (500) y mitad B (500), 10 perfiles × 50 en cada mitad.
import { writeFileSync } from "node:fs";
import { intentsA, intentsB, type Intent } from "./intenciones.ts";
import { apurada, deslices, hash, rng } from "../comun/voces.ts";
const VOZ: Record<string, (q: string, s: number) => string> = {
  P01: (q) => q, P02: (q) => apurada(q), P03: (q) => q.charAt(0).toUpperCase() + q.slice(1) + "?", P04: (q) => q,
  P05: (q, s) => [`dato exacto pls: ${q}`, `${q}, exact amount`][s % 2], P06: (q, s) => [`hola, una pregunta, ${q}? thank you`, `buenas, ${q} porfa`][s % 2],
  P07: (q, s) => deslices(q, s, 1), P08: (q, s) => [`ay no, ${q}?`, `${q}... i'm worried`][s % 2], P09: (q) => apurada(q) + " bro", P10: (q, s) => [`oye ${q}`, `ok so ${q}?`, deslices(q, s, 1)][s % 3],
};
const rows: any[] = []; let n = 0;
for (const [mitad, list] of [["A", intentsA()], ["B", intentsB()]] as [string, Intent[]][]) {
  for (const p of Object.keys(VOZ)) {
    const r = rng(hash(p + mitad + "mezcla")); const order = [...list].sort(() => r() - 0.5); const seen = new Set<string>(); let k = 0;
    while (rows.filter((x) => x.mitad === mitad && x.perfil === p).length < 50 && k < 600) {
      const it = order[k % order.length]; const v = Math.floor(k / order.length) + (hash(p + it.id) % 3);
      const q = VOZ[p](it.q[v % it.q.length], hash(p + it.id + k)); k++;
      if (seen.has(q)) continue; seen.add(q);
      rows.push({ n: ++n, mitad, perfil: p, intencion: it.id, tema: it.tema, pregunta: q, sin_periodo: !!it.sinPeriodo, clave: JSON.stringify(it.clave, (_, x) => (x instanceof RegExp ? `/${x.source}/i` : x)) });
    }
  }
}
const esc = (s: unknown) => `"${String(s).replace(/"/g, '""')}"`;
writeFileSync(new URL("./preguntas.csv", import.meta.url), Object.keys(rows[0]).join(",") + "\n" + rows.map((r) => Object.values(r).map(esc).join(",")).join("\n") + "\n");
console.log(rows.length, rows.filter((r) => r.mitad === "A").length);
