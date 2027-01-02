// @ts-nocheck
/* EL TERCER CORTE SUCESOR (declaración del 2026-12-24):
 * la falta tras soltar el borrador con su marca; la cerca
 * que exige operación y entidad y el agregado que se
 * abstiene ante la persona nombrada; la lápida en inglés;
 * los gemelos calientes (las tres paráfrasis nombradas y
 * la pregunta por el acto anterior); el frío sin cambios;
 * y las especies del libro de conversaciones (la
 * corrección con decimales, el «sí» que solo contesta el
 * acto que lo espera, la pregunta partida con su mes, y
 * el acto que la tarjeta tomó entrando en la sesión). */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { aplicarTurno, alPreguntar, registrarActoDeTarjeta, sesionVacia, type SesionHilo } from "./libreta.ts";

function cadena(turnos: { t: string; lang?: "es" | "en"; salto?: number }[]) {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  let s: SesionHilo = sesionVacia();
  let minuto = 0;
  const out: string[] = [];
  for (const turno of turnos) {
    minuto += turno.salto ?? 1;
    const ahora = `2026-11-28T12:${String(minuto % 60).padStart(2, "0")}:00.000Z`;
    const lang = turno.lang ?? "es";
    s = alPreguntar(s, ahora);
    const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: ahora };
    const r = answerBankQuestion(state, KEY_PRUEBA, lang, names, turno.t, ctx as any, HOY_PRUEBA, undefined, undefined, undefined, undefined, undefined, undefined, s);
    out.push(r.kind === "answer" ? r.verdict : `(${r.kind})`);
    s = aplicarTurno(s, turno.t, ahora, { respondido: r.kind === "answer" });
  }
  return out;
}
function cadenaFiel(turnos: { t: string; lang?: "es" | "en" }[]) {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  let s: SesionHilo = sesionVacia();
  let frame: any = null; let convo: any = null;
  let minuto = 0;
  const out: string[] = [];
  for (const turno of turnos) {
    minuto += 1;
    const ahora = `2026-11-28T12:${String(minuto % 60).padStart(2, "0")}:00.000Z`;
    const lang = turno.lang ?? "es";
    s = alPreguntar(s, ahora);
    const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: ahora };
    const fu = answerFollowUp(state, KEY_PRUEBA, lang, names, turno.t, ctx as any, HOY_PRUEBA, frame, undefined, []);
    const r = fu ?? answerBankQuestion(state, KEY_PRUEBA, lang, names, turno.t, ctx as any, HOY_PRUEBA, undefined, undefined, [], convo, frame, undefined, s);
    out.push(r.kind === "answer" ? r.verdict : `(${r.kind})`);
    frame = r.frame ?? null;
    convo = fu ? convoAfterFollowUp(state, KEY_PRUEBA, names, convo, turno.t, HOY_PRUEBA, r) : (r.convo ?? null);
    s = aplicarTurno(s, turno.t, ahora, { respondido: r.kind === "answer" });
  }
  return out;
}
function frio(p: string, lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: "2026-11-28T12:00:00.000Z" };
  const r = answerBankQuestion(state, KEY_PRUEBA, lang, names, p, ctx as any, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : `(${r.kind})`;
}

/* CLASE 1 */
test("clase 1: tras el «no», la pregunta por el acto recibe la falta con su marca, no el total del libro", () => {
  const r = cadena([{ t: "le preste a mi tio 250" }, { t: "no" }, { t: "cuanto le preste a mi tio" }]);
  assert.match(r[2], /no se asentó; lo soltaste con el «no»/);
  assert.ok(!/\$800/.test(r[2]), r[2]);
  const en = cadena([{ t: "i lent my uncle 250", lang: "en" }, { t: "no", lang: "en" }, { t: "how much did i lend my uncle", lang: "en" }]);
  assert.match(en[2], /that was not recorded; you let it go/);
});
test("clase 1: el borrador que muere sin asentar deja su marca", () => {
  const r = cadena([{ t: "le preste a mi tio 250" }, { t: "gaste 90 en comida" }, { t: "si" }, { t: "cuanto le preste a mi tio" }]);
  assert.match(r[3], /quedó sin asentar; el hilo siguió con otro dictado/);
});
test("clase 1: tras el cierre por edad, la pregunta tardía recibe la falta, no el agregado", () => {
  const r = cadena([{ t: "le preste a mi hermana 400" }, { t: "si" }, { t: "cuanto gaste este mes", salto: 31 }, { t: "cuanto le preste a mi hermana" }]);
  assert.match(r[3], /quedó fuera de la sesión/);
  assert.ok(!/\$800/.test(r[3]), r[3]);
});
test("clase 1, ojo 1: la pregunta del libro tras la suelta la sigue sirviendo el libro", () => {
  const r = cadena([{ t: "le preste a mi tio 250" }, { t: "no" }, { t: "cuanto gaste este mes" }]);
  assert.match(r[2], /En este mes gastaste \$2,649\.44 y C\$18,312\.15/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188)
});

/* CLASE 2 */
test("clase 2: mandar no es prestar — la pregunta por el envío no se sirve del préstamo", () => {
  const r = cadena([{ t: "le preste a marta 260" }, { t: "si" }, { t: "cuanto le mande a marta" }]);
  assert.ok(!/Del préstamo a marta: fueron/.test(r[2]), r[2]);
  assert.ok(!/\$260/.test(r[2]), r[2]);
});
test("clase 2: el agregado se abstiene ante la persona nombrada y sirve su cifra", () => {
  assert.equal(frio("cuanto le preste a carlos"), "A Carlos le prestaste y te debe $300.");
  assert.equal(frio("how much did i lend carlos", "en"), "You lent Carlos and they owe you $300.");
  assert.match(frio("cuanto he prestado"), /^Has prestado \$800 en total/);
});
test("clase 2, ojo 2: con la operación ambigua y el acto único, la servida legítima vive", () => {
  const r = cadena([{ t: "le preste a mi tio 250" }, { t: "si" }, { t: "cuanto fue lo de mi tio" }]);
  assert.match(r[2], /fueron \$250/);
});

/* CLASE 3 */
test("clase 3: la lápida sirve en inglés como en español, con el hueco de 30 exactos", () => {
  const en = cadena([{ t: "i lent my sister 400", lang: "en" }, { t: "yes", lang: "en" }, { t: "how much did i lend my sister", lang: "en", salto: 30 }]);
  assert.match(en[2], /that fell out of the session/);
  const es = cadena([{ t: "le preste a mi hermana 400" }, { t: "si" }, { t: "cuanto le preste a mi hermana", salto: 30 }]);
  assert.match(es[2], /quedó fuera de la sesión/);
});

/* CLASE 4 */
test("clase 4a: las tres paráfrasis nombradas nacen como dictado y su seguimiento se sirve", () => {
  /* ENMIENDA DE LA CURA DE LOS «SÍ» (2026-12-28): las
   * tres paráfrasis siguen naciendo como dictado — su
   * seguimiento se sirve de la pila — pero la libreta ya
   * no sirve su confirmación en el primer turno: no
   * escribía el libro. El «sí» recibe la falta verdadera. */
  const radio = cadena([{ t: "el radio se fue en 135" }, { t: "si" }, { t: "cuanto fue eso" }]);
  assert.doesNotMatch(radio[0], /¿Lo asiento\?/);
  assert.match(radio[1], /no quedó asentado/);
  assert.match(radio[2], /fueron \$135/);
  const ivo = cadena([{ t: "ivo me quedo debiendo 280" }, { t: "si" }, { t: "cuanto me quedo debiendo ivo" }]);
  assert.doesNotMatch(ivo[0], /¿Lo asiento\?/);
  assert.match(ivo[1], /Del préstamo a ivo: eso no quedó asentado/);
  assert.match(ivo[2], /fueron \$280/);
  const sup = cadena([{ t: "fueron 55 del super" }, { t: "si" }, { t: "cuanto fue eso" }]);
  assert.doesNotMatch(sup[0], /¿Lo asiento\?/);
  assert.match(sup[1], /no quedó asentado/);
  assert.match(sup[2], /fueron \$55/);
});
test("clase 4b: la pregunta por el acto anterior no recibe el más reciente", () => {
  const base = [{ t: "le preste a mi tio 250" }, { t: "si" }, { t: "gaste 90 en comida" }, { t: "si" }];
  assert.match(cadena([...base, { t: "cuanto fue el anterior" }])[4], /Del préstamo a tu tio: fueron \$250/);
  assert.match(cadena([...base, { t: "cuanto fue el otro" }])[4], /fueron \$250/);
  assert.match(cadena([...base, { t: "cuanto fue el primero" }])[4], /fueron \$250/);
  const en = cadena([{ t: "i lent my uncle 250", lang: "en" }, { t: "yes", lang: "en" }, { t: "i spent 90 on food", lang: "en" }, { t: "yes", lang: "en" }, { t: "how much was the previous one", lang: "en" }]);
  assert.match(en[4], /it was \$250/);
});

/* CLASE 5: el frío no se mueve */
test("clase 5: las dos formas frías nombradas sirven exactamente lo de la base", () => {
  assert.equal(frio("cuanto me falta por devolver"), "Faltan por devolver $300 de los $800 que has prestado; te han devuelto $500.");
  assert.equal(frio("cuanto he prestado"), "Has prestado $800 en total: te han devuelto $500 y te quedan $300 por cobrar.");
});

/* CLASE 6 */
test("clase 6: corregir lo recién asentado corrige, también con decimales", () => {
  const r = cadena([{ t: "gaste 14 en comida" }, { t: "si" }, { t: "no, fueron 14.5" }, { t: "cuanto gaste en comida" }]);
  assert.match(r[2], /fueron \$14\.5/);
  assert.match(r[3], /fueron \$14\.5/);
});
test("clase 6: el «sí» tras una pregunta ajena respondida no asienta el acto que ya no lo espera", () => {
  const r = cadena([{ t: "le preste a mi tio 250" }, { t: "cuanto gaste este mes" }, { t: "si" }, { t: "cuanto le preste a mi tio" }]);
  assert.equal(r[2], "(unknown)");
  assert.match(r[3], /la confirmación caducó/);
  /* ENMIENDA DE LA CURA DE LOS «SÍ» (2026-12-28): el
   * «sí» directo ya no sirve el «asentado» falso de la
   * libreta — no escribía el libro — sino la falta
   * verdadera; la mitad de la caducidad, arriba, no se
   * mueve. */
  const directo = cadena([{ t: "le preste a mi tio 250" }, { t: "si" }]);
  assert.match(directo[1], /eso no quedó asentado/);
  const sobreEl = cadena([{ t: "le preste a mi tio 250" }, { t: "cuanto le preste a mi tio" }, { t: "si" }]);
  assert.match(sobreEl[2], /eso no quedó asentado/);
});
test("clase 6: la pregunta partida guarda su mes dado al llegar la cola", () => {
  const r = cadenaFiel([{ t: "cuanto gaste en comida el mes" }, { t: "pasado" }]);
  assert.match(r[1], /En el mes pasado gastaste \$80 en Comida/);
  const entera = cadenaFiel([{ t: "cuanto gaste el mes pasado" }, { t: "en comida" }]);
  assert.match(entera[1], /en el mes pasado, solo en Comida/);
});
test("clase 6: el acto que la tarjeta tomó entra en la sesión, sin armar la confirmación de la libreta", () => {
  let s = sesionVacia();
  s = registrarActoDeTarjeta(s, "le preste a mi tio 250", "2026-11-28T12:01:00.000Z");
  assert.equal(s.actos.length, 1);
  assert.equal(s.borrador, null);
  assert.equal(s.esperaConfirmacion, false);
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: "2026-11-28T12:02:00.000Z" };
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto le preste a mi tio", ctx as any, HOY_PRUEBA, undefined, undefined, undefined, undefined, undefined, undefined, s);
  assert.equal(r.kind, "answer");
  assert.match((r as any).verdict, /fueron \$250/);
});
