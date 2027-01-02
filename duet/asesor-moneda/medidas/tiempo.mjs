// node duet/asesor-moneda/medidas/tiempo.mjs [--corridas 5] [--vueltas 6] [--cabezas] [--json archivo]
// Reproduce «1.7 veces»: el mismo motor con la segunda vuelta apagada y encendida, en procesos nuevos, uno tras otro.
// Conviene que la máquina no haga nada más.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
import os from "node:os";
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A[A.indexOf(k) + 1] : d);
const corridas = Number(val("--corridas", 5)), vueltas = Number(val("--vueltas", 6)), cabezas = A.includes("--cabezas");

if (A.includes("--hija")) {
  const { motor } = await import("./carga.mjs"), { mide, preguntador, unaSolaMoneda } = await import("./mide.mjs");
  const m = await motor({ cabezas }), libro = m.prueba.libroPrueba();
  const dos = await mide(preguntador(m, libro), vueltas), una = await mide(preguntador(m, unaSolaMoneda(libro)), vueltas);
  process.stdout.write("\n@@" + JSON.stringify({ dos, una }));
} else {
  const { mediana } = await import("./mide.mjs");
  const R = [];
  console.log(`${os.cpus()[0]?.model ?? "?"} · node ${process.version} · ${corridas} corridas · ${vueltas} vueltas por frase · cabezas ${cabezas ? "cargadas" : "sin cargar"}`);
  for (let i = 0; i < corridas; i++) {
    const p = spawnSync(process.execPath, ["--no-warnings", "--experimental-strip-types", fileURLToPath(import.meta.url), "--hija", "--vueltas", String(vueltas), ...(cabezas ? ["--cabezas"] : [])], { encoding: "utf8", maxBuffer: 1 << 28 });
    const k = p.stdout.lastIndexOf("\n@@");
    if (k < 0) { console.error(p.stderr); process.exit(1); }
    const r = JSON.parse(p.stdout.slice(k + 3)); R.push(r);
    const f = (x) => `${x.antes.toFixed(0)} → ${x.despues.toFixed(0)} ms, ${x.razon.toFixed(2)} veces`;
    console.log(`corrida ${i + 1}: dos monedas ${f(r.dos)} · una moneda ${f(r.una)}`);
  }
  for (const [n, k] of [["DOS MONEDAS", "dos"], ["UNA MONEDA", "una"]]) {
    const g = (c) => R.map((r) => r[k][c]), m = (c, d = 0) => `${mediana(g(c)).toFixed(d)} (${Math.min(...g(c)).toFixed(d)} a ${Math.max(...g(c)).toFixed(d)})`;
    console.log(`${n}: antes ${m("antes")} ms · después ${m("despues")} ms · razón ${m("razon", 2)} · la frase más lenta, después: ${m("peor")} ms`);
  }
  console.log("Entre paréntesis, la corrida más baja y la más alta.");
  if (val("--json")) writeFileSync(val("--json"), JSON.stringify(R, null, 1));
}
