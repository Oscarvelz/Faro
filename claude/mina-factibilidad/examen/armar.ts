/* ARMA examen o piloto: QUE_A=examen|piloto armar.ts. Deja solo lo que el motor calla. No abre cabezas ni manos. */
import { writeFileSync } from "node:fs"; import { Caja, plano } from "../../asesor-libro-nuevo/correr.ts";
import { HOY, LIBROS, libroDe, queda, type Lang, type Libro } from "./libros.ts";
const pil = process.env.QUE_A === "piloto", F = (await import(pil ? "./piloto-frases.ts" : "./frases.ts")) as typeof import("./frases.ts");
let sem = pil ? 777 : 20261120; const azar = () => ((sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0) / 2 ** 32), uno = <T>(a: T[]) => a[Math.floor(azar() * a.length)];
/* el monto en letras: solo múltiplos de 50 por debajo de 100 mil */
const U = "|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciséis|diecisiete|dieciocho|diecinueve|veinte".split("|"), D = "||veinti|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa".split("|"), C = "|ciento|doscientos|trescientos|cuatrocientos|quinientos|seiscientos|setecientos|ochocientos|novecientos".split("|");
const Ue = "|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty".split("|"), De = "||twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety".split("|");
const dosEs = (n: number): string => (n <= 20 ? U[n] : n < 30 ? "veinti" + U[n - 20] : D[Math.floor(n / 10)] + (n % 10 ? " y " + U[n % 10] : "")), dosEn = (n: number): string => (n <= 20 ? Ue[n] : De[Math.floor(n / 10)] + (n % 10 ? "-" + Ue[n % 10] : ""));
const letrasEs = (n: number): string => { const m = Math.floor(n / 1000), r = n % 1000, c = Math.floor(r / 100), d = r % 100; return [m ? (m === 1 ? "mil" : dosEs(m).replace(/uno$/, "ún") + " mil") : "", c ? (c === 1 && !d ? "cien" : C[c]) : "", d ? dosEs(d) : ""].filter(Boolean).join(" "); };
const letrasEn = (n: number): string => { if (n >= 1100 && n < 2000 && n % 100 === 0) return dosEn(n / 100) + " hundred"; const m = Math.floor(n / 1000), r = n % 1000, c = Math.floor(r / 100), d = r % 100; return [m ? dosEn(m) + " thousand" : "", c ? Ue[c] + " hundred" : "", d ? (m || c ? "and " : "") + dosEn(d) : ""].filter(Boolean).join(" "); };
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
type Monto = { q: string; minor: number; estilo: string };
/** Un monto que cabe (si) o no cabe en lo que queda; minor en centavos de la moneda del libro. */
function monto(L: Libro, l: Lang, si: boolean): Monto {
  const Q = queda(L) / 100, base = Q > 0 ? Q : L.cur === "NIO" ? 4000 : 150, x = si && Q > 0 ? base * (0.08 + azar() * 0.82) : base * (1.12 + azar() * 1.9), otra = L.cur === "NIO" ? "USD" : "NIO";
  const estilo = uno(["pelado", "pelado", "simbolo", "palabra", "miles", "centavos", "k", "letras", "otra", "otra"]), cur = estilo === "otra" ? otra : L.cur, y = cur === L.cur ? x : cur === "USD" ? x / L.tasa : x * L.tasa, simb = cur === "NIO" ? "C$" : "$", pal = cur === "NIO" ? (l === "es" ? "córdobas" : "cordobas") : l === "es" ? "dólares" : uno(["dollars", "bucks"]);
  const red = (p: number) => Math.max(p, Math.round(y / p) * p), entero = red(y > 1000 ? 50 : y > 100 ? 10 : 1), minor = (n: number) => Math.round((cur === L.cur ? n : cur === "USD" ? n * L.tasa : n / L.tasa) * 100), da = (q: string, n: number): Monto => ({ q, minor: minor(n), estilo });
  if (estilo === "pelado") return da(String(entero), entero); if (estilo === "simbolo") return da(simb + entero, entero); if (estilo === "palabra") return da(`${entero} ${pal}`, entero); if (estilo === "miles") return da(uno(["", simb]) + miles(entero), entero);
  if (estilo === "centavos") { const c = uno([0.5, 0.75, 0.25]); return da(uno(["", simb]) + miles(entero) + (c === 0.5 ? ".50" : c === 0.75 ? ".75" : ".25"), entero + c); }
  if (estilo === "k" && y >= 1000) { const n = red(500); return da(n % 1000 ? uno([`${n / 1000}k`, simb + `${n / 1000}k`]) : l === "es" ? uno([`${n / 1000} mil`, `${n / 1000}k`]) : uno([`${n / 1000}k`, simb + `${n / 1000}k`]), n); }
  if (estilo === "letras" || estilo === "k") { const n = red(y > 10000 ? 1000 : y > 200 ? 50 : 10), t = l === "es" ? letrasEs(n) : letrasEn(n); return da(uno([t, `${t} ${pal}`]), n); }
  return da(uno([simb + miles(entero), `${entero} ${pal}`]), entero);
}
const DIAS = [{ d: "2026-11-28", es: ["el 28", "el día 28", "el 28 de noviembre"], en: ["on the 28th", "on November 28"] }, { d: "2026-11-25", es: ["el 25", "el día 25"], en: ["on the 25th", "on November 25"] }, { d: "2026-11-20", es: ["mañana"], en: ["tomorrow"] }, { d: "2026-11-23", es: ["el lunes"], en: ["on Monday"] }, { d: "2026-11-20", es: ["el viernes"], en: ["on Friday", "this Friday"] }];
const Ls = LIBROS.filter((l) => (l.id[0] === "Q") === pil), Bs = new Map(Ls.map((l) => [l.id, libroDe(l)])), filas: any[] = [], cuenta: any = {};
let ultima: any; const solas: string[] = [], calla = (L: Libro, q: string) => { const r = (ultima = plano(new Caja(Bs.get(L.id), L.lang, HOY).turno(q))); return r.kind === "unknown" && (r.via === "cascada" || r.via === "seguimiento"); };
function mete(tipo: string, forma: string, L: Libro, i: number) {
  const c = (cuenta[tipo] ??= { probadas: 0, mudas: 0 });
  for (let j = 0; j < 8; j++) { const m = monto(L, L.lang, (i + j) % 2 === 0), dia = /\{D\}/.test(forma) ? uno(DIAS) : null, q = forma.replace("{M}", m.q).replace("{D}", dia ? uno(dia[L.lang]) : ""); if (filas.some((f) => f.q === q && f.libro === L.id)) return; c.probadas++; if (!calla(L, q)) { solas.push(JSON.stringify({ tipo, libro: L.id, lang: L.lang, forma, q, clave: tipo === "dentro" ? { t: "cabe", si: queda(L) - m.minor >= 0, resto: queda(L) - m.minor, minor: m.minor, ...(dia ? { dia: dia.d } : {}) } : { t: "callar" }, r: ultima })); continue; } c.mudas++;
    const resto = queda(L) - m.minor; filas.push({ id: `${pil ? "Q" : "F"}-${tipo.slice(0, 3)}-${String(filas.length).padStart(4, "0")}`, tipo, libro: L.id, lang: L.lang, forma, ...(/\{M\}/.test(forma) ? { estilo: m.estilo } : {}), q, clave: tipo === "dentro" ? { t: "cabe", si: resto >= 0, resto, minor: m.minor, ...(dia ? { dia: dia.d } : {}) } : { t: "callar" } }); return; }
}
let i = 0; for (const L of Ls) { F.DENTRO[L.lang].forEach((f) => mete("dentro", f, L, i++)); i++; }
for (const L of Ls) F.VECINA[L.lang].forEach((f) => mete("vecina", f, L, i++));
for (const L of Ls.filter((x) => pil || ["F1", "F2", "F4", "F5"].includes(x.id))) F.AJENA[L.lang].forEach((f) => mete("ajena", f, L, i++));
writeFileSync(new URL(pil ? "piloto.jsonl" : "examen.jsonl", import.meta.url), filas.map((f) => JSON.stringify(f)).join("\n") + "\n");
if (process.env.SOLAS) writeFileSync(process.env.SOLAS, solas.join("\n") + "\n"); /* lo que el motor contestó sin ayuda: no es examen */
for (const t in cuenta) { const x = filas.filter((f) => f.tipo === t); console.log(t, "filas", x.length, "formas", new Set(x.map((f) => f.forma)).size, "sí", x.filter((f) => f.clave.si).length, "con día", x.filter((f) => f.clave.dia).length, JSON.stringify(cuenta[t])); }
console.log(Ls.map((l) => `${l.id} ${l.cur} queda ${queda(l) / 100}`).join(" · "));
