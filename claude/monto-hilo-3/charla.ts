/* La conversación de `../monto-hilo/charla.ts` con la tercera pieza. Si nadie entendió un turno, el gasto no se olvida. */
import { Charla as C } from "../monto-hilo/charla.ts"; import { MontoHilo3 } from "./pieza.ts"; type A = "es" | "en"; type Modo = "motor" | "hilo" | "piezas" | "todo";
export class Charla extends C { constructor(l: any, a: A, h: string, modo: Modo, uso: any = "completo", sigue = true) { super(l, a, h, modo, uso, sigue); this.mh = new MontoHilo3(a, h); }
  turno(q: string): { r: any; de: string; entera?: string } { const g = this.mh.g, z = super.turno(q); if (g && !this.mh.g && z.de === "motor" && (z.r.kind === "unknown" || /no logro aplicarlo|can't apply that change|couldn't apply/.test(String(z.r.v ?? "")))) this.mh.g = g; return z; } }
