import { conLey2 } from "../ley-uno-2/pieza.ts"; import { manos } from "./manos.ts"; import { recibidas } from "./recibidas.ts";
/** Solo lo nuevo: primero lo recibido, que escribe su respuesta; luego las tres manos, que preguntan. */
export const nuevo = (q: string, a: "es" | "en", h: string, l: any): { respuesta?: string; pregunta: string | null; por?: string; de?: string } => { const r = recibidas(q, a, h, l); return "respuesta" in r ? { respuesta: r.respuesta, pregunta: null, de: "recibidas · " + r.que } : manos(q, a, h, l); };
/** La fila propuesta: lo nuevo delante de la fila de hoy. */
export const conNuevo = (q: string, a: "es" | "en", h: string, l: any) => { const r = nuevo(q, a, h, l); return r.respuesta || r.pregunta ? r : conLey2(q, a, h, l); }; export const PIEZAS = { "la fila": conLey2, "con lo nuevo": conNuevo };
