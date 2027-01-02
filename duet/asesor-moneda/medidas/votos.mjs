// node duet/asesor-moneda/medidas/votos.mjs [--cada 10] [--json archivo]
// Cuenta las llamadas de cada cabeza, con los pesos de public/ cargados, sin y con la segunda vuelta.
// Preguntas: una de cada N de los bancos de la casa (regla50-familias/banco-*.json), en los dos idiomas, sobre el libro de prueba,
// por la misma puerta que la caja de preguntas (conOidos). Sin tiempo de por medio, así que va en cuatro procesos a la vez.
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A[A.indexOf(k) + 1] : d);
const cada = Number(val("--cada", 10)), N = 4, CAB = ["OIDO", "FORMA", "FAMILIA", "CIUDADANO"];

if (A.includes("--hija")) {
  const k = Number(val("--hija")), { motor, RAIZ } = await import("./carga.mjs"), { preguntador, unaSolaMoneda } = await import("./mide.mjs");
  const m = await motor({ cabezas: true }), dir = fileURLToPath(new URL("regla50-familias/", RAIZ)), Q = [], visto = new Set();
  for (const f of readdirSync(dir).filter((x) => /^banco-.*\.json$/.test(x)).sort()) {
    const d = JSON.parse(readFileSync(dir + f, "utf8"));
    for (const x of Array.isArray(d) ? d : []) for (const l of ["es", "en"]) if (typeof x[l] === "string" && !visto.has(l + x[l])) { visto.add(l + x[l]); Q.push([l, x[l]]); }
  }
  const mias = Q.filter((_, i) => i % cada === 0).filter((_, i) => i % N === k), libro = m.prueba.libroPrueba(), out = {};
  for (const [nombre, L] of [["dos", libro], ["una", unaSolaMoneda(libro)]]) {
    const p = preguntador(m, L), o = (out[nombre] = { turnos: 0, pagan: 0, avisan: 0, servidos: 0, antes: {}, despues: {} });
    const turno = (sin, l, q) => { globalThis.__SIN_AVISO = sin; globalThis.__VOTOS = {}; const r = m.limpios.conOidos(q, l, m.prueba.HOY_PRUEBA, L, (x) => p(l, x)); return [r, globalThis.__VOTOS]; };
    for (const [l, q] of mias) {
      const [ra, a] = turno(true, l, q), [rd, d] = turno(false, l, q); o.turnos++;
      if (JSON.stringify(a) !== JSON.stringify(d)) o.pagan++;
      if (ra.verdict !== rd.verdict) o.avisan++;
      if (JSON.stringify(ra.sombraFamilia ?? null) !== JSON.stringify(rd.sombraFamilia ?? null)) o.servidos++;
      for (const [s, v] of [[o.antes, a], [o.despues, d]]) for (const c of CAB) for (const z of ["llamadas", "votos", "abstenciones"]) { s[c] ??= { llamadas: 0, votos: 0, abstenciones: 0 }; s[c][z] += v[c]?.[z] ?? 0; }
    }
  }
  process.stdout.write("\n@@" + JSON.stringify(out));
} else {
  const R = await Promise.all([...Array(N).keys()].map((k) => new Promise((ok, mal) => {
    const p = spawn(process.execPath, ["--no-warnings", "--experimental-strip-types", fileURLToPath(import.meta.url), "--hija", String(k), "--cada", String(cada)]); let s = "", e = "";
    p.stdout.on("data", (d) => (s += d)); p.stderr.on("data", (d) => (e += d));
    p.on("close", () => { const i = s.lastIndexOf("\n@@"); i < 0 ? mal(new Error(e)) : ok(JSON.parse(s.slice(i + 3))); });
  })));
  const suma = (a, b) => (typeof a === "number" ? a + b : Object.fromEntries(Object.keys(a).map((k) => [k, suma(a[k], b[k])]))), T = R.reduce(suma);
  for (const [n, k] of [["DOS MONEDAS", "dos"], ["UNA MONEDA", "una"]]) {
    const o = T[k]; console.log(`${n}: ${o.turnos} turnos · ${o.pagan} con votos de más · ${o.avisan} con el aviso · ${o.servidos} con otro voto en la respuesta servida`);
    for (const c of CAB) { const a = o.antes[c], d = o.despues[c]; console.log(`  ${c.padEnd(9)} llamadas ${a.llamadas} → ${d.llamadas}${a.llamadas ? ` (+${((100 * (d.llamadas - a.llamadas)) / a.llamadas).toFixed(0)} %)` : ""} · votos ${a.votos} → ${d.votos} · abstenciones ${a.abstenciones} → ${d.abstenciones}`); }
  }
  if (val("--json")) writeFileSync(val("--json"), JSON.stringify(T, null, 1));
}
