// Corre las 1.000 preguntas del libro 5 contra el motor del Asesor de la versión viva
// (answerBankQuestion de src/lib/faro/ask2.ts, la misma entrada que llama la caja),
// una pregunta por turno, sin sesión, y juzga cada respuesta contra su clave.
import { answerBankQuestion } from "../../../src/lib/faro/ask2.ts";
import { makeNamer } from "../../../src/lib/faro/defaults.ts";
import { libro5, HOY, KEY } from "./libro.ts";
import { leerCSV, escribirCSV, claveDe } from "../comun/csv.ts";
import { juzgar } from "../comun/claves.ts";
const l = libro5();
const names = makeNamer(l.structure, "es");
const out: Record<string, unknown>[] = [];
for (const r of leerCSV(new URL("./preguntas.csv", import.meta.url))) {
  let kind = "error", verdict = "";
  try {
    const res: any = answerBankQuestion(l, KEY, "es", names, r.pregunta, { ledger: l, lang: "es", today: HOY, display: "NIO", makeId: () => "q1", now: HOY + "T12:00:00.000Z" }, HOY);
    kind = res.kind; verdict = res.verdict ?? (res.kind === "ask-back" ? res.verdict : "");
    if (res.kind === "ask-back") verdict = (res.verdict ?? "") + " [opciones: " + (res.options ?? []).map((o: any) => o.label ?? o.id).join(" | ") + "]";
  } catch (e: any) { verdict = "ERROR " + e.message; }
  const j = juzgar(claveDe(r.clave), kind, verdict, { sinPeriodo: r.sin_periodo === "true" });
  out.push({ ...r, kind, respuesta: verdict, clase: j.clase, razon: j.razon });
}
escribirCSV(new URL("./corrida.csv", import.meta.url), out);
const c = (k: string) => out.filter((o) => o.clase === k).length;
console.log({ falso: c("falso"), acierto: c("acierto"), aviso: c("aviso-faltante"), desvio: c("desvio"), abst: c("abstencion"), vuelta: c("pregunta-de-vuelta"), otra: c("otra-pregunta"), abierta: c("abierta") });
