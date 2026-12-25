/* EL ORDEN DE LAS 63 FAMILIAS, por valor medido en las dos corridas del oído (10.066 turnos callados).
 * Uso: X12=<carpeta del ×12> ordenar.ts → orden/filas.jsonl.gz (una por turno callado) y orden/orden.json. Lee; no juzga de nuevo.
 * «Acierta» = la familia más votada es la del banco que cubre esa pregunta. La verdad por núcleo la puse yo (VERDAD); donde el banco no tiene
 * familia de lectura (órdenes, «sí» suelto, elipsis de hilo) no hay acierto posible y queda en blanco. */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
const AQUI = new URL("./", import.meta.url), LIBRO = new URL("../../asesor-libro-nuevo/", import.meta.url), X = new URL(`file://${process.env.X12}/`);
const L = (u: URL) => (u.pathname.endsWith(".gz") ? gunzipSync(readFileSync(u)) : readFileSync(u)).toString().trim().split("\n").map((l) => JSON.parse(l));
const VERDAD: Record<string, string> = { debo: "deudas", aquien: "deudas", quien: "deudas", medeben: "deudas", medebe: "deudas", tarjeta: "deudas", gasto: "historia", ingreso: "historia", ventas: "historia", fuente: "historia", cat: "historia", con: "historia", tipo: "historia", clase: "historia", conv: "conversor", remesaOut: "remesas", ahorrado: "ahorros", movido: "ahorros", fondo: "ahorros", saldo: "total", queda: "disponible", alcanza: "factibilidad", enquemas: "relator", sus: "frecuencia", prom: "promedio" };
/** Lo mismo para el libro nuevo, por especimen. Las elipsis («¿y en octubre?») y los actos no tienen familia de lectura entre las 63: en blanco. */
const VERDAD_LIBRO: Record<string, string> = { "cuál fue más": "comparar", "diferencia de las dos últimas": "comparar", "proyección": "proyeccion", "alcanza con lo que viene": "factibilidad", puerta: "faro-mismo", "fin de año": "agenda", "cuota que viene": "agenda", "fin de la deuda": "futuro", "lo que gastó el otro": "historia", "la cifra del libro archivado": "archivo", "qué libros hay": "archivo", mitades: "calculadora", "plan dado, plazo": "meta" };
/** Lo que pierde la pregunta fija, por grupo de núcleos. */
const GRUPO: [RegExp, string][] = [[/^(quien|medeben|medebe)$/, "me deben"], [/^(debo|aquien|tarjeta)$/, "debo"], [/^(ingreso|ventas|fuente)$/, "entradas"], [/^(gasto|cat|con|tipo|clase)$/, "gastos"], [/^conv$/, "conversión"]];
const clases: string[] = JSON.parse(readFileSync(new URL("clases.json", AQUI), "utf8")); const filas: any[] = [];
for (const que of ["libro", "x12"]) {
  const T = new Map(L(new URL("turnos.jsonl", que === "x12" ? X : LIBRO)).map((t) => [t.id, t])), J = new Map(L(new URL(`oido/juicio-${que}.jsonl.gz`, LIBRO)).map((j) => [j.id, j]));
  for (const f of readdirSync(new URL("oido/", LIBRO)).filter((f) => new RegExp(`^${que}-\\d`).test(f)).sort()) for (const r of L(new URL("oido/" + f, LIBRO))) {
    if (!r.oido) continue; const t = T.get(r.id), j = J.get(r.id), raiz = que === "x12" && t.tipo !== "orden" ? t.nucleo.split(".")[0] : null, voto = r.oido.voz[0][0];
    filas.push({ id: `${que}/${r.id}`, q: t.q, nucleo: t.nucleo ?? t.esp, voto, p: r.oido.voz[0][1], verdad: raiz ? VERDAD[raiz] ?? null : que === "libro" ? VERDAD_LIBRO[t.esp.split(" · ")[0]] ?? null : null, grupo: raiz ? GRUPO.find(([x]) => x.test(raiz))?.[1] ?? null : null, modo: r.oido.modo, ofrece: r.oido.cands.map((c: any) => c.fam), clase: j.clase, sirve: !!j.sirve?.length });
  }
}
const orden = clases.map((c) => {
  const v = filas.filter((f) => f.voto === c), a = v.filter((f) => f.verdad === c); const n = (x: any[], p: (f: any) => boolean) => x.filter(p).length;
  return { familia: c || "«»", votos: v.length, acierta: a.length, delMaterial: n(filas, (f) => f.verdad === c), aciertaYLlega: n(a, (f) => f.sirve), aciertaYFalso: n(a, (f) => f.clase === "falso"), unicas: n(v, (f) => f.modo === "UNICA"), giro: c === "deudas" ? n(a, (f) => f.grupo === "me deben") : c === "historia" ? n(a, (f) => f.grupo === "entradas") : 0 };
}).sort((x, y) => y.acierta - x.acierta || y.votos - x.votos || (x.familia < y.familia ? -1 : 1));
const grupos = Object.fromEntries(GRUPO.map(([, g]) => { const v = filas.filter((f) => f.grupo === g), a = v.filter((f) => f.voto === f.verdad); return [g, { callados: v.length, acierta: a.length, llega: a.filter((f) => f.sirve).length, falso: a.filter((f) => f.clase === "falso").length }]; }));
writeFileSync(new URL("filas.jsonl.gz", AQUI), gzipSync(filas.map((f) => JSON.stringify(f)).join("\n") + "\n")); writeFileSync(new URL("orden.json", AQUI), JSON.stringify({ filas: filas.length, orden, grupos }, null, 1) + "\n");
console.log(filas.length, "filas"); console.table(orden.filter((o) => o.votos)); console.table(grupos); console.log("sin un solo voto:", orden.filter((o) => !o.votos).map((o) => o.familia).join(", "));
