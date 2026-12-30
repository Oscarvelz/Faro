/* EL FRENTE DE LOS LIBROS SELLADOS · CORTE 3 · LA LECTURA DEL
 * LIBRO (2026-12-24). La batería del corte: las especies del
 * estudio (ESTUDIO-LECTURA.md) en sus formas medidas, grupo por
 * grupo, con los controles que no se mueven. Todo sobre el
 * libro de prueba de la casa (HOY 2026-11-28, exhibición USD)
 * y variantes inventadas del mismo libro. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { addLent } from "./debts.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

const Q = (raw: string, lang: "es" | "en" = "es", mod?: (s: any) => any): any => {
  let s: any = libroPrueba();
  if (mod) s = mod(s) ?? s;
  const ctx = { ledger: s, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  return answerBankQuestion(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), raw, ctx, HOY_PRUEBA, undefined, undefined, [], null, null, undefined, undefined);
};
const V = (raw: string, lang: "es" | "en" = "es", mod?: (s: any) => any): string => String(Q(raw, lang, mod)?.verdict ?? "");

/* ── GRUPO A · el periodo de los últimos N meses, la cuota
 * fuera del gasto (fallo 9) y lo sin categoría (fallo 3) ── */
test("grupo A · «los últimos tres meses» es un periodo y la cuota sale del gasto nombrada", () => {
  assert.match(V("cuánto gasté este mes"), /\$3,149\.44/);
  assert.match(V("cuánto gasté este mes"), /cuotas de préstamo del periodo suman \$285/);
  assert.match(V("cuánto gasté en los últimos tres meses"), /\$7,957\.31/);
  assert.match(V("cuánto gasté en los últimos tres meses"), /\$855/);
  assert.match(V("cuánto gasté en los últimos dos meses"), /\$5,473\.88/);
  assert.match(V("how much did I spend in the last three months", "en"), /\$7,957\.31/);
  assert.match(V("cuánto gasté en comida este mes"), /\$80/);
});

test("grupo A · lo sin categoría se nombra aparte en el periodo (fallo 3)", () => {
  const sinCat = (s: any) => { s.months["2026-11"].lines.push({ id: "sc-1", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-11", subId: "", kind: "expense-variable", amountMinor: 7000, concept: "Varios sueltos" }); };
  assert.match(V("cuánto gasté este mes", "es", sinCat), /\$3,219\.44/);
  assert.match(V("cuánto gasté este mes", "es", sinCat), /\$70 quedó sin categoría/);
});

/* ── GRUPO B · el promedio (fallos 5, 8, 11, 19 y 21) ── */
test("grupo B · el promedio corre sobre la cobertura, sin cuotas, con sus extremos nombrados", () => {
  assert.match(V("cuál es mi gasto promedio mensual"), /\$2,564\.05/);
  assert.match(V("cuál es mi gasto promedio mensual"), /a medias/);
  assert.match(V("cuál es mi gasto promedio de los últimos tres meses"), /\$2,652\.44/);
  assert.match(V("cuánto gasto por semana en promedio"), /\$586\.55/);
  assert.match(V("normalmente cuánto gasto al mes"), /\$2,564\.05/);
});

/* ── GRUPO C · el total (fallos 2 y 32), la queda y el sobró
 * (fallos 12 y 43) ── */
test("grupo C · el total se compone de lo que se tiene; lo que se debe se nombra sin restarse", () => {
  assert.match(V("cuánto tengo en total"), /\$23,350/);
  assert.match(V("cuánto tengo en total"), /Sin contar lo que debes \(\$7,197\)/);
  assert.match(V("how much do I have in total", "en"), /Not counting what you owe \(\$7,197\)/);
  assert.match(V("cuál es mi saldo neto"), /\$16,153/);
  assert.match(V("cuánto debo en total"), /\$7,197/);
});

test("grupo C · la queda y el sobró restan la cuota vencida sin pagar, nombrada (fallo 12)", () => {
  assert.match(V("cuánto me queda"), /cuota de Alvin \(\$50\)/);
  assert.match(V("cuánto me queda"), /2,032\.44/);
  assert.match(V("cuánto me sobró el mes pasado"), /faltaron \$359\.44/);
  assert.match(V("cuánto me sobró el mes pasado"), /cuota de Alvin \(\$50\)/);
  assert.match(V("cuánto me sobró este mes"), /cuota de Alvin \(\$50\)/);
  assert.match(V("lo que me sobra limpio"), /Queda de Central/);
});

/* ── GRUPO D · la venta guarda su periodo ── */
const conVentas = (s: any) => {
  s.months["2026-11"].lines.push({ id: "ven-11", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-12", subId: "", kind: "income-variable", amountMinor: 25000, concept: "Ventas" });
  s.months["2026-10"].lines.push({ id: "ven-10", monthKey: "2026-10", currency: "USD", active: true, bookedOn: "2026-10-12", subId: "", kind: "income-variable", amountMinor: 40000, concept: "Ventas" });
};
test("grupo D · el total vendido respeta el periodo nombrado", () => {
  assert.match(V("cuánto vendí", "es", conVentas), /\$650 en total/);
  assert.match(V("cuánto vendí este mes", "es", conVentas), /\$250/);
  assert.match(V("cuánto vendí en octubre", "es", conVentas), /\$400/);
  assert.match(V("how much did I sell this month", "en", conVentas), /\$250/);
});

/* ── GRUPO I · la semana (fallo 15 EN CONFLICTO, no se cura):
 * el fallo 15 fija la semana desde el domingo y la Regla de
 * tiempo de la casa (orden de Oscar del 2026-11-29, cifras
 * fijadas desde su lista) la corre de lunes a domingo. Este
 * corte no mueve la convención de la casa: las cifras son las
 * de la base con la cuota del grupo A fuera del gasto. La
 * especie queda declarada en el acta para las sillas. ── */
test("grupo I · la semana queda en la convención de la casa (lunes), con la cuota fuera", () => {
  assert.match(V("cuánto gasté esta semana"), /\$406\.50/);
  assert.match(V("cuánto gasté esta semana"), /cuotas de préstamo del periodo suman \$285/);
  assert.match(V("cuánto gasté la semana pasada"), /\$298\.48/);
});

/* ── GRUPO E · la fuente nombrada (fallos 7, 23, 24 y 33) ── */
test("grupo E · la fuente conocida sin líneas da su falta, no el ingreso entero", () => {
  assert.match(V("cuánto gané de propinas"), /De propinas no tienes nada anotado/);
  assert.match(V("cuánto gané de la plataforma"), /De plataforma no tienes nada anotado/);
  assert.match(V("cuánto recibí de pensión"), /De pension no tienes nada anotado/);
  assert.match(V("cuánto gané del sueldo"), /\$2,300 de sueldo/);
});

const conPlataforma = (s: any) => { s.months["2026-11"].lines.push({ id: "pla-1", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-14", subId: "", kind: "income-variable", amountMinor: 30000, concept: "Plataforma" }); };
test("grupo E · «me pagó la plataforma» se lee en su lado y el gasto sobre el nombre declara el ingreso", () => {
  assert.match(V("cuánto me pagó la plataforma", "es", conPlataforma), /\$300 de plataforma/);
  assert.match(V("how much did the platform pay me", "en", conPlataforma), /\$300/);
  assert.match(V("cuánto gasté en la plataforma", "es", conPlataforma), /no tienes gasto anotado/);
});

test("grupo E · «saqué de» una fuente de ganancia lee la fuente; de un sitio de guarda, no es esta puerta (fallo 7)", () => {
  assert.match(V("cuánto saqué de mi sueldo"), /\$2,300 de sueldo/);
  assert.match(V("cuánto saqué de la cuenta"), /sacaste de ahorros/);
});

/* ── GRUPO F · la remesa recibida por su familia ── */
const conRemesaFam = (s: any) => { s.months["2026-11"].lines.push({ id: "rem-1", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-10", subId: "f.remesas.recibidas", categoryId: "f-remesas", kind: "income-variable", amountMinor: 20000, concept: "De Hermana" }); };
test("grupo F · la remesa recibida asentada bajo su familia se encuentra", () => {
  assert.match(V("cuánto he recibido en remesas", "es", conRemesaFam), /Recibiste \$200/);
  assert.match(V("cuánto me mandaron en remesas", "es", conRemesaFam), /Recibiste \$200/);
});

/* ── GRUPO G · los pagos sin atadura, lo pagado del carro y
 * el «me debe» con interés (fallos 31 y 42) ── */
const sinAtadura = (s: any) => { s.months["2026-11"].lines.push({ id: "pago-alvin-x", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-20", subId: "", categoryId: "f-creditos", kind: "expense-variable", amountMinor: 5000, concept: "Cuota de Alvin" }); };
test("grupo G · el pago sin loanId baja el saldo por su forma (concepto de pago + prestamista)", () => {
  assert.match(V("cuánto le debo a Alvin", "es", sinAtadura), /quedan \$250/);
  assert.match(V("cuánto le debo a Alvin", "es", sinAtadura), /has pagado \$200/);
  assert.match(V("cuánto debo en total", "es", sinAtadura), /\$7,147/);
});

test("grupo G · lo pagado del carro se lee del préstamo, no de la categoría", () => {
  assert.match(V("cuánto llevo pagado del carro"), /\$5,985/);
  assert.match(V("cuánto he gastado en el carro"), /\$5,985/);
  assert.match(V("cuánto gasté en gasolina"), /\$110 en Gasolina/);
});

const conRosa = (s: any) => addLent(s, { id: "lent-rosa", person: "Rosa", amountMinor: 100000, currency: "USD", kind: "interest", aprBps: 1200, startedOn: "2026-08-28", dueOn: "", note: "" } as any);
test("grupo G · el «me debe» con tasa nombra el interés devengado (fallo 42)", () => {
  assert.match(V("cuánto me debe Rosa", "es", conRosa), /\$1,030\.25/);
  assert.match(V("cuánto me debe Rosa", "es", conRosa), /interés devengado/);
  assert.match(V("cuánto me debe Carlos"), /\$300/);
});

/* ── GRUPO H · el puente de lenguas (fallo 20) ── */
test("grupo H · la entrada nombrada en la otra lengua se encuentra en las dos direcciones", () => {
  assert.match(V("cuánto gasté en rent"), /\$950 en Renta/);
  assert.match(V("how much did I spend on renta", "en"), /\$950/);
});

/* ── GRUPO J · la ganancia (fallo 16) y el cobro que no es
 * ingreso (fallo 14) ── */
const conVentasInv = (s: any) => {
  s.months["2026-11"].lines.push({ id: "v1", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-12", subId: "", kind: "income-variable", amountMinor: 90000, concept: "Ventas" });
  s.months["2026-11"].lines.push({ id: "v2", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-13", subId: "", kind: "expense-variable", amountMinor: 40000, concept: "Inventario de ventas" });
};
const conVentasSolo = (s: any) => { s.months["2026-11"].lines.push({ id: "v1", monthKey: "2026-11", currency: "USD", active: true, bookedOn: "2026-11-12", subId: "", kind: "income-variable", amountMinor: 90000, concept: "Ventas" }); };
test("grupo J · la ganancia es neta con la atadura y «entrado» sin ella (fallo 16)", () => {
  assert.match(V("cuál fue mi ganancia de las ventas este mes", "es", conVentasInv), /ganancia neta es \$500/);
  assert.match(V("cuál fue mi ganancia de las ventas este mes", "es", conVentasSolo), /no te doy una ganancia/);
});

test("grupo J · el cobro de un préstamo dado no es ingreso (fallo 14)", () => {
  assert.match(V("cuánto gané este año"), /\$26,590/);
  assert.match(V("cuánto gané este año"), /te devolvieron \$300/);
});
