/* ============================================================================
 * arnes/ablacion.mjs — Ablación real por cabeza (subprocesos separados)
 *
 * Uso:
 *   node arnes/ablacion.mjs <carpeta> <salida.json>
 *
 * Corre arnes/correr.mjs 5 veces en subprocesos independientes:
 *   1. base (todas las cabezas cargadas)
 *   2. --sin-cabeza oido
 *   3. --sin-cabeza forma
 *   4. --sin-cabeza familia-segunda
 *   5. --sin-cabeza ciudadano
 *
 * Cada corrida sin cabeza NO carga los pesos de esa cabeza y sus funciones
 * devuelven null/false. Se reportan las cuentas de llamadas/votos/abstenciones
 * de la corrida base y la lista exacta de turnos cuya respuesta visible o
 * diffLibro cambia al apagar cada cabeza.
 * ============================================================================ */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CORRER = fileURLToPath(new URL("./correr.mjs", import.meta.url));
const HEADS = ["oido", "forma", "familia-segunda", "ciudadano"];

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("Uso: node arnes/ablacion.mjs <carpeta> <salida.json>");
  process.exit(2);
}
const carpeta = resolve(args[0]);
const salida = resolve(args[1]);

const tmp = mkdtempSync(join(tmpdir(), "faro-ablacion-"));
function runOne(sinCabeza) {
  const outPath = join(tmp, `run-${sinCabeza ?? "base"}.json`);
  const cmdArgs = [CORRER, carpeta, outPath];
  if (sinCabeza) cmdArgs.push("--sin-cabeza", sinCabeza);
  execFileSync(process.execPath, cmdArgs, { stdio: "inherit" });
  return JSON.parse(readFileSync(outPath, "utf8"));
}

function visibleSnapshot(t) {
  return {
    via: t.via,
    kind: t.kind,
    verdict: t.verdict,
    pieces: t.pieces,
    echo: t.echo,
    question: t.question,
    filas: t.filas,
    diffLibro: t.diffLibro,
  };
}

try {
  const base = runOne(null);
  const ablacion = {};
  for (const h of HEADS) {
    const sin = runOne(h);
    const cambios = [];
    for (let i = 0; i < base.turnos.length; i++) {
      const a = base.turnos[i];
      const b = sin.turnos[i];
      const sa = visibleSnapshot(a);
      const sb = visibleSnapshot(b);
      if (JSON.stringify(sa) !== JSON.stringify(sb)) {
        cambios.push({
          id: a.id,
          texto: a.texto,
          votoBase: a.cabezas[h],
          conCabeza: { via: a.via, kind: a.kind, verdict: a.verdict, echo: a.echo, question: a.question, diffLen: a.diffLibro.length },
          sinCabeza: { via: b.via, kind: b.kind, verdict: b.verdict, echo: b.echo, question: b.question, diffLen: b.diffLibro.length },
          respCon: a,
          respSin: b,
        });
      }
    }
    ablacion[h] = {
      resumenBase: base.resumenCabezas[h],
      turnosConCambio: cambios.length,
      cambios,
    };
  }

  const report = {
    versionApp: base.versionApp,
    mundo: base.mundo,
    totalTurnos: base.totalTurnos,
    resumenCabezasBase: base.resumenCabezas,
    ablacion,
  };
  writeFileSync(salida, JSON.stringify(report, null, 2) + "\n", "utf8");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
