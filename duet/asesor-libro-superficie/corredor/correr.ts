import { Caja, instalarCabezas } from "./motor.ts";
import { juzgar } from "./juez.ts";
import { HOY } from "./libros.ts";
import { writeFileSync } from "node:fs";
const seco = process.argv.includes("--seco");
const mods = process.argv.filter((a) => /^p\d+$/.test(a));
const csvq = (x: unknown) => `"${String(x ?? "").replace(/"/g, '""').replace(/\n/g, " ⏎ ")}"`;
const rows: string[] = [["perfil", "n", "pregunta", "clave", "zona", "ley", "hueco", "via", "kind", "family", "respuesta", "borradores", "clase", "motivo", "nota"].join(",")];
if (!seco) instalarCabezas();
const resumen: any[] = [];
for (const m of mods) {
  const mod = await import(`./${m}.ts`);
  const P = mod[m]();
  const ledger = P.libro.build();
  const caja = new Caja(ledger, P.libro.lang, HOY, "2026-12-24T14:00:00Z");
  let k = 0;
  for (const t of P.turnos) {
    k++;
    if (t.nueva) caja.nuevaSesion();
    let s: any = { via: "seco", kind: "unknown", texto: "" };
    if (!seco) { try { s = caja.turno(t.q); } catch (e: any) { s = { via: "error", kind: "unknown", texto: "ERROR " + String(e?.message ?? e).slice(0, 200) }; } }
    const v = juzgar(t.k, s, t.q, t.ley ?? "");
    const clave = t.k.t === "F" ? `F ${t.k.v.join("|")} ${t.k.cur}${t.k.aviso ? " +aviso" : ""}${t.k.otra?.length ? " otra:" + t.k.otra.join("|") : ""}` : t.k.t === "D" ? "D " + t.k.ops.map((o: any) => `${o.op} ${o.amt}${o.cur ? " " + o.cur : ""}`).join(" + ") : t.k.t;
    const dr = (s.drafts ?? []).map((d: any) => `${d.op ?? "?"} ${d.amountMinor / 100} ${d.currency}${d.concept ? " «" + d.concept + "»" : ""}`).join("; ");
    rows.push([P.id, k, csvq(t.q), csvq(clave), csvq(t.zona), csvq(t.ley ?? ""), csvq(t.hueco ?? ""), s.via, s.kind ?? "", s.family ?? "", csvq(s.texto), csvq(dr), v.clase, csvq(v.motivo), csvq(t.nota ?? "")].join(","));
    if (t.tap && !seco) caja.asentar();
  }
  resumen.push({ id: P.id, n: k });
}
const votos = (globalThis as any).__votos ?? {};
const conteo: any = {};
for (const h of ["oido", "ciudadano", "forma", "familia"]) {
  const xs: any[] = votos[h] ?? [];
  const noNulos = xs.filter((x) => x !== null && x !== undefined);
  const dist: Record<string, number> = {};
  for (const x of noNulos) { const key = typeof x === "object" ? x.familia : String(x); dist[key] = (dist[key] ?? 0) + 1; }
  conteo[h] = { llamadas: xs.length, votos: noNulos.length, abstenciones: xs.length - noNulos.length, reparto: dist };
}
const out = process.argv.find((a) => a.startsWith("--out="))?.slice(6) ?? "salida";
writeFileSync(`${out}.csv`, rows.join("\n") + "\n");
writeFileSync(`${out}-votos.json`, JSON.stringify({ resumen, conteo }, null, 1));
console.log(JSON.stringify({ resumen, conteo }));
