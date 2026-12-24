// Genera las 1.000 preguntas del libro 5 (10 perfiles × 100) con su clave, ANTES de correr.
import { writeFileSync } from "node:fs";
import { INTENTS } from "./intenciones.ts";
import { apurada, deslices, sinSignos, hash, rng } from "../comun/voces.ts";

type Row = { n: number; perfil: string; intent: string; tema: string; pregunta: string; sinPeriodo: boolean; clave: string };
const PERFILES: { id: string; nombre: string; voz: (i: typeof INTENTS[number], v: number, seed: number) => string }[] = [
  { id: "P01", nombre: "Rosa Elena, la dueña (español cuidado)", voz: (i, v) => i.es[v % i.es.length] },
  { id: "P02", nombre: "Rosa apurada (sin tildes, abreviado)", voz: (i, v) => apurada(i.es[(v + 1) % i.es.length]) },
  { id: "P03", nombre: "Kevin, el hijo (inglés)", voz: (i, v) => i.en[v % i.en.length] },
  { id: "P04", nombre: "Spanglish", voz: (i, v) => i.sp[v % i.sp.length] },
  { id: "P05", nombre: "La contadora (precisa, en córdobas)", voz: (i, v, s) => [`necesito el dato exacto: ${sinSignos(i.es[v % i.es.length])}`, `${i.es[v % i.es.length].replace(/\?$/, "")}, en córdobas?`, `para el cuaderno de cuentas: ${sinSignos(i.es[(v + 1) % i.es.length])}`][s % 3] },
  { id: "P06", nombre: "Doña Mercedes, la mamá (larga, cortés)", voz: (i, v, s) => [`buenas tardes mire quisiera saber ${sinSignos(i.es[v % i.es.length])} es que no me acuerdo bien y lo necesito, gracias`, `Disculpe la molestia, ${sinSignos(i.es[v % i.es.length])}? Dios se lo pague`, `hola mija ${sinSignos(i.es[(v + 1) % i.es.length])} que la Rosa me pidio que le preguntara`][s % 3] },
  { id: "P07", nombre: "Dedos torpes (deslices)", voz: (i, v, s) => deslices(i.es[v % i.es.length], s, 1 + (s % 2)) },
  { id: "P08", nombre: "La preocupada", voz: (i, v, s) => [`ay no se, ${sinSignos(i.es[v % i.es.length])}`, `dime la verdad, ${sinSignos(i.es[(v + 1) % i.es.length])}`, `${i.es[v % i.es.length].replace(/\?$/, "")}? me preocupa`][s % 3] },
  { id: "P09", nombre: "Lente del negocio (mezcla es/en, corrido)", voz: (i, v, s) => s % 2 ? apurada(i.es[v % i.es.length]) + " porfa" : i.en[(v + 1) % i.en.length].toLowerCase() },
  { id: "P10", nombre: "La curiosa (corrido, con hilo de saludo)", voz: (i, v, s) => [`oye ${sinSignos(i.es[v % i.es.length])}`, `hola! ${i.es[(v + 1) % i.es.length]}`, deslices(i.sp[v % i.sp.length], s, 1)][s % 3] },
];
const rows: Row[] = [];
let n = 0;
for (const p of PERFILES) {
  const r = rng(hash(p.id + "libro5"));
  const order = [...INTENTS].sort(() => r() - 0.5);
  const seen = new Set<string>();
  let k = 0, guard = 0;
  while (rows.filter((x) => x.perfil === p.id).length < 100 && guard++ < 2000) {
    const it = order[k % order.length];
    const v = Math.floor(k / order.length) + (hash(p.id + it.id) % 3);
    const q = p.voz(it, v, hash(p.id + it.id + k));
    k++;
    if (seen.has(q)) continue;
    seen.add(q);
    rows.push({ n: ++n, perfil: p.id, intent: it.id, tema: it.tema, pregunta: q, sinPeriodo: !!it.sinPeriodo, clave: JSON.stringify(it.clave, (_, x) => (x instanceof RegExp ? `/${x.source}/i` : x)) });
  }
}
const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
writeFileSync(new URL("./preguntas.csv", import.meta.url), "n,perfil,intencion,tema,pregunta,sin_periodo,clave\n" + rows.map((r) => [r.n, r.perfil, r.intent, esc(r.tema), esc(r.pregunta), r.sinPeriodo, esc(r.clave)].join(",")).join("\n") + "\n");
writeFileSync(new URL("./perfiles.json", import.meta.url), JSON.stringify(PERFILES.map((p) => ({ id: p.id, nombre: p.nombre })), null, 1));
console.log(rows.length, Object.fromEntries(PERFILES.map((p) => [p.id, rows.filter((x) => x.perfil === p.id).length])));
