// sonda-convo678.mjs — la pieza A de la ola 678 con hilo vivo:
// una pregunta entera jamás cae en la reparación.
import { fixture, KEY, TODAY } from "./libro-seguimiento.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const ledger = fixture();
const namer = makeNamer(ledger.structure, "es");

function ask(raw, lang, convo) {
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  return answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined, convo ?? undefined);
}

function show(tag, r) {
  if (!r) return console.log(tag, "=> SIN RESPUESTA");
  if (r.kind === "unknown") return console.log(tag, "=> unknown");
  console.log(tag, `=> [${r.family}] ${String(r.verdict).slice(0, 90)}`);
}

const r1 = ask("¿Cuánto gasté en octubre?", "es", null);
show("T1 madre", r1);
const convo = r1 && r1.kind === "answer" ? r1.convo : null;
console.log("marco:", convo ? `${convo.family} · «${convo.question}»` : "sin marco");
show("T2 «¿Qué hice ayer?»", ask("¿Qué hice ayer?", "es", convo));
show("T3 «Y el ano pasado»", ask("Y el ano pasado", "es", convo));
show("T4 «¿Y en total?»", ask("¿Y en total?", "es", convo));
show("T5 «¿Y la renta?»", ask("¿Y la renta?", "es", convo));
show("T6 «en la luna» (fragmento, la reparación vive)", ask("en la luna", "es", convo));
