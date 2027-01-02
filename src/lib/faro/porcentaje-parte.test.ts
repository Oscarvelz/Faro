// @ts-nocheck
/* LA FAMILIA DEL PORCENTAJE (frente diagnosticado el
 * 2026-12-24): la parte que una partida es de los gastos
 * se sirve como porcentaje, nunca como monto; la forma
 * desnuda sirve el reparto del período; las cuotas quedan
 * fuera del total y se nombran aparte (fallo 9); lo sin
 * categoría se nombra como lo que es (fallo 3); y las
 * familias vecinas (la diferencia entre períodos, el
 * porcentaje del sueldo) no se tocan. La forma de la
 * servida es la de la casa (ola 847): la partida nombrada
 * entre comillas y, en español, la coma decimal. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

function frio(p: string, lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: "2026-11-28T12:00:00.000Z" };
  const r = answerBankQuestion(state, KEY_PRUEBA, lang, names, p, ctx as any, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : `(${r.kind})`;
}

test("la parte nombrada se sirve como porcentaje, en sus formas y en las dos lenguas", () => {
  assert.match(frio("que parte de mis gastos es renta"), /«Renta» es el 30,2% de tus gastos: \$950 de \$2,649\.44 y C\$18,312\.15 \(en total, convertido a dólares, \$3,149\.44\)/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188)
  assert.match(frio("que porcentaje de mis gastos es la renta"), /el 30,2% de tus gastos/);
  assert.match(frio("cuanto por ciento de mis gastos es renta"), /el 30,2% de tus gastos/);
  assert.match(frio("cuanto representa la renta en mis gastos"), /el 30,2% de tus gastos/);
  assert.match(frio("la renta que porcentaje es de mis gastos"), /el 30,2% de tus gastos/);
  assert.match(frio("que porcentaje de mis gastos es casa"), /el 34,5% de tus gastos: \$1,085\.99 de \$2,649\.44 y C\$18,312\.15 \(en total, convertido a dólares, \$3,149\.44\)/); // forma de la ley 41 (ENMIENDA 1.3.1188)
  assert.match(frio("what percentage of my expenses is rent", "en"), /"Rent" is 30\.2% of your spending: \$950 of \$2,649\.44 and C\$18,312\.15 \(in total, converted to dollars, \$3,149\.44\)/); // forma de la ley 41 (ENMIENDA 1.3.1188)
  assert.match(frio("what part of my expenses is rent", "en"), /"Rent" is 30\.2% of your spending/);
});

test("la parte servida como monto era el defecto: ninguna forma de la familia sirve el monto solo", () => {
  for (const p of ["cuanto por ciento de mis gastos es renta", "cuanto representa la renta en mis gastos"]) {
    const v = frio(p);
    assert.ok(!/^En este mes gastaste \$950 en Renta/.test(v), v);
    assert.match(v, /30,2%/);
  }
});

test("el total es el gasto sin cuotas, y las cuotas se nombran aparte (fallo 9)", () => {
  const v = frio("que parte de mis gastos es renta");
  assert.match(v, /de \$2,649\.44 y C\$18,312\.15 \(en total, convertido a dólares, \$3,149\.44\)/); // forma de la ley 41 (ENMIENDA 1.3.1188)
  assert.match(v, /Aparte, las cuotas de préstamo del periodo suman \$285: son pago de deuda, no gasto/);
});

test("la forma desnuda sirve el reparto del período", () => {
  const v = frio("cual es el porcentaje de mis gastos");
  assert.match(v, /tus gastos se reparten así: Casa 34,5% \(\$1,085\.99\)/);
  assert.match(v, /convertido a dólares, \$3,149\.44/); // el total va nombrado como convertido (ENMIENDA 1.3.1188)
  /* La frase de las Novedades: «¿cómo se reparten mis
   * gastos?» sirve el mismo reparto (resto del Corredor). */
  assert.match(frio("como se reparten mis gastos"), /tus gastos se reparten así: Casa 34,5%/);
  /* El día nombrado cede a la puerta del día (C3995). */
  assert.doesNotMatch(frio("hey wednesday spending breakdown?", "en"), /breaks down like this/);
  assert.match(frio("como se reparte mi gasto"), /tus gastos se reparten así/);
});

test("el período nombrado manda: el mes pasado se mide en su mes", () => {
  assert.match(frio("que porcentaje de mis gastos fue comida el mes pasado"), /En el mes pasado, «Comida» es el 3,4% de tus gastos: \$80 de \$2,324\.44/);
});

test("lo sin categoría tiene su parte y su nombre (fallo 3)", () => {
  assert.match(frio("que parte de mis gastos es lo sin categoria"), /«Lo sin categoría» es el 0% de tus gastos/);
});

test("la partida que el libro no conoce recibe la falta con su nombre, no una cifra ajena", () => {
  const v = frio("que porcentaje de mis gastos es el yate");
  assert.match(v, /No tienes nada anotado como «yate» en tus gastos de este mes/);
});

test("las familias vecinas no se tocan", () => {
  assert.match(frio("que porcentaje de mi sueldo gasto en renta"), /de lo que ganas/);
  /* Fila C1010 del campo: la queda del sueldo en inglés trae
   * la marca («how much of») y el ámbito («spending») y no es
   * de esta familia; la puerta cede al sueldo. */
  assert.doesNotMatch(frio("how much of my paycheck is left after todays spending", "en"), /of your spending:/);
  assert.match(frio("cual es la diferencia en porcentaje entre este mes y el pasado"), /Gastaste \$825 más este mes que el pasado/);
});

test("la forma desnuda sirve el reparto y nombra las otras lecturas servibles", () => {
  /* Espécimen de Oscar en su teléfono (2026-12-26): la forma
   * a secas caía al desconocido sin contexto. Sirve el
   * reparto del período — la misma composición de la forma
   * con palabras — y la nota nombra la parte de una partida
   * y el porcentaje de ahorro, las dos con su frase. */
  const v = frio("porcentaje de mi dinero");
  assert.match(v, /tus gastos se reparten así: Casa 34,5%/);
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: "2026-11-28T12:00:00.000Z" };
  const r2: any = answerBankQuestion(state, KEY_PRUEBA, "es", names, "porcentaje de mi dinero", ctx as any, HOY_PRUEBA);
  assert.match(r2.note ?? "", /qué porcentaje de mis gastos es la renta/);
  assert.match(r2.note ?? "", /qué porcentaje ahorro/);
  const v3 = frio("percentage of my money", "en");
  assert.match(v3, /your spending breaks down like this/);
  /* La tasa de ahorro sigue en su puerta: la desnuda no la
   * toca, porque su forma trae la palabra del ahorro. */
  assert.doesNotMatch(frio("porcentaje de ahorro"), /se reparten así/);
});

test("la forma canónica de la ola 847 queda en su puerta, con su forma", () => {
  /* RE-CLAVO (armonización, Enmienda 20, 2026-12-26): el
   * comandante falló que las dos puertas se armonizan sobre
   * la base del fallo 9. La puerta de la 847 ya no cuenta la
   * cuota dentro: su base es $3,149.44, la Renta da 30,2% y
   * la cuota se nombra aparte — la misma cifra que esta
   * puerta da en su grafía. El clavo anterior (27,7% de
   * $3,434.44) clavaba la base derogada por el fallo. */
  assert.match(frio("que porcentaje de mi gasto es la renta"), /«Renta» es el 30,2% de tu gasto de este mes: \$950 de \$2,649\.44 y C\$18,312\.15 \(en total, convertido a dólares, \$3,149\.44\)/); // forma de la ley 41 (ENMIENDA 1.3.1188)
});
