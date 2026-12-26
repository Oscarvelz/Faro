/* EL JUEZ. `sueltas`: el de ../porvenir. `resto`: nombre, monto y fecha de lo que falta; o que ya salió, y cuándo. `nombrado`: nombre y suma del período, sin otros pagos. */
import { pl } from "../taller/leer.ts"; import { fechas } from "../dias/juez.ts"; import { juzga as j1 } from "../porvenir/juez.ts";
const plata = (v: string) => [...v.matchAll(/(?:C?\$)\s?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => +m[1].replace(/,/g, "")), W = (t: string, s: string) => new RegExp(`(?<![a-zñ0-9])${pl(s)}(?![a-zñ0-9])`).test(t);
export function juzga(f: any, r: any): [string, string?] {
  const k = f.clave; if (k.t !== "resto" && k.t !== "nombrado") return j1(f, r);
  if (r?.kind !== "answer") return ["mudo", r?.kind];
  const v = String(r.v), t = pl(v), $ = plata(v), si = $.some((x) => Math.abs(x - k.m) < 0.011), F = fechas(v), no = (p: string): [string, string] => ($.length || /no falta|nothing (?:is )?left/.test(t) ? ["falso", p] : ["otra pregunta", p]);
  if (!W(t, k.n)) return no("no nombra el pago");
  if (k.t === "nombrado") { const o = k.otros.find((x: string) => W(t, x)); return o ? ["otra pregunta", `sobra ${o}`] : si ? ["bien"] : no("otra suma"); }
  if (!F.includes(k.f)) return no("sin la fecha"); if (k.salio) return /\bya\b|\balready\b/.test(t) ? ["bien"] : no("no dice que ya salió");
  return si && !/\bya (?:salio|esta pagad)|already (?:went|paid)/.test(t) ? ["bien"] : no("otra cifra");
}
