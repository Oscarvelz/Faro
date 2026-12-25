/* LO QUE SE PROPONE · la pieza sellada con solo las tres familias que pasaron su puerta: exportar, raro y pagado. Escrito después de correr; no cambia nada de lo sellado, solo apaga las otras once. */
import { conOido } from "./pieza.ts"; import type { Toma } from "../segundos/fila.ts";
export const APAGADAS = ["mandar", "recorte", "cierre", "altura", "disponible", "estable", "aprendido", "ahorro-futuro", "bolsillo-retiro", "bolsillo-emergencia", "bolsillo-meta"];
export const propuesta = (q: string, a: "es" | "en", h: string, l: any, dice: (q: string) => any): Toma => conOido(q, a, h, l, dice, APAGADAS);
