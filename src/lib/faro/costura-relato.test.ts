import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { answerBankQuestion, classifyBankQuestion } from "./ask2.ts";
import { cabezaOidoCargar, cabezaOidoVota } from "./cabeza-oido.ts";
import { cabezaFormaCargar } from "./cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar } from "./cabeza-familia-segunda.ts";
import { cabezaCiudadanoCargar } from "./cabeza-ciudadano.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { parseRelato } from "./relato.ts";

/* LA COSTURA DEL RELATO (2026-12-29): la pregunta con
 * preludio de contar y la de «qué» a secas no entraban
 * como pregunta — el clasificador no oía la forma, el
 * relato la tomaba por dictado sin monto y su pregunta
 * («¿De cuánto fue?») se quedaba con el turno, aunque la
 * cascada sirve la forma. Tres cercas, un solo paso: el
 * oído del clasificador oye la forma, el relato cede ante
 * ella, la puerta del oído no la mata con su voto, y la
 * puerta de la suma oye el «what did I» inglés. Las
 * cabezas se cargan como las carga la Caja del juez: sin
 * sus pesos, la puerta del oído no vota y una cara del
 * defecto no se ve. */

const leer = (cabeza: string) => JSON.parse(fs.readFileSync(new URL(`../../../public/${cabeza}/pesos.json`, import.meta.url), "utf8"));
cabezaOidoCargar(leer("cabeza-oido"));
cabezaFormaCargar(leer("cabeza-forma"));
cabezaFamiliaSegundaCargar(leer("cabeza-familia-segunda"));
cabezaCiudadanoCargar(leer("cabeza-ciudadano"));

const s = () => libroPrueba();
const ctx = (b: any, lang: "es" | "en"): any => ({ ledger: b, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "cr", now: `${HOY_PRUEBA}T12:00:00.000Z` });
const ask = (q: string, lang: "es" | "en" = "es") => { const b = s(); return answerBankQuestion(b, KEY_PRUEBA, lang, makeNamer(b.structure, lang), q, ctx(b, lang), HOY_PRUEBA) as any; };
const relato = (q: string) => { const b = s(); return parseRelato(b, KEY_PRUEBA, "es", makeNamer(b.structure, "es"), q, HOY_PRUEBA) as any; };

test("el clasificador oye la pregunta con preludio y la de «qué» a secas", () => {
  for (const q of ["cuéntame qué gasté hoy", "qué gasté hoy", "avísame qué gasté hoy", "decime qué gasté hoy", "cuéntame qué ingresó hoy", "tell me what I spent today", "what did I spend today"]) {
    assert.equal(classifyBankQuestion(q).isQuestion, true, q);
  }
  /* y no oye de más: el dictado queda en su puerta, y el
   * recordatorio sin verbo de lo hecho no nace gasto —
   * su puerta es el programa, como en la base */
  assert.equal(classifyBankQuestion("gasté 90 en café").isQuestion, false);
  assert.equal(classifyBankQuestion("mira, pagué 350 en el súper").isQuestion, false);
  assert.notEqual(relato("avísame cuando venza la tarjeta").kind, "drafts");
});

test("el relato cede ante la forma: no pide el monto de una pregunta", () => {
  for (const q of ["cuéntame qué gasté hoy", "qué gasté hoy", "avísame qué gasté hoy", "tell me what I spent today"]) {
    assert.equal(relato(q).kind, "unknown", q);
  }
  /* el dictado con su monto sigue naciendo */
  assert.equal(relato("gasté 90 en café").kind, "drafts");
});

test("la cascada sirve las formas enteras, también con la cabeza del oído votando", () => {
  assert.equal(cabezaOidoVota("cuéntame qué ingresó hoy"), "anotar");
  const r = ask("cuéntame qué ingresó hoy");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /entraron \$1,150 \(1 ingreso\)/);
  assert.equal(ask("cuéntame qué gasté hoy").kind, "answer");
  assert.equal(ask("qué gasté hoy").kind, "answer");
  assert.equal(ask("decime qué gasté hoy").kind, "answer");
  const en = ask("what did I spend today", "en");
  assert.equal(en.kind, "answer");
  assert.match(en.verdict, /you spent \$0 \(0 expenses\)/);
  assert.equal(ask("tell me what I spent today", "en").kind, "answer");
});
