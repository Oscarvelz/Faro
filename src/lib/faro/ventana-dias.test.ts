import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import type { Line } from "./types.ts";

/* LA ESPECIE 11 DEL LIBRO NUEVO: LA VENTANA DE DÍAS. «Los
 * últimos N días» es un período — un rango de fechas que
 * corre desde hoy hacia atrás y cruza el mes cuando toca.
 * La esperanza se computa aquí desde los campos crudos de
 * las líneas (bookedOn y monto), sin pasar por el motor. */

function esperado(n: number, concepto?: string): number {
  const s = libroPrueba();
  const desde = new Date(`${HOY_PRUEBA}T12:00:00Z`);
  desde.setUTCDate(desde.getUTCDate() - (n - 1));
  const d0 = desde.toISOString().slice(0, 10);
  let suma = 0;
  for (const m of Object.values(s.months)) for (const l of m.lines as Line[]) {
    if (!l.active || l.kind.startsWith("income") || l.loanId || l.categoryId === "f-ahorro" || l.categoryId === "f-remesas") continue;
    /* la fecha de la línea, con la regla de la casa escrita
     * aquí desde los campos: su bookedOn si cae en su mes,
     * si no el día 1 de su mes */
    const fecha = l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn : `${l.monthKey}-01`;
    if (fecha < d0 || fecha > HOY_PRUEBA) continue;
    if (concepto && l.concept !== concepto) continue;
    suma += l.amountMinor;
  }
  return suma;
}
const fmt = (minor: number) => `$${(minor / 100).toLocaleString("en-US", { minimumFractionDigits: minor % 100 ? 2 : 0 })}`;
const ctx = (s = libroPrueba()): any => ({ ledger: s, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "vd", now: `${HOY_PRUEBA}T12:00:00.000Z` });
const ask = (q: string, s = libroPrueba()) => answerBankQuestion(s, KEY_PRUEBA, "es", makeNamer(s.structure, "es"), q, ctx(s), HOY_PRUEBA) as any;

test("la ventana de días sirve su rango, no el mes entero", () => {
  const e10 = esperado(10);
  assert.ok(e10 > 0);
  assert.match(ask("¿cuánto gasté en los últimos 10 días?").verdict, new RegExp(`En los últimos 10 días gastaste \\${fmt(e10)}`));
});

test("la ventana de 30 días cruza el mes: lo de octubre dentro del rango entra, y en la de 10 no", () => {
  const cifra = (v: string) => Number(v.match(/\$([0-9,]+(?:\.[0-9]{2})?)/)![1]!.replace(/,/g, ""));
  const base30 = ask("¿cuánto gasté en los últimos 30 días?").verdict as string;
  const base10 = ask("¿cuánto gasté en los últimos 10 días?").verdict as string;
  const s = libroPrueba();
  s.months["2026-10"]!.lines.push({
    id: "vd-cruce", monthKey: "2026-10", currency: "USD", active: true, bookedOn: "2026-10-30",
    subId: "", kind: "expense-variable", amountMinor: 3300, concept: "Gasolina", categoryId: "f-transporte",
  } as Line);
  const con30 = ask("¿cuánto gasté en los últimos 30 días?", s).verdict as string;
  const con10 = ask("¿cuánto gasté en los últimos 10 días?", s).verdict as string;
  assert.equal(cifra(con30) - cifra(base30), 33);
  assert.equal(cifra(con10) - cifra(base10), 0);
});

test("la ventana con concepto filtra dentro del rango", () => {
  const e = esperado(10, "Gasolina");
  assert.ok(e > 0);
  assert.match(ask("¿cuánto gasté en gasolina en los últimos 10 días?").verdict, new RegExp(`En los últimos 10 días gastaste \\${fmt(e)} en Gasolina`));
});

test("la ventana en inglés y la forma desnuda no caen en la falta del nombre", () => {
  const s = libroPrueba();
  const r = answerBankQuestion(s, KEY_PRUEBA, "en", makeNamer(s.structure, "en"), "how much did I spend in the last 10 days?", { ...ctx(s), lang: "en" }, HOY_PRUEBA) as any;
  assert.match(r.verdict, /the last 10 days/);
  assert.doesNotMatch(ask("¿cuánto gasté en los últimos 10 días?").verdict, /nada anotado como «ultimos»/);
});
