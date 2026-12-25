// @ts-nocheck
/* EL HILO ROTO DE T1 (libro nuevo de Claude, entrega del
 * Corredor; construido el 2026-12-25 sobre la 1.3.1073):
 * las cadenas de conversación se sirven con el arnés fiel
 * de la caja — el seguimiento primero, la cascada después,
 * con el marco y la conversación enhebrados. Las especies:
 * la corrección con «digo», el ancla absoluta de «el mes
 * pasado», el eje de la métrica y las cuentas sobre lo
 * recién contestado. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp, convoTurnoMuerto } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

function cadena(turnos: string[]) {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let frame: any = null; let convo: any = null;
  const turno = (raw: string): any => {
    const fu = frame ? answerFollowUp(state, KEY_PRUEBA, "es", names, raw, ctx, HOY_PRUEBA, frame, undefined, []) : null;
    const r = fu ?? answerBankQuestion(state, KEY_PRUEBA, "es", names, raw, ctx, HOY_PRUEBA, undefined, undefined, [], convo, frame);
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
  const v = cadena(["cuanto gaste en comida este mes", "no, digo el mes pasado"]);
  assert.match(v[1], /En el mes pasado gastaste \$80 en Comida/);
  const v2 = cadena(["cuanto gaste en comida este mes", "digo el mes pasado"]);
  assert.match(v2[1], /En el mes pasado gastaste \$80 en Comida/);
  const v3 = cadena(["cuanto gaste en comida este mes", "no, digo en octubre"]);
  assert.match(v3[1], /En octubre de 2026 gastaste \$80 en Comida/);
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
  assert.match(v3[1], /en este mes gastaste \$3,149\.44/);
});

test("especie 05: las cuentas sobre lo recién contestado se sirven de las dos servidas", () => {
  const v = cadena(["cuanto gaste en casa este mes", "y el mes pasado", "cual de los dos fue mas", "cuanto es la diferencia", "y los dos juntos"]);
  assert.match(v[2], /Fue más «el mes pasado»: \$1,093\.99, contra \$1,085\.99 de «este mes»/);
  assert.match(v[3], /La diferencia es \$8: «este mes» sumó \$1,085\.99 y «el mes pasado» \$1,093\.99/);
  assert.match(v[4], /Entre los dos suman \$2,179\.98/);
});

test("especie 05: el empate se dice como empate", () => {
  const v = cadena(["cuanto gaste en comida el mes pasado", "y en octubre", "cual de los dos fue mas"]);
  assert.match(v[2], /Quedaron iguales: \$80 en «el mes pasado» y \$80 en «octubre de 2026»/);
});

test("controles: sin par no se fabrica la cuenta, y la reparación sigue viva para el contenido ajeno", () => {
  const v = cadena(["cuanto gaste en comida este mes", "cual de los dos fue mas"]);
  assert.equal(v[1], "(unknown)");
  const v2 = cadena(["cuanto gaste en comida este mes", "no, digo en la luna"]);
  assert.match(v2[1], /Ese cambio no logro aplicarlo|\(unknown\)/);
});
