/* EL CRUCE DE LA META CON PLAZO (Paso 3, frente del cubo 2,
 * 2026-12-22): el lector de la casa en la forma real del libro
 * (metas-plazo-libro) contra los dos bancos sellados en ❄️ —
 * el banco del modelo (9 casos) y el banco de precisión
 * (18 filas) — alimentados con libros reales construidos
 * desde los libros planos de los bancos.
 *
 * El mapeo del cruce, declarado: la declaración plana es la
 * línea de ahorro con su blanco (targetMinor) y su plazo, en
 * su propia serie por nombre y orden; el apartado plano es un
 * depósito de la serie de la primera declaración de su nombre.
 * Dos divergencias de la forma real, nombradas por el propio
 * banco de precisión en su LEEME: el apartado en otra moneda
 * se convierte con la tasa del libro (fila TM-08: se afirma al
 * valor convertido), y la declaración sin nombre no existe en
 * la forma real (toda línea resuelve un nombre por su sub), así
 * que su falta `meta` no se afirma: se afirma que no nace
 * posición de ella cuando el libro la trae sin blanco válido,
 * y el resto de la fila corre entero. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { createInitial } from "../defaults.ts";
import { leerMetasPlazoLibro } from "../metas-plazo-libro.ts";
import { convertMinor } from "../money.ts";
import { CASOS } from "./banco.ts";
import { BANCO_METAS_PLAZO } from "./precision/banco.ts";
import type { LineaLibro } from "./tipos.ts";
import type { LedgerState, Line } from "../types.ts";

function linea(id: string, p: Partial<Line>): Line {
  return {
    id, seriesId: "", monthKey: "2026-11", kind: "expense-fixed", concept: id, amountMinor: 0, currency: "USD",
    active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "",
    providerId: "", productCode: "", productUrl: "", cadence: "monthly", nextDue: "",
    aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [],
    bookedOn: "2026-11-01", sourceId: "",
    ...p,
  } as Line;
}

function estadoDe(libro: readonly LineaLibro[]): LedgerState {
  const base = createInitial("es");
  const cat = base.structure.categories.find((c) => c.role === "savings");
  assert.ok(cat, "la estructura trae una categoría de ahorro");
  const sub = cat.subs.find((s) => s.id.endsWith(".meta"))?.id ?? cat.subs[0]?.id ?? "";
  const months: Record<string, { lines: Line[] }> = {};
  const push = (fecha: string, l: Line) => {
    const k = fecha.slice(0, 7);
    (months[k] ??= { lines: [] }).lines.push(l);
  };
  const primeraSerie = new Map<string, string>();
  const conteo = new Map<string, number>();
  let n = 0;
  for (const fl of libro) {
    if (fl.tipo === "meta") {
      const nombre = fl.meta ?? "";
      const i = conteo.get(nombre) ?? 0;
      conteo.set(nombre, i + 1);
      const sid = `sx-${nombre}-${i}`;
      if (i === 0) primeraSerie.set(nombre, sid);
      push(fl.fecha, linea(`d${n++}`, {
        seriesId: sid, concept: nombre, amountMinor: 0, currency: fl.moneda as Line["currency"],
        bookedOn: fl.fecha, monthKey: fl.fecha.slice(0, 7), categoryId: cat.id, subId: sub,
        targetMinor: Math.round(fl.monto * 100), plazo: fl.plazo,
      }));
    } else if (fl.tipo === "ahorro" && fl.hacia !== undefined) {
      const sid = primeraSerie.get(fl.hacia) ?? `sx-${fl.hacia}-0`;
      push(fl.fecha, linea(`a${n++}`, {
        seriesId: sid, concept: fl.hacia, amountMinor: Math.round(fl.monto * 100), currency: fl.moneda as Line["currency"],
        bookedOn: fl.fecha, monthKey: fl.fecha.slice(0, 7), categoryId: cat.id, subId: sub,
      }));
    }
  }
  return { ...base, months };
}

const nombreDe = (id: string) => id;

function comparar(casoId: string, libro: readonly LineaLibro[], hoy: string, esperado: { metas: readonly { nombre: string; moneda: string; blanco: number; apartado: number; restante: number; inicio: string; plazo: string; diasRestantes: number; ritmoDiarioNecesario: number | null; estado: string }[]; faltas: readonly { dato: string }[] }, opts?: { convertido?: boolean }) {
  const state = estadoDe(libro);
  const r = leerMetasPlazoLibro(state, hoy, nombreDe);
  const porNombre = new Map(r.posiciones.map((p) => [p.nombre, p]));
  assert.equal(r.posiciones.length, esperado.metas.length, `${casoId}: número de metas`);
  for (const m of esperado.metas) {
    const p = porNombre.get(m.nombre);
    assert.ok(p, `${casoId}: la meta «${m.nombre}» está`);
    assert.equal(p.moneda, m.moneda, `${casoId}: moneda`);
    assert.equal(p.blanco, m.blanco, `${casoId}: blanco`);
    if (opts?.convertido && m.nombre === "Viaje") {
      // TM-08: el apartado de 365 NIO se convierte con la tasa del
      // libro (36.6243): la forma real convierte, el papel suma.
      const esp = Math.round((convertMinor(36500, "NIO", "USD", state.settings.rateE4) / 100 + Number.EPSILON) * 100) / 100;
      assert.equal(p.apartado, esp, `${casoId}: apartado convertido`);
      assert.equal(p.restante, Math.round(((m.blanco - esp) + Number.EPSILON) * 100) / 100, `${casoId}: restante tras convertir`);
    } else {
      assert.equal(p.apartado, m.apartado, `${casoId}: apartado`);
      assert.equal(p.restante, m.restante, `${casoId}: restante`);
      assert.equal(p.ritmoDiarioNecesario, m.ritmoDiarioNecesario, `${casoId}: ritmo`);
    }
    assert.equal(p.inicio, m.inicio, `${casoId}: inicio`);
    assert.equal(p.plazo, m.plazo, `${casoId}: plazo`);
    assert.equal(p.diasRestantes, m.diasRestantes, `${casoId}: días`);
    assert.equal(p.estado, m.estado, `${casoId}: estado`);
  }
  const datosEsp = esperado.faltas.map((f) => f.dato).sort();
  const datos = r.faltas.map((f) => f.dato).sort();
  assert.deepEqual(datos, datosEsp, `${casoId}: faltas por dato`);
}

describe("metas-plazo · el banco del modelo contra el lector de la casa", () => {
  for (const caso of CASOS) {
    test(`caso ${caso.id}`, () => {
      comparar(caso.id, caso.libro, caso.hoy, caso.esperado);
    });
  }
});

describe("metas-plazo · el banco de precisión contra el lector de la casa", () => {
  for (const fila of BANCO_METAS_PLAZO) {
    test(`fila ${fila.id}`, () => {
      if (fila.id === "TM-18") {
        /* TM-18 es la fila de las declaraciones rotas, y dos de
         * sus tres roturas no existen en la forma real: la
         * declaración sin nombre la casa la nombra por su sub
         * (ninguna línea del libro real carece de nombre
         * resoluble), y el blanco NaN no pasa la puerta de carga
         * del libro entero. Se afirma lo que la forma real sí
         * sostiene: la meta válida entra entera, la de blanco
         * cero sale por su falta `monto`, y de «Rota» y «Rota2»
         * no nace posición alguna. */
        const state = estadoDe(fila.entrada.libro);
        const r = leerMetasPlazoLibro(state, fila.entrada.hoy, nombreDe);
        const viaje = r.posiciones.find((p) => p.nombre === "Viaje");
        assert.ok(viaje, "TM-18: la meta válida está");
        assert.equal(viaje.blanco, 500);
        assert.equal(viaje.restante, 500);
        assert.equal(viaje.ritmoDiarioNecesario, 7.14);
        assert.ok(!r.posiciones.some((p) => p.nombre === "Rota" || p.nombre === "Rota2"), "TM-18: de las rotas no nace posición");
        assert.ok(r.faltas.some((f) => f.dato === "monto"), "TM-18: el blanco cero sale por su falta monto");
        return;
      }
      comparar(fila.id, fila.entrada.libro, fila.entrada.hoy, fila.esperado, { convertido: fila.id === "TM-08" });
    });
  }
});
