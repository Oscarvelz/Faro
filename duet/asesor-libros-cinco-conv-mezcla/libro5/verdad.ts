// La verdad del libro 5, calculada a mano desde las especificaciones
// (nunca desde el motor). Cada cifra sale de specs().
import { specs, RATE, HOY, INICIO } from "./libro.ts";
import { r2, addDays, dow } from "../comun/base.ts";

const S = specs();
export type Per = [string, string]; // [desde, hasta] inclusivo
export const MES = (mk: string): Per => [mk + "-01", mk + "-31"];
export const MESN: Record<string, string> = { abril: "2026-04", mayo: "2026-05", junio: "2026-06", julio: "2026-07", agosto: "2026-08", septiembre: "2026-09", octubre: "2026-10", noviembre: "2026-11", diciembre: "2026-12" };
export const MESEN: Record<string, string> = { April: "2026-04", May: "2026-05", June: "2026-06", July: "2026-07", August: "2026-08", September: "2026-09", October: "2026-10", November: "2026-11", December: "2026-12" };
const inP = (d: string, p: Per) => d >= p[0] && d <= p[1] && d <= HOY;
const nio = (amt: number, cur?: string) => (cur === "USD" ? amt * RATE : amt);

export function lines(pred: (s: typeof S.lines[number]) => boolean, p: Per) { return S.lines.filter((s) => inP(s.date, p) && pred(s)); }
export function sumNIO(pred: (s: typeof S.lines[number]) => boolean, p: Per) { return r2(lines(pred, p).reduce((a, s) => a + nio(s.amount, s.currency), 0)); }
export const isExp = (s: typeof S.lines[number]) => s.kind.startsWith("expense");
export const isInc = (s: typeof S.lines[number]) => s.kind.startsWith("income");
export const ventaPastel = (s: any) => s.concept === "Venta de pastel";
export const venta = (s: any) => /^Venta/.test(s.concept);
export const cat = (id: string) => (s: any) => s.categoryId === id;
export const sub = (id: string) => (s: any) => s.subId === id;
export const conc = (c: string) => (s: any) => s.concept === c;
export const cuotasEn = (p: Per) => S.cuotas.filter((c) => inP(c.date, p));
export const abonosEn = (p: Per) => S.abonos.filter((c) => inP(c.date, p));
export const sinCatEn = (p: Per) => lines((s) => isExp(s) && !s.categoryId, p);
export const gasto = (p: Per) => sumNIO(isExp, p); // ley 9: sin cuotas (las cuotas no están en specs.lines)
export const ingreso = (p: Per) => sumNIO(isInc, p); // sin abonos de Chepita (no están en specs.lines)
export const salidas = (p: Per) => r2(gasto(p) + cuotasEn(p).reduce((a, c) => a + c.amount, 0));
export const cuotaPendienteDic = 1500; // la cuota del 28 de diciembre, aún no pagada hoy 24
export const semana = (lunes: boolean): Per => lunes ? ["2026-12-21", HOY] : ["2026-12-20", HOY];
export const semanaPasada = (lunes: boolean): Per => lunes ? ["2026-12-14", "2026-12-20"] : ["2026-12-13", "2026-12-19"];
export const TODO: Per = [INICIO, HOY];
export const kevinUSD = (p: Per) => r2(lines(conc("Remesa de Kevin"), p).reduce((a, s) => a + s.amount, 0));
export const count = (pred: any, p: Per) => lines(pred, p).length;
export const nioToUsd = (x: number) => r2(x / RATE);
export { S, RATE, HOY };
export { MESES } from "./libro.ts";
