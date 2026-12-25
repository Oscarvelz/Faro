/* ENTRENA una tajada desde su material: TAJADA=x entrenar.ts → pesos/x.json. Regresión logística (Adam), sin dependencias, semilla fija.
 * El umbral sale de las gramáticas apartadas: el menor de la rejilla con que cabeza y manos juntas contestan como mucho el 0,5 % de lo de fuera. */
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { DIM, cabezaDe, mascara, rasgos, softmax, vota } from "./cabeza.ts";
import { nombreSuelto, periodo } from "./manos.ts";
import { TAJADAS } from "./tajadas.ts";
const t = process.env.TAJADA!, { clases, manos } = TAJADAS[t], K = clases.length, EP = 8, LR = 0.02, L2 = 2e-6;
const dato = ({ deudas: "persona", entradas: "fuente", gastos: "concepto" } as Record<string, string>)[t];
const suelta = (f: any) => { const p = periodo(f[0], f[1]); return !!p && nombreSuelto(p.resto); };
const F = gunzipSync(readFileSync(new URL(`./material/${t}.jsonl.gz`, import.meta.url))).toString().trim().split("\n").map((l) => JSON.parse(l)).filter((f: any) => t === "conversion" || t === "deudas" || !suelta(f)); /* el nombre suelto lo resuelve el libro */ const E = F.filter((f: any) => !f[4]).map((f: any) => ({ x: rasgos(mascara(f[0], f[1], dato)), y: clases.indexOf(f[2]) })), A = F.filter((f: any) => f[4]);
const n = clases.map((_, k) => E.filter((e: any) => e.y === k).length), peso = n.map((x) => Math.sqrt(E.length / K / x));
const W = new Float64Array(DIM * K), M = new Float64Array(DIM * K), V = new Float64Array(DIM * K), b = clases.map(() => 0); let s = 4242; const azar = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
for (let e = 0, paso = 0; e < EP; e++) { for (let i = E.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [E[i], E[j]] = [E[j], E[i]]; } const lr = LR * (1 - e / EP);
  for (const { x, y } of E) { paso++; const z = b.slice(); for (const [j, v] of x) for (let k = 0; k < K; k++) z[k] += v * W[j * K + k]; const p = softmax(z), c1 = 1 - Math.pow(0.9, Math.min(paso, 500)), c2 = 1 - Math.pow(0.999, Math.min(paso, 20000));
    for (let k = 0; k < K; k++) { const g = (p[k] - (k === y ? 1 : 0)) * peso[y]; b[k] -= lr * 0.1 * g; for (const [j, v] of x) { const i = j * K + k, d = g * v + L2 * W[i]; M[i] = 0.9 * M[i] + 0.1 * d; V[i] = 0.999 * V[i] + 0.001 * d * d; W[i] -= (lr * (M[i] / c1)) / (Math.sqrt(V[i] / c2) + 1e-6); } } } }
const escala = clases.map((_, k) => { let m = 1e-9; for (let j = 0; j < DIM; j++) m = Math.max(m, Math.abs(W[j * K + k])); return m / 127; }), Q = new Int8Array(DIM * K); for (let i = 0; i < Q.length; i++) Q[i] = Math.round(W[i] / escala[i % K]);
const P = { tajada: t, clases, dim: DIM, umbral: 0, escala, b, dato, W: Buffer.from(Q.buffer).toString("base64") }, c = cabezaDe(P);
const votos = A.map((f: any) => { const v = vota(c, f[0], f[1]); return { v, f, m: v.clase !== "fuera" && !!manos(v.clase, f[0], f[1]) }; }), dentro = votos.filter((x: any) => x.f[2] !== "fuera"), fuera = votos.filter((x: any) => x.f[2] === "fuera"); const tabla: any[] = [];
for (const u of [0.5, 0.6, 0.7, 0.8, 0.9, 0.95]) tabla.push({ umbral: u, acierta: dentro.filter((x: any) => x.m && x.v.p >= u && x.v.clase === x.f[2]).length / dentro.length, yerra: dentro.filter((x: any) => x.m && x.v.p >= u && x.v.clase !== x.f[2]).length / dentro.length, invade: fuera.filter((x: any) => x.m && x.v.p >= u).length / fuera.length, invadeSinManos: fuera.filter((x: any) => x.v.clase !== "fuera" && x.v.p >= u).length / fuera.length });
P.umbral = tabla.find((r) => r.invade <= 0.005)?.umbral ?? 0.95; writeFileSync(new URL(`./pesos/${t}.json`, import.meta.url), JSON.stringify(P)); console.log(t, "entrenan", E.length, "ajustan", dentro.length, "+", fuera.length, "umbral", P.umbral, "KB", (JSON.stringify(P).length / 1024).toFixed(0)); console.table(tabla);
const malos = new Map<string, number>(); for (const x of dentro as any[]) if (!(x.m && x.v.p >= P.umbral && x.v.clase === x.f[2])) { const k = `${x.f[2]}→${x.v.clase}${x.m ? "" : " sin manos"} | ${x.f[3]}`; malos.set(k, (malos.get(k) ?? 0) + 1); } for (const x of fuera as any[]) if (x.m && x.v.p >= P.umbral) malos.set(`INVADE ${x.v.clase} | ${x.f[0]}`, 1000);
if (process.env.VER) console.log([...malos].sort((a, b) => b[1] - a[1]).slice(0, +process.env.VER).map(([k, v]) => v + " " + k).join("\n"));
