import type { Clave } from "./oraculo.ts";
/** Un turno: lo que escribe la persona, su clave, y su clase en la ontología del tester
 *  (C0 cifra directa · C1 derivada · C2 estado · C3 moneda · C4 hilo · C5 dictado · C6 frontera). */
export type Turno = [texto: string, clave: Clave, clase: string];
export type Perfil = { id: string; nombre: string; lente: string; hilos: Turno[][] };
