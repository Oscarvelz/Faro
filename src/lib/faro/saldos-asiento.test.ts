/* EL ASIENTO DEL SALDO DECLARADO (Paso 3, corte SALDOS,
 * 2026-12-22): la forma real del libro contra el lector
 * sellado. Un libro inventado mínimo, con sus cifras
 * calculadas a mano: la lectura ancla, la diferencia se
 * dice, la duplicada sale por su falta, la futura no entra,
 * y la lectura sobrevive a la recarga entera del libro por
 * su puerta (isLedgerDeep) y por el JSON. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, isLedgerDeep, makeNamer } from "./defaults.ts";
import { anotarSaldo, lecturasDeCuenta } from "./saldos-libro.ts";
import { proyectarParaSaldos, saldosSombra } from "./adaptador-saldos.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState, Line } from "./types.ts";

const CTA = "cta-inventada";
const HOY = "2026-11-28";

function linea(id: string, kind: Line["kind"], amountMinor: number, bookedOn: string): Line {
  return {
    id, seriesId: "", monthKey: "2026-11", kind, concept: id, amountMinor, currency: "USD",
    active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "",
    providerId: "", productCode: "", productUrl: "", cadence: "monthly", nextDue: "",
    aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [],
    bookedOn, sourceId: CTA,
  } as Line;
}

function libroInventado(): LedgerState {
  const base = createInitial("es");
  const state: LedgerState = {
    ...base,
    structure: {
      ...base.structure,
      catalog: [...base.structure.catalog, { id: CTA, nameKey: "", customName: "Banco Inventado", icon: "", hidden: false, order: 99, kind: "acct", urlTemplate: "" }],
    },
    months: {
      "2026-11": {
        lines: [
          linea("i1", "income-fixed", 100000, "2026-11-05"),
          linea("g1", "expense-fixed", 25000, "2026-11-10"),
          linea("i2", "income-fixed", 50000, "2026-11-20"),
        ],
      },
    },
  };
  return state;
}

const nombreDe = (state: LedgerState) => {
  const names = makeNamer(state.structure, "es");
  return (id: string) => names.catalog(id);
};

describe("saldos · asiento en la forma real", () => {
  test("sin lecturas, el destino no existe: cero posiciones y el libro pasa su puerta", () => {
    const state = libroInventado();
    const { sombra, resultado } = saldosSombra(state, HOY, nombreDe(state));
    assert.equal(sombra.posiciones, 0);
    assert.equal(resultado.saldos.length, 0);
    assert.equal(sombra.faltas, 0);
    assert.ok(isLedgerDeep(state));
  });

  test("la lectura ancla: diferencia dicha, saldo anclado y duplicada por su falta", () => {
    let state = libroInventado();
    state = anotarSaldo(state, CTA, { on: "2026-11-15", at: "2026-11-15T12:00:00.000Z", balanceMinor: 70000, currency: "USD", src: "manual" });
    state = anotarSaldo(state, CTA, { on: "2026-11-15", at: "2026-11-15T13:00:00.000Z", balanceMinor: 99900, currency: "USD", src: "manual" });
    state = anotarSaldo(state, CTA, { on: "2026-12-01", at: "2026-11-20T12:00:00.000Z", balanceMinor: 1, currency: "USD", src: "shot" });
    const { sombra, resultado } = saldosSombra(state, HOY, nombreDe(state));
    assert.equal(sombra.posiciones, 1);
    const p = resultado.saldos[0];
    assert.equal(p.cuenta, "Banco Inventado");
    assert.equal(p.declarado, 700);
    assert.equal(p.fechaLectura, "2026-11-15");
    /* Hasta el día de la lectura los movimientos suman 750; el banco declara 700: difieren en 50. */
    assert.equal(p.diferenciaEnLectura, 50);
    /* El anclado: 700 declarados + 500 posteriores = 1,200. */
    assert.equal(p.saldo, 1200);
    assert.equal(p.lecturas, 1);
    assert.ok(resultado.faltas.some((f) => f.dato === "saldo_duplicado"));
    assert.equal(lecturasDeCuenta(state, CTA).length, 3);
  });

  test("la lectura sobrevive a la recarga: JSON entero y la puerta del libro", () => {
    let state = libroInventado();
    state = anotarSaldo(state, CTA, { on: "2026-11-15", at: "2026-11-15T12:00:00.000Z", balanceMinor: 70000, currency: "USD", src: "shot" });
    const recargado = JSON.parse(JSON.stringify(state)) as LedgerState;
    assert.ok(isLedgerDeep(recargado));
    const { resultado } = saldosSombra(recargado, HOY, nombreDe(recargado));
    assert.equal(resultado.saldos.length, 1);
    assert.equal(resultado.saldos[0].declarado, 700);
    assert.equal(lecturasDeCuenta(recargado, CTA)[0].src, "shot");
  });

  test("sobre el libro de prueba sin lecturas, la sombra lee cero posiciones", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const { sombra } = saldosSombra(state, HOY_PRUEBA, (id) => names.catalog(id));
    assert.equal(sombra.posiciones, 0);
    assert.equal(sombra.faltas, 0);
    const { lineas } = proyectarParaSaldos(state, (id) => names.catalog(id));
    assert.ok(lineas.length > 1000);
  });
});
