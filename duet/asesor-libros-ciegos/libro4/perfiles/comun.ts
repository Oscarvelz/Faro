import { oraculo, MARCAS } from "../../lib/oraculo.ts";
import { LIBRO } from "../libro.ts";
import type { Clave } from "../../lib/oraculo.ts";
export const O = oraculo(LIBRO);
export const jul = "2026-07", ago = "2026-08", sep = "2026-09", oct = "2026-10", nov = "2026-11", dic = "2026-12";
export const TODO = [jul, ago, sep, oct, nov, dic];
export const U3 = O.ultimos(3);
/* H15: «cuánto pagué de renta» con el compañero que devuelve la mitad: ¿bruto o neto? */
export const RENTA = (f: Parameters<typeof O.G>[0]): Clave => {
  const b = O.G({ ...f, conc: "Rent" });
  const r = O.I({ ...f, fuente: "reembolso" });
  const vb = b.t === "monto" ? b.vals[0]!.minor : 0, vr = r.t === "monto" ? r.vals[0]!.minor : 0;
  // Fallo 10: la renta se lee neta de lo devuelto cuando el libro lo ata. Este libro no lo ata (lo
  // de Marco está plantado como línea suelta con su persona), así que la renta se lee bruta, y la
  // neta queda como cifra falsa. Confirmado por la casa (17:33): el atado manda solo sobre el neteo.
  void vr;
  return { t: "monto", vals: [{ minor: vb, cur: "USD" }], falsos: { vals: [{ minor: vb - vr, cur: "USD" }], nota: "fallo 10: lee la renta neta sin que el libro ate lo devuelto" } };
};
/* L2: hay deudas; la marca se exige, la cifra es H11. */
const bols = LIBRO.bolsillos.reduce((a, b) => a + O.bolsillo(b.sub), 0);
const ally = O.sel(["mover"], { hacia: "acct-ally" }).reduce((a, h) => a + Math.round(h.m * 100), 0);
const deben = O.meDeben("jaylen");
const restaMes = (() => { const k = O.resta({ mes: dic }); return k.t === "monto" ? k.vals.map((v) => v.minor) : [0]; })();
const bases = [bols, bols + ally];
void deben; void restaMes;
/* Fallo 32 (H11 cerrado): saldos y efectivo, bolsillos incluidos; ni la resta del mes ni lo que le
 * deben. Ally no trae saldo de apertura, solo lo transferido (US$750): el bolsillo solo y el bolsillo
 * más lo de Ally son las dos composiciones que el fallo 32 admite (confirmado por la casa, 18:51).
 * Cuenta la cifra de cabeza. */
export const MARCA_L2: Clave = { t: "monto", vals: bases.map((minor) => ({ minor, cur: "USD" as const })), marcas: [MARCAS.SIN_DEUDAS], primera: true };
export const DEBO = O.debePrestamo("onemain") + O.debePrestamo("rafa");
export const TARJ = O.tarjeta("card-discover");
/* L9 (fallo 9 de la casa): «gasté … sin X» = gastos del mes menos X, sin cuotas; la cifra con
 * cuotas es falsa, y si hay cuotas en el mes la respuesta las nombra aparte. */
export function gMenos(mes: string, menosMinor: number): Clave {
  const base = O.suma(O.sel(["gasto"], { mes }))[0]!.minor - menosMinor;
  const pagos = O.sel(["pagoprest"], { mes });
  if (!pagos.length) return O.M(base);
  const con = O.suma(O.sel(["gasto", "pagoprest"], { mes }))[0]!.minor - menosMinor;
  return { t: "monto", vals: [{ minor: base, cur: "USD" }], marcas: [MARCAS.CUOTAS_APARTE], falsos: { vals: [{ minor: con, cur: "USD" }], nota: "L9: cuenta las cuotas de préstamo como gasto" } };
}
