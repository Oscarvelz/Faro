import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePrograma, parseRelato } from "./relato.ts";
import { makeNamer } from "./defaults.ts";
import { libroPrueba } from "./libro-prueba.ts";

/* LA ESPECIE 24 DEL LIBRO NUEVO: EL «RECUÉRDAME»
 * ASENTADO EN EL PASADO. «recuérdame pagar 300 de
 * despensa el 28» salía del relato como un gasto ya
 * hecho, fechado el 28 del mes pasado y con el preludio
 * por concepto. El recordatorio es de la puerta del
 * programa: el relato cede al abrir el turno con el
 * verbo de recordar, y la puerta programa el acto una
 * sola vez, el próximo día dicho. El dictado llano con
 * su fecha pasada no se mueve. */

const HOY = "2026-12-17";
const prog = (q: string, lang: "es" | "en" = "es") => {
  const s = libroPrueba();
  return parsePrograma(s, "2026-12", lang, makeNamer(s.structure, lang), q, HOY) as any;
};
const rel = (q: string) => {
  const s = libroPrueba();
  return parseRelato(s, "2026-12", "es", makeNamer(s.structure, "es"), q, HOY) as any;
};

test("el «recuérdame» se programa una vez, en su fecha futura", () => {
  const r = prog("recuérdame pagar 300 de despensa el 28");
  assert.equal(r.kind, "schedules");
  assert.equal(r.drafts[0].cadence, "once");
  assert.equal(r.drafts[0].firstDate, "2026-12-28");
  assert.equal(r.drafts[0].amountMinor, 30000);
  const en = prog("remind me to pay 30 for groceries on the 28th", "en");
  assert.equal(en.kind, "schedules");
  assert.equal(en.drafts[0].firstDate, "2026-12-28");
  assert.equal(rel("recuérdame pagar 300 de despensa el 28").kind, "unknown");
});

test("la cadencia dicha manda y el dictado llano no se mueve", () => {
  const m = prog("recuérdame pagar la renta cada mes el 1");
  assert.equal(m.kind, "schedules");
  assert.equal(m.drafts[0].cadence, "monthly");
  const d = rel("gasté 300 en despensa el 28");
  assert.equal(d.kind, "drafts");
  assert.equal(d.drafts[0].date, "2026-11-28");
});
