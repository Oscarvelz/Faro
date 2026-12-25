/* Lo que se mide: las manos ya entregadas en ../mina-oido, sin tocarlas, con los vetos de ../fila. «historia» sola, y la tanda que va detrás del motor entera (historia → gastos → me deben). */
import { detras } from "../fila/pieza.ts"; type L = "es" | "en";
export const PIEZAS = { "historia": (q: string, a: L, h: string, l: any) => { const r = detras(q, a, h, l); return r.pregunta && r.de !== "historia" ? { pregunta: null, por: "habla " + r.de } : r; }, "detrás entera": (q: string, a: L, h: string, l: any) => detras(q, a, h, l) };
