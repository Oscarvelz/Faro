/* SONDA (después de correr, declarada): ¿qué hace el «sí» tras el turno «¿Lo asiento?» de la libreta? */
import { readFileSync } from "node:fs";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { alPreguntar, aplicarTurno, sesionVacia } from "../src/lib/faro/libreta.ts";
import { parseRelato } from "../src/lib/faro/relato.ts";
import { PERFILES, HOY, libroDe } from "./libros2.ts";
for (const [pid, q] of [["P1", "pagué la luz, 650"], ["P2", "recibí la remesa, $150"], ["P1", "envié 1000 de remesa"], ["P1", "mi roommate me pagó su mitad de la renta, 800"], ["P1", "le di 500 a mi mamá"]] as const) {
  const st = libroDe(PERFILES.find((p) => p.id === pid)!); const names = makeNamer(st.structure, "es");
  const now = `${HOY}T18:00:00.000Z`, ctx: any = { ledger: st, lang: "es", today: HOY, display: st.settings.display, makeId: () => "id", now };
  let hilo = alPreguntar(sesionVacia(), now);
  const r1: any = answerBankQuestion(st, "2026-12", "es", names, q, ctx, HOY, undefined, "completo", [], null, null, {}, hilo);
  hilo = aplicarTurno(hilo, q, now, { respondido: r1.kind === "answer" });
  hilo = alPreguntar(hilo, now);
  const rel: any = parseRelato(st, "2026-12", "es", names, "sí", HOY);
  const r2: any = answerBankQuestion(st, "2026-12", "es", names, "sí", ctx, HOY, undefined, "completo", [], null, null, {}, hilo);
  console.log(JSON.stringify({ q, r1: r1.verdict, draft1: r1.draft ?? null, relatoSi: rel.kind, r2: r2.kind, v2: r2.verdict, draft2: r2.draft ?? null, actions2: r2.actions ?? null, pendiente: (hilo as any).borrador ?? (hilo as any).pendiente ?? Object.keys(hilo) }));
}
