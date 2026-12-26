// @ts-nocheck
/* EL «SÍ» ESCRITO (rama duet/si-asienta-v1, 2026-12-26). Ley 17:
 * un «sí» escrito asienta igual que el toque cuando hay una
 * confirmación pendiente; sin nada pendiente no asienta nada.
 * Libro de prueba fijo de la casa (inventado), en dólares y en
 * córdobas. La prueba recorre el camino de la caja: relato con
 * puerta desnuda guardado → cascada con la libreta → decisión →
 * costura del toque (settleRelatoDrafts), y cuenta las filas. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, classifyBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import { alPreguntar, aplicarTurno, sesionVacia } from "./libreta.ts";
import { parseRelato } from "./relato.ts";
import { settleRelatoDrafts } from "./relato-settle.ts";
import { confirmacionCedeATarjeta, siEscritoAsientaTarjeta } from "./si-escrito.ts";

const filas = (st) => Object.values(st.months ?? {}).reduce((n, m) => n + (m.lines?.length ?? 0), 0);
function libro(moneda) {
  const st = libroPrueba();
  if (moneda === "NIO") st.settings = { ...st.settings, display: "NIO" };
  return st;
}
/* El turno de la caja para un dictado, hasta la decisión. */
function turnoDictado(st, raw) {
  const names = makeNamer(st.structure, "es");
  const ahora = `${HOY_PRUEBA}T12:00:00.000Z`;
  assert.equal(classifyBankQuestion(raw).isQuestion, false);
  const rr = parseRelato(st, KEY_PRUEBA, "es", names, raw, HOY_PRUEBA);
  const desnudo = rr.kind === "drafts" && rr.bareOnly ? rr : null;
  let hilo = alPreguntar(sesionVacia(), ahora);
  const ctx = { ledger: st, lang: "es", today: HOY_PRUEBA, display: st.settings.display, makeId: () => "q", now: ahora };
  const r = answerBankQuestion(st, KEY_PRUEBA, "es", names, raw, ctx, HOY_PRUEBA, undefined, undefined, undefined, undefined, undefined, undefined, hilo);
  hilo = aplicarTurno(hilo, raw, ahora, { respondido: r.kind === "answer" });
  return { rr, desnudo, r, hilo };
}

for (const moneda of ["USD", "NIO"]) {
  test(`«pagué la luz, 650» en libro ${moneda}: la libreta cede a la tarjeta y el «sí» escrito escribe una fila en ${moneda}`, () => {
    const st = libro(moneda);
    const { desnudo, r, hilo } = turnoDictado(st, "pagué la luz, 650");
    assert.ok(desnudo, "la puerta desnuda guarda un borrador");
    assert.match(r.verdict, /¿Lo asiento\?$/, "la cascada trae la confirmación de la libreta (el fallo medido)");
    assert.equal(confirmacionCedeATarjeta(r, hilo, true, "es"), true, "la caja presenta la tarjeta");
    assert.equal(siEscritoAsientaTarjeta(true, "sí"), true, "con la tarjeta viva, el «sí» asienta");
    const antes = filas(st);
    const despues = settleRelatoDrafts(st, desnudo.drafts, "es");
    assert.equal(filas(despues), antes + 1, "una fila nueva en el libro");
    for (const d of desnudo.drafts) assert.equal(d.currency, moneda, "el borrador lleva la moneda del libro");
  });
}

test("formas del «sí» que asientan con la tarjeta viva: sí, si, Sí., dale, ok, yes", () => {
  for (const s of ["sí", "si", "Sí.", "dale", "ok", "yes"]) assert.equal(siEscritoAsientaTarjeta(true, s), true, s);
});

test("sin nada pendiente, el «sí» no asienta nada", () => {
  assert.equal(siEscritoAsientaTarjeta(false, "sí"), false);
});

test("con la tarjeta viva, lo que no es «sí» no la asienta", () => {
  for (const s of ["no", "¿cuánto gasté?", "sí pero cambia el monto", "pagué 300 de agua"]) assert.equal(siEscritoAsientaTarjeta(true, s), false, s);
});

test("sin borrador desnudo guardado, la confirmación de la libreta no cede (queda como hueco de ley nombrado)", () => {
  const st = libro("NIO");
  const { r, hilo } = turnoDictado(st, "pagué la luz, 650");
  assert.equal(confirmacionCedeATarjeta(r, hilo, false, "es"), false);
});

test("una respuesta que no es la confirmación de la libreta no cede", () => {
  const st = libro("USD");
  const names = makeNamer(st.structure, "es");
  const ahora = `${HOY_PRUEBA}T12:00:00.000Z`;
  let hilo = alPreguntar(sesionVacia(), ahora);
  const ctx = { ledger: st, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "q", now: ahora };
  const r = answerBankQuestion(st, KEY_PRUEBA, "es", names, "¿cuánto gasté este mes?", ctx, HOY_PRUEBA, undefined, undefined, undefined, undefined, undefined, undefined, hilo);
  hilo = aplicarTurno(hilo, "¿cuánto gasté este mes?", ahora, { respondido: r.kind === "answer" });
  assert.equal(confirmacionCedeATarjeta(r, hilo, true, "es"), false);
});
