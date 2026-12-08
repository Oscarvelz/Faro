// SONDA CONTRAFACTUAL 3: la mitad inglesa — ¿qué palabra nombra
// al ciudadano del súper en inglés, y quién gana con «save»?
import { fixture, KEY, TODAY } from "./libro-contrafactual.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "en", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
const ask = (raw) => answerBankQuestion(ledger, KEY, "en", makeNamer(ledger.structure, "en"), raw, { ...ctx, lang: "en" }, TODAY, undefined, undefined, undefined);
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 130));
show("supermarket", ask("how much would I save in a year if I stopped going to the supermarket?"));
show("groceries  ", ask("how much would I save in a year if I stopped going to the groceries?"));
show("keep/superm", ask("how much would I keep in a year if I stopped going to the supermarket?"));
show("stop-spend ", ask("if I stopped spending at the supermarket, how much would I save in a year?"));
show("CF05-en    ", ask("If I stopped spending on groceries, how much would I keep a month?"));
