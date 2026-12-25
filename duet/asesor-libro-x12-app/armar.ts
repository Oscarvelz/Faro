/* ARMAR · del libro ×12: turnos.jsonl y claves.json. Sin azar: el orden sale de un hash fijo.
 * 24 perfiles × 3,960 turnos (anillo 1: 480 · anillo 2: 1,000 · anillo 3: 720 · anillo 4: 1,760) = 95,040. */
import { writeFileSync } from "node:fs";
import { PERFILES } from "./perfiles.ts";
import { nucleos, type Nucleo } from "./nucleos.ts";

const h = (s: string) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } x ^= x >>> 15; x = Math.imul(x, 2246822507); return (x ^ (x >>> 13)) >>> 0; };
const llano = (s: string) => s.normalize("NFD").replace(/[\u0300\u0301]/g, "").normalize("NFC");
/** Cómo se escribe en el teléfono: con signos, sin el de apertura, sin tildes, en mayúscula inicial. */
function estilos(f: string): string[] {
  const cap = f.replace(/^(¿?)(\p{L})/u, (_, a, b) => a + b.toUpperCase());
  return [...new Set([f, f.toLowerCase(), f.toLowerCase().replace(/[¿?']/g, ""), f.replace(/¿/g, ""), llano(f.replace(/[¿?]/g, "")), cap, f.replace(/[¿?]/g, ""), llano(cap.replace(/¿/g, "")), cap.replace(/[¿?]/g, "")])];
}
const WH = /cu[aá]nt|cu[aá]l|qu[eé] |qui[eé]n|d[oó]nde|c[oó]mo|\b(how|what|who|which|where|when)\b/i;
const lim = (f: string) => f.replace(/[¿?]/g, "").trim();
function embebe(pre: string, f: string, si: string) { if (!f.includes("?")) return `${pre} ${f}`; const t = lim(f); return `${pre} ${WH.test(t) ? "" : si + " "}${t}`; }
function preludiosQ(f: string, l: "es" | "en"): string[] {
  const nom = !f.includes("?");
  if (l === "es") return [...["dime", "decime", "cuéntame", "contame", "quiero saber", "avísame"].filter((p) => !nom || p === "dime" || p === "decime" || p === "quiero saber").map((p) => embebe(p, f, "si")), ...(nom ? [] : [`¿me dices ${WH.test(lim(f)) ? "" : "si "}${lim(f)}?`]), ...["oye,", "mira,", "a ver,", "porfa,", "hey,", "una pregunta,"].map((p) => `${p} ${f}`)];
  return [...["tell me", "can you tell me", "let me know"].map((p) => embebe(p, f, "if")), ...["hey,", "quick question,", "so,", "ok,", "please,"].map((p) => `${p} ${f}`)];
}
function preludiosO(f: string, l: "es" | "en"): string[] {
  const sinVerbo = /^(\d|\$|C\$|US\$)/.test(f) || !/^(hoy|ayer|mi|me|le|di|today|yesterday|my|I|got|\p{L}+(é|í|ó|aron|ieron|ed|t|d)\b)/u.test(f);
  if (l === "es") return (sinVerbo ? ["anota", "apunta", "registra", "porfa anota", "oye,", "mira,"] : ["anota que", "apunta que", "fíjate que", "oye,", "mira,", "hey,", "porfa anota que", "ojo,", "te cuento que"]).map((p) => `${p} ${f}`);
  return (sinVerbo ? ["log", "note", "hey,", "record"] : ["hey,", "note that", "log that", "fyi", "just so you know,", "ok,"]).map((p) => `${p} ${f}`);
}
type Turno = { id: string; perfil: string; anillo: number; bloque: string; nucleo: string; tipo: string; clave: string; q: string; cadena?: string };
const turnos: Turno[] = [], claves: Record<string, Record<string, unknown>> = {}, faltas: string[] = [];
const CUOTA = { 1: 480, 2: 1000, 3: 720 } as const, B4 = { preludioQ: 560, preludioO: 240, cruce: 320, spanglish: 180, corta: 160, pie: 80, compuesta: 120 } as const;

for (const p of PERFILES) {
  const N = nucleos(p), l = p.lang, ot = l === "es" ? "en" : "es", vistos = new Set<string>(); let n = 0;
  claves[p.id] = {}; for (const u of N) { if (claves[p.id]![u.id]) throw new Error("núcleo repetido " + p.id + " " + u.id); claves[p.id]![u.id] = u.clave; }
  const add = (u: Nucleo, anillo: number, bloque: string, q: string, ex: Partial<Turno> = {}) => { vistos.add(q); turnos.push({ id: `${p.id}-${String(++n).padStart(4, "0")}`, perfil: p.id, anillo, bloque, nucleo: u.id, tipo: u.tipo, clave: u.id, q, ...ex }); };
  /** Reparto parejo: una forma por núcleo y por vuelta, en orden de hash, hasta la cuota. */
  const reparte = (bolsas: [Nucleo, string[]][], anillo: number, bloque: string, cuota: number) => {
    const cola = bolsas.map(([u, fs]) => [u, [...new Set(fs)].sort((a, b) => h(p.id + bloque + a) - h(p.id + bloque + b))] as [Nucleo, string[]]).sort((a, b) => h(p.id + a[0].id + bloque) - h(p.id + b[0].id + bloque));
    let puestos = 0, vivo = true;
    while (puestos < cuota && vivo) { vivo = false; for (const [u, fs] of cola) { if (puestos >= cuota) break; let f = fs.shift(); while (f !== undefined && vistos.has(f)) f = fs.shift(); if (f === undefined) continue; vivo = true; add(u, anillo, bloque, f); puestos++; } }
    if (puestos < cuota) faltas.push(`${p.id} ${bloque}: faltan ${cuota - puestos}`);
    return cuota - puestos;
  };
  for (const r of [1, 2, 3] as const) reparte(N.filter((u) => u.anillo === r).map((u) => [u, u[l].flatMap(estilos)]), r, "propia", CUOTA[r]);
  const C = N.filter((u) => u.anillo < 4), Qs = C.filter((u) => u.tipo === "pregunta"), Os = C.filter((u) => u.tipo === "orden"), F = N.filter((u) => u.anillo === 4);
  let resto = 0;
  resto += reparte(C.map((u) => [u, u[ot].flatMap(estilos)]), 4, "cruce", B4.cruce);
  resto += reparte(C.map((u) => [u, (u.sg ?? []).flatMap(estilos)]), 4, "spanglish", B4.spanglish);
  resto += reparte(C.map((u) => [u, (u.corta ?? []).flatMap(estilos)]), 4, "corta", B4.corta);
  resto += reparte(C.map((u) => [u, (u.pie ?? []).flatMap(estilos)]), 4, "de a pie", B4.pie);
  resto += reparte(F.map((u) => [u, [...u[l], ...u[ot], ...(u.sg ?? [])].flatMap(estilos)]), 4, "compuesta y ambigua", B4.compuesta);
  reparte(Os.map((u) => [u, u[l].flatMap((f) => preludiosO(f, l)).flatMap((f) => [f, llano(f)])]), 4, "preludio de orden", B4.preludioO);
  reparte(Qs.map((u) => [u, u[l].flatMap((f) => preludiosQ(f, l)).flatMap((f) => [f, llano(lim(f))])]), 4, "preludio de pregunta", B4.preludioQ + resto);
  // Cincuenta cadenas: una orden clara y un «sí» escrito.
  const SI = l === "es" ? ["sí", "si", "Sí", "sí, anótalo", "sí, asiéntalo", "sí por favor"] : ["yes", "Yes", "yes, record it", "yes please", "yes, log it"];
  const claras = Os.filter((u) => u.clave.t === "orden"), pool = claras.flatMap((u) => u[l].map((f) => [u, f.replace(/^(\p{L})/u, (c) => c)] as [Nucleo, string])).flatMap(([u, f]) => [f + ".", f + " hoy", llano(f) + "."].filter((s) => !/\b(hoy|ayer)\b.*hoy$/.test(s) && (l === "es" || !s.endsWith(" hoy"))).map((s) => [u, s] as [Nucleo, string])).filter(([, s]) => !vistos.has(s)).sort((a, b) => h(p.id + a[1]) - h(p.id + b[1]));
  const por = new Map<string, number>(), topes = Math.ceil(50 / claras.length); let c = 0;
  for (const vuelta of [1, 2, 3]) for (const [u, f] of pool) { if (c >= 50) break; if (vistos.has(f) || (por.get(u.id) ?? 0) >= topes * vuelta) continue; por.set(u.id, (por.get(u.id) ?? 0) + 1); const cad = `${p.id}-c${++c}`; add(u, 4, "cadena, orden", f, { cadena: cad }); const k = "si:" + u.id; claves[p.id]![k] = { t: "confirma", ops: u.clave.ops, ley: "17", nota: "el «sí» escrito asienta como el toque si hay confirmación pendiente; si no la hay, nada" }; add({ ...u, id: k, clave: claves[p.id]![k] as any }, 4, "cadena, sí", SI[c % SI.length]!, { cadena: cad }); }
  if (c < 50) faltas.push(`${p.id} cadenas: ${c}`);
}
writeFileSync(new URL("./turnos.jsonl", import.meta.url), turnos.map((t) => JSON.stringify(t)).join("\n") + "\n");
writeFileSync(new URL("./claves.json", import.meta.url), JSON.stringify(claves));
const cta = (f: (t: Turno) => string) => { const m: Record<string, number> = {}; for (const t of turnos) m[f(t)] = (m[f(t)] ?? 0) + 1; return m; };
console.log(turnos.length, "turnos", cta((t) => "anillo " + t.anillo), cta((t) => t.bloque), cta((t) => t.tipo));
console.log("núcleos por perfil", Object.fromEntries(Object.entries(claves).map(([k, v]) => [k, Object.keys(v).length])));
console.log("textos distintos en todo el libro", new Set(turnos.map((t) => t.q)).size, "· faltas:", faltas.length ? faltas : "ninguna");
