import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-regla.mjs";
const ledger = libro.fixture();
const ctx = { ledger, lang: "es", today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
const r = answerBankQuestion(ledger, libro.KEY, "es", makeNamer(ledger.structure, "es"), "cómo voy con el cincuenta treinta veinte", ctx, libro.TODAY, undefined, undefined, undefined);
console.log(r.verdict);
