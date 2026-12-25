/* LA CLAVE, sin motor: la fecha está escrita en la clase; aquí se cuentan los días y el día de la semana. */
import { HOY, type Libro } from "../../taller/libros.ts"; const D = (s: string) => Date.parse(s + "T00:00:00Z") / 864e5;
export const clave = (c: string, _: Libro) => { const [t, ...f] = c.split("-"), fecha = t === "hoy" ? HOY : f.join("-"); return t === "tiene" ? { t, dias: +f[0] } : { t, fecha, dias: D(fecha) - D(HOY), sem: new Date(fecha + "T00:00:00Z").getUTCDay() }; };
