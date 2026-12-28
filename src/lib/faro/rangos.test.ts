import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LA ESPECIE 9 DEL LIBRO NUEVO: EL RANGO QUE SE QUEDABA EN
 * UN EXTREMO. «desde octubre», «de octubre a noviembre»,
 * «en octubre y noviembre juntos» y «del 20 de octubre al
 * 5 de noviembre» servían el primer mes solo, el día del
 * final solo, o caían en otra puerta. El tramo entero es
 * el período. Sobre el libro de prueba: la historia de
 * octubre da $2,324.44 y la de noviembre $3,149.44 (cada
 * mes con su cuota de $285 nombrada aparte): el tramo
 * suma $5,473.88 en 61 gastos. */

const ask = (q: string, lang: "es" | "en" = "es") => {
  const s = libroPrueba();
  const ctx: any = { ledger: s, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "rg", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  return answerBankQuestion(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), q, ctx, HOY_PRUEBA) as any;
};

test("el tramo entre meses se sirve entero, en sus tres formas y dos idiomas", () => {
  assert.match(ask("¿cuánto gasté desde octubre?").verdict, /\$5,473\.88 \(61 gastos\)/);
  assert.match(ask("¿cuánto gasté de octubre a noviembre?").verdict, /\$5,473\.88 \(61 gastos\)/);
  assert.match(ask("¿cuánto gasté en octubre y noviembre juntos?").verdict, /\$5,473\.88 \(61 gastos\)/);
  assert.match(ask("how much did I spend since October?", "en").verdict, /\$5,473\.88 \(61 expenses\)/);
  assert.match(ask("how much did I spend from October to November?", "en").verdict, /\$5,473\.88 \(61 expenses\)/);
  assert.match(ask("how much did I spend in October and November combined?", "en").verdict, /\$5,473\.88 \(61 expenses\)/);
});

test("el rango de días que cruza el mes se sirve entero", () => {
  assert.match(ask("¿cuánto gasté del 20 de octubre al 5 de noviembre?").verdict, /del 20 de octubre al 5 de noviembre gastaste \$1,537\.48 \(13 gastos\)/);
  assert.match(ask("how much did I spend from October 20 to November 5?", "en").verdict, /from October 20 to November 5 you spent \$1,537\.48 \(13 expenses\)/);
});

test("el mes nombrado solo y la forma sin «juntos» no se mueven", () => {
  assert.match(ask("¿cuánto gasté en octubre?").verdict, /\$2,324\.44/);
  /* Sin «juntos», «en octubre y noviembre» sirve en este
   * libro lo mismo que en el árbol de control (el mes
   * primero): la pieza no toca esa forma. */
  assert.match(ask("¿cuánto gasté en octubre y noviembre?").verdict, /En octubre de 2026 gastaste \$2,324\.44/);
});
