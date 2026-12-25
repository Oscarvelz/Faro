/* LIBROS DE HIPOTÉTICO · los de agenda, con sus pagos programados, y con todos los cobros a personas para marzo: aquí solo hay lo que sale. */
import { HOY, LIBROS, PILOTOS, PROG, TODOS, libroDe as base, type Libro } from "../../agenda/examen/libros.ts"; import { hechos } from "../../taller/libros.ts"; export { HOY, LIBROS, PILOTOS, TODOS, type Libro };
export const libroDe = (L: Libro): any => { const s = base(L); s.lent.forEach((x: any) => (x.dueOn = "2027-03-01")); return s; };
const suma = (H: any[]) => H.reduce((s, x) => s + x.amt * 100, 0);
/** Sin motor: entró menos salió este mes, y lo programado que falta por salir. En céntimos. */
export const queda = (L: Libro) => suma(hechos(L, "ingreso", "2026-11-01", "2026-11-30")) - suma(hechos(L, "gasto", "2026-11-01", "2026-11-30")), programado = (L: Libro) => PROG[L.id].filter(([f]) => f >= HOY && f <= "2026-11-30").reduce((s, [, a]) => s + a * 100, 0);
