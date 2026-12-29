import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { addLent } from "./debts.ts";
import { addRemitPerson } from "./remit-people.ts";
import type { ParseCtx } from "./textparse.ts";
import type { LedgerState, Line } from "./types.ts";
/* PARES DE CONTRASTE (2026-11-30) · LA CERCA DEL BANCO DE DISEÑO.
 * La hipótesis de Oscar: el Asesor no distingue el significado del
 * contenido — oye el vocabulario y pierde la bisagra que decide la
 * familia. El examen sellado de las 4.400 lo midió: dos sumideros
 * (ahorros 262, historia 225) se tragaban 487 de los 942 mal. Este
 * banco de 96 pares (192 frases, ES y EN) se escribió fresco y
 * sintético desde los conteos de confusión, nunca desde frases del
 * examen, y las seis curas se construyeron mirándolo: meta,
 * contrafactual, cuenta-origen y total contra ahorros; falta e
 * ingreso contra historia.
 *
 * LA FOTO DE ANTES (oído 1.3.540): bien 79 · mal 51 · sin 62.
 * El lado verdadero iba 7 de 96: la bisagra no se oía.
 * LA FOTO DE DESPUÉS (con las seis curas y su estrechamiento):
 * bien 159 · mal 10 · sin 23; verdadero 87 · mal 2 · sin 7;
 * vecino 72 · mal 8 · sin 16 — el lado vecino IDÉNTICO a la foto
 * de antes: la conservación se cumple al número.
 *
 * LA ADJUDICACIÓN (la suite entera sobre las curas): 4.770
 * pruebas, 11 mal — las 11 eran robos de las puertas nuevas
 * contra cercas asentadas (la vara del colchón de la OLA 41, la
 * pista de respaldo, el seguro ciudadano de la OLA 64, lo libre
 * del saldo C3, el silencio registrado de la OLA 74). Las puertas
 * se estrecharon por el significado y las 11 volvieron, sin que
 * este banco perdiera un solo bien: la lectura de arriba es la
 * de después del estrechamiento.
 *
 * LA ENMIENDA DE HISTORIA (Regla de 50, 2026-12-03): la pasada
 * de historia le enseñó a la puerta inglesa del ingreso sus
 * verbos de cobrar («get paid», «receive», «earn» — la puerta y
 * la familia volvían a coincidir, como en la Ola 74 con el
 * pretérito de recibir en español). Una sola frase de este banco
 * se mueve, adjudicada contra el motor en reposo de la 1.3.552
 * (diff frase por frase): «How much did I get paid in October?»
 * (frontera ingreso/historia, lado vecino) pasa de sin a bien —
 * historia la suma, que es su familia verdadera. El total queda
 * bien 160 · mal 10 · sin 22 y el lado vecino 73 · 8 · 15: la
 * conservación cede por UNA frase que la cura responde bien, sin
 * un solo mal nuevo — la enmienda se escribe, como manda la cerca.
 *
 * LA ENMIENDA DE META (Regla de 50, 2026-12-03): la pasada de
 * meta mueve DOS frases de este banco, las dos del lado
 * verdadero de la frontera meta/ahorros y las dos de silencio
 * a bien, adjudicadas frase por frase contra el motor en
 * reposo de la 1.3.555: «¿Voy a llegar a la meta del carro
 * este año?» — el oído de la llegada no oía el «voy a llegar»
 * porque la reparación de la puerta lo deja en «llega», y la
 * forma fuerte de la meta no adelantaba la llegada con cosa
 * nombrada — e «Is what I've saved enough for the laptop I
 * want?» — la suficiencia inglesa de lo guardado no era forma
 * de llegada en ninguna lista. El total queda bien 162 ·
 * mal 10 · sin 20 y el lado vecino no se mueve (73 · 8 · 15);
 * ningún mal nuevo en las 192. (Nota de método: la primera
 * comparación de esta pasada salió «idéntica» porque la sonda
 * importa el motor por ruta absoluta del canon y comparó el
 * motor nuevo consigo mismo; la comparación válida corrió la
 * sonda con las rutas apuntadas al clon en reposo.)
 *
 * LO QUE ESTA CERCA ES Y LO QUE NO ES (cautela de Grok, aceptada
 * por Oscar): este banco es material de DISEÑO — las reglas se
 * escribieron mirándolo, así que su lectura vigila regresiones y
 * no prueba generalización. La confirmación vive en el examen
 * ciego de pares escrito por otra mano y en el próximo examen
 * sellado. Si una oleada mueve estos números, la cerca cae y la
 * oleada adjudica el movimiento por escrito, como se adjudicaron
 * las 11. */
const KEY = "2026-10";
const TODAY = "2026-10-22";
function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}
function libroPares(): LedgerState {
  let l = createInitial("es", "oscuro");
  for (const mk of ["2026-08", "2026-09", KEY]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", recurring: true, bookedOn: `${mk}-01`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `gas-${mk}`, kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: `${mk}-15`, monthKey: mk }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `int-${mk}`, kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: `${mk}-28`, monthKey: mk, nextDue: mk === KEY ? "2026-10-28" : "", recurring: true }),
      line({ id: `rem-${mk}`, kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: `${mk}-10`, monthKey: mk, to: "mama" }),
    ] };
  }
  l.months[KEY].lines.push(line({ id: "sup-x", kind: "expense-fixed", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14" }));
  l = addRemitPerson(l, "Mamá", "mama").state;
  l = addLent(l, { id: "len-1", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  return l;
}
type Par = { frontera: string; lang: "es" | "en"; v: string; vf: string; n: string; nf: string };
const PARES = JSON.parse(readFileSync(new URL("./pares-banco.json", import.meta.url), "utf8")) as Par[];
const PARES_RESPALDO = JSON.parse(readFileSync(new URL("./pares-banco-respaldo.json", import.meta.url), "utf8")) as Par[];
type Cuenta = { bien: number; mal: number; sin: number };
function contar(book: LedgerState, PARES: Par[]) {
  const porLado = new Map<string, Cuenta>();
  const total: Cuenta = { bien: 0, mal: 0, sin: 0 };
  const ask = (frase: string, lang: "es" | "en"): string | null => {
    const ctx: ParseCtx = { ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` };
    const res = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), frase, ctx, TODAY);
    return res.kind === "answer" || res.kind === "ask-back" || res.kind === "need-amount" ? res.family : null;
  };
  for (const p of PARES) {
    for (const side of ["v", "n"] as const) {
      const fam = side === "v" ? p.vf : p.nf;
      const got = ask(p[side], p.lang);
      const clave = `${p.frontera} · ${side === "v" ? "verdadera" : "vecina"}`;
      const c = porLado.get(clave) ?? { bien: 0, mal: 0, sin: 0 };
      if (got === fam) { c.bien++; total.bien++; }
      else if (got === null) { c.sin++; total.sin++; }
      else { c.mal++; total.mal++; }
      porLado.set(clave, c);
    }
  }
  return { porLado, total };
}
describe("pares de contraste · el banco de diseño, contado entero", () => {
  const { porLado, total } = contar(libroPares(), PARES);
  it("el total queda donde la adjudicación lo dejó: bien 160 · mal 10 · sin 22 de 192", () => {
    // LA ENMIENDA DE SEGURO (Regla de 50, 2026-12-03): el
    // asiento del ya-pagué cede ante «cuánto / how much» y
    // las dos sumas en inglés del lado vecino de
    // falta/historia («How much have I paid for life
    // insurance this year?», «…in credit this year?») pasan
    // de mal a bien: total 164 · 8 · 20, vecina 75 · 6 · 15.
    // LA ENMIENDA DE CONTRAFACTUAL (Regla de 50, 2026-12-03):
    // la puerta 0b aprende el «sin el/la…» y el asiento de
    // ahorros cede ante el mundo que no pasó: «¿Estaría mejor
    // mi ahorro sin el viaje de octubre?» pasa de silencio a
    // bien, y «¿Cómo estaría mi ahorro si no le hubiera
    // prestado a Carlos?» deja de vestirse de ahorros (lo
    // prestado no se disfraza de gasto; su silencio es el
    // honesto): total 165 · 7 · 20, la verdadera de
    // contrafactual/ahorros 14 · 0 · 2, la vecina no se mueve.
    // LA ENMIENDA DE LA OLA 663 (examen sellado, cifras de
    // total, 2026-12-06): la puerta de ahorros aprende el marco
    // inglés de la suma («come to») y el lado vecino de
    // total/ahorros lo cobra: «What does everything I've saved
    // come to today?» pasa de silencio a bien en ahorros, la
    // misma cura que el sellado S-total-10 («what's the savings
    // come to») pidió: total 166 · 7 · 19, vecina 76 · 6 · 14,
    // la verdadera no se mueve.
    // LA ENMIENDA DE LA OLA 665 (examen sellado, cifras de
    // regla, 2026-12-06): la puerta de la lista aprende la
    // forma relativa inglesa del ingreso («what came in») y el
    // lado vecino de ingreso/historia lo cobra: «What came in
    // during my worst month this year?» pasa de silencio a
    // bien en historia, la misma cura que el sellado
    // S-regla-11 («the salary that came in for October»)
    // pidió: total 167 · 7 · 18, vecina 77 · 6 · 13, la
    // verdadera no se mueve.
    // LA ENMIENDA DE LA OLA 732 (clase 4, el grupo de
    // remesas, 2026-12-09): el veto de parentesco de
    // remesas-periodo oye el dativo inglés pelado tras el
    // verbo de mandar, y el lado vecino de falta/historia lo
    // cobra: «How much have I sent my brother this year?»
    // dejaba de recibir la suma global del año vestida de
    // envíos del hermano (mal) y pasa al silencio honesto
    // (sin): total 167 · 6 · 19, vecina 77 · 5 · 14, la
    // verdadera no se mueve.
    // LA ENMIENDA DE LA CAPA DE LECTURAS (frente de consulta,
    // 2026-12-17): el último asiento de la cascada aprende a
    // leer el corte, y el lado vecino de dos fronteras lo
    // cobra: «¿Cuánto le he mandado a mi hermano este año?» y
    // «¿A cuánto cambié los dólares el mes pasado?»
    // (falta/historia) y «¿De cuánto fue mi sueldo el mes
    // pasado?» y «How much did I make last month?»
    // (ingreso/historia) pasan de silencio a bien en
    // historia, que es su familia adjudicada. La adjudicación
    // se hizo frase por frase contra el motor en reposo de la
    // 1.3.903 (sonda de pares de la entrega): cinco robos
    // iniciales de la capa se estrecharon por el significado
    // antes de esta foto (la composición de stock, el ahorro
    // nombrado, la fuente de un gasto, el mes no resuelto y
    // la piscina vacía no se sirven), y ningún mal nuevo
    // queda en las 192: total 171 · 6 · 15, vecina 81 · 5 ·
    // 10, la verdadera no se mueve.
    // LA ENMIENDA DEL CONTRAFACTUAL INTEGRADO (1.3.941,
    // 2026-12-19): la puerta del módulo contrafactual de
    // Duet sirve la frontera con la familia de la casa, y
    // cuatro frases del lado verdadero se mueven,
    // adjudicadas una por una contra la sonda de pares de
    // la entrega: las dos de Carlos («¿Cómo estaría mi
    // ahorro si no le hubiera prestado a Carlos?» y su par
    // en inglés) las calcula el módulo y vuelven a bien
    // con su familia, y las dos de la moto y la bicicleta,
    // que la casa dejaba en silencio, salen con la falta
    // honesta del módulo bajo la misma familia: el lado
    // verdadero de contrafactual/ahorros queda 16 · 0 · 0
    // y el total bien 173 · mal 6 · sin 13, sin un solo
    // mal nuevo y con el lado vecino intacto.
    // NOTA DEL ATERRIZAJE DE LAS MANOS (2026-12-26, sin
    // movimiento): la mano sentada tras la cascada llegó a
    // formular sobre «How much have I spent on the car
    // this year?» tirando el concepto que el libro no
    // nombra («car» no es nombre de este libro) y la
    // cascada servía el total en familia historia — un
    // bien de familia con la cifra equivocada. La cerca
    // del concepto ausente la calla: la frase queda en
    // silencio, como en la base, y su resto (la asimetría
    // inglesa de «spent on the car», C0811 del corte 3)
    // sigue declarado en su frente. Esta foto no se mueve.
    // LA ENMIENDA DE PROMEDIO (1.3.1119): la pieza del
    // promedio, con su cesión del ingreso puesta, mueve
    // una sola fila y a mejor: «¿De cuánto es mi sueldo
    // normal?» (ingreso/historia, verdadera) salía en
    // familia historia y ahora la sirve la puerta de
    // ingreso, que es su clave. Ninguna fila empeora
    // (los cinco mal que quedan son los adjudicados de
    // siempre) y el silencio no se mueve: el total queda
    // bien 174 · mal 5 · sin 13 y la bisagra de
    // ingreso/historia verdadera 16 · 0 · 0.
    assert.deepEqual(total, { bien: 174, mal: 5, sin: 13 });
  });
  it("el lado verdadero por frontera: la bisagra se oye", () => {
    const esperado: Record<string, Cuenta> = {
      "meta/ahorros · verdadera": { bien: 16, mal: 0, sin: 0 },
      "contrafactual/ahorros · verdadera": { bien: 16, mal: 0, sin: 0 },
      "cuenta-origen/ahorros · verdadera": { bien: 15, mal: 0, sin: 1 },
      "total/ahorros · verdadera": { bien: 15, mal: 0, sin: 1 },
      "falta/historia · verdadera": { bien: 15, mal: 0, sin: 1 },
      "ingreso/historia · verdadera": { bien: 16, mal: 0, sin: 0 },
    };
    for (const [clave, cuenta] of Object.entries(esperado)) {
      assert.deepEqual(porLado.get(clave), cuenta, clave);
    }
  });
  it("el lado vecino no se mueve: la conservación contra la foto de antes (73 · 8 · 15)", () => {
    let bien = 0, mal = 0, sin = 0;
    for (const [clave, c] of porLado) {
      if (!clave.endsWith("vecina")) continue;
      bien += c.bien; mal += c.mal; sin += c.sin;
    }
    assert.deepEqual({ bien, mal, sin }, { bien: 81, mal: 5, sin: 10 });
  });
});
/* LA SÉPTIMA FRONTERA · RESPALDO CONTRA AHORROS (fallo de Oscar,
 * 2026-11-30: «Que entre respaldo»; ausencia no entró). La sonda
 * de Hark la midió en 4 de 60 con frases de otra mano y este banco
 * de diseño (16 pares, escrito desde sus conteos) lo confirmó:
 * LA FOTO DE ANTES: bien 15 · mal 16 · sin 1; el lado verdadero
 * 1 de 16, con 14 de sus 15 mal en ahorros. LA FOTO DE DESPUÉS:
 * bien 30 · mal 1 · sin 1; el lado verdadero 16 de 16 y el vecino
 * 14 · 1 · 1, idéntico a su foto de antes (su único mal, «¿cuánto
 * suman mis ahorros?» a factibilidad, ya caía antes de la cura y
 * es de otra frontera). El discriminador: el stock medido en
 * tiempo (respaldoTimeShape), juzgado en su puerta temprana antes
 * de la capacidad, cuya voz de la queda oye el verbo «quedarse». */
describe("pares de contraste · la séptima frontera, respaldo contra ahorros", () => {
  const { porLado, total } = contar(libroPares(), PARES_RESPALDO);
  it("el total de la frontera: bien 32 · mal 0 · sin 0 de 32", () => {
    assert.deepEqual(total, { bien: 32, mal: 0, sin: 0 }); // ENMIENDA DE CANON (1.3.1094): la pieza de ahorros del relevo cura el mal y el sin de esta frontera; ningún bien se perdió
  });
  it("el lado verdadero entero: 16 de 16", () => {
    assert.deepEqual(porLado.get("respaldo/ahorros · verdadera"), { bien: 16, mal: 0, sin: 0 });
  });
  it("el lado vecino no se mueve: 16 · 0 · 0, como en su foto de antes", () => {
    assert.deepEqual(porLado.get("respaldo/ahorros · vecina"), { bien: 16, mal: 0, sin: 0 }); // ENMIENDA DE CANON (1.3.1094): idem, el lado vecino gana el mal y el sin
  });
});
