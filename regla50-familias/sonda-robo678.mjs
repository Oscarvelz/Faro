// sonda-robo678.mjs — el robo de la costura: qué leen relato/programa/orden
// de las preguntas del teléfono de Oscar (ola 678, pieza A).
import { fixture, KEY, TODAY } from "./libro-seguimiento.mjs";
import { classifyBankQuestion } from "../src/lib/faro/ask2.ts";
import { parseRelato, parsePrograma } from "../src/lib/faro/relato.ts";
import { parseOrden } from "../src/lib/faro/orden.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const ledger = fixture();
const namer = makeNamer(ledger.structure, "es");

for (const raw of [
  "¿Qué hice ayer?",
  "Que hice ayer",
  "Y el ano pasado",
  "y el año pasado",
  "¿Cuánto gasté el mes pasado?",
  "Cuanto gaste el mes pasado",
  "gasté 200 en el súper",
  "cambia la renta a 500",
  "¿Cómo voy esta semana?",
  "Como voy esta semana",
]) {
  const cls = classifyBankQuestion(raw);
  let via = "cascada";
  if (!cls.isQuestion) {
    const rr = parseRelato(ledger, KEY, "es", namer, raw, TODAY);
    if (rr.kind !== "unknown") via = `RELATO kind=${rr.kind}`;
    else {
      const pr = parsePrograma(ledger, KEY, "es", namer, raw, TODAY);
      if (pr.kind !== "unknown") via = `PROGRAMA kind=${pr.kind}`;
      else {
        const orr = parseOrden(ledger, KEY, "es", namer, raw, TODAY);
        via = orr.kind !== "unknown" ? `ORDEN kind=${orr.kind}` : "cascada (todo unknown)";
      }
    }
  }
  console.log(JSON.stringify(raw), "=> isQuestion:", cls.isQuestion, "|", via);
}
