import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LA ARMONIZACIÓN DE LA PARTE (Enmienda 20, 2026-12-26): la
 * cuota no es gasto (fallo 9); la puerta vieja de la captura847
 * contaba la cuota dentro de la base y la misma pregunta en
 * dos grafías daba dos porcentajes (27,7% y 30,2%). Las dos
 * puertas sirven ahora la misma base: el gasto sin la cuota,
 * con la cuota nombrada aparte. */

const state: any = libroPrueba();
function frio(p: string, lang: "es" | "en" = "es"): string {
  const r: any = answerBankQuestion(state, KEY_PRUEBA, lang, makeNamer(state.structure, lang), p,
    { ledger: state, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "x", now: Date.now() } as any, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : `(${r.kind})`;
}

test("la grafía canónica de la 847 y la de la puerta nueva dan un solo porcentaje", () => {
  const vieja = frio("¿qué porcentaje de mi gasto es la renta?");
  const nueva = frio("¿qué porcentaje de mis gastos es la renta?");
  assert.match(vieja, /30,2%/);
  assert.match(nueva, /30,2%/);
  assert.match(vieja, /\$950 de \$2,649\.44 y C\$18,312\.15 \(en total, convertido a dólares, \$3,149\.44\)/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188)
  assert.match(vieja, /Aparte, las cuotas de préstamo de este mes suman \$285: son pago de deuda, no gasto/);
});

test("la cuota preguntada como parte: su parte del gasto es cero y se nombra aparte", () => {
  const v = frio("¿qué porcentaje de mi gasto es la cuota del carro?");
  assert.match(v, /su parte es cero/);
  assert.match(v, /cuotas de préstamo de este mes suman \$285/);
});

test("la forma inglesa sirve la misma base", () => {
  const v = frio("what percentage of my spending is rent?", "en");
  assert.match(v, /30\.2%/);
  assert.match(v, /loan payments total \$285: they are debt payments, not spending/);
});
