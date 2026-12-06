// adjudicar-cifras.mjs — lee las caídas «faltan cifras» de la corrida
// sellada y reproduce el veredicto (el motor es determinista: la misma
// pregunta sobre el mismo libro da el mismo veredicto que vio el
// corredor) para clasificar cada caída: ¿era solo el formato de miles
// (el examinador fijó $1500.00 y el motor escribe $1,500.00) o falta
// la cifra de verdad? No puntúa de nuevo: clasifica el registro.
import { readFileSync } from "node:fs";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";

const fam = process.argv[2];
const rutaBanco = process.argv[3];
const rutaLog = process.argv[4];
const libro = await import(`./libro-${fam}.mjs`);
const banco = JSON.parse(readFileSync(rutaBanco, "utf8"));
const log = readFileSync(rutaLog, "utf8");

const caidasCifras = new Set();
for (const line of log.split("\n")) {
  const m = line.match(/CAE (\S+) \[.*faltan cifras/);
  if (m) caidasCifras.add(m[1]);
}
if (!caidasCifras.size) { console.log(`${fam}: sin caídas de cifras`); process.exit(0); }

const ledger = libro.fixture();
const ctx = { ledger, lang: "es", today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
const LEARNED = libro.LEARNED ?? undefined;
function ask(lang, raw) {
  return answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, { ...ctx, lang }, libro.TODAY, undefined, undefined, LEARNED);
}
function turno(st, lang, raw) {
  const names = makeNamer(ledger.structure, lang);
  const c = { ...ctx, lang };
  const fu = answerFollowUp(ledger, libro.KEY, lang, names, raw, c, libro.TODAY, st.frame, "completo");
  const r = fu ?? answerBankQuestion(ledger, libro.KEY, lang, names, raw, c, libro.TODAY, undefined, "completo", LEARNED, st.convo, st.frame);
  if (r.kind === "answer") {
    st.frame = r.frame ?? null;
    st.convo = fu ? convoAfterFollowUp(ledger, libro.KEY, names, st.convo, raw, libro.TODAY, r) : (r.convo ?? null);
  }
  return r;
}

for (const e of banco) {
  if (!caidasCifras.has(e.id)) continue;
  const esp = e.esperada;
  if (esp.tipo === "abstencion") continue;
  const detalle = [];
  let soloFormato = true;
  for (const lang of ["es", "en"]) {
    let r;
    if (e.previa || e.intermedia) {
      const st = { frame: null, convo: null };
      if (e.previa) turno(st, lang, e.previa[lang]);
      if (e.intermedia) turno(st, lang, e.intermedia[lang]);
      r = turno(st, lang, e[lang]);
    } else r = ask(lang, e[lang]);
    const cifrasEsp = Array.isArray(esp.cifras) ? esp.cifras : (esp.cifras?.[lang] ?? []);
    const verdict = r.verdict ?? "";
    const sinComas = verdict.replace(/,/g, "");
    const faltanReal = cifrasEsp.filter((cf) => !sinComas.includes(cf.replace(/,/g, "")));
    const faltanCrudo = cifrasEsp.filter((cf) => !verdict.includes(cf));
    if (r.family !== esp.familia && !(r.kind === "answer" || r.kind === "ask-back" || r.kind === "need-amount")) soloFormato = false;
    if (faltanReal.length) soloFormato = false;
    if (faltanCrudo.length && !faltanReal.length) detalle.push(`${lang}: solo comas (${faltanCrudo.join(", ")})`);
    else if (faltanReal.length) detalle.push(`${lang}: faltan de verdad ${faltanReal.join(", ")}`);
    else detalle.push(`${lang}: cifras completas (otra fue la caída)`);
  }
  console.log(`${e.id}: ${soloFormato ? "SOLO-FORMATO" : "REAL"} — ${detalle.join(" · ")}`);
}
