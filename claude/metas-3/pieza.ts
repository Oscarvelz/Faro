/* LA PIEZA · la tercera mano delante de la fila. Remesas y su veto pasan siempre antes (ley 23). Al lado, la v1 sellada de ../metas, para compararlas. */
import { meta } from "./mano.ts"; import { metas } from "../metas/pieza.ts"; import { filaEntera, type Toma } from "../segundos/fila.ts"; import { remesas } from "../veto-remesas/pieza.ts"; type A = "es" | "en";
export const metas3 = (q: string, a: A, h: string, l: any): Toma => { const r: any = remesas(q, a, h, l); if (r.pregunta || /^recibido/.test(r.por ?? "")) return null; const m = meta(q, a, h); return "pregunta" in m ? { de: "metas", pregunta: m.pregunta } : null; };
export const delante3 = (q: string, a: A, h: string, l: any, dice: (q: string) => any): Toma => metas3(q, a, h, l) ?? filaEntera(q, a, h, l, dice);
export const PIEZAS = { v1: metas, v3: metas3 };
