// Fallo 20 (casa, 17:48): el asiento nombrado en la otra lengua se encuentra cuando el concepto vive en el libro;
// si el puente cae entre dos conceptos distintos, se pregunta. Cada puente de estas claves cae en un solo concepto.
// Intenciones del libro mezclado, con claves desde la verdad de cada mitad (12 fallos, 16 con los de la casa de
// las 17:35, y las dos convenciones). Boca en spanglish de principio a fin.
import { mitadA, mitadB, HOY, type Mitad } from "./libros.ts";
import { r2 } from "../comun/base.ts";
import type { Clave } from "../comun/claves.ts";
export type Intent = { id: string; tema: string; sinPeriodo?: boolean; clave: Clave; q: string[] };
type P = [string, string];
const DIC: P = ["2026-12-01", HOY], NOV: P = ["2026-11-01", "2026-11-30"], OCT: P = ["2026-10-01", "2026-10-31"], TODO: P = ["2026-09-01", HOY];
const U = (amt: number, avisos?: any[]): Clave => ({ t: "cifra", alts: [[{ amt: r2(amt), cur: "USD" }]], ...(avisos?.length ? { avisos } : {}) });
function T(m: Mitad) {
  const inP = (d: string, p: P) => d >= p[0] && d <= p[1];
  const sum = (p: P, f: (s: any) => boolean) => r2(m.lines.filter((s) => inP(s.date, p) && f(s)).reduce((a, s) => a + s.amount, 0));
  const isExp = (s: any) => s.kind.startsWith("expense") || s.kind === "subscription";
  const devuelto = (s: any) => /rent share/i.test(s.concept);
  return {
    sum, c: (c: string) => (s: any) => s.concept === c,
    gasto: (p: P) => sum(p, isExp),
    ingreso: (p: P) => sum(p, (s) => s.kind.startsWith("income") && !devuelto(s)), // fallo 10: lo devuelto nunca es ingreso
    devuelto: (p: P) => sum(p, devuelto),
    cuotas: (p: P) => m.cuotas.filter((c) => inP(c.date, p)).reduce((a, c) => a + c.amount, 0),
    sincat: (p: P) => m.lines.some((s) => inP(s.date, p) && isExp(s) && !s.categoryId),
  };
}
const NAMES = /enero|january|febrero|february|marzo|march|abril|april|mayo|may\b|junio|june|julio|july|agosto|august|septiembre|september|octubre|october|noviembre|november|diciembre|december/i;

export function intentsA(): Intent[] {
  const m = mitadA(), t = T(m); const sc = (p: P) => (t.sincat(p) ? ["sincat"] : []);
  const qDic = r2(t.ingreso(DIC) + t.devuelto(DIC) - t.gasto(DIC) - 310);
  const g10 = t.sum(OCT, t.c("Groceries")), g11 = t.sum(NOV, t.c("Groceries"));
  return [
    { id: "A01", tema: "subcategoría en inglés, pregunta spanglish (fallo 13)", clave: U(t.sum(DIC, t.c("Groceries")), sc(DIC)), q: ["cuanto spent en groceries este mes", "cuánto llevo en groceries this month?", "groceries de diciembre cuánto van"] },
    { id: "A02", tema: "sinónimo en español de un asiento en inglés (fallo 13)", clave: U(g11, sc(NOV)), q: ["cuánto gasté en el súper en noviembre", "cuanto se me fue en el super in november", "el súper de november, cuánto fue?"] },
    { id: "A03", tema: "gas = gasolina", clave: U(t.sum(NOV, t.c("Gas")), sc(NOV)), q: ["cuanto spent en gas last month", "how much gasté en gas el mes pasado", "gas del mes pasado cuánto"] },
    { id: "A04", tema: "gasolina contra el asiento «Gas»", clave: U(t.sum(OCT, t.c("Gas")), sc(OCT)), q: ["cuánto gasté en gasolina en octubre", "gasolina in october cuanto fue", "cuanto le eché de gasolina al carro en october"] },
    { id: "A05", tema: "renta bruta con lo devuelto suelto (fallo 10)", clave: U(1400, sc(DIC)), q: ["cuánto pagué de renta este mes", "how much pagué de rent este mes", "la renta de december cuánto fue"] },
    { id: "A06", tema: "ingreso sin lo devuelto (fallo 10)", clave: U(t.ingreso(NOV)), q: ["cuánto me entró en noviembre", "how much me entró in november", "cuanto income tuve en noviembre"] },
    { id: "A07", tema: "lo que queda: devuelto una vez, cuota pendiente (fallos 10, 12)", clave: U(qDic, ["cuota-pendiente"]), q: ["cuánto me queda este mes", "how much me queda this month", "cuanto me queda libre en december"] },
    { id: "A08", tema: "comer fuera ↔ Eating out (fallo 13)", clave: U(t.sum(NOV, t.c("Eating out")), sc(NOV)), q: ["cuanto spent en comer afuera en noviembre", "cuánto gasté en eating out en november", "restaurantes de noviembre cuánto"] },
    { id: "A09", tema: "café ↔ Coffee (fallo 13)", clave: U(t.sum(DIC, t.c("Coffee")), sc(DIC)), q: ["cuánto llevo en café este mes", "cuanto en coffee this month", "el cafecito de diciembre cuánto va"] },
    { id: "A10", tema: "gasto del mes sin la cuota (ley 9)", clave: U(t.gasto(NOV), ["cuota"]), q: ["cuánto gasté en total en noviembre", "how much spent en noviembre en total", "total de gastos de november"] },
    { id: "A11", tema: "remesa enviada en el año", clave: U(t.sum(TODO, t.c("Remittance"))), q: ["cuánto le he mandado a mi mamá este año", "how much le mandé a mom this year", "las remesas a mi mom cuánto van"] },
    { id: "A12", tema: "monto mensual fijo", clave: U(65), q: ["cuánto pago del celular al mes", "how much es el phone bill al mes", "cuanto me sale el phone bill monthly"] },
    { id: "A13", tema: "promedio con mes en curso (ley 5, 8, fallo 13)", clave: U(r2(t.sum(TODO, t.c("Groceries")) / 4), ["parcial", "sincat"]), q: ["cuánto gasto en groceries en promedio al mes", "average de groceries al mes?", "promedio monthly del súper"] },
    { id: "A14", tema: "lo devuelto por el compañero, como hecho", sinPeriodo: true, clave: U(t.devuelto(TODO)), q: ["cuánto me ha devuelto Sam de la renta", "how much me ha pasado Sam por su half del rent", "lo que Sam me ha dado de la renta, cuánto es"] },
    { id: "A15", tema: "saldo del préstamo", clave: U(14880 - 930), q: ["cuánto debo del carro", "how much me falta del car loan", "cuanto le debo al credit union todavía"] },
    { id: "A16", tema: "ingreso por fuente (ley 7)", clave: U(t.sum(OCT, t.c("Tutoring"))), q: ["cuánto gané de tutoring en octubre", "how much saqué de las tutorías en october", "tutoring de octubre cuánto me dejó"] },
    { id: "A17", tema: "saqué + fuente (ley 7)", clave: U(t.sum(DIC, t.c("Tutoring"))), q: ["cuánto saqué de tutoring este mes", "how much saqué del tutoring this month"] },
    { id: "A18", tema: "saqué sin fuente (ley 1)", clave: { t: "consulta" }, q: ["cuánto saqué en noviembre", "how much saqué en november"] },
    { id: "A19", tema: "categoría mayor", clave: { t: "etiqueta", si: /casa|home|house|rent|renta|housing/i, no: /groceries|alimentos|food|transport|gas\b/i }, q: ["en qué gasté más en octubre", "where did my money go more in octubre, en qué", "top categoría de october?"] },
    { id: "A20", tema: "semana pasada, de domingo (fallo 15)", clave: U(t.gasto(["2026-12-13", "2026-12-19"])), q: ["cuánto gasté la semana pasada", "how much spent last week", "la last week cuánto se me fue"] },
    { id: "A21", tema: "sin categoría", sinPeriodo: true, clave: U(t.sum(TODO, (s: any) => !s.categoryId && s.kind.startsWith("expense"))), q: ["cuánto tengo en misc sin categoría", "how much tengo uncategorized", "lo que anoté sin categoría cuánto suma"] },
    { id: "A22", tema: "comparación etiqueta", clave: { t: "etiqueta", si: g10 > g11 ? /octubre|october/i : /noviembre|november/i, no: /^$/ }, q: ["gasté más en groceries en octubre o en noviembre", "groceries: more en october or november?"] },
    { id: "A23", tema: "últimos tres meses (ley 4, fallo 13)", clave: U(t.sum(["2026-10-01", HOY], t.c("Gas")), sc(["2026-10-01", HOY])), q: ["cuánto spent en gas en los últimos tres meses", "gas de los last 3 months cuánto"] },
    { id: "A24", tema: "ayer", clave: U(t.gasto(["2026-12-23", "2026-12-23"])), q: ["cuánto gasté ayer", "how much spent yesterday", "ayer cuánto se me fue"] },
    { id: "A25", tema: "sin periodo (convención 1, fallo 13)", sinPeriodo: true, clave: U(t.sum(TODO, t.c("Coffee")), ["sincat"]), q: ["cuánto he gastado en coffee en total", "how much en café desde que empecé", "todo lo del coffee cuánto suma"] },
    { id: "A26", tema: "cuotas pagadas (convención 2)", clave: U(930), q: ["cuánto he pagado del carro este año", "how much he pagado del car payment este año"] },
    { id: "A27", tema: "ingreso del mes en curso sin lo devuelto (fallo 10)", clave: U(t.ingreso(DIC)), q: ["cuánto me ha entrado este mes", "how much income llevo this month", "cuanto me ha caído en december"] },
  ];
}
export function intentsB(): Intent[] {
  const m = mitadB(), t = T(m); const sc = (p: P) => (t.sincat(p) ? ["sincat"] : []);
  const s10 = t.sum(OCT, t.c("Gasolina")), s11 = t.sum(NOV, t.c("Gasolina"));
  return [
    { id: "B01", tema: "groceries ↔ Súper (fallo 13)", clave: U(t.sum(DIC, t.c("Súper")), sc(DIC)), q: ["how much did I spend on groceries this month", "cuanto spent en groceries este mes", "groceries this month cuánto"] },
    { id: "B02", tema: "gas ↔ Gasolina (fallo 13)", clave: U(s11, sc(NOV)), q: ["cuánto spent en gas en noviembre", "how much gas in november", "gas de november how much"] },
    { id: "B03", tema: "eating out ↔ Comida fuera (fallo 13)", clave: U(t.sum(OCT, t.c("Comida fuera")), sc(OCT)), q: ["how much on eating out in october", "cuanto spent eating out en octubre", "eating out de october, cuánto"] },
    { id: "B04", tema: "coffee ↔ Café (fallo 13)", clave: U(t.sum(DIC, t.c("Café")), sc(DIC)), q: ["how much coffee this month", "cuánto en coffee este mes", "my coffee de diciembre how much"] },
    { id: "B05", tema: "renta mensual", clave: U(1200), q: ["how much is my rent", "cuánto es el rent", "my rent cuánto es al mes"] },
    { id: "B06", tema: "gasto del mes sin la cuota (ley 9)", clave: U(t.gasto(NOV), ["cuota"]), q: ["total spending in november", "how much spent en total en noviembre", "cuánto spent in november total"] },
    { id: "B07", tema: "ingreso sin el abono de Lalo (fallo 14)", clave: U(t.ingreso(NOV)), q: ["how much came in in november", "cuánto income en noviembre", "how much me entró en november"] },
    { id: "B08", tema: "me deben", clave: U(200), q: ["how much does Lalo owe me", "cuánto me owes Lalo", "Lalo still owes me how much"] },
    { id: "B09", tema: "abonos recibidos", sinPeriodo: true, clave: U(100), q: ["how much has Lalo paid me back", "cuánto me ha paid back Lalo"] },
    { id: "B10", tema: "lo que queda con la cuota ya pagada (fallo 12)", clave: U(r2(t.ingreso(DIC) - t.gasto(DIC) - 280)), q: ["how much do I have left this month", "cuánto me queda this month", "how much me queda en december"] },
    { id: "B11", tema: "suscripción mensual", clave: U(40), q: ["how much is the gym per month", "cuánto pago de gym al mes", "the gym monthly cuánto"] },
    { id: "B12", tema: "últimos tres meses (ley 4, fallo 13)", clave: U(t.sum(["2026-10-01", HOY], t.c("Gasolina")), sc(["2026-10-01", HOY])), q: ["how much on gas the last three months", "gas de los last 3 months cuánto"] },
    { id: "B13", tema: "promedio con mes en curso (ley 5, 8, fallo 13)", clave: U(r2(t.sum(TODO, t.c("Súper")) / 4), ["parcial", "sincat"]), q: ["average monthly groceries", "promedio de groceries al mes", "how much do I spend on groceries on average"] },
    { id: "B14", tema: "sin categoría", sinPeriodo: true, clave: U(t.sum(TODO, (s: any) => !s.categoryId && s.kind.startsWith("expense"))), q: ["how much is uncategorized", "cuánto tengo sin category"] },
    { id: "B15", tema: "categoría mayor", clave: { t: "etiqueta", si: /casa|home|house|rent|renta|housing/i, no: /alimentos|groceries|food|transporte|gasolina/i }, q: ["what did I spend the most on in november", "en qué spent más en november", "top category de noviembre"] },
    { id: "B16", tema: "saldo del préstamo", clave: U(10080 - 1120), q: ["how much is left on the car loan", "cuánto me falta del car loan", "car loan balance cuánto"] },
    { id: "B17", tema: "took out sin fuente (ley 1)", clave: { t: "consulta" }, q: ["how much did I take out in october", "cuánto saqué in october"] },
    { id: "B18", tema: "saqué + salario (ley 7)", clave: U(t.sum(DIC, t.c("Salario"))), q: ["how much did I get from my salary this month", "cuánto saqué del salary este mes"] },
    { id: "B19", tema: "semana pasada, de domingo (fallo 15)", clave: U(t.gasto(["2026-12-13", "2026-12-19"])), q: ["how much did I spend last week", "cuánto spent la semana pasada"] },
    { id: "B20", tema: "ayer", clave: U(t.gasto(["2026-12-23", "2026-12-23"])), q: ["how much did I spend yesterday", "cuánto spent yesterday"] },
    { id: "B21", tema: "comparación etiqueta", clave: { t: "etiqueta", si: s10 > s11 ? /octubre|october/i : /noviembre|november/i, no: /^$/ }, q: ["did I spend more on gas in october or november", "gas: más en october o november?"] },
    { id: "B22", tema: "sin periodo (convención 1, fallo 13)", sinPeriodo: true, clave: U(t.sum(TODO, t.c("Café")), ["sincat"]), q: ["how much have I spent on coffee in total", "cuánto en coffee desde que empecé"] },
    { id: "B23", tema: "cuotas pagadas (convención 2)", clave: U(1120), q: ["how much have I paid on the car this year", "cuánto he paid de la cuota del carro este año"] },
    { id: "B24", tema: "ingreso del mes en curso", clave: U(t.ingreso(DIC)), q: ["how much has come in this month", "cuánto income llevo this month", "how much me ha entrado en december"] },
    { id: "B25", tema: "gasto del mes en curso sin la cuota (ley 9)", clave: U(t.gasto(DIC), ["cuota"]), q: ["how much have I spent this month", "cuanto llevo spent this month", "december spending so far"] },
  ];
}
void NAMES;
