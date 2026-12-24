// Base común de los tres libros (hilo de testing, 2026-12-24).
// Construye líneas con la forma real de Line y da utilidades de fecha.
import type { Line, LineKind, Currency } from "../../../src/lib/faro/types.ts";

export type Spec = { id: string; date: string; kind: LineKind; amount: number; currency?: Currency; concept: string; categoryId?: string; subId?: string; to?: string; extra?: Partial<Line> };

export function mkLine(s: Spec): Line {
  return {
    id: s.id, seriesId: s.id, monthKey: s.date.slice(0, 7), kind: s.kind, concept: s.concept,
    amountMinor: Math.round(s.amount * 100), currency: s.currency ?? "NIO", active: true, note: "",
    categoryId: s.categoryId ?? "", subId: s.subId ?? "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null,
    balanceCurrency: s.currency ?? "NIO", icon: "", history: [], bookedOn: s.date,
    ...(s.to ? { to: s.to } : {}), ...(s.extra ?? {}),
  } as Line;
}

export function dow(iso: string): number { return new Date(iso + "T12:00:00Z").getUTCDay(); } // 0 domingo
export function addDays(iso: string, n: number): string { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export function daysBetween(a: string, b: string): string[] { const out: string[] = []; for (let d = a; d <= b; d = addDays(d, 1)) out.push(d); return out; }
export function lastDay(mk: string): string { const [y, m] = mk.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); }
export const r2 = (x: number) => Math.round(x * 100) / 100;
