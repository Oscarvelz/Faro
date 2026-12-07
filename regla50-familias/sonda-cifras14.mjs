// sonda-cifras14 — las 15 selladas de gustos contra el motor vivo (686).
import { fixture, KEY, TODAY } from "./libro-gustos.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync(new URL("../../examen-sellado-recibido/salida/examen-sellado-gustos.json", import.meta.url), "utf8"));
const ledger = fixture();
const namer = makeNamer(ledger.structure, "es");
let n = 0;
const mk = () => "sonda" + (++n);
for (const e of bank) {
  for (const lang of ["es", "en"]) {
    const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: mk, now: Date.now() };
    const r = answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), e[lang], ctx, TODAY, undefined, undefined, undefined);
    const out = !r ? "SIN RESPUESTA" : r.kind === "unknown" ? "[unknown]" : `[${r.family}] ${r.verdict ?? ""}`;
    console.log(`${e.id} ${lang}: ${out}`);
  }
}
