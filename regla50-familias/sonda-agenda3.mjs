// SONDA AGENDA 3: controles del día con nombre — día vacío, lado
// de cobro, y las ventanas de siempre intactas.
import { fixture, KEY, TODAY } from "./libro-agenda.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
const ask = (lang, raw) => answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), raw, { ...ctx, lang }, TODAY, undefined, undefined, undefined);
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 200));
show("domingo   ", ask("es", "¿qué me toca pagar el domingo?"));
show("viernes-c ", ask("es", "¿qué me toca cobrar el viernes?"));
show("manana    ", ask("es", "¿qué me toca pagar mañana?"));
show("wednesday ", ask("en", "what do I have to pay on Wednesday?"));
show("friday-col", ask("en", "what do I have to collect on Friday?"));
