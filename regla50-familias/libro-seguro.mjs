/* LIBRO DE SEGURO — la foto contada a mano.
 *
 * KEY 2026-10 · TODAY 2026-10-22 · USD · tasa 36.6243.
 *
 * La pieza: Primerica (kind «ins») con su plan escrito —
 * prima $45.00 al mes, cobro el día 15, sale de la «Cuenta
 * del banco» (pieza acct del catálogo), inicio 2023-03-10,
 * beneficiarios nombrados: María José y Carlos.
 * Las líneas de prima: $45.00 el 15 de septiembre y el 15
 * de octubre, en Seguros · Vida (serie «prima-vida»).
 * El guardado: fondo de emergencia $300.00 (depósitos de
 * $100 en agosto y septiembre y $100 en octubre) — la ley
 * del seguro cita el total de ahorros para decir que la
 * póliza NO suma ahí.
 * El mes: Salario +$1,500.00 (5), Renta −$450.00 (1),
 * Súper −$250.00 (10).
 *
 * CIFRAS DE MANO: prima $45.00 · pagado en el año (las dos
 * líneas) $90.00 · ahorros $300.00 · queda del mes $655.00
 * (entró $1,500.00; salió $845.00: renta, súper, apartado
 * y prima). */
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

function line(partial) {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    bookedOn: `${KEY}-01`, concept: "", amountMinor: 0, categoryId: "f-casa", subId: "",
    kind: "expense-fixed", recurring: false, ...partial,
  };
}

export function fixture() {
  let l = createInitial("es", "oscuro");
  const seg = l.structure.categories.find((c) => c.id === "f-seguros");
  const lines = [
    // Agosto y septiembre: el fondo crece.
    line({ id: "a1", kind: "expense-fixed", concept: "Apartado emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", monthKey: "2026-08", bookedOn: "2026-08-10" }),
    line({ id: "s0", kind: "income-fixed", concept: "Salario", amountMinor: 150000, categoryId: "f-ingresos", subId: "f.ingresos.salario", monthKey: "2026-09", bookedOn: "2026-09-05" }),
    line({ id: "s1", kind: "expense-fixed", concept: "Apartado emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", monthKey: "2026-09", bookedOn: "2026-09-10" }),
    line({ id: "p1", seriesId: "prima-vida", kind: "expense-fixed", concept: "Seguro de vida", amountMinor: 4500, categoryId: "f-seguros", subId: "f.seguros.vida", monthKey: "2026-09", bookedOn: "2026-09-15", recurring: true }),
    // Octubre, el mes que se mira.
    line({ id: "o1", kind: "income-fixed", concept: "Salario", amountMinor: 150000, categoryId: "f-ingresos", subId: "f.ingresos.salario", bookedOn: "2026-10-05" }),
    line({ id: "o2", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", subId: "f.casa.renta", bookedOn: "2026-10-01" }),
    line({ id: "o3", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", subId: "f.alimentos.super", bookedOn: "2026-10-10" }),
    line({ id: "o4", kind: "expense-fixed", concept: "Apartado emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-10" }),
    line({ id: "p2", seriesId: "prima-vida", kind: "expense-fixed", concept: "Seguro de vida", amountMinor: 4500, categoryId: "f-seguros", subId: "f.seguros.vida", bookedOn: "2026-10-15", recurring: true }),
  ];
  void seg;
  const byMonth = {};
  for (const ln of lines) (byMonth[ln.monthKey] ??= { lines: [] }).lines.push(ln);
  l = { ...l, months: byMonth };
  // La cuenta de cobro como pieza del catálogo.
  const catalog = [
    ...l.structure.catalog,
    { id: "cta-banco", nameKey: "c.cta-banco", customName: "Cuenta del banco", icon: "vault", hidden: false, order: 9, kind: "acct", urlTemplate: "" },
  ].map((it) => it.id === "primerica"
    ? { ...it, ins: { amt: 4500, cur: "USD", day: 15, src: "cta-banco", start: "2023-03-10", note: "" }, bens: ["María José", "Carlos"] }
    : it);
  l = { ...l, structure: { ...l.structure, catalog } };
  l = { ...l, settings: { ...l.settings, display: "USD", emergencyMonths: 3, rateE4: 366243 } };
  return l;
}

export const CIFRAS = { prima: 4500, pagadoAno: 9000, ahorros: 30000, queda: 65500 };
