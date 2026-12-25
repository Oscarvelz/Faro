/* LO QUE SE PROPONE · la pieza sellada con solo las cuatro familias que pasaron su puerta: pagado, exportar, disponible y ahorro a futuro. Sustituye a ../oido-chico/propuesta.ts. Escrito después de correr; solo apaga las otras. */
import { conOido } from "./pieza.ts"; import type { Toma } from "../segundos/fila.ts";
export const APAGADAS = ["mandar", "recorte", "cierre", "altura", "raro", "estable", "aprendido", "bolsillo-retiro", "bolsillo-emergencia", "bolsillo-meta"];
export const propuesta = (q: string, a: "es" | "en", h: string, l: any, dice: (q: string) => any): Toma => conOido(q, a, h, l, dice, APAGADAS);
