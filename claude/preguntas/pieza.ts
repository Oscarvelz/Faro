import { conNuevo } from "../cruces/pieza.ts"; import type { Escrita, Lang } from "./comun.ts"; import { ingresos, type Dice } from "./ingresos.ts"; import { mayor, nodebo } from "./mayor.ts"; import { vence } from "./vence.ts";
/** Lo nuevo de esta veta: la primera que hable. */
export function nuevo(q: string, a: Lang, h: string, l: any, dice: Dice): Escrita { for (const f of [vence, mayor, nodebo]) { const r = f(q, a, h, l); if (!("calla" in r)) return r; } return ingresos(q, a, h, l, dice); }
/** La fila de hoy: lo de cruces delante, los vetos y la ley uno. */ export const hoyFila = conNuevo;
