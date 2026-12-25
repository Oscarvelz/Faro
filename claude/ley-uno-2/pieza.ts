import { delante } from "../fila/pieza.ts"; import { conLey } from "../ley-uno/pieza.ts"; import { manos } from "./manos.ts"; type L = "es" | "en"; type P = (q: string, a: L, h: string, l: any) => any;
/** La fila de hoy y, donde nadie habló, la ley uno de vocabulario cerrado. */
export const conLey2: P = (q, a, h, l) => { const r = delante(q, a, h, l); return r.pregunta ? r : manos(q, a, h); }; export const PIEZAS: Record<string, P> = { "la fila": (q, a, h, l) => delante(q, a, h, l), "con ley 2": conLey2, "ley 2 sola": (q, a, h) => manos(q, a, h), "con ley 1": conLey };
