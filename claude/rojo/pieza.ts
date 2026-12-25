import { delante } from "../fila/pieza.ts"; import { conLey } from "../ley-uno/pieza.ts"; import { manos } from "./manos.ts"; type L = "es" | "en";
/** Rojo, delante de la fila de ../fila: es la más estrecha. */
export const conRojo = (q: string, a: L, h: string, l: any) => { const m = manos(q, a, h); return m.pregunta ? m : delante(q, a, h, l); }; export const PIEZAS = { "la fila": (q: string, a: L, h: string, l: any) => delante(q, a, h, l), "la fila con rojo": conRojo, "rojo sola": (q: string, a: L, h: string) => manos(q, a, h), "la fila con ley-uno": conLey };
