// SONDA CONTRAFACTUAL 2: aislar qué rompe el filtro en la forma
// sellada — ¿la palabra «ahorro», el «ir», o el orden invertido?
import { fixture, KEY, TODAY } from "./libro-contrafactual.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
const ask = (raw) => answerBankQuestion(ledger, KEY, "es", makeNamer(ledger.structure, "es"), raw, { ...ctx, lang: "es" }, TODAY, undefined, undefined, undefined);
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 150));
show("sellada    ", ask("cuánto me ahorro al año si dejo de ir al súper?"));
show("sin-ahorro ", ask("cuánto junto al año si dejo de ir al súper?"));
show("con-gastar ", ask("cuánto me ahorro al año si dejo de gastar en el súper?"));
show("orden-CF05 ", ask("si dejo de ir al súper, ¿cuánto me ahorro al año?"));
show("CF-05      ", ask("Si dejo de gastar en el súper, ¿cuánto junto al mes?"));
show("ir-junto   ", ask("si dejo de ir al súper, ¿cuánto junto al año?"));
