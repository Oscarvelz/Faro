// Sonda 679: replica el conteo del encargo 4 y lista las frases de META
// VERDADERA que hoy cuentan MAL, para aislar las que movió la ola.
import { readFileSync } from "node:fs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import { addLent } from "../src/lib/faro/debts.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

const KEY = "2026-10", TODAY = "2026-10-22";
function line(partial) {
  return { seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial };
}
function libroPares() {
  let l = createInitial("es", "oscuro");
  for (const mk of ["2026-08", "2026-09", KEY]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", recurring: true, bookedOn: `${mk}-01`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `gas-${mk}`, kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: `${mk}-15`, monthKey: mk }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `int-${mk}`, kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: `${mk}-28`, monthKey: mk, nextDue: mk === KEY ? "2026-10-28" : "", recurring: true }),
      line({ id: `rem-${mk}`, kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: `${mk}-10`, monthKey: mk, to: "mama" }),
    ] };
  }
  l.months[KEY].lines.push(line({ id: "sup-x", kind: "expense-fixed", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14" }));
  l = addRemitPerson(l, "Mamá", "mama").state;
  l = addLent(l, { id: "len-1", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  return l;
}
function parseCsv(text) {
  const rows = []; let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) { if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); field = ""; rows.push(row); row = []; }
    else if (ch !== "\r") field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}
const book = libroPares();
const rows = parseCsv(readFileSync(new URL("../src/lib/faro/pares-encargo4.csv", import.meta.url), "utf8")).slice(1).filter((r) => r.length >= 5);
let malMeta = 0, bienTotal = 0, malTotal = 0, sinTotal = 0;
for (const [, frontera, idioma, familia, frase] of rows) {
  const lang = idioma.startsWith("ing") ? "en" : "es";
  const verdadera = frontera.split("/")[0];
  const ctx = { ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` };
  const res = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), frase, ctx, TODAY);
  const got = res.kind === "answer" || res.kind === "ask-back" || res.kind === "need-amount" ? res.family : null;
  if (got === familia) bienTotal++; else if (got === null) sinTotal++; else malTotal++;
  if (familia === verdadera && familia === "meta" && got !== null && got !== familia) {
    malMeta++;
    console.log(`MAL meta → ${got} [${lang}]: ${frase}`);
  }
  const lado = familia === verdadera ? "verdadera" : "vecina";
  if (lado === "vecina" && got !== familia && /(in (january|february|march|april|may|june|july|august|september|october|november|december)|year end|get there|make it|get met|land|complete)/i.test(frase)) {
    console.log(`VECINA ${got === null ? "SIN" : "MAL→" + got} esp:${familia} [${lang}]: ${frase}`);
  }
}
console.log(`TOTAL: bien ${bienTotal} · mal ${malTotal} · sin ${sinTotal} · mal-meta-verdadera ${malMeta}`);
