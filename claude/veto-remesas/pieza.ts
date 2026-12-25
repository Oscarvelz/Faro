import { contexto } from "../mina-remesas/contexto.ts"; import { manos } from "../mina-remesas/manos2.ts"; import { veto } from "./veto.ts";
/** Las manos de remesas con el veto delante. Es lo que se propone servir. */
export const remesas = (q: string, app: "es" | "en", hoy: string, libro: any) => { const v = veto(q); return v ? { pregunta: null, por: "recibido: " + v } : manos(q, app, hoy, contexto(libro)); };
export const PIEZAS = { "sin veto": (q: any, a: any, h: any, l: any) => manos(q, a, h, contexto(l)), "con veto": remesas };
