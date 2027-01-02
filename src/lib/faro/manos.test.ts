// @ts-nocheck
/* LAS MANOS DETRÁS DE LA CASCADA (frente de las manos,
 * 2026-12-26): la mano reformula, no contesta; su asiento
 * es el desconocido de la cascada, y si la cascada también
 * calla sobre la pregunta formulada, el desconocido queda
 * en pie. Las disciplinas: solo palabras conocidas, solo
 * formas probadas del motor, dirección y tema contra el
 * libro; la categoría en dos cajones calla; el rango
 * español se formula «se me fue»; la pregunta en qué y la
 * preposición colgando callan; el nombre traducido de un
 * concepto libre no viaja. Delante, el veto de remesas y
 * la cerca de la despensa. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { manoPara } from "./manos.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

function frio(p: string, lang: "es" | "en" = "es", state = libroPrueba()) {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q", now: "2026-11-28T12:00:00.000Z" };
  const r = answerBankQuestion(state, KEY_PRUEBA, lang, names, p, ctx as any, HOY_PRUEBA);
  return r.kind === "answer" ? r.verdict : `(${r.kind})`;
}
const mano = (p: string, lang: "es" | "en" = "es", state = libroPrueba()) => manoPara(state, p, lang, HOY_PRUEBA);

test("la ganancia: lo que la cascada callaba, la mano lo formula y la cascada lo sirve", () => {
  /* En el árbol de control esta frase cae al desconocido;
   * la mano de «me deben» la reformula a su forma canónica
   * y la cascada sirve la cifra del libro. */
  assert.equal(mano("¿cuánto me están debiendo?"), "¿Cuánto me deben en total?");
  assert.match(frio("¿cuánto me están debiendo?"), /Te deben \$300 en total/);
});

test("la reformulación conserva período, tema y concepto, en la forma del motor", () => {
  assert.equal(mano("¿cuánto desembolsé en luz el mes pasado?"), "¿Cuánto gasté en luz el mes pasado?");
  assert.equal(mano("¿cuánto puse en gasolina en octubre?"), "¿Cuánto gasté en gasolina en octubre?");
  assert.equal(mano("¿cuánto me debe Carlos?"), "¿Cuánto me debe Carlos?");
  /* La segunda versión: el rango de meses en español se
   * formula «se me fue», no «gasté». */
  assert.equal(mano("¿cuánto gasté entre septiembre y octubre?"), "¿Cuánto se me fue entre septiembre y octubre?");
});

test("el veto de remesas y la cerca de la despensa van delante de las manos", () => {
  assert.equal(mano("¿cuánto me han mandado este mes?"), null);
  assert.equal(mano("¿cuánto me mandaron de remesa?"), null);
  /* La cerca medida por el juez: lo recibido leído como
   * despensa era el choque; con marco de llegada, la mano
   * no formula concepto con esa palabra. */
  assert.equal(mano("¿cuánto gasté en lo que me han mandado?"), null);
  assert.equal(mano("how much did I get in remittances last month?", "en"), null);
});

test("las disciplinas callan: en qué, colgada, palabra ajena, nombre del otro lado, dirección contraria", () => {
  /* La tercera versión: pide en qué, no cuánto. */
  assert.equal(mano("what did I spend on last month?", "en"), null);
  /* La preposición colgando siempre calla. */
  assert.equal(mano("how much did I spend on", "en"), null);
  /* Palabra que la mano no conoce: el mes inventado. */
  assert.equal(mano("¿cuánto gasté en luz en el mes de las flores?"), null);
  /* El concepto que el libro no tiene. */
  assert.equal(mano("¿cuánto gasté en yate el mes pasado?"), null);
  /* La dirección contraria no es de la mano de «me deben». */
  assert.equal(mano("¿cuánto le debo a Carlos?"), null);
  /* El nombre traducido de un concepto libre no viaja: el
   * motor de la casa no lee «luz» dentro de la pregunta en
   * inglés, y la mano serviría otra pregunta. */
  assert.equal(mano("how much went out on electricity last month?", "en"), null);
});

test("la categoría con el mismo nombre en dos cajones calla", () => {
  /* La segunda versión: el motor suma un solo cajón; con el
   * nombre en dos, la mano no formula. */
  assert.equal(mano("¿cuánto gasté en transporte el mes pasado?"), "¿Cuánto gasté en transporte el mes pasado?");
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const idTransporte = Object.values(state.months).flatMap((m: any) => m.lines).find((l: any) => l.categoryId && names.cat(l.categoryId) === "Transporte")?.categoryId;
  const base = state.structure.categories.find((c: any) => c.id === idTransporte);
  state.structure.categories.push({ ...base, id: "x-transporte-dup" });
  const mes = state.months[KEY_PRUEBA];
  mes.lines.push({ id: "x-dup-1", monthKey: KEY_PRUEBA, currency: "USD", active: true, bookedOn: `${KEY_PRUEBA}-10`, subId: undefined, kind: "expense", amountMinor: 1000, concept: "Taxi", categoryId: "x-transporte-dup" });
  assert.equal(mano("¿cuánto gasté en transporte el mes pasado?", "es", state), null);
});

test("el fragmento es del hilo, no de la mano: sin verbo y sin cabeza calla, y con marco la conjunción calla", () => {
  /* Medido en el campo contra la 1084: 17 filas que el
   * control servía por el hilo cambiaban cuando la mano
   * contestaba el fragmento por su cuenta o dejaba una
   * respuesta cuyo marco envenenaba el turno siguiente. */
  assert.equal(mano("transporte?"), null);
  assert.equal(mano("y en comida"), null);
  assert.equal(mano("how much", "en"), null);
  assert.equal(mano("and on cards", "en"), null);
  assert.equal(manoPara(libroPrueba, "y con tarjeta?", "es", HOY_PRUEBA, true), null);
  assert.equal(manoPara(libroPrueba, "and what did I spend?", "en", HOY_PRUEBA, true), null);
  /* Y la dirección de «me deben»: lo debido sobre lo que
   * yo debo no es deuda a favor. */
  assert.equal(mano("total owed on loans", "en"), null);
  assert.equal(mano("cuanto me falta pagar de la deuda con mi papa"), null);
  assert.equal(mano("the shop rent, is anything owed", "en"), null);
  assert.equal(mano("total owed to people", "en"), null);
  assert.equal(mano("whats still owed", "en"), null);
  /* El concepto que el libro no tiene no se tira: la mano
   * no formula la pregunta desnuda por el mes entero. */
  assert.equal(mano("gaste en el dentista"), null);
  assert.equal(mano("spent money at the dentist", "en"), null);
  assert.equal(mano("de cuanto fue el recibo"), null);
  assert.match(mano("gaste en la farmacia") ?? "", /en farmacia/);
});

test("la obligación no es un gasto pasado: el «tengo que pagar» no se reformula", () => {
  /* Sin cabeza delante, la mano no hereda confianza: su
   * tolerancia a la palabra desconocida nace en cero, y
   * «mañana» es palabra de tiempo que la mano no trata.
   * «Tengo que pagar la luz mañana» es una obligación, no
   * una pregunta por el gasto: la mano calla y la frase
   * sigue su camino de siempre. */
  assert.equal(mano("Tengo que pagar la luz mañana"), null);
  assert.equal(mano("I have to pay the light bill tomorrow", "en"), null);
  assert.doesNotMatch(frio("Tengo que pagar la luz mañana"), /gastaste \$45 en Luz/);
});

test("lo que la cascada ya sirve no cambia: la mano solo vive en su silencio", () => {
  assert.match(frio("¿cuánto gasté en luz el mes pasado?"), /En el mes pasado gastaste \$53 en Luz/);
  assert.match(frio("¿cuánto me han mandado este mes?"), /mandaste \$230 y C\$18,312\.15 \(en total, convertido a dólares, \$730\) en remesas/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188)
  assert.match(frio("¿cuánto gasté en yate el mes pasado?"), /No tengo nada anotado como «yate»/);
});
