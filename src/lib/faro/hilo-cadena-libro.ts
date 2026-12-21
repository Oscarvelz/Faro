/* EL SUELO DE LA CADENA SOBRE EL LIBRO VIVO (Fase 4
 * del Plan HILO V3, Constructor 2026-12-21): el
 * censo que el núcleo de la cadena lee — las
 * familias del libro por su nombre en el idioma de
 * la pregunta, las personas y las cuentas tal como
 * el libro las nombra — y las ventanas de los tres
 * periodos de la cadena contra el hoy declarado.
 * Los nombres de persona y de cuenta salen de la
 * proyección plana del auditor, la misma que las
 * sombras de alcance leen: el censo es el del
 * libro, no una lista de la pieza. */
import type { LedgerState } from "./types.ts";
/* ENMIENDA DE CANON (1.3.985, solo tipos): el asiento importaba el
 * tipo Namer de defaults.ts, que en Canon no lo exporta — cada
 * módulo de la casa declara el suyo, idéntico en forma (el de
 * ask2.ts, su llamante). Se declara aquí el mismo tipo local; el
 * comportamiento no cambia en nada. */
type Namer = {
  cat: (id: string) => string;
  sub: (id: string) => string;
  purchase: (id: string) => string;
  catalog: (id: string) => string;
};
import { proyectarLibro } from "./adaptador-auditor.ts";
import type { SueloCadena, PeriodoSuelo } from "./hilo-cadena.ts";

function ventanasDe(hoy: string): PeriodoSuelo[] {
  const anio = hoy.slice(0, 4);
  const mes = Number(hoy.slice(5, 7));
  const mesPrev = mes === 1 ? 12 : mes - 1;
  const anioPrev = mes === 1 ? String(Number(anio) - 1) : anio;
  const ultimoDiaPrev = new Date(Number(anioPrev), mesPrev, 0).getDate();
  const mm = (n: number) => String(n).padStart(2, "0");
  return [
    { etiqueta: "este mes", desde: `${anio}-${mm(mes)}-01`, hasta: hoy, frases: ["este mes", "this month"] },
    { etiqueta: "el mes pasado", desde: `${anioPrev}-${mm(mesPrev)}-01`, hasta: `${anioPrev}-${mm(mesPrev)}-${mm(ultimoDiaPrev)}`, frases: ["el mes pasado", "last month"] },
    { etiqueta: "este año", desde: `${anio}-01-01`, hasta: hoy, frases: ["este año", "este ano", "this year"] },
  ];
}

export function sueloDeLibro(
  state: LedgerState, names: Namer, hoy: string,
): SueloCadena {
  const familias = state.structure.categories.map((c) => ({ id: c.id, nombre: names.catalog(c.id) }));
  const { lineas } = proyectarLibro(state, (id) => names.catalog(id));
  const personas = new Map<string, string>();
  for (const p of state.people ?? []) personas.set(p.name, p.name);
  for (const p of state.remitPeople ?? []) personas.set(p.name, p.name);
  const cuentas = new Map<string, string>();
  for (const card of state.cards ?? []) cuentas.set(card.id, card.name);
  for (const l of lineas as unknown as { persona?: string; cuenta?: string }[]) {
    if (l.persona) personas.set(l.persona, l.persona);
    if (l.cuenta) cuentas.set(l.cuenta, l.cuenta);
  }
  return {
    familias,
    personas: [...personas.entries()].map(([id, nombre]) => ({ id, nombre })),
    cuentas: [...cuentas.entries()].map(([id, nombre]) => ({ id, nombre })),
    periodos: ventanasDe(hoy),
  };
}
