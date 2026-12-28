import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LA ESPECIE 14 DEL LIBRO NUEVO: EL INGRESO DEL AÑO
 * PASADO, VUELTO COMPARACIÓN. La puerta de la comparación
 * anual leía su «o el año pasado» dentro de «entró el año
 * pasado» y la pregunta llana se volvía una comparación.
 * La «o» de la alternativa ahora pide frontera de
 * palabra; la comparación verdadera, con su «o» suelta o
 * su «comparado», sigue suya. */

const ask = (q: string) => {
  const s = libroPrueba();
  const ctx: any = { ledger: s, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "al", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  return answerBankQuestion(s, KEY_PRUEBA, "es", makeNamer(s.structure, "es"), q, ctx, HOY_PRUEBA) as any;
};

test("el año pasado llano se sirve llano, en las dos direcciones", () => {
  assert.match(ask("¿cuánto me entró el año pasado?").verdict, /En el año pasado entraron \$31,320 \(40 ingresos\)/);
  assert.match(ask("¿cuánto gasté el año pasado?").verdict, /En el año pasado gastaste \$30,744\.37 \(353 gastos\)/);
});

test("la comparación verdadera no se mueve", () => {
  assert.match(ask("¿gasté más este año o el año pasado?").verdict, /Comparados por el mismo tramo/);
  assert.match(ask("¿cuánto gasté este año comparado con el año pasado?").verdict, /Comparados por el mismo tramo/);
});
