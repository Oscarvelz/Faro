import { fixture, KEY, TODAY } from "./libro-seguimiento.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const namer = makeNamer(ledger.structure, "es");
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
const r = answerBankQuestion(ledger, KEY, "es", namer, "¿Será que me quedo pobre a fin de ano?", ctx, TODAY, undefined, undefined, undefined);
console.log(JSON.stringify(r, null, 1).slice(0, 900));
