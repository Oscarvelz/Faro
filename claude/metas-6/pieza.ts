/* LA PIEZA · la quinta mano delante de la fila. Remesas y su veto pasan siempre antes (ley 23). Al lado, la cuarta, sellada, para compararlas. */
import { meta } from "./mano.ts"; import { metas4 } from "../metas-4/pieza.ts"; import { filaEntera, type Toma } from "../segundos/fila.ts"; import { remesas } from "../veto-remesas/pieza.ts"; type A = "es" | "en";
export const metas6 = (q: string, a: A, h: string, l: any): Toma => { const r: any = remesas(q, a, h, l); if (r.pregunta || /^recibido/.test(r.por ?? "")) return null; const m = meta(q, a, h); return "pregunta" in m ? { de: "metas", pregunta: m.pregunta } : null; };
export const delante6 = (q: string, a: A, h: string, l: any, dice: (q: string) => any): Toma => metas6(q, a, h, l) ?? filaEntera(q, a, h, l, dice);
export const PIEZAS = { v4: metas4, v5: metas6 };
