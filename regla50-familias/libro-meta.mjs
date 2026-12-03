// LIBRO DE LA FAMILIA META — el libro mínimo de la Regla de 50 de
// meta: cada término de su forma de respuesta es un dato explícito
// y calculable a mano (la meta traída, el plazo, el stock y el
// ritmo medido). Tres meses idénticos de vida (agosto, septiembre
// y octubre de 2026) con un apartado extra a la meta en octubre.
//
// LA FOTO DE LA MANO (calculada a mano, confirmada por la sonda de
// constantes antes de bancar):
//   Salario +$1,500 (día 5) · Renta −$450 (día 1, f-casa) ·
//   Súper −$250 (día 10, f-alimentos) · Gasolina −$100 (día 15,
//   f-transporte) · Emergencia −$100 (día 10, f.ahorro.emergencia)
//   · Retiro −$50 (día 10, f.ahorro.retiro) · Meta −$30 solo en
//   octubre (día 12, f.ahorro.meta).
//   STOCK: emergencia $300 + retiro $150 + meta $30 = $480.00.
//   Clases: retiro $150 · sin declarar $330 (emergencia + meta).
//   COLCHÓN (total − retiro) = $330.00.
//   MES ESENCIAL MEDIDO: 450 + 250 + 100 = $800.00 → la vara del
//   colchón a 3 meses (settings) = $2,400.00; «3 meses de colchón»
//   como meta traída: 3 × 800 = $2,400 − colchón $330 = faltan
//   $2,070.00.
//   RITMO MEDIDO DE APARTADO (flujos de ahorro / meses): (150 +
//   150 + 180) / 3 = $160.00 al mes.
//   INGRESO: $1,500 cada mes → piso y mediana $1,500.00.
//   LA CUENTA RECTA: (2,000 − 480) / 10 = $152.00 al mes.
//   LA BRECHA A $1,000: 1,000 − 480 = $520.00.
//   EL TARDA: (1,000 − 480) / 160 = 3.25 → 4 meses; a $2,000:
//   1,520 / 160 = 9.5 → 10 meses.
//   LA CAMINATA A FIN DE AÑO (hoy 22 de octubre): mensual 2
//   aportes, semanal 10: $100/mes → 480 + 200 = $680 (a $1,000
//   faltan $320; harían falta $260/mes); $25/semana → 480 + 250
//   = $730 (a $1,000 faltan $270).
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";
export const CIFRAS = {
  stock: "$480.00",
  colchon: "$330.00",
  esencialMes: "$800.00",
  vara3: "$2,400.00",
  brechaColchon3: "$2,070.00",
  ritmo: "$160.00",
  recta2000: "$152.00",
  brecha1000: "$520.00",
};

function line(partial) {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

export function fixture() {
  const l = createInitial("es", "oscuro");
  for (const mk of ["2026-08", "2026-09", "2026-10"]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: `${mk}-01`, monthKey: mk, recurring: true }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `gas-${mk}`, kind: "expense-fixed", concept: "Gasolina", amountMinor: 10000, categoryId: "f-transporte", bookedOn: `${mk}-15`, monthKey: mk }),
      line({ id: `eme-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `ret-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 5000, categoryId: "f-ahorro", subId: "f.ahorro.retiro", bookedOn: `${mk}-10`, monthKey: mk }),
    ] };
  }
  l.months["2026-10"].lines.push(
    line({ id: "met-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 3000, categoryId: "f-ahorro", subId: "f.ahorro.meta", bookedOn: "2026-10-12", monthKey: "2026-10" }),
  );
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}
