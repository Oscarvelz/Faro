// @ts-nocheck
/* EL HILO ROTO DE T1 (libro nuevo, entrega del
 * Corredor; construido el 2026-12-25 sobre la 1.3.1073):
 * las cadenas de conversación se sirven con el arnés fiel
 * de la caja del libro — el relato primero si el turno no
 * es pregunta (con su corte de marco y conversación), el
 * seguimiento §20, la cascada con el hilo de la libreta
 * enhebrado. Las especies: la corrección con «digo», el
 * ancla absoluta de «el mes pasado», el eje de la métrica
 * y las cuentas sobre lo recién contestado. La ola 2 trae
 * la costura del ciudadano, el ancla con su marca, el
 * respaldo del concepto libre en el estrechar y la
 * corrección de la métrica fuera del relato. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto } from "./ask2.ts";
import { alPreguntar, aplicarTurno, sesionVacia } from "./libreta.ts";
import { parseRelato } from "./relato.ts";
import { makeNamer } from "./defaults.ts";
import { askPatternsOf } from "./asklearn.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

function cadena(turnos: string[]) {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  let frame: any = null; let convo: any = null; let hilo: any = sesionVacia();
  let reloj = Date.parse(`${HOY_PRUEBA}T18:00:00.000Z`); let n = 0;
  const corta = () => { frame = null; convo = null; };
  const turno = (raw: string): any => {
    reloj += 60_000;
    const now = new Date(reloj).toISOString();
    const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q" + ++n, now };
    if (!classifyBankQuestion(raw).isQuestion) {
      const rr: any = parseRelato(state, KEY_PRUEBA, "es", names, raw, HOY_PRUEBA);
      if (rr.kind !== "unknown") { corta(); return rr; }
    }
    const patterns = askPatternsOf(state);
    hilo = alPreguntar(hilo, now);
    const fu = frame ? answerFollowUp(state, KEY_PRUEBA, "es", names, raw, ctx, HOY_PRUEBA, frame, undefined, patterns) : null;
    const r = fu ?? answerBankQuestion(state, KEY_PRUEBA, "es", names, raw, ctx, HOY_PRUEBA, undefined, undefined, patterns, convo, frame, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false } as any, hilo);
    hilo = aplicarTurno(hilo, raw, now, { respondido: r.kind === "answer" });
    if (r.kind === "answer") {
      frame = r.frame ?? null;
      convo = fu ? convoAfterFollowUp(state, KEY_PRUEBA, names, convo, raw, HOY_PRUEBA, r) : (r.convo ?? null);
    } else if (r.kind === "unknown" && convoTurnoMuerto) {
      const muerto = convoTurnoMuerto(raw);
      if (muerto) { frame = null; convo = muerto; }
    }
    return r;
  };
  return turnos.map((t) => { const r = turno(t); return r.kind === "answer" ? r.verdict : `(${r.kind})`; });
}

test("especie 07: la corrección del período con «digo» se aplica", () => {
  /* La celda es la misma de la ola 1; la ola 2 la sirve el
   * ancla del §20, con su forma de seguimiento. */
  const v = cadena(["cuanto gaste en comida este mes", "no, digo el mes pasado"]);
  assert.match(v[1], /en el mes pasado gastaste \$80 en Comida/);
  const v2 = cadena(["cuanto gaste en comida este mes", "digo el mes pasado"]);
  assert.match(v2[1], /en el mes pasado gastaste \$80 en Comida/);
  const v3 = cadena(["cuanto gaste en comida este mes", "no, digo en octubre"]);
  /* Ola 3: el mes nombrado desplaza por el seguimiento, con
   * la etiqueta del marco para ese mes («el mes pasado» es
   * el nombre que el marco da a octubre en este libro); la
   * cifra y el ciudadano son los del mes nombrado. */
  assert.match(v3[1], /Siguiendo tu pregunta — en el mes pasado gastaste \$80 en Comida/);
});

test("especies 01/02: «el mes pasado» se ancla a hoy; «el mes anterior a ese» encadena", () => {
  const v = cadena(["cuanto gaste en comida este mes", "y en septiembre", "y el mes pasado", "y el mes anterior a ese"]);
  assert.match(v[2], /en el mes pasado gastaste \$80 en Comida/);
  assert.match(v[3], /en septiembre gastaste \$80 en Comida/);
});

test("especie 06: la corrección de la métrica sirve la otra métrica en el mismo período", () => {
  const v = cadena(["cuanto gaste en comida este mes", "no, lo que me entro"]);
  assert.match(v[1], /en este mes entraron \$2,300/);
  const v2 = cadena(["cuanto gaste en comida este mes", "me refiero a lo que me entro, no a lo que gaste"]);
  assert.match(v2[1], /en este mes entraron \$2,300/);
  const v3 = cadena(["cuanto me entro este mes", "no, perdon, lo que gaste"]);
  assert.match(v3[1], /en este mes gastaste \$2,649\.44 y C\$18,312\.15/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188): el total convertido va nombrado tras las partes
});

test("especie 05: las cuentas sobre lo recién contestado se sirven de las dos servidas", () => {
  const v = cadena(["cuanto gaste en casa este mes", "y el mes pasado", "cual de los dos fue mas", "cuanto es la diferencia", "y los dos juntos"]);
  assert.match(v[2], /Fue más «el mes pasado»: \$1,093\.99, contra \$1,085\.99 de «este mes» — en Casa/);
  assert.match(v[3], /La diferencia es \$8: «este mes» sumó \$1,085\.99 y «el mes pasado» \$1,093\.99/);
  assert.match(v[4], /Entre los dos suman \$2,179\.98/);
});

test("especie 05: el empate se dice como empate", () => {
  const v = cadena(["cuanto gaste en comida el mes pasado", "y en octubre", "cual de los dos fue mas"]);
  assert.match(v[2], /Quedaron iguales: \$80 en «el mes pasado» y \$80 en «octubre de 2026»/);
});

test("ola 2 · la costura del ciudadano: el tema nuevo no revive el viejo (especies 01 y 03)", () => {
  const v = cadena(["cuanto gaste en comida este mes", "no, digo el mes pasado", "perdon, en octubre", "no, en casa", "no, no, el mes pasado", "perdon, en restaurante"]);
  assert.match(v[4], /en el mes pasado gastaste \$1,093\.99 en Casa/);
  assert.match(v[5], /en el mes pasado, solo en Restaurantes: \$92/);
});

test("ola 2 · el ancla oye su marca de corrección (especie 07)", () => {
  const v = cadena(["cuanto gaste en casa este mes", "y el mes pasado", "y en comida", "y en octubre", "no, digo el mes pasado"]);
  assert.match(v[4], /en el mes pasado gastaste \$80 en Comida/);
});

test("ola 2 · el concepto libre estrecha por el respaldo de la cascada (especies 03 y 07)", () => {
  const v = cadena(["cuanto gaste en luz este mes", "mejor dicho, el mes pasado", "mejor dicho, en restaurante"]);
  assert.match(v[2], /en el mes pasado, solo en Restaurantes: \$92/);
});

test("ola 2 · la corrección de la métrica no nace como acto ni la toma el relato (especie 06)", () => {
  const v = cadena(["cuanto gaste en comida este mes", "y en total", "no, lo que me entro"]);
  assert.match(v[2], /en este mes entraron \$2,300/);
  const v2 = cadena(["cuanto gaste en comida este mes", "no, perdon, lo que gaste"]);
  assert.doesNotMatch(v2[1], /Lo asiento/);
});

test("ola 3 · la cadena «corrige» entera: cada corrección se compone sobre la anterior", () => {
  const v = cadena([
    "¿cuánto gasté en renta este mes?",
    "no, digo el mes pasado",
    "perdón, en comida",
    "¿y en total?",
    "no, lo que me entró",
    "mejor dicho, en octubre",
    "no, perdón, lo que gasté",
    "digo en luz",
    "no, digo este mes",
  ]);
  assert.match(v[1], /en el mes pasado gastaste \$950 en Renta/);
  assert.match(v[2], /en el mes pasado, solo en Comida: \$80/);
  assert.match(v[3], /en el mes pasado, en total, sin quedarnos en Comida: gastaste \$2,324\.44/);
  assert.match(v[4], /en el mes pasado entraron \$2,300/);
  assert.match(v[5], /En octubre de 2026 entraron \$2,300/);
  assert.match(v[6], /en octubre de 2026 gastaste \$2,324\.44/);
  assert.match(v[7], /en octubre de 2026, solo en Luz: \$53/);
  /* OLA 5: el último eslabón («no, digo este mes») lo sirve
   * ahora el ancla absoluta de «este mes» por el seguimiento,
   * con la misma cifra y el mismo filtro — antes caía a la
   * cascada y salía con la forma fresca. */
  assert.match(v[8], /en este mes gastaste \$45 en Luz/);
});

test("ola 3 · la cerca del frío: el concepto del otro lado no sirve el cero del ciudadano", () => {
  /* El respaldo ya no estrecha hacia el cero: el turno cae a
   * la cascada, que sirve el vacío del libro con su forma
   * fresca («ese vacío también es la respuesta»), no con la
   * forma del seguimiento afirmando un ciudadano vacío. En
   * este libro no hay ingresos de Luz; en el libro del juez
   * la misma cerca deja pasar la cifra que la ola 1 servía. */
  const v = cadena(["cuanto me entro este mes", "¿y en luz?"]);
  assert.doesNotMatch(v[1], /Siguiendo tu pregunta/);
  assert.doesNotMatch(v[1], /solo en «Luz»: \$0/);
  const v2 = cadena(["cuanto gaste en renta el mes pasado", "¿y en comida?", "no, digo este mes"]);
  assert.match(v2[1], /en el mes pasado, solo en Comida: \$80/);
  assert.match(v2[2], /este mes.*Comida|Comida.*este mes/);
});

test("controles: sin par no se fabrica la cuenta, y la reparación sigue viva para el contenido ajeno", () => {
  const v = cadena(["cuanto gaste en comida este mes", "cual de los dos fue mas"]);
  assert.equal(v[1], "(unknown)");
  const v2 = cadena(["cuanto gaste en comida este mes", "no, digo en la luna"]);
  assert.match(v2[1], /Ese cambio no logro aplicarlo|\(unknown\)/);
});

test("ola 4 · especie 05: el par del concepto — las cuentas corren sobre los dos conceptos del mismo mes", () => {
  /* La cola que moría en las cadenas del juez: servidos dos
   * conceptos del mismo período, la diferencia caía en la
   * servida del concepto solo y el resto quedaba mudo. El
   * par nace también en el eje del concepto (Renta $950 y
   * Luz $53, las dos del mes pasado de este libro). */
  const v = cadena(["cuanto gaste en renta el mes pasado", "¿y en luz?", "¿cuanto es la diferencia?", "¿cual de los dos fue mas?", "¿y los dos juntos?", "¿y este mes?"]);
  assert.match(v[2], /La diferencia es \$897: «Renta» sumó \$950 y «Luz» \$53/);
  assert.match(v[3], /Fue más «Renta»: \$950, contra \$53 de «Luz» — en el mes pasado/);
  assert.match(v[4], /Entre los dos suman \$1,003: «Renta» \$950 y «Luz» \$53/);
  assert.match(v[5], /este mes.*Luz|Luz.*este mes/);
});

test("ola 4 · especie 06: la corrección inglesa no la toma el relato ni la orden", () => {
  /* La lectura tomada por acto: la corrección de la métrica
   * en inglés es pregunta para el banco, con su marca al
   * frente («i mean», «actually», «sorry») o sin ella en la
   * frase de la métrica; y la corrección del período o del
   * concepto con «actually» también. El relato sigue
   * oyendo lo suyo: un gasto asentado no es pregunta. */
  assert.equal(classifyBankQuestion("I mean what came in, not what I spent").isQuestion, true);
  assert.equal(classifyBankQuestion("no, sorry, what I spent").isQuestion, true);
  assert.equal(classifyBankQuestion("actually in October").isQuestion, true);
  assert.equal(classifyBankQuestion("actually last month").isQuestion, true);
  assert.equal(classifyBankQuestion("actually, on gas").isQuestion, true);
  assert.equal(classifyBankQuestion("gaste 200 en comida").isQuestion, false);
  assert.equal(classifyBankQuestion("actually I spent 200 on gas").isQuestion, false);
});

test("ola 5 · especies 07 y 04: el ancla de «este mes» y la marca con su corrección desnuda", () => {
  /* La corrección desnuda del período («no, digo este
   * mes») caía en la reparación — «ese cambio no logro
   * aplicarlo» — porque «este mes» no tenía ancla absoluta
   * y la marca inglesa «no wait» no estaba entre las que el
   * ancla del mes pasado oye. Con el ancla, la corrección
   * sirve el mes del libro con el filtro del marco. */
  const v = cadena(["cuanto gaste en casa el mes pasado", "y en octubre", "no, digo este mes"]);
  assert.match(v[2], /este mes/);
  assert.doesNotMatch(v[2], /no logro aplicarlo/);
  const v2 = cadena(["cuanto gaste en casa el mes pasado", "y en octubre", "no, digo el mes pasado"]);
  assert.match(v2[2], /mes pasado/);
  assert.doesNotMatch(v2[2], /no logro aplicarlo/);
});
