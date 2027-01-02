/* LO QUE ME QUEDA (cura del 2 de enero de 2027): la cuenta (leyes 9, 12, 41 y 43) y el oído. Libro sintético, a mano. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createInitial, makeNamer } from "./defaults.ts";
import { addLoan } from "./loans.ts";
import { answerBankQuestion } from "./ask2.ts";
import { quedaFigure } from "./queda.ts";
import { canonQueda } from "./queda-oido.ts";
import type { Lang, LedgerState, Line } from "./types.ts";

const KEY = "2026-12", HOY = "2026-12-09";
const linea = (p: Partial<Line>): Line => ({
  id: p.id ?? "x", seriesId: p.id ?? "x", monthKey: KEY, currency: "USD", active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
  productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], bookedOn: `${KEY}-05`, startedOn: "",
  kind: "expense-variable", concept: "", amountMinor: 0, ...p,
} as Line);
const SUELDO = linea({ id: "s", kind: "income-fixed", concept: "Sueldo", amountMinor: 100000 });
const RENTA = linea({ id: "r", kind: "expense-fixed", concept: "Renta", amountMinor: 40000, categoryId: "f-casa", subId: "f.casa.renta" });
const APARTA = linea({ id: "a", concept: "Retiro", amountMinor: 15000, categoryId: "f-ahorro", subId: "f.ahorro.retiro" });
const SACA = linea({ id: "b", kind: "income-variable", concept: "Traslado", amountMinor: 5000, categoryId: "f-ahorro", subId: "f.ahorro.meta" });
function libro(lines: Line[], antes: Line[] = []): LedgerState {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD"; l.settings.rateE4 = 360000;
  l.months["2026-11"] = { lines: antes }; l.months[KEY] = { lines };
  return l;
}
const di = (l: LedgerState, q: string, lang: Lang = "es"): string => {
  const r = answerBankQuestion(l, KEY, lang, makeNamer(l.structure, lang), q, { ledger: l, lang, today: HOY, display: l.settings.display, makeId: () => "q", now: `${HOY}T12:00:00.000Z` } as never, HOY);
  return r.kind === "answer" ? r.verdict : r.kind;
};

test("ley 43: lo movido al ahorro propio no sale, y se dice; la Queda de Central no cambia", () => {
  const l = libro([SUELDO, RENTA, APARTA]);
  const v = di(l, "¿cuánto me queda este mes?");
  assert.match(v, /^Te quedan \$600 para terminar el mes\./);
  assert.match(v, /No resté lo que moviste a tu ahorro \(\$150\)/);
  assert.match(v, /Central cuenta distinto y marca \$450/);
  assert.equal(quedaFigure(l, KEY, "es", HOY).queda, 45000);
});
test("ley 9: lo sacado de un bolsillo propio no entra", () => {
  assert.match(di(libro([SUELDO, RENTA, SACA]), "¿cuánto me queda este mes?"), /^Te quedan \$600 .*No conté como entrada lo que sacaste de tu ahorro \(\$50\)/);
});
test("un interés archivado bajo ahorros sí entró", () => {
  assert.match(di(libro([SUELDO, RENTA, { ...SACA, concept: "Interés" }]), "¿cuánto me queda este mes?"), /^Te quedan \$650 /);
});
test("ley 12: la cuota del mes sin pagar se resta una vez, con su nombre y en su moneda", () => {
  const pago = (k: string) => linea({ id: `p${k}`, kind: "expense-fixed", concept: "Cuota", amountMinor: 360000, currency: "NIO", loanId: "coop", monthKey: k, bookedOn: `${k}-05` });
  const con = (ls: Line[]) => addLoan(libro(ls, [pago("2026-11")]), { id: "coop", lender: "Cooperativa", who: "entity", kind: "plain", amountMinor: 3600000, currency: "NIO", aprBps: 0, takenOn: "2026-10-01", dueDay: 20, book: "fixed", note: "" });
  const sin = di(con([SUELDO, RENTA]), "¿cuánto me queda este mes?");
  assert.match(sin, /^Te quedan \$500 para terminar el mes\./);
  assert.match(sin, /convertido a dólares/);
  assert.match(sin, /la cuota de Cooperativa de este mes, aún sin pagar \(C\$3,600/);
  const pagada = di(con([SUELDO, RENTA, pago(KEY)]), "¿cuánto me queda este mes?");
  assert.match(pagada, /^Te quedan \$500 /);
  assert.doesNotMatch(pagada, /aún sin pagar/);
});
test("todas las puertas dan la misma cifra", () => {
  const l = libro([SUELDO, RENTA, APARTA]);
  for (const q of ["¿cuánto me queda?", "cuánto me queda de plata este mes", "cuánto me sobra", "cuánto nos queda para terminar diciembre", "cuanta plata me queda"]) assert.match(di(l, q), /^Te quedan \$600 /, q);
  for (const q of ["How much do I have left?", "what's left for the rest of the month", "how much money do I have left for december"]) assert.match(di(l, q, "en"), /^You have \$600 left/, q);
});
test("el mes cerrado lleva la misma cuenta, se pregunte como se pregunte", () => {
  const l = libro([SUELDO], [SUELDO, RENTA, APARTA].map((x) => ({ ...x, monthKey: "2026-11", bookedOn: "2026-11-05" })));
  for (const q of ["¿cuánto me quedó el mes pasado?", "¿cuánto me sobró en noviembre?", "cuánto me quedaba en noviembre"]) assert.match(di(l, q), /te sobraron \$600/, q);
});
test("«¿de dónde sale?» no cita a Central cuando Central marca otra cifra", () => {
  const fuente = (ls: Line[]) => {
    const l = libro(ls);
    const r = answerBankQuestion(l, KEY, "es", makeNamer(l.structure, "es"), "¿cuánto me queda este mes?", { ledger: l, lang: "es", today: HOY, display: "USD", makeId: () => "q", now: `${HOY}T12:00:00.000Z` }, HOY);
    return r.kind === "answer" ? r.source : [];
  };
  assert.deepEqual(fuente([SUELDO, RENTA, APARTA]), ["libros.lineas"]);
  assert.deepEqual(fuente([SUELDO, RENTA]), ["central.queda", "libros.lineas"]);
});
test("en negativo dice lo que falta; el mes vacío no es un cero", () => {
  assert.match(di(libro([RENTA]), "¿cuánto me queda este mes?"), /te faltan \$400/);
  assert.match(di(libro([]), "¿cuánto me queda este mes?"), /no tiene nada anotado/);
});
test("el oído: la misma pregunta en español, inglés y mezcla; y nada más que ella", () => {
  const oye = (q: string, lang: Lang = "es") => canonQueda(q, lang, HOY, () => new Set(["renta", "cooperativa"])) !== null;
  for (const q of ["cuanto sobra del mes hasta ahora", "amor y yo queremos saber cuánto nos queda para terminar diciembre", "cuanto me queda pa terminar december pls", "cuato nos qudea para el resto del mes", "how much me queda this month"]) assert.ok(oye(q), q);
  for (const q of ["cuánto me queda de la tarjeta este mes", "cuánto me queda para pagar el mes", "cuánto le queda a mi hermana este mes", "cuánto me queda este año", "cuánto me queda en noviembre", "cuánto me quedó el mes pasado",
    "cuánto queda para fin de mes", "cuántos días me quedan este mes", "si gasto 50 cuánto me queda este mes", "de la cooperativa, cuánto me queda este mes", "how much did I have left last month", "what's left to pay this month", "how much is left on my budget this month"]) assert.ok(!oye(q), q);
});
