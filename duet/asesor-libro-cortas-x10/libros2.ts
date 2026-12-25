/* LIBROS SINTÉTICOS · libro ×10 (cortas-x10-v1).
 * Diez perfiles inventados; ningún nombre ni caso real. Se parte de los ocho perfiles del
 * libro de preguntas cortas (libros.ts) y, por orden de Oscar («no sobre cuotas o tarjetas
 * de crédito»), se les quitan todos los préstamos con cuota, sus pagos y todas las tarjetas.
 * Las deudas que quedan son préstamos sin cuota (a una persona o a un proveedor). Se suman
 * P9 y P10. Hoy = jueves 24 de diciembre de 2026. */
import { PERFILES as BASE, HOY, libroDe, type Perfil, type Spec } from "./libros.ts";
export { HOY, libroDe };
export type { Perfil, Spec };

const E = (m: string, d: number, concept: string, amt: number, cat: string, sub: string, cur: "NIO" | "USD", kind: Spec["kind"] = "expense-variable"): Spec => ({ m, d, kind, concept, amt, cur, cat, sub });
const I = (m: string, d: number, concept: string, amt: number, cur: "NIO" | "USD", kind: Spec["kind"] = "income-variable"): Spec => ({ m, d, kind, concept, amt, cur });

/** Marca de las líneas que son devolución de un gasto compartido (fallo 10): no son ingreso. */
export const RETORNO = new Set<string>();

export const PERFILES: Perfil[] = BASE.map((p) => ({
  ...structuredClone(p),
  spec: structuredClone(p.spec).filter((s) => !s.loanId && s.sub !== "f.creditos.tarjetas"),
  loans: [], cards: [],
}));
const P = (id: string) => PERFILES.find((p) => p.id === id)!;
P("P1").lente = "vendedora de mercado; córdobas; le debe C$2,000 a su tía (sin cuota)";
P("P1").loans = [{ id: "p1-tia", lender: "mi tía", who: "person", amt: 2000, cur: "NIO", takenOn: "2026-11-02", dueDay: 0 }];
P("P2").lente = "enfermero en EE.UU.; dólares; fondo de viaje";
P("P4").lente = "taxista de plataforma; córdobas; le prestó al compadre";
P("P6").lente = "diseñadora freelance; dólares; suscripciones; le prestó a Leo; fondo de emergencia";
P("P7").lente = "dueño de pulpería; córdobas; mercadería sin categoría; le debe C$5,000 a la distribuidora (sin cuota)";
P("P7").loans = [{ id: "p7-distri", lender: "Distribuidora", who: "entity", amt: 5000, cur: "NIO", takenOn: "2026-12-02", dueDay: 0 }];

/* P9 · conductor de plataforma en EE.UU. con roommate; dólares; el roommate le devuelve su mitad de la renta (línea suelta). */
{
  const c = "USD" as const, spec: Spec[] = [];
  for (const k of ["2026-10", "2026-11", "2026-12"]) {
    const dic = k === "2026-12";
    spec.push(E(k, 1, "Renta", 1600, "f-casa", "f.casa.renta", c, "expense-fixed"));
    spec.push(I(k, 3, "Mi roommate me pagó su mitad de la renta", 800, c));
    RETORNO.add(`P9|${k}|3`);
    for (const d of [5, 12, 19]) spec.push(I(k, d, "Uber", dic ? 620 : 600, c));
    spec.push(I(k, 20, "Propinas", 90, c));
    spec.push(E(k, 6, "Gasolina", 140, "f-transporte", "f.transporte.gasolina", c));
    spec.push(E(k, 8, "Supermercado", 320, "f-alimentos", "f.alimentos.despensa", c));
    spec.push(E(k, 10, "Seguro del carro", 180, "f-seguros", "f.seguros.auto", c, "expense-fixed"));
    spec.push(E(k, 13, "Celular", 45, "f-casa", "f.casa.celular", c, "expense-fixed"));
    spec.push({ m: k, d: 15, kind: "subscription", concept: "Hulu", amt: 8, cur: c });
    spec.push(E(k, 17, "Gasolina", 150, "f-transporte", "f.transporte.gasolina", c));
  }
  spec.push(E("2026-12", 22, "Lavado del carro", 25, "v-transporte", "v.transporte.mantenimiento", c));
  spec.push(E("2026-12", 24, "Pizza", 22, "v-entretenimiento", "v.entretenimiento.restaurantes", c));
  PERFILES.push({ id: "P9", lente: "conductor de plataforma en EE.UU.; dólares; roommate que le devuelve la mitad de la renta", moneda: c, inicio: "2026-10-01", rateE4: 366243, spec, loans: [], lent: [], cards: [] });
}
/* P10 · albañil, córdobas, pago semanal de la obra los viernes; le debe C$3,000 a su tío (sin cuota). */
{
  const c = "NIO" as const, spec: Spec[] = [];
  const viernes: Record<string, number[]> = { "2026-11": [6, 13, 20, 27], "2026-12": [4, 11, 18] };
  for (const k of ["2026-11", "2026-12"]) {
    for (const d of viernes[k]!) spec.push(I(k, d, "Pago de la obra", 3500, c));
    spec.push(E(k, 2, "Despensa", 2600, "f-alimentos", "f.alimentos.despensa", c, "expense-fixed"));
    spec.push(E(k, 9, "Luz", 420, "f-casa", "f.casa.servicios", c, "expense-fixed"));
    spec.push(E(k, 16, "Despensa", 1800, "f-alimentos", "f.alimentos.despensa", c));
    spec.push(E(k, 3, "Pasaje", 600, "f-transporte", "f.transporte.publico", c));
    spec.push(E(k, 14, "Recarga celular", 150, "f-casa", "f.casa.celular", c));
  }
  spec.push(E("2026-11", 22, "Botas de trabajo", 900, "v-personales", "v.personales.ropa", c));
  spec.push(E("2026-12", 21, "Herramienta", 750, "v-casa", "v.casa.reparaciones", c));
  spec.push(E("2026-12", 23, "Gaseosa y pan", 85, "v-hormiga", "v.hormiga.dulces", c));
  PERFILES.push({ id: "P10", lente: "albañil; córdobas; pago semanal de la obra; le debe C$3,000 a su tío (sin cuota)", moneda: c, inicio: "2026-11-02", rateE4: 366243, spec,
    loans: [{ id: "p10-tio", lender: "mi tío", who: "person", amt: 3000, cur: c, takenOn: "2026-11-10", dueDay: 0 }], lent: [], cards: [] });
}
