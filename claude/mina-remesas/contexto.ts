/* EL CONTEXTO · lo único que las manos piden del libro: los nombres de la lista de Remesas y si hay alguna remesa recibida. No mira cifras. */
import type { Ctx } from "./manos.ts";
export const contexto = (s: any): Ctx => ({ personas: (s.remitPeople ?? []).map((p: any) => p.name), recibe: Object.values(s.months ?? {}).some((m: any) => (m.lines ?? []).some((l: any) => String(l.kind).startsWith("income") && /remesa|remittance/i.test(l.concept ?? ""))) });
