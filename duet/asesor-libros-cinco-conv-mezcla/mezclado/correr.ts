// Corre las 1.000 preguntas del libro mezclado, un turno por pregunta, sin sesión, con el idioma de la app
// de cada mitad (A en inglés, B en español) y el modo «completo».
import { answerBankQuestion } from "../../../src/lib/faro/ask2.ts";
import { makeNamer } from "../../../src/lib/faro/defaults.ts";
import { mitadA, mitadB, HOY, KEY } from "./libros.ts";
import { leerCSV, escribirCSV, claveDe } from "../comun/csv.ts";
import { juzgar } from "../comun/claves.ts";
const M = { A: mitadA(), B: mitadB() } as const;
const L = { A: M.A.build(), B: M.B.build() } as any;
const out: Record<string, unknown>[] = [];
for (const r of leerCSV(new URL("./preguntas.csv", import.meta.url))) {
  const m = (M as any)[r.mitad], l = L[r.mitad], lang = m.lang;
  let kind = "error", verdict = "";
  try {
    const res: any = answerBankQuestion(l, KEY, lang, makeNamer(l.structure, lang), r.pregunta, { ledger: l, lang, today: HOY, display: "USD", makeId: () => "q1", now: HOY + "T17:00:00.000Z" }, HOY, undefined, "completo");
    kind = res.kind; verdict = res.verdict ?? "";
    if (res.kind === "ask-back") verdict += " [opciones: " + (res.options ?? []).map((o: any) => o.label ?? o.id).join(" | ") + "]";
  } catch (e: any) { verdict = "ERROR " + e.message; }
  const j = juzgar(claveDe(r.clave), kind, verdict, { sinPeriodo: r.sin_periodo === "true" });
  out.push({ ...r, kind, respuesta: verdict, clase: j.clase, razon: j.razon });
}
escribirCSV(new URL("./corrida.csv", import.meta.url), out);
const c = (k: string, m?: string) => out.filter((o) => o.clase === k && (!m || o.mitad === m)).length;
for (const m of [undefined, "A", "B"]) console.log(m ?? "total", { falso: c("falso", m), acierto: c("acierto", m), aviso: c("aviso-faltante", m), desvio: c("desvio", m), abst: c("abstencion", m), vuelta: c("pregunta-de-vuelta", m), otra: c("otra-pregunta", m) });
