/* LA DEVOLUCIÓN DEL CORREDOR AL CORTE 3 (2026-12-24): la
 * exclusión de los fallos 9 y 14 vivía solo en la puerta fría
 * de historiaAnswer; las formas de rango y las hijas servían
 * la cuota dentro del gasto y el abono dentro del ingreso, y
 * el ritmo nombraba «de gasto» la cifra con la cuota dentro.
 * Esta batería fija las hijas medidas en el libro de la casa:
 * noviembre gasta $3,149.44 sin la cuota de $285 (entero
 * $3,434.44); octubre $2,324.44 (entero $2,609.44);
 * septiembre de 2025 entró $2,730 sin el abono de $100
 * (entero $2,830). El término de la mano del total NO se fija
 * aquí: su horquilla está en la mesa del Corredor. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion, answerFollowUp } from "./ask2";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";
import { upsertLine } from "./reducer";
import { settleRelatoDrafts } from "./relato-settle";
import { savingsStock } from "./savings";

function ctxOf(state: ReturnType<typeof libroPrueba>) {
  return { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
}
function ask(state: ReturnType<typeof libroPrueba>, raw: string, convo: unknown = null, frame: unknown = null) {
  const names = makeNamer(state.structure, "es");
  const fu = frame ? answerFollowUp(state, KEY_PRUEBA, "es", names, raw, ctxOf(state), HOY_PRUEBA, frame as never, undefined, []) : null;
  return fu ?? answerBankQuestion(state, KEY_PRUEBA, "es", names, raw, ctxOf(state), HOY_PRUEBA, undefined, undefined, [], convo as never, frame as never);
}
const v = (r: ReturnType<typeof ask>) => (r.kind === "answer" ? r.verdict : r.kind);

describe("devolución · las hijas y el ritmo bajo los fallos 9 y 14", () => {
  it("el desplazamiento «¿y el mes pasado?» sirve el gasto sin la cuota y la nombra aparte", () => {
    const s = libroPrueba();
    const madre = ask(s, "cuánto gasté este mes");
    const r = ask(s, "¿y el mes pasado?", madre.kind === "answer" ? madre.convo : null, madre.kind === "answer" ? madre.frame : null);
    assert.match(v(r), /\$2,324\.44/);
    assert.match(v(r), /cuotas de préstamo del periodo suman \$285/);
    assert.doesNotMatch(v(r), /\$2,609\.44/);
  });
  it("el desplazamiento al mes del abono sirve el ingreso sin el abono y lo nombra aparte", () => {
    const s = libroPrueba();
    const madre = ask(s, "cuánto entró en octubre de 2025");
    const r = ask(s, "¿y el mes anterior?", madre.kind === "answer" ? madre.convo : null, madre.kind === "answer" ? madre.frame : null);
    assert.match(v(r), /\$2,730/);
    assert.match(v(r), /te devolvieron \$100 de préstamos dados/);
    assert.doesNotMatch(v(r), /\$2,830/);
  });
  it("el resumen del mes pasado no cuenta la cuota ni la lista en lo mayor", () => {
    const s = libroPrueba();
    const r = ask(s, "mi gasto promedio del mes pasado");
    assert.match(v(r), /\$2,324\.44 en 29 movimientos/);
    assert.doesNotMatch(v(r), /Créditos \$285/);
  });
  it("el ritmo del mes es sin la cuota, nombrada aparte", () => {
    const s = libroPrueba();
    const r = ask(s, "cuánto gasto por día en promedio");
    assert.match(v(r), /\$2,649\.44 y C\$18,312\.15 \(en total, convertido a dólares, \$3,149\.44\) de gasto en 28 días/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188)
    assert.match(v(r), /cuotas de préstamo del mes suman \$285/);
    assert.doesNotMatch(v(r), /\$3,434\.44/);
  });
  it("la puerta fría no se mueve: el mes pasado frío sigue sirviendo su cifra con su aparte", () => {
    const s = libroPrueba();
    const r = ask(s, "cuánto gasté el mes pasado");
    assert.match(v(r), /\$2,324\.44 \(29 gastos\)/);
    assert.match(v(r), /cuotas de préstamo del periodo suman \$285/);
  });
  it("el signo de la salida del bolsillo: lo que sale de un bolsillo resta de su stock (el bolsillo de Navidad del libro 3)", () => {
    /* La forma del fixture del Corredor, asentada por la vía
     * real (settleRelatoDrafts con op «mover»): depósitos de
     * C$700 + C$500 al bolsillo y una salida de C$1.000 hacia
     * una cuenta el 18. El stock del bolsillo es C$200, no
     * C$2.200 (tolerancia de un centavo por la conversión por
     * línea a la moneda de vista). */
    let s = libroPrueba();
    const dep = (id: string, monto: number, dia: string) => ({ id, seriesId: id, monthKey: "2026-11", kind: "expense-variable", concept: "Apartado Navidad", amountMinor: monto, currency: "NIO", active: true, note: "", categoryId: "f-ahorro", subId: "f.ahorro.meta", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "NIO", history: [], bookedOn: dia }) as never;
    s = upsertLine(s, dep("nv1", 70000, "2026-11-03"));
    s = upsertLine(s, dep("nv2", 50000, "2026-11-10"));
    const stockDe = (st: typeof s) => [...savingsStock(st, "2026-11").series.values()].filter((r) => r.subId === "f.ahorro.meta").reduce((a, r) => a + r.minor, 0);
    assert.ok(Math.abs(stockDe(s) - 3270) <= 8, `tras depósitos: ${stockDe(s)}`);
    s = settleRelatoDrafts(s, [{ id: "mv1", op: "mover", concept: "Saqué de Navidad", amountMinor: 100000, currency: "NIO", date: "2026-11-18", from: { id: "f.ahorro.meta", kind: "bolsillo", label: "Navidad" }, to: { id: "acct-banpro", kind: "acct", label: "Banpro" } } as never], "es");
    assert.ok(Math.abs(stockDe(s) - 545) <= 8, `tras la salida: ${stockDe(s)}`);
  });
});
