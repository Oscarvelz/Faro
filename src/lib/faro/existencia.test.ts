/* LA CLASE DE EXISTENCIA (Constructor, 2026-12-20).
 * El banco de práctica es de esta mano; el examen son
 * los siete especímenes de campo de Oscar, tal como los
 * probó en la app viva, corridos contra el libro de
 * prueba (lado del sí, con sus cifras medidas del
 * propio libro) y contra un libro vacío (lado del no:
 * la ausencia se dice, no se inventa). Los especímenes
 * miden; no alimentan nada. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion, convoAfterFollowUp } from "./ask2.ts";
import { formaExistencia } from "./existencia.ts";

describe("existencia · la forma", () => {
  const si: [string, string, boolean][] = [
    ["¿Tengo money?", "dinero", false],
    ["tengo dinero", "dinero", false],
    ["¿Tengo plata?", "dinero", false],
    ["¿Tengo fondos?", "dinero", false],
    ["¿Tengo ingresos?", "ingresos", false],
    ["¿Tengo gastos?", "gastos", false],
    ["¿Tengo ahorros?", "ahorros", false],
    ["¿He hecho ahorros?", "ahorros", true],
    ["¿He hecho gastos?", "gastos", true],
    ["¿He hecho ingresos?", "ingresos", true],
    ["¿He gastado?", "gastos", true],
    ["¿He ahorrado?", "ahorros", true],
    ["¿He ganado?", "ingresos", true],
    ["¿He recibido ingresos?", "ingresos", true],
    ["¿He pagado?", "gastos", true],
    ["do i have money?", "dinero", false],
    ["do I have any savings?", "ahorros", false],
    ["have i spent?", "gastos", true],
    ["have i saved?", "ahorros", true],
    ["have i earned income?", "ingresos", true],
    ["¿Tengo algo guardado?", "ahorros", false],
    ["¿Tengo algo pendiente?", "deudas", false],
    ["do i have anything saved?", "ahorros", false],
  ];
  test("la forma con tercero nombrado se lee con su nombre", () => {
    const f = formaExistencia("¿Tengo algo pendiente con la tienda de electrodomésticos?");
    assert.equal(f?.genero, "deudas");
    assert.equal(f?.contraparte, "la tienda de electrodomesticos");
  });
  for (const [q, g, hecho] of si) {
    test(`lee: ${q}`, () => {
      const f = formaExistencia(q);
      assert.ok(f, q);
      assert.equal(f.genero, g);
      assert.equal(f.hecho, hecho);
    });
  }
  const no = [
    /* La deuda desnuda sin contraparte: su casa viva
     * es la familia deudas (fallo de Canon en la 968);
     * la puerta se abstiene y no la degrada. */
    "¿Tengo deudas?",
    "¿Tengo alguna deuda?",
    "¿Tengo deuda?",
    "do i have any debts?",
    "do i have debts?",
    "¿Tengo alguna deuda en dolares?",
    "¿Tengo deudas vencidas?",
    "¿Tengo suficiente dinero?",
    "¿Cuánto dinero tengo?",
    "¿Tengo gastos en comida?",
    "¿Tengo ingresos este mes?",
    "¿He hecho gastos en el super?",
    "¿Tengo dinero para la renta?",
    "¿Cuántos ingresos tengo?",
    "tengo 50 dólares",
    "¿He hecho algo?",
  ];
  for (const q of no) {
    test(`se abstiene: ${q}`, () => assert.equal(formaExistencia(q), null));
  }
});

const ESPECIMENES = [
  "¿Tengo money?",
  "¿Tengo ingresos?",
  "¿Tengo gastos?",
  "¿Tengo ahorros?",
  "¿He hecho ahorros?",
  "¿He hecho gastos?",
  "¿He hecho ingresos?",
];

describe("existencia · el examen de los especímenes", () => {
  test("el libro de prueba: los siete contestan sí con su dato", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const vs: string[] = [];
    for (const q of ESPECIMENES) {
      const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, q, null as never, HOY_PRUEBA);
      assert.equal(r.kind, "answer", q);
      if (r.kind === "answer") { assert.equal(r.family, "existencia", q); vs.push(r.verdict); }
    }
    assert.match(vs[0], /23,350/);
    assert.match(vs[1], /112/);
    assert.match(vs[1], /89,730/);
    assert.match(vs[2], /1,159/);
    assert.match(vs[3], /23,350/);
  });

  test("el tercero nombrado: con nombre del libro contesta de él; sin él, no con ese nombre", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const visa = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Tengo algo pendiente con la Visa?", null as never, HOY_PRUEBA);
    assert.equal(visa.kind, "answer");
    if (visa.kind === "answer") assert.match(visa.verdict, /Con «la visa» tienes \$645 pendientes/);
    const tienda = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Tengo algo pendiente con la tienda de electrodomésticos?", null as never, HOY_PRUEBA);
    assert.equal(tienda.kind, "answer");
    if (tienda.kind === "answer") assert.match(tienda.verdict, /No\. No tienes nada pendiente con «la tienda de electrodomesticos»/);
    const carlos = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Tengo algo pendiente con Carlos?", null as never, HOY_PRUEBA);
    assert.equal(carlos.kind, "answer");
    if (carlos.kind === "answer") assert.match(carlos.verdict, /te debe \$300 pendientes/);
  });

  test("la vía de la deuda con nombre resuelto es de cobros: la puerta se abstiene", () => {
    /* Medido sobre la base viva: «le debo algo a X» y
     * sus hermanas las contesta la familia deudas con
     * la cifra y el detalle cuando el nombre resuelve;
     * la puerta solo guarda su no para el nombre que
     * el libro no guarda (la madre de C2316). */
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const visa = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Le debo algo a la Visa?", null as never, HOY_PRUEBA);
    assert.equal(visa.kind, "answer");
    if (visa.kind === "answer") {
      assert.equal(visa.family, "deudas");
      assert.match(visa.verdict, /En «Visa» debes \$645/);
    }
    const carlos = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Le debo algo a Carlos?", null as never, HOY_PRUEBA);
    assert.equal(carlos.kind, "answer");
    if (carlos.kind === "answer") {
      assert.equal(carlos.family, "deudas");
      assert.match(carlos.verdict, /Al revés: a Carlos no le debes/);
    }
    const banco = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Tengo alguna deuda con la Visa?", null as never, HOY_PRUEBA);
    assert.equal(banco.kind, "answer");
    if (banco.kind === "answer") assert.equal(banco.family, "deudas");
  });

  test("la cita nombra la fuente verdadera de cada cifra", () => {
    /* La ley de la cita exacta (2026-12-20): cada
     * veredicto cita el motor que produjo su cifra. */
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const casos: [string, string[]][] = [
      ["¿Tengo dinero?", ["ahorros.stock"]],
      ["¿He gastado?", ["historial.stream"]],
      ["¿Tengo algo pendiente?", ["cobros.debo", "cobros.tarjetas"]],
      ["¿Tengo algo pendiente con la Visa?", ["cobros.tarjetas"]],
      ["¿Tengo algo pendiente con Carlos?", ["cobros.mideben"]],
      ["¿Tengo algo pendiente con la tienda de electrodomésticos?", ["cobros.debo", "cobros.mideben", "cobros.tarjetas"]],
    ];
    for (const [q, fuente] of casos) {
      const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, q, null as never, HOY_PRUEBA);
      assert.equal(r.kind, "answer", q);
      if (r.kind === "answer") assert.deepEqual(r.source, fuente, q);
    }
  });

  test("el descriptor del banco resuelve: nunca un no falso con la deuda viva", () => {
    /* La costura del juez contra la cerca: «the bank»
     * no casa con «Banco Nacional» entre lenguas; el
     * descriptor resuelve a la deuda del banco y cada
     * vía hace lo suyo. */
    const state = libroPrueba();
    const namesEn = makeNamer(state.structure, "en");
    const owe = answerBankQuestion(state, KEY_PRUEBA, "en", namesEn, "do i owe anything to the bank?", null as never, HOY_PRUEBA);
    assert.equal(owe.kind, "answer");
    if (owe.kind === "answer") assert.equal(owe.family, "deudas");
    const pend = answerBankQuestion(state, KEY_PRUEBA, "en", namesEn, "do i have anything pending with the bank?", null as never, HOY_PRUEBA);
    assert.equal(pend.kind, "answer");
    if (pend.kind === "answer") {
      assert.equal(pend.family, "existencia");
      assert.match(pend.verdict, /\$6,015/);
    }
    const out = answerBankQuestion(state, KEY_PRUEBA, "en", namesEn, "do i have anything outstanding with the appliance store?", null as never, HOY_PRUEBA);
    assert.equal(out.kind, "answer");
    if (out.kind === "answer") assert.match(out.verdict, /nothing outstanding with "the appliance store"/);
  });

  test("la herencia: la madre con la hija de monto se contesta de la madre (C2316)", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
    const askF = (raw: string, convo?: never) =>
      answerBankQuestion(state, KEY_PRUEBA, "es", names, raw, ctx as never, HOY_PRUEBA, undefined, undefined, undefined, convo);
    const madre = askF("¿Le debo algo a mi jefe?");
    assert.equal(madre.kind, "answer");
    if (madre.kind !== "answer") return;
    assert.match(madre.verdict, /nada pendiente con «mi jefe»/);
    /* El marco de la sesión lo construye la casa con
     * convoAfterFollowUp tras cada respuesta, como
     * hace la app; la puerta contesta sin marco propio
     * y la herencia lee la pregunta de ese marco. */
    const marco = convoAfterFollowUp(state, KEY_PRUEBA, names, null, "¿Le debo algo a mi jefe?", HOY_PRUEBA, madre);
    const hija = askF("¿cuánto?", marco as never);
    assert.equal(hija.kind, "answer");
    if (hija.kind === "answer") {
      assert.equal(hija.family, "existencia");
      assert.match(hija.verdict, /No le debes nada a «mi jefe»/);
    }
    const madre2 = askF("¿Tengo algo pendiente con la Visa?");
    assert.equal(madre2.kind, "answer");
    if (madre2.kind !== "answer") return;
    const hija2 = askF("¿cuánto?", convoAfterFollowUp(state, KEY_PRUEBA, names, null, "¿Tengo algo pendiente con la Visa?", HOY_PRUEBA, madre2) as never);
    assert.equal(hija2.kind, "answer");
    if (hija2.kind === "answer") assert.match(hija2.verdict, /le debes \$645/);
    /* La madre de la deuda desnuda ya no es de esta
     * puerta: la contesta la familia deudas con su
     * desglose, y la hija hereda por su marco (fallo de
     * Canon en la 968; la abstención de existencia.ts). */
    const madre3 = askF("¿Tengo deudas?");
    assert.equal(madre3.kind, "answer");
    if (madre3.kind !== "answer") return;
    assert.equal(madre3.family, "deudas");
    assert.match(madre3.verdict, /en total debes \$7,197/);
    const hija3 = askF("¿cuánto?", convoAfterFollowUp(state, KEY_PRUEBA, names, null, "¿Tengo deudas?", HOY_PRUEBA, madre3) as never);
    assert.equal(hija3.kind, "answer");
    if (hija3.kind === "answer") {
      assert.equal(hija3.family, "deudas");
      assert.match(hija3.verdict, /En total debes \$7,197: Banco Nacional/);
    }
  });

  test("el libro vacío: los siete contestan no, sin inventar", () => {
    /* LA PRIMERA CERCA DE LA CLASE (fijada por el
     * comandante, 2026-12-20): el libro de Oscar está
     * en cero, y sobre el libro vacío la existencia se
     * contesta no por clase, sin salir a aclaración,
     * porque el libro siempre puede contestarla, vacío
     * o lleno. El libro vacío de esta prueba es el
     * entero: sin meses, sin préstamos, sin tarjetas. */
    const state = libroPrueba() as ReturnType<typeof libroPrueba> & { loans?: unknown[]; lent?: unknown[]; cards?: unknown[] };
    state.months = {};
    state.loans = [];
    state.lent = [];
    state.cards = [];
    const names = makeNamer(state.structure, "es");
    for (const q of [...ESPECIMENES, "¿Tengo algo pendiente?", "¿Tengo algo guardado?"]) {
      const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, q, null as never, HOY_PRUEBA);
      assert.equal(r.kind, "answer", q);
      if (r.kind === "answer") assert.match(r.verdict, /^No\./, q);
    }
    /* La deuda desnuda sobre el libro vacío la
     * contesta su casa, la familia deudas, con su no
     * honesto propio. */
    const rd = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Tengo deudas?", null as never, HOY_PRUEBA);
    assert.equal(rd.kind, "answer");
    if (rd.kind === "answer") {
      assert.equal(rd.family, "deudas");
      assert.match(rd.verdict, /^No debes nada anotado/);
    }
  });
});
