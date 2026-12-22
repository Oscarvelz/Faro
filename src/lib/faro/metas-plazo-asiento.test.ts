/* EL ASIENTO DE LA META CON PLAZO (Paso 3, frente del cubo 2,
 * 2026-12-22): la forma real del libro contra el lector de la
 * casa y el servicio por la caja entera. El libro inventado es
 * el caso en curso del banco del modelo con sus cifras fijadas
 * a mano: blanco 1,200, apartado 770.72, restante 429.28, 71
 * días y ritmo 6.05 a hoy 2026-12-20. La lectura sobrevive a
 * la recarga entera; sin plazo, la puerta no existe. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, isLedgerDeep, makeNamer } from "./defaults.ts";
import { leerMetasPlazoLibro, metasPlazoSombra } from "./metas-plazo-libro.ts";
import { answerBankQuestion } from "./ask2.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState, Line } from "./types.ts";

const HOY = "2026-12-20";
const KEY = "2026-12";
const SERIE = "s-viaje-zulu";

function linea(id: string, p: Partial<Line>): Line {
  return {
    id, seriesId: SERIE, monthKey: "2026-09", kind: "expense-fixed", concept: id, amountMinor: 0, currency: "USD",
    active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "",
    providerId: "", productCode: "", productUrl: "", cadence: "monthly", nextDue: "",
    aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [],
    bookedOn: "2026-09-01", sourceId: "",
    ...p,
  } as Line;
}

function libroConPlazo(conPlazo = true): LedgerState {
  const base = createInitial("es");
  const cat = base.structure.categories.find((c) => c.role === "savings");
  assert.ok(cat);
  const sub = cat.subs.find((s) => s.id.endsWith(".meta"))?.id ?? cat.subs[0]?.id ?? "";
  const decl = linea("d1", {
    concept: "Viaje Zulu", categoryId: cat.id, subId: sub, amountMinor: 0,
    bookedOn: "2026-09-01", monthKey: "2026-09", targetMinor: 120000,
    ...(conPlazo ? { plazo: "2027-03-01" } : {}),
  });
  const a1 = linea("a1", { concept: "Viaje Zulu", categoryId: cat.id, subId: sub, amountMinor: 40000, bookedOn: "2026-09-15", monthKey: "2026-09" });
  const a2 = linea("a2", { concept: "Viaje Zulu", categoryId: cat.id, subId: sub, amountMinor: 37072, bookedOn: "2026-10-15", monthKey: "2026-10" });
  return {
    ...base,
    months: {
      "2026-09": { lines: [decl, a1] },
      "2026-10": { lines: [a2] },
    },
  };
}

describe("metas-plazo · el lector en la forma real", () => {
  test("el caso en curso, con las cifras del banco del modelo", () => {
    const state = libroConPlazo();
    const r = leerMetasPlazoLibro(state, HOY, (id) => id);
    assert.equal(r.posiciones.length, 1);
    const p = r.posiciones[0];
    assert.equal(p.nombre, "Viaje Zulu");
    assert.equal(p.blanco, 1200);
    assert.equal(p.apartado, 770.72);
    assert.equal(p.restante, 429.28);
    assert.equal(p.diasRestantes, 71);
    assert.equal(p.ritmoDiarioNecesario, 6.05);
    assert.equal(p.estado, "en_curso");
    assert.equal(r.faltas.length, 0);
  });
  test("la lectura sobrevive a la recarga entera del libro, con su plazo", () => {
    const state = libroConPlazo();
    const copia = JSON.parse(JSON.stringify(state)) as LedgerState;
    assert.equal(isLedgerDeep(copia), true);
    const r = leerMetasPlazoLibro(copia, HOY, (id) => id);
    assert.equal(r.posiciones.length, 1);
    assert.equal(r.posiciones[0].plazo, "2027-03-01");
    assert.equal(r.posiciones[0].ritmoDiarioNecesario, 6.05);
  });
  test("sin plazo, la meta no aparece en esta lectura", () => {
    const r = leerMetasPlazoLibro(libroConPlazo(false), HOY, (id) => id);
    assert.equal(r.posiciones.length, 0);
  });
  test("sobre libroPrueba, que no declara blancos ni plazos: cero posiciones", () => {
    const { sombra } = metasPlazoSombra(libroPrueba(), HOY_PRUEBA, (id) => id);
    assert.equal(sombra.posiciones, 0);
  });
});

function pregunta(state: LedgerState, q: string) {
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY, display: "USD", makeId: () => "q1", now: `${HOY}T12:00:00.000Z` } as never;
  return answerBankQuestion(state, KEY, "es", names, q, ctx, HOY);
}

describe("metas-plazo · el servicio por la caja entera", () => {
  test("cuánto falta: la cifra con su plazo y su cita", () => {
    const r = pregunta(libroConPlazo(), "cuanto me falta para la meta del viaje zulu");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "meta");
      assert.ok(r.verdict.includes("$429.28"), r.verdict);
      assert.ok(r.verdict.includes("Viaje Zulu"), r.verdict);
      assert.ok(r.verdict.includes("1 de marzo de 2027"), r.verdict);
      assert.deepEqual(r.source, ["central.queda"]);
    }
  });
  test("apartar al día: el ritmo del modelo", () => {
    const r = pregunta(libroConPlazo(), "cuanto tengo que apartar al dia para la meta del viaje zulu");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "meta");
      assert.ok(r.verdict.includes("$6.05"), r.verdict);
    }
  });
  test("cuánto falta por mes: el ritmo derivado, con su definición", () => {
    const r = pregunta(libroConPlazo(), "cuanto me falta por mes para la meta del viaje zulu");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "meta");
      // 429.28 × 30.4375 / 71 = 184.03, el mes medio declarado.
      assert.ok(r.verdict.includes("$184.03"), r.verdict);
    }
  });
  test("cuánto debería llevar: el esperado lineal entre los dos días", () => {
    const r = pregunta(libroConPlazo(), "cuanto deberia llevar a estas alturas en la meta del viaje zulu");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "meta");
      // 1,200 × 110 / 181 = 729.28 (del 1 de septiembre al 20 de diciembre).
      assert.ok(r.verdict.includes("$729.28"), r.verdict);
      assert.ok(r.verdict.includes("$770.72"), r.verdict);
    }
  });
  test("voy a llegar: el estado, con su ritmo", () => {
    const r = pregunta(libroConPlazo(), "voy a llegar a la meta del viaje zulu");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "meta");
      assert.ok(r.verdict.includes("$429.28"), r.verdict);
    }
  });
  test("sin plazo en el libro, la puerta no sirve el ritmo", () => {
    const r = pregunta(libroConPlazo(false), "cuanto tengo que apartar al dia para la meta del viaje zulu");
    assert.ok(!(r.kind === "answer" && r.family === "meta"), JSON.stringify(r).slice(0, 200));
  });
});
