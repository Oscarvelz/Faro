import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { answerBankQuestion, classifyBankQuestion } from "./ask2.ts";
import { cabezaOidoCargar } from "./cabeza-oido.ts";
import { cabezaFormaCargar } from "./cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar } from "./cabeza-familia-segunda.ts";
import { cabezaCiudadanoCargar } from "./cabeza-ciudadano.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { passiveRecordFromCopy, withPassiveRecord } from "./exit.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { stampLine } from "./sign.ts";
import type { Line } from "./types.ts";

/* EL RESTO DECLARADO DEL HILO T1 (2026-12-29): las tres
 * filas del otro libro que caían en silencio con la cabeza
 * del oído cargada (T8-0028, T8-0029, T8-0043) y el período
 * que la pareja de nombres le daba vuelta a todo el motor
 * (T2-0026). Las cabezas se cargan como las carga la Caja
 * del juez: sin sus pesos, la puerta del oído no vota y el
 * defecto de T8 no se ve — por eso la batería de las
 * especies, sin cargarlas, lo daba por servido. */

const leer = (cabeza: string) => JSON.parse(fs.readFileSync(new URL(`../../../public/${cabeza}/pesos.json`, import.meta.url), "utf8"));
cabezaOidoCargar(leer("cabeza-oido"));
cabezaFormaCargar(leer("cabeza-forma"));
cabezaFamiliaSegundaCargar(leer("cabeza-familia-segunda"));
cabezaCiudadanoCargar(leer("cabeza-ciudadano"));

function libroConRegistro(owner: string, lang: "es" | "en") {
  const copia = createInitial(lang, "oscuro");
  const mk = (over: Partial<Line>): Line => ({
    id: `p-${Math.random()}`, monthKey: "2026-09", currency: "USD", active: true, bookedOn: "2026-09-07",
    subId: "", kind: "expense-fixed", amountMinor: 0, concept: "", categoryId: "", ...over,
  } as Line);
  copia.months["2026-09"] = { lines: [mk({ concept: "Luz", amountMinor: 4000 }), mk({ concept: "Despensa", amountMinor: 6000 })] };
  const rec = passiveRecordFromCopy(copia, owner, lang, "2026-10-02T12:00:00.000Z", "reg-resto");
  assert.ok(rec);
  return withPassiveRecord(libroPrueba(), rec);
}
const ctx = (s: any, lang: "es" | "en"): any => ({ ledger: s, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "hr", now: `${HOY_PRUEBA}T12:00:00.000Z` });
const ask = (q: string, s: any, lang: "es" | "en" = "es") => answerBankQuestion(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), q, ctx(s, lang), HOY_PRUEBA) as any;

test("T8-0028 y T8-0029 · el dictado con destino se declara, con la cabeza del oído cargada", () => {
  const s = libroConRegistro("Irene", "es");
  assert.match(ask("quiero anotar esto en el otro libro", s).verdict, /El libro no se cambia desde el Asesor/);
  assert.match(ask("ponlo en el otro libro", s).verdict, /El libro no se cambia desde el Asesor/);
  assert.equal(classifyBankQuestion("gasté 90 en café, ponlo en el otro libro").isQuestion, true);
  const r = ask("gasté 90 en café, ponlo en el otro libro", s);
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /El libro no se cambia desde el Asesor/);
});

test("T8-0043 · la suma con el libro de Omar, nombrando el libro propio en inglés", () => {
  const s = libroConRegistro("Omar", "en");
  const r = ask("add up my book and Omar's in September", s, "en");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /In September 2026: this book, \$2,768\.43, and Omar's book, \$100; across both, \$2,868\.43/);
  assert.match(ask("add up this book and Omar's in September", s, "en").verdict, /across both, \$2,868\.43/);
});

function libroFirmadoOctubre() {
  const s = libroPrueba();
  const mk = (over: Partial<Line>): Line => ({
    id: `f-${Math.random()}`, monthKey: "2026-10", currency: "USD", active: true, bookedOn: "2026-10-05",
    subId: "", kind: "expense-variable", amountMinor: 0, concept: "", categoryId: "", ...over,
  } as Line);
  const tomas = stampLine(mk({ concept: "Gasolina", amountMinor: 7000, bookedOn: "2026-10-05" }), { id: "cuenta-otro", name: "Tomás" });
  const juliaG = stampLine(mk({ concept: "Gasolina", amountMinor: 3000, bookedOn: "2026-10-06" }), { id: "cuenta-duena", name: "Julia" });
  const juliaS = stampLine(mk({ concept: "Salario", amountMinor: 50000, kind: "income-variable", bookedOn: "2026-10-03" }), { id: "cuenta-duena", name: "Julia" });
  (s.months["2026-10"] ??= { lines: [] }).lines.push(tomas, juliaG, juliaS);
  return s;
}

test("T2-0026 · la pareja de nombres no le da vuelta el período", () => {
  const s = libroFirmadoOctubre();
  const r = ask("¿cuánto hemos gastado Tomás y yo el mes pasado?", s);
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /Entre los dos gastaron \$100 en el mes pasado: Tomás \$70 y tú \$30/);
  assert.doesNotMatch(r.verdict, /este mes/);
  const r2 = ask("¿cuánto hemos gastado Tomás y María el mes pasado?", s);
  assert.match(r2.verdict, /en el mes pasado/);
  assert.doesNotMatch(r2.verdict, /en este mes/);
});
