import { delante } from "../fila/pieza.ts"; type L = "es" | "en"; export const PIEZAS = { "la fila": (q: string, a: L, h: string, l: any) => delante(q, a, h, l) };
