/* LA CLAVE, sin motor. El promedio es el total del concepto entre los meses que el libro tiene anotados. */
import { hechos, ventanas, type Libro } from "../../taller/libros.ts"; import type { Hueco } from "../../taller/arma.ts";
const suma = (H: any[]) => Math.round(H.reduce((s, x) => s + x.amt * 100, 0));
export const clave = (c: string, L: Libro, h: Hueco) => { const [t, a, cad, n] = c.split("-"); if (t === "cuota") return { t, cuota: +a * 100, cad, total: +a * +n * 100 };
  if (t === "pasado") { const [k, d, z] = ventanas(h.per)[0], H = hechos(L, "gasto", d, z, h.k); return { t, k, desde: d, minor: suma(H), n: H.length }; }
  const T = hechos(L, "gasto", "2000", "2999"), meses = new Set([...T, ...hechos(L, "ingreso", "2000", "2999")].map((x) => x.f.slice(0, 7))).size, H = hechos(L, "gasto", "2000", "2999", h.k), m = suma(H) / meses; return { t, plazo: a === "x" ? null : +a, media: Math.round(m), total: a === "x" ? null : Math.round(m * +a), con: new Set(H.map((x) => x.f.slice(0, 7))).size, meses }; };
