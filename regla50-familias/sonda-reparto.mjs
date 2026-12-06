import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-reparto.mjs";
const ledger = libro.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family + " [" + r.kind + "]" : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 120) : "");
}
// la lista con «pa» y la sobra nombrada
ask("es", "de 300: 100 pa mi mama, 100 pa Carlos y lo demas pa mi");
ask("en", "out of 300: 100 for my mom, 100 for Carlos and the rest for me");
ask("es", "de 200: 80 para mi mama, 70 para Alvin y el resto para mi");
ask("en", "out of 200: 80 for mom, 70 for Alvin and what's left for me");
// el dar declarativo
ask("es", "son 400, le doy 150 a mi mama y 150 a Carlos");
ask("en", "it's 400, I'm giving 150 to my mom and 150 to Carlos");
ask("es", "de los 300, 100 a mi mama y 100 a Carlos");
ask("en", "of the 300: 100 to mom and 100 to Carlos");
// la forma 1 inglesa con «to»
ask("en", "Split 200: 80 to Carlos, 70 to mom and 50 for me");
ask("es", "Reparte 200: 80 a Carlos, 70 a mama y 50 para mi");
// el «parte» de partir
ask("es", "parte 90 entre Alvin y yo");
ask("es", "parte 90 entre mi mama, Carlos y yo");
ask("en", "split 90 between Alvin and me");
// el nombre que el libro no conoce
ask("es", "reparte 80 entre Rosa y yo");
ask("en", "split 80 between Rosa and me");
ask("es", "de 100: 50 pa Rosa y 50 pa mi");
// controles
ask("es", "reparte 90 entre mi mama, Carlos y yo");
ask("en", "split 90 between mom, Carlos and me");
ask("es", "¿cuánto me toca a mí del súper que pagamos entre dos?");
ask("en", "what's my share of the groceries we split?");
ask("es", "dividí 120 entre 4");
ask("en", "divide 120 by 4");
ask("es", "mándale ya los 50 a mi mamá");
ask("en", "send the 50 to my mom right now");
