// libro-gustos.mjs — EL LIBRO DE LA FAMILIA GUSTOS (Regla de 50, línea de familias).
// Libro mínimo propio: cada término de la forma de respuesta de gustos es
// un dato explícito, calculable a mano. LA FOTO DE MANO (KEY 2026-10,
// TODAY 2026-10-22, vista USD):
//
//   Saldo en cuentas (clase cuenta):  $1,000.00  (foto de saldo en la cuenta Banco)
//   Apartado del saldo (pledged):        $0.00  (ningún fondo del saldo declarado)
//   Vence en 14 días:                    $49.99  (Internet, vence el 2026-10-28;
//                                                 Streaming vence el 2026-11-20: fuera)
//   Colchón por cubrir:                   $0.00  (ningún piso de emergencia declarado)
//   → LIBRE = 1000.00 − 0 − 49.99 − 0 = $950.01
//
//   Ingreso del mes: $1,500.00 → la guía (50·30·20) deja 30% = $450.00
//   Gustos ya gastados en el mes, con la lectura del Estudio (el cubo
//   Gustos del coach: salidas, compras, plataformas, antojos):
//   Cine $25.00 (10-10) + Antojo $40.00 (10-18) = $65.00. El Internet
//   de $49.99 NO es gusto: es la suscripción de Casa (f.casa.internet)
//   y clasifica como necesidad. LA FOTO VIEJA lo sumaba a los gustos
//   ($114.99) porque la tabla del clasificador mandaba toda
//   suscripción a «discretionary»; esa tabla es la clase 4 del
//   registro de la cacería (C14 y C15) y la ola 624 la curó, así que
//   esta foto se re-derivó a mano el 2026-12-05. El súper y la
//   gasolina NO son gustos: su serie viene de septiembre
//   (recurrente) y su clase es esencial; la renta es esencial fija.
//   → Lo que la guía aún deja: 450.00 − 65.00 = $385.00
//   → CAPACIDAD DE GUSTOS = la menor de las dos = $385.00 (manda la regla)
//
// Las cifras de mano viven también en CIFRAS para que el corredor las
// compare sin reinterpretar este comentario.
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";
export const CIFRAS = {
  saldo: 100000,
  pledged: 0,
  dues14: 4999,
  colchon: 0,
  libre: 95001,
  ingresoMes: 150000,
  reglaDeja: 45000,
  gustosMes: 6500,
  reglaQueda: 38500,
  capacidad: 38500,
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
  const ledger = createInitial("es", "oscuro");
  const ahorro = ledger.structure.categories.find((c) => c.id === "f-ahorro");
  if (!ahorro) throw new Error("missing savings");
  ahorro.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Banco", icon: "vault:banco", hidden: false, order: 10 });
  // Septiembre: la serie del súper y la gasolina ya venía — por eso en
  // octubre su clase es esencial (recurrente), no gusto.
  ledger.months["2026-09"] = {
    lines: [
      line({ id: "super9", seriesId: "super", kind: "purchase", concept: "Súper", amountMinor: 24000, categoryId: "f-alimentos", bookedOn: "2026-09-06", monthKey: "2026-09" }),
      line({ id: "gasolina9", seriesId: "gasolina", kind: "purchase", concept: "Gasolina", amountMinor: 11000, bookedOn: "2026-09-09", monthKey: "2026-09" }),
      line({ id: "streaming9", kind: "subscription", concept: "Streaming", amountMinor: 1500, recurring: true, nextDue: "2026-11-20", monthKey: "2026-09" }),
    ],
  };
  ledger.months[KEY] = {
    lines: [
      line({ id: "salario", kind: "income-fixed", concept: "Salario", amountMinor: 150000 }),
      line({ id: "renta", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", subId: "f.casa.servicios" }),
      line({ id: "super", kind: "purchase", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-06" }),
      line({ id: "gasolina", kind: "purchase", concept: "Gasolina", amountMinor: 12000, bookedOn: "2026-10-09" }),
      line({ id: "cine", kind: "purchase", concept: "Cine", amountMinor: 2500, categoryId: "v-entretenimiento", bookedOn: "2026-10-10" }),
      line({ id: "antojo", kind: "purchase", concept: "Antojo", amountMinor: 4000, categoryId: "v-entretenimiento", bookedOn: "2026-10-18" }),
      line({ id: "internet", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", recurring: true, nextDue: "2026-10-28" }),
      line({ id: "banco", kind: "expense-fixed", concept: "Banco", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.banco", balanceMinor: 100000, bookedOn: "2026-10-05" }),
    ],
  };
  ledger.settings.display = "USD";
  return ledger;
}
