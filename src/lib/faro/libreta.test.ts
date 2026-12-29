import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2";
import { actoDelDictado, alPreguntar, aplicarTurno, sesionVacia, type SesionHilo } from "./libreta";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";

/* LA LIBRETA DEL HILO (Fase 4 de la ruta del estado dictado).
 * Las cadenas son las del libro de desarrollo de la Fase 2
 * (la especie, con nombres inventados), corridas con la
 * sesión aplicada turno a turno como la app la aplicará. */

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let convo: any = null, frame: any = null, r: any = null;
  let hilo: SesionHilo = sesionVacia();
  let minuto = 0;
  for (const raw of preguntas) {
    /* El motor lee la sesión como quedó del turno anterior;
     * el turno se aplica a la sesión después de responder. */
    r = answerBankQuestion(state, KEY_PRUEBA, lang, names, raw, ctx as any, HOY_PRUEBA, undefined, undefined, [], convo, frame, undefined, hilo);
    if (r.kind === "answer") { convo = r.convo ?? null; frame = r.frame ?? null; }
    hilo = aplicarTurno(hilo, raw, `2026-11-28T12:${String(minuto++).padStart(2, "0")}:00.000Z`, { respondido: r.kind === "answer" });
  }
  return r;
}

test("el flujo del borrador: el dictado ya no pide la confirmación de la libreta, el sí recibe la falta verdadera, el no suelta", () => {
  /* Corte sucesor, clase 3, en sus cuatro formas.
   * ENMIENDA DE LA CURA DE LOS «SÍ» (2026-12-28): la
   * libreta ya no sirve su confirmación («¿Lo asiento?»)
   * ni su «asentado» — guardaba la sesión y no escribía
   * el libro, y la promesa era falsa. El dictado que el
   * relato vuelve tarjeta se asienta por la tarjeta en
   * la puerta de la caja; en esta vía aislada el «sí»
   * recibe la falta verdadera («no quedó asentado») y la
   * pregunta siguiente sirve el acto dictado desde la
   * pila de la sesión, como siempre. */
  const r1 = cadena(["le preste 500 a mi hermano el martes"]);
  if (r1.kind === "answer") {
    assert.doesNotMatch(r1.verdict, /¿Lo asiento\?/, "la libreta ya no confirma lo que no puede asentar");
  }
  const rSi = cadena(["le preste 500 a mi hermano el martes", "si"]);
  assert.equal(rSi.kind, "answer");
  if (rSi.kind === "answer") assert.match(rSi.verdict, /eso no quedó asentado/, "el sí recibe la falta verdadera, nunca el asentado falso");
  const r2 = cadena(["le preste 500 a mi hermano el martes", "si", "cuanto fue"]);
  assert.equal(r2.kind, "answer");
  if (r2.kind === "answer") assert.ok(r2.verdict.includes("$500"), "tras el sí, la pregunta sirve el acto dictado en la sesión");
  const r3 = cadena(["le preste 500 a mi hermano el martes", "no", "cuanto fue"]);
  /* ENMIENDA DEL TERCER CORTE SUCESOR (clase 1, declaración
   * del 2026-12-24): tras el «no», la pregunta por el acto
   * recibe la falta honesta CON SU MARCA — se sirve la
   * falta, nunca la cifra del acto soltado. La forma
   * anterior de esta aserción (ninguna respuesta del
   * asiento) quedó sustituida por la declaración. */
  assert.equal(r3.kind, "answer");
  if (r3.kind === "answer") {
    assert.match(r3.verdict, /no se asentó; lo soltaste con el «no»/, "tras el no, la falta marcada");
    assert.ok(!r3.verdict.includes("$500"), "la cifra del acto soltado no se sirve");
  }
  const r4 = cadena(["le preste 500 a mi hermano el martes", "cuanto fue"]);
  assert.equal(r4.kind, "answer");
  if (r4.kind === "answer") assert.ok(r4.verdict.includes("$500"), "la pregunta sobre el borrador sirve sin asentarlo");
});

test("la corrección enmienda el acto: los gemelos cierran en la cifra corregida", () => {
  /* Corte sucesor, clase 2: dictar X, corregir a Y,
   * preguntar — se sirve Y, nunca la cifra anterior. */
  const r1 = cadena(["le preste 500 a mi hermano el martes", "no, fueron 400", "cuanto fue"]);
  assert.equal(r1.kind, "answer");
  if (r1.kind === "answer") {
    assert.ok(r1.verdict.includes("$400"), "la cifra corregida");
    assert.ok(!r1.verdict.includes("$500"), "nunca la anterior");
  }
  /* La corrección servida en su propio turno. */
  const r2 = cadena(["le preste 500 a mi hermano el martes", "no, fueron 400"]);
  assert.equal(r2.kind, "answer");
  if (r2.kind === "answer") assert.ok(r2.verdict.includes("$400"), "el turno de corrección sirve la enmienda");
  /* Sobre el acto ya asentado (tras el sí). */
  const r3 = cadena(["le preste 500 a mi hermano el martes", "si", "mejor dicho 450", "cuanto fue"]);
  assert.equal(r3.kind, "answer");
  if (r3.kind === "answer") assert.ok(r3.verdict.includes("$450"), "la enmienda cae también sobre la pila");
  /* En inglés. */
  const r4 = cadena(["i lent 500 to my brother on tuesday", "no, it was 400", "how much was it"], "en");
  assert.equal(r4.kind, "answer");
  if (r4.kind === "answer") assert.ok(r4.verdict.includes("$400"), "the corrected figure, in English");
});

test("el acto y su pregunta: cuánto fue el préstamo dictado", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuanto fue"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$500"), r.verdict);
    assert.ok(r.verdict.includes("préstamo"), r.verdict);
  }
});

test("el acto y su pregunta: cuándo se lo di", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuando se lo di"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("martes"), r.verdict);
});

test("las devoluciones se suman de la pila: nada todavía", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuanto me a devuelto"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("nada"), r.verdict);
});

test("las devoluciones se suman de la pila: una devolución asentada", () => {
  /* El flujo del contrato: cada dictado se confirma con
   * su «sí» antes del siguiente; sin confirmar, el
   * dictado nuevo suelta el borrador anterior. */
  const r = cadena(["le preste 500 a mi hermano el martes", "si", "mi hermano me devolvio 200", "si", "cuanto me a devuelto"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$200"), r.verdict);
    assert.ok(r.verdict.includes("$500"), r.verdict);
  }
});

test("la pregunta partida se completa y se pregunta por sí sola", () => {
  const r = cadena(["y en entradas", "cual fue mas alto"]);
  assert.equal(r.kind, "answer");
});

test("la cerca: sin sesión, la cascada queda como estaba", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto fue", ctx as any, HOY_PRUEBA);
  assert.equal(r.kind, "unknown");
});

test("la cerca: la pregunta del libro con ámbito no la roba el acto", () => {
  const r = cadena(["le preste 500 a mi hermano el martes", "cuanto gaste en total este mes"]);
  assert.equal(r.kind, "answer");
  // ENMIENDA DE CANON (1.3.1056): el corte de la
  // lectura nombra las cuotas de préstamo aparte en
  // el total del gasto (ley 9), así que la palabra
  // «préstamo» ya vive lícitamente en la respuesta
  // del libro y dejó de servir de señal. La cerca
  // guarda ahora su intención verdadera: el acto
  // dictado (los $500 al hermano) no se cuela en la
  // respuesta de la pregunta del libro.
  if (r.kind === "answer") {
    assert.ok(!r.verdict.includes("$500"), r.verdict);
    assert.ok(!r.verdict.includes("hermano"), r.verdict);
  }
});

test("la ley de edad: pasada la frontera, el acto ya no responde", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let hilo: SesionHilo = sesionVacia();
  hilo = aplicarTurno(hilo, "le preste 500 a mi hermano el martes", "2026-11-28T12:00:00.000Z");
  hilo = aplicarTurno(hilo, "cuanto fue", "2026-11-28T12:45:00.000Z");
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto fue", ctx as any, HOY_PRUEBA, undefined, undefined, [], null, null, undefined, hilo);
  assert.equal(r.kind, "unknown");
});

test("la edad se juzga al leer en el motor: sin alPreguntar del arnés, el acto tampoco se sirve", () => {
  /* Corte sucesor, clase 1: el asiento expira la sesión
   * con el reloj del contexto (parseCtx.now). Un arnés
   * que entrega la sesión cruda tras un hueco de 45
   * minutos no sirve el acto ni una vez: el motor lo
   * juzga al leer, no depende del orden de llamada. */
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: "2026-11-28T12:45:00.000Z" };
  let hilo: SesionHilo = sesionVacia();
  hilo = aplicarTurno(hilo, "le preste 300 a mi hermano el martes", "2026-11-28T12:00:00.000Z");
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto me ha devuelto", ctx as any, HOY_PRUEBA, undefined, undefined, [], null, null, undefined, hilo);
  /* Segundo corte sucesor, clase 3: el acto no se sirve
   * y la respuesta es la falta por edad de la libreta,
   * que nombra el acto por su eco sin servir su cifra. */
  assert.ok(r.kind === "answer" && r.verdict.includes("fuera de la sesión"), "el motor expira al leer: sirve la falta por edad");
  assert.ok(!(r.kind === "answer" && /fueron|ha devuelto \$\d/.test(r.verdict)), "sin la cifra del acto");
});

test("la edad se juzga al preguntar: tras 45 minutos la primera pregunta no toca el acto", () => {
  /* La sonda del Juez ❄️: sin el juicio al preguntar, la
   * primera pregunta tras el silencio se serviría del acto
   * una vez, porque aplicarTurno corre tras la respuesta.
   * Orden real del cableado: alPreguntar antes de
   * preguntar, aplicarTurno después de responder. */
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let hilo: SesionHilo = sesionVacia();
  hilo = aplicarTurno(hilo, "le preste 300 a mi hermano el martes", "2026-11-28T12:00:00.000Z");
  hilo = alPreguntar(hilo, "2026-11-28T12:45:00.000Z");
  const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "cuanto me ha devuelto", ctx as any, HOY_PRUEBA, undefined, undefined, [], null, null, undefined, hilo);
  /* La lápida de alPreguntar trae el acto muerto: el
   * motor sirve la falta por edad también cuando el
   * arnés ya expiró la sesión a la entrada. */
  assert.ok(r.kind === "answer" && r.verdict.includes("fuera de la sesión"), "con alPreguntar la sesión expirada sirve la falta por edad");
});

test("las cercas del cierre del Corredor: el día no es monto y la pregunta no es acto", () => {
  /* C3580: «el dia 15 en q gaste» fabricaba «Del gasto:
   * fueron $15» leyendo el día como monto. */
  assert.equal(actoDelDictado("el dia 15 en q gaste"), null);
  const r = cadena(["el dia 15 en q gaste", "y cuanto"]);
  assert.ok(!(r.kind === "answer" && r.verdict.includes("Del gasto")), "sin acto fabricado");
  /* C2429: una pregunta con «paid» no se vuelve acto. */
  assert.equal(actoDelDictado("on the 5000 loan how much have i paid so far"), null);
});

test("las cercas del cierre: ningún pago se sirve como resto debido", () => {
  /* C4258 y C4623: tras dictar un pago, «cuánto debo
   * todavía» no recibe el monto del pago: sin el total
   * del préstamo en el acto, la pieza cede. */
  const r1 = cadena(["le pague 600 a don ramon del prestamo", "cuanto le debo todavia"]);
  assert.ok(!(r1.kind === "answer" && /Del pago: fueron \$600/.test(r1.verdict)), "el pago no es el resto");
  const r2 = cadena(["paid don ramon 600 on the loan", "how much do i still owe him now"], "en");
  assert.ok(!(r2.kind === "answer" && /From the payment: it was \$600/.test(r2.verdict)), "the payment is not the remainder");
  /* C4606: el pago de la tarjeta tampoco es su resto. */
  const r3 = cadena(["hey paid 800 on the card", "how much do i still owe on it"], "en");
  assert.ok(!(r3.kind === "answer" && /From the payment: it was \$800/.test(r3.verdict)), "the card payment is not its remainder");
  /* Y el resto computable sí se sirve: préstamo dictado
   * menos devolución dictada, del mismo referente — el
   * resto computado, no el monto del pago. */
  const r4 = cadena(["le preste 500 a mi hermano el martes", "si", "mi hermano me devolvio 200", "si", "cuanto me debe todavia"]);
  assert.equal(r4.kind, "answer");
  if (r4.kind === "answer") {
    assert.match(r4.verdict, /\$300/, "el resto computado del préstamo");
    assert.doesNotMatch(r4.verdict, /fueron \$200/, "no el monto de la devolución");
  }
});

test("las cercas del cierre: el saldo previo nunca se sirve del acto", () => {
  /* C4244 y C4611: «cuánto me quedaba antes de eso» no
   * recibe el monto del gasto; la libreta no lleva saldo
   * corrido. */
  const r1 = cadena(["gaste 250 en el super el sabado", "y cuanto me quedaba antes de eso"]);
  assert.ok(!(r1.kind === "answer" && /Del gasto: fueron \$250/.test(r1.verdict)), "el gasto no es el saldo previo");
  const r2 = cadena(["spent 250 on groceries saturday", "and how much did i have before that"], "en");
  assert.ok(!(r2.kind === "answer" && /From the expense: it was \$250/.test(r2.verdict)), "the expense is not the prior balance");
});

test("el pronombre inglés sigue a la persona y la moneda pedida se nombra", () => {
  /* C4931: «lent my sister 800» recibía «he». */
  const r1 = cadena(["lent my sister 800", "when and how much has she paid back"], "en");
  assert.equal(r1.kind, "answer");
  if (r1.kind === "answer") {
    assert.match(r1.verdict, /she has not paid/, "pronombre de la hermana");
    assert.match(r1.verdict, /sister/, "el eco la nombra");
  }
  /* C4229: pedir pesos sobre un acto en dólares nombra
   * la moneda y no inventa el cambio. */
  const r2 = cadena(["le mande 200 dolares a mi mama el viernes", "cuanto fue en pesos"]);
  assert.equal(r2.kind, "answer");
  if (r2.kind === "answer") assert.match(r2.verdict, /cambio a pesos no lo tengo/, "sin conversión inventada");
});

test("el eco en inglés no carga la preposición en el nombre", () => {
  /* La segunda sonda del Juez ❄️: «i lent 200 to my brother
   * on tuesday» daba «From the loan to your brother on from
   * tuesday». */
  const r = cadena(["i lent 200 to my brother on tuesday", "how much has he paid me back"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.match(r.verdict, /brother/, "el eco nombra al hermano");
    assert.doesNotMatch(r.verdict, /brother on\b/, "sin la preposición tragada");
  }
});
