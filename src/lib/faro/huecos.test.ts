/* LOS SIETE HUECOS DEL LIBRO DE PREGUNTAS CORTAS (fallados
 * por el comandante, 2026-12-24): las formas medidas en el
 * libro de la casa y en sus variantes plantadas.
 * 1 · la mano solo en un libro sin cuentas (estructural).
 * 2 · «cuál es mi promedio» = el promedio del gasto sobre
 *     la cobertura, con el mes en curso a medias y nombrado.
 * 3 · lo apartado no cuenta en «gasté» y se nombra aparte.
 * 5 · la persona de la remesa que vive solo en el concepto
 *     resuelve («Remesa a Ernesto» sin etiqueta ni registro).
 * 6 · «cuánto vendí» sin periodo = el libro entero.
 * 7 · lo cobrado por la plataforma cuenta como venta, y la
 *     fuente sin periodo se lee en el libro entero. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";
import { upsertLine } from "./reducer";

function ctxOf(state: ReturnType<typeof libroPrueba>) {
  return { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
}
function ask(state: ReturnType<typeof libroPrueba>, raw: string) {
  const names = makeNamer(state.structure, "es");
  return answerBankQuestion(state, KEY_PRUEBA, "es", names, raw, ctxOf(state), HOY_PRUEBA, undefined, undefined, [], null, null, undefined, undefined);
}
const v = (r: ReturnType<typeof ask>) => (r.kind === "answer" ? r.verdict : r.kind);
const linea = (par: Record<string, unknown>) => ({
  seriesId: "x1", monthKey: "2026-11", kind: "income-variable", concept: "X", amountMinor: 10000, currency: "USD",
  active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "",
  productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", history: [], bookedOn: "2026-11-10",
  ...par,
}) as never;

describe("los siete huecos", () => {
  it("hueco 2 · el promedio desnudo con posesivo sirve el de la cobertura", () => {
    const s = libroPrueba();
    for (const f of ["cuál es mi promedio", "cuánto es mi promedio"]) {
      assert.match(v(ask(s, f)), /\$2,564\.05 al mes, medido sobre 35 meses/, f);
      assert.match(v(ask(s, f)), /con este mes a medias/, f);
    }
  });
  it("hueco 3 · lo apartado se nombra aparte en el gasto llano", () => {
    const s = libroPrueba();
    const r = ask(s, "cuánto gasté este mes");
    assert.match(v(r), /\$2,649\.44 y C\$18,312\.15 \(32 gastos\)/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188): el $3,149.44 sigue, como total convertido nombrado
    assert.match(v(r), /apartaste \$750: es ahorro, no gasto/);
  });
  it("hueco 5 · la persona del concepto de la remesa resuelve", () => {
    let s = libroPrueba();
    s = upsertLine(s, linea({ id: "rx1", seriesId: "rx1", monthKey: "2026-10", kind: "expense-variable", concept: "Remesa a Ernesto", amountMinor: 15000, categoryId: "f-remesas", bookedOn: "2026-10-05" }));
    const r = ask(s, "cuánto le he mandado a Ernesto");
    assert.match(v(r), /A Ernesto le has mandado \$150 en total/);
    assert.doesNotMatch(v(r), /No sé quién es/);
  });
  it("huecos 6 y 7 · la plataforma cuenta como venta en la puerta de la venta", () => {
    let s = libroPrueba();
    s = upsertLine(s, linea({ id: "vx1", seriesId: "vx1", monthKey: "2026-03", concept: "Ventas", amountMinor: 40000, bookedOn: "2026-03-10" }));
    s = upsertLine(s, linea({ id: "px1", seriesId: "px1", monthKey: "2026-04", concept: "Plataforma", amountMinor: 25000, bookedOn: "2026-04-11" }));
    assert.match(v(ask(s, "cuánto vendí")), /Has vendido \$650 en total \(2 ventas anotadas\)/);
    assert.match(v(ask(s, "cuánto vendí por la plataforma")), /Has vendido \$250 por la plataforma en total/);
  });
  it("hueco 1 · con una cuenta declarada, la resta no entra como mano", () => {
    /* El libro mínimo de la condición: un mes, salario
     * $1,000 y apartado de $200 — sin cuentas, la queda de
     * $800 es el efectivo en mano y el total es $1,000; con
     * una cuenta declarada en la estructura, la resta es
     * residuo de flujo y el total es el ahorro solo, $200. */
    const base = libroPrueba();
    const mk = (conCuenta: boolean) => {
      const st: any = { ...base, months: { "2026-11": { lines: [
        { id: "sal1", seriesId: "sal1", monthKey: "2026-11", kind: "income-fixed", concept: "Salario", amountMinor: 100000, currency: "USD", active: true, bookedOn: "2026-11-05", subId: "", categoryId: "", note: "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", history: [] },
        { id: "apa1", seriesId: "apa1", monthKey: "2026-11", kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, currency: "USD", active: true, bookedOn: "2026-11-06", subId: "f.ahorro.emergencia", categoryId: "f-ahorro", note: "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", history: [] },
      ] } }, loans: [], lent: [], cards: [], accountSnaps: {} };
      if (conCuenta) st.structure = { ...base.structure, catalog: [...base.structure.catalog, { id: "banpro", kind: "acct", nameKey: "banpro", customName: "Banpro", urlTemplate: "" }] };
      return st;
    };
    assert.match(v(ask(mk(false), "cuánto dinero tengo en total")), /\$1,000/);
    assert.match(v(ask(mk(false), "cuánto dinero tengo en total")), /en mano/);
    assert.match(v(ask(mk(true), "cuánto dinero tengo en total")), /\$200/);
    assert.doesNotMatch(v(ask(mk(true), "cuánto dinero tengo en total")), /en mano/);
  });
});
