import { delante } from "../fila/pieza.ts"; import { manos } from "./manos.ts"; type L = "es" | "en";
/** La fila de ../fila y, donde nadie habló, la ley uno. */
export const conLey = (q: string, a: L, h: string, l: any) => { const r = delante(q, a, h, l); if (r.pregunta) return r; const m = manos(q, a, h); return m.pregunta ? { ...m, de: "ley-uno " + m.de } : r; }; export const PIEZAS = { "la fila": (q: string, a: L, h: string, l: any) => delante(q, a, h, l), "la fila con ley": conLey, "ley sola": (q: string, a: L, h: string) => manos(q, a, h) };
