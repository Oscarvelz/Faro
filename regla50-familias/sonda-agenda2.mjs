// SONDA AGENDA 2: qué piscina de recencia elige la línea de
// octubre de la Luz — variantes de la pregunta sellada.
import { fixture, KEY, TODAY } from "./libro-agenda.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
const ask = (raw) => answerBankQuestion(ledger, KEY, "es", makeNamer(ledger.structure, "es"), raw, { ...ctx, lang: "es" }, TODAY, undefined, undefined, undefined);
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 170));
show("sellada  ", ask("¿cuándo fue que pagué la luz la última vez?"));
show("sin-fue  ", ask("¿cuándo pagué la luz la última vez?"));
show("ult-pago ", ask("¿cuándo fue mi último pago de luz?"));
show("la-luz   ", ask("¿cuándo pagué la luz?"));
show("internet ", ask("¿cuándo fue que pagué el internet la última vez?"));
