import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libroPresupuesto from "./libro-presupuesto.mjs";
import * as libroPromedio from "./libro-promedio.mjs";
import * as libroRespaldo from "./libro-respaldo.mjs";
function ask(libro, lang, raw) {
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family + " [" + r.kind + "]" : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 130) : "");
}
ask(libroPresupuesto, "es", "¿cuánto gasto al mes en el súper normalmente?");
ask(libroPresupuesto, "en", "how much do I usually spend a month on groceries?");
ask(libroPromedio, "es", "de mi sueldo, ¿cuánto se lo come el alquiler?");
ask(libroPromedio, "en", "of my paycheck, how much does rent eat up?");
ask(libroPromedio, "es", "la casa cuanto me sale al mes");
ask(libroPromedio, "en", "how much does the house run me a month");
ask(libroRespaldo, "es", "normalmente cuánto se me va en un mes");
ask(libroRespaldo, "en", "how much normally goes out in a month");
console.log("--- controles ---");
ask(libroPromedio, "es", "¿Cuánto gano normalmente?");
ask(libroPromedio, "en", "how much do I normally earn?");
ask(libroRespaldo, "es", "¿Cuánto gasto al mes?");
ask(libroPromedio, "es", "¿Cuánto me cuesta el súper al mes?");
ask(libroPromedio, "es", "¿qué porcentaje de mi sueldo se va en el alquiler?");
ask(libroPromedio, "es", "¿cuánto cuesta el alquiler de un cuarto en Miami?");
ask(libroPromedio, "en", "how much does a house cost in Miami?");
