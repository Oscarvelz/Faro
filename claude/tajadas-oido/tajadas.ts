/* LAS CUATRO TAJADAS · territorio, cabeza y manos. pregunta() devuelve la pregunta para el motor, o null: la tajada calla. */
import { readFileSync } from "node:fs";
import { cabezaDe, vota, type Cabeza } from "./cabeza.ts";
import { cambia, cambio, comoEscrito, nombra, nombreSuelto, periodo, pliega, residuoEntrada, residuoGasto, residuoPersona, residuoVenta, type Lang } from "./manos.ts";
const FIJA: Record<string, [string, string]> = { "debo.total": ["¿Cuánto debo en total?", "How much do I owe in total?"], "debo.quien": ["¿A quién le debo?", "Who do I owe?"], "mede.total": ["¿Cuánto me deben en total?", "How much am I owed in total?"], "mede.quien": ["¿Quién me debe?", "Who owes me?"] };
const VENTA_CORTA: Record<Lang, string | null> = { es: "¿Cuánto gané en ventas", en: "How much came in from sales" };
const junta = (...x: string[]) => x.filter(Boolean).join(" ") + "?";
export const TAJADAS: Record<string, { cubre: string; fuera: string; clases: string[]; manos: (clase: string, q: string, l: Lang) => string | null }> = {
  conversion: { cubre: "convertir un monto dicho entre dólares y córdobas, con la tasa del libro o con la que dicta la persona", fuera: "otras monedas, a cómo está el dólar, si conviene cambiar, porcentajes, montos en letras y cambios ya hechos", clases: ["conv", "fuera"], manos: (_, q, l) => cambio(q, l) },
  deudas: { cubre: "cuánto debo o me deben, y a quién o quién, en total o con una persona, sin mezclar los dos sentidos", fuera: "cuándo termino, intereses, abonos hechos, consejos, impuestos y prestar o cobrar de aquí en adelante", clases: ["debo.total", "debo.quien", "debo.pers", "mede.total", "mede.quien", "mede.pers", "fuera"],
    manos: (c, q, l) => { if (/\b(cuando|when|por que|why|mas|menos|most|least|cuant[oa]s|how many)\b/.test(pliega(q)) || !nombra("deudas", q)) return null; const r = residuoPersona(q); if (FIJA[c]) return r === "" ? FIJA[c][l === "es" ? 0 : 1] : null; if (!r) return null; const x = comoEscrito(q, r); return c === "debo.pers" ? (l === "es" ? `¿Cuánto le debo a ${x}?` : `How much do I owe ${x}?`) : l === "es" ? `¿Cuánto me debe ${x}?` : `How much does ${x} owe me?`; } },
  entradas: { cubre: "cuánto entró, cuánto vendí o cuánto dejó una fuente, en un periodo que el motor contesta bien", fuera: "ganancia limpia, promedios, conteos, comparaciones, lo que va a entrar, rangos, trimestres y «últimos N días»", clases: ["entra", "ventas", "fuera"],
    manos: (c, q, l) => { const p = periodo(q, l); if (!p || cambia(q)) return null; const e = l === "es", corto = /semana|ayer|hoy|week|day/.test(p.dice);
      /* ventas en un tramo corto: «cuánto vendí» pierde el periodo cuando no hubo ventas; se pregunta por la fuente, y si no hay forma buena se calla */
      if (c === "ventas") return residuoVenta(p.resto) !== "" || !nombra("ventas", q) ? null : !corto ? junta(e ? "¿Cuánto vendí" : "How much did I sell", p.dice) : VENTA_CORTA[l] ? junta(VENTA_CORTA[l]!, p.dice) : null;
      const r = residuoEntrada(p.resto); if (r === null || /^(ventas?|sales?)$/.test(r) || (!nombra("entradas", q) && !nombreSuelto(p.resto))) return null; return r ? junta(e ? "¿Cuánto me entró de" : "How much came in from", comoEscrito(q, r), p.dice) : junta(e ? "¿Cuánto me entró" : "How much came in", p.dice); } },
  gastos: { cubre: "cuánto gasté, en total o en un concepto, en un periodo que el motor contesta bien", fuera: "en qué gasto más, cuánto puedo o debería gastar, cuándo o dónde pagué, lo que voy a gastar, rangos, trimestres y «últimos N días»", clases: ["gasto", "fuera"],
    manos: (_, q, l) => { const p = periodo(q, l); if (!p || cambia(q)) return null; const r = residuoGasto(p.resto), e = l === "es"; if (r === null || (!nombra("gastos", q) && !nombreSuelto(p.resto))) return null; return junta(e ? "¿Cuánto gasté" : "How much did I spend", r && (e ? "en " : "on ") + comoEscrito(q, r), p.dice); } },
};
const cabezas = new Map<string, Cabeza>();
export function cabeza(t: string): Cabeza { let c = cabezas.get(t); if (!c) cabezas.set(t, (c = cabezaDe(JSON.parse(readFileSync(new URL(`./pesos/${t}.json`, import.meta.url), "utf8"))))); return c; }
export type Voto = { clase: string; p: number; pregunta: string | null; calla?: "fuera" | "umbral" | "manos" | "libro" };
/** Los nombres que la persona ya usa en su libro, por lado. Solo hacen falta para el nombre suelto. */
export type Nombres = { gasto: Set<string>; entra: Set<string> };
export function nombresDe(libro: any): Nombres { const n: Nombres = { gasto: new Set(), entra: new Set() }; for (const m of Object.values(libro.months ?? {}) as any[]) for (const x of m.lines ?? []) n[String(x.kind).startsWith("income") ? "entra" : "gasto"].add(pliega(x.concept).trim()); return n; }
/** El voto entero de una tajada: la pregunta para el motor, o por qué calla. */
export function tajada(t: string, q: string, l: Lang, nombres?: Nombres): Voto {
  /* un nombre suelto («costura ayer») no dice si salió o entró: lo dice el libro. Si no está, o está en los dos lados, se calla. */
  const per = t === "gastos" || t === "entradas" ? periodo(q, l) : null;
  if (per && per.resto && nombreSuelto(per.resto)) {
    const n = residuoEntrada(per.resto), yo = t === "gastos" ? "gasto" : "entra", otro = t === "gastos" ? "entra" : "gasto";
    if (!n || !nombres?.[yo].has(n) || nombres[otro].has(n)) return { clase: "suelto", p: 1, pregunta: null, calla: "libro" };
    const pregunta = TAJADAS[t].manos(yo, q, l); return pregunta ? { clase: yo, p: 1, pregunta } : { clase: yo, p: 1, pregunta: null, calla: "manos" };
  }
  const c = cabeza(t), v = vota(c, q, l); if (v.clase === "fuera") return { ...v, pregunta: null, calla: "fuera" }; if (v.p < c.umbral) return { ...v, pregunta: null, calla: "umbral" };
  const pregunta = TAJADAS[t].manos(v.clase, q, l); return pregunta ? { ...v, pregunta } : { ...v, pregunta: null, calla: "manos" };
}
