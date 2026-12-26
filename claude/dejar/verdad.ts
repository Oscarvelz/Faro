/* LA VERDAD: lo que se paga hoy cada mes, de los hechos del libro (../taller2/libros.ts, sin el motor), por los meses que se piden. */
import { CON, LIBROS } from "../taller2/libros.ts";
export function verdad(id: string, k: string, meses: number) { const L = (LIBROS as any[]).find((l) => l.id === id), p = L.prog.find((o: any) => o.k === k); if (!p) throw new Error(id + k); return { n: (CON as any)[k][L.lang], mes: p.amt, meses, total: Math.round(p.amt * meses * 100) / 100, }; }
/** Pagos que caen desde hoy hasta el último día de un mes de 2027. */
export function hasta(id: string, k: string, mes: number) { const p = (LIBROS as any[]).find((l) => l.id === id).prog.find((o: any) => o.k === k); return mes - 2 + (p.dia > 17 ? 1 : 0); }
