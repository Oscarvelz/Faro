/* LA PIEZA · ritmo: «¿estoy gastando de más?», «¿cómo cierro el mes?», «¿cuánto me va a quedar a fin de mes?», «¿cuánto voy a gastar este mes si sigo así?». No hace cuentas: pregunta al motor (`dice`) con las palabras que entiende, y junta lo que haga falta. Si el motor no contesta como se espera, calla. */
import type { Toma } from "../segundos/fila.ts"; import { junta, largas, LL, W } from "../ultimos/nombre.ts"; import * as V from "./palabras.ts"; type A = "es" | "en";
const PIDE = { nivel: { es: "¿estoy gastando mucho?", en: "am I spending a lot?" }, queda: { es: "¿cuánto me queda para cerrar el mes?", en: "how much will I have left at the end of the month?" }, ritmo: { es: "¿cómo termino el mes?", en: "how will I end the month?" } };
const DA = { nivel: { es: /^Este mes has gastado .*a este ritmo cierra el mes/, en: /^This month you've spent .*at this pace closes the month/ }, queda: { es: /reservados?.* resta del mes/, en: /reserved.* subtraction/ }, ritmo: { es: /^Al ritmo que llevas, cerrarías el mes en [^.]*\d/, en: /^At your current pace you'd close the month at .*\d/ } };
/** Qué se pide, o null. */
export function pide(q: string, a: A): { t: "nivel" | "cierre" | "queda" | "gastaré"; asi: boolean } | null {
  let s = LL(q); if (s.length > 120) return null; const q1 = (r: string) => new RegExp(`^(?:(?:${largas(r)}) )+`); s = s.replace(q1(V.RODEO[a]), ""); const re = W(V.ASI[a]), asi = re.test(s); if (asi) s = junta(s.replace(re, " ")).replace(q1(V.RODEO[a]), "");
  const mes = /(?<![a-z])(?:mes|month)(?![a-z])/.test(s), T = (r: string) => new RegExp(`^(?:(?:${V.ESTE[a]}) )?(?:${r})(?: (?:${V.ESTE[a]}))*$`).test(s);
  if (T(V.NIVEL[a])) return { t: "nivel", asi }; if (T(V.QUEDARA[a])) return { t: "queda", asi }; if (T(V.CIERRE[a])) return mes || asi ? { t: "cierre", asi } : null;
  if (T(V.GASTARE[a])) return mes && (asi || !/^(?:.* )?(?:cuanto gasto|how much do i)(?: |$)/.test(s)) ? { t: "gastaré", asi } : null; return null;
}
export function ritmo(q: string, a: A, dice: (q: string) => any): Toma {
  const p = pide(q, a); if (!p) return null; const es = a === "es", da = (k: keyof typeof PIDE) => { const r = dice(PIDE[k][a]), v = String(r?.v ?? ""); return r?.kind === "answer" && DA[k][a].test(v) ? v : null; }, de = "ritmo · " + p.t;
  if (p.t === "nivel") { const v = da("nivel"); return v ? { de, respuesta: v } : null; }
  const r = p.t === "queda" && !p.asi ? "" : da("ritmo"); if (r === null) return null; if (p.t === "gastaré") return { de, respuesta: `${r} ${es ? "Es una proyección de lo que llevas este mes, no un hecho." : "It's a projection of what you've spent so far this month, not a fact."}` };
  const k = da("queda"); return k ? { de, respuesta: r ? `${k} ${r} ${es ? "Esto último es una proyección, y lo que te queda no la descuenta." : "That last part is a projection, and what you have left doesn't take it off."}` : k } : null;
}
