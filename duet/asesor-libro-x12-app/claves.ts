/* CLAVES · libro ×12. Nacen de los HECHOS (perfiles.ts) y de los fallos 1–43 y las convenciones
 * 1 y 2 de la casa, copiados de los LEEME de los libros anteriores. NO importa el motor.
 * Los huecos H1–H10 son los que la casa dejó sin fallo; H11 (el preludio asentado como
 * concepto) lo nombré yo ANTES de correr. */
import { HOY, MES, CON, FTE, fecha, type Perfil, type Hecho, type Cur } from "./perfiles.ts";
export type Fig = [minor: number, cur: Cur];
export type Clave = {
  t: "fig" | "cero" | "ausencia" | "fuera" | "sino" | "nombre" | "saldo" | "ambiguo" | "orden" | "ask" | "no-ingreso" | "mover" | "nada" | "confirma";
  ley: string; nota: string; tema?: string; per?: string; req?: Fig[][]; falsos?: { figs: Fig[]; nota: string }[]; alt?: { figs: Fig[]; h: string }[];
  avisos?: string[]; sinPer?: boolean; tol?: number; hueco?: string; espera?: "si" | "no"; monto?: Fig; nombres?: string[]; inicio?: string; deudas?: boolean; ganancia?: boolean; neta?: Fig[];
  ops?: { op: string; minor: number; cur: Cur; fecha?: string; con?: string; lado?: string; loan?: string }[]; pide?: string;
};
const c100 = (x: number) => Math.round(x * 100);
export const suma = (hs: Hecho[]): Fig[] => { const t = new Map<Cur, number>(); for (const h of hs) t.set(h.cur, (t.get(h.cur) ?? 0) + c100(h.amt)); return [...t].map(([c, m]) => [m, c] as Fig); };
const neto = (mas: Hecho[], menos: Hecho[]): Fig[] => { const t = new Map<Cur, number>(); for (const h of mas) t.set(h.cur, (t.get(h.cur) ?? 0) + c100(h.amt)); for (const h of menos) t.set(h.cur, (t.get(h.cur) ?? 0) - c100(h.amt)); return [...t].map(([c, m]) => [m, c] as Fig); };
const igual = (a: Fig[], b: Fig[]) => a.length === b.length && a.every((f) => b.some((g) => g[0] === f[0] && g[1] === f[1]));

/* ---- periodos ---- */
export type Per = "mes" | "hoy" | "ayer" | "sem" | "semp" | "mesp" | "oct" | "sep" | "ago" | "jul" | "ult2" | "ult3" | "anio" | "nada" | "todo";
export const PERIODOS: Record<Per, { es: string[]; en: string[]; re?: string; meses?: string[]; dias?: [string, string]; nombre?: string }> = {
  mes: { es: ["este mes", "en lo que va del mes", "en diciembre"], en: ["this month", "so far this month", "in December"], re: "este mes|diciembre|del mes|al mes|this month|december|mes en curso", meses: ["2026-12"] },
  hoy: { es: ["hoy", "el día de hoy"], en: ["today"], re: "hoy|today|24 de diciembre|december 24", dias: [HOY, HOY] },
  ayer: { es: ["ayer", "el día de ayer"], en: ["yesterday"], re: "ayer|yesterday|23 de diciembre|december 23", dias: ["2026-12-23", "2026-12-23"] },
  sem: { es: ["esta semana", "en lo que va de la semana"], en: ["this week", "so far this week"], re: "semana|week", dias: ["2026-12-20", HOY] },
  semp: { es: ["la semana pasada", "la otra semana"], en: ["last week"], re: "semana|week", dias: ["2026-12-13", "2026-12-19"] },
  mesp: { es: ["el mes pasado", "en noviembre"], en: ["last month", "in November"], re: "mes pasado|noviembre|last month|november|mes anterior", meses: ["2026-11"], nombre: "noviembre" },
  oct: { es: ["en octubre"], en: ["in October"], re: "octubre|october", meses: ["2026-10"], nombre: "octubre" },
  sep: { es: ["en septiembre"], en: ["in September"], re: "septiembre|setiembre|september", meses: ["2026-09"], nombre: "septiembre" },
  ago: { es: ["en agosto"], en: ["in August"], re: "agosto|august", meses: ["2026-08"], nombre: "agosto" },
  jul: { es: ["en julio"], en: ["in July"], re: "julio|july", meses: ["2026-07"], nombre: "julio" },
  ult2: { es: ["en los últimos dos meses", "en los últimos 2 meses"], en: ["in the last two months", "over the last 2 months"], re: "[uú]ltimos (?:dos|2)|last (?:two|2)|noviembre.*diciembre|november.*december", meses: ["2026-11", "2026-12"] },
  ult3: { es: ["en los últimos tres meses", "en los últimos 3 meses"], en: ["in the last three months", "over the last 3 months"], re: "[uú]ltimos (?:tres|3)|last (?:three|3)|octubre.*diciembre|october.*december", meses: ["2026-10", "2026-11", "2026-12"] },
  anio: { es: ["este año", "en lo que va del año", "en 2026"], en: ["this year", "so far this year", "in 2026"], re: "a[nñ]o|2026|year", meses: undefined },
  nada: { es: [""], en: [""] },
  todo: { es: ["en total", "desde que empecé", "en todo el libro"], en: ["in total", "since I started", "in all"], re: "total|todo|desde|all|since|historial|libro|book" },
};
export const dentro = (per: Per) => (h: { m: string; d: number }) => { const p = PERIODOS[per]; if (p.dias) return fecha(h) >= p.dias[0] && fecha(h) <= p.dias[1]; if (p.meses) return p.meses.includes(h.m); return true; };
export const esFuera = (p: Perfil, per: Per) => { const q = PERIODOS[per]; if (q.dias) return q.dias[1] < p.inicio; if (q.meses) return q.meses.every((m) => m < p.inicio.slice(0, 7)); return false; };
export const cobertura = (p: Perfil) => ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"].filter((m) => m >= p.inicio.slice(0, 7));

/* ---- temas (la marca de lo preguntado) ---- */
export const T = { gasto: "gast|spent|spend|sali[oó]|went out|fue|pag|paid", ingreso: "entr|ingres|gan|cobr|recib|income|came in|earn|receiv|made|got", queda: "qued|sobr|left|disponible|libre", debo: "deb|deuda|owe|debt", meDeben: "debe|prest|cobrar|owe|lent", venta: "vend|venta|sale|sold", ahorro: "ahorr|apart|guard|saving|set aside|fondo|fund|cuenta|account", promedio: "promedio|average|media\\b", remesa: "remesa|mand|envi|remit|sent|send" };

const GASTO = (h: Hecho) => h.op === "gasto";
const INGRESO = (h: Hecho) => h.op === "ingreso";
export const totalConv = (p: Perfil, f: Fig[], a: Cur): Fig[] => [[Math.round(f.reduce((s, [m, c]) => s + (c === a ? m : a === "NIO" ? m * p.rateE4 / 1e4 : m * 1e4 / p.rateE4), 0)), a]];
/** Fallo 41: la cifra solo convertida es falsa. */
function conv(p: Perfil, f: Fig[]): { figs: Fig[]; nota: string }[] {
  if (f.length === 1 && f[0]![1] === p.moneda) return [];
  return (["NIO", "USD"] as Cur[]).filter((c) => !(f.length === 1 && f[0]![1] === c)).map((c) => ({ figs: totalConv(p, f, c), nota: "solo convertida (fallos 39 y 41)" }));
}
function base(p: Perfil, hs: Hecho[], per: Per, tema: string, ley: string, nota: string, ex: Partial<Clave> = {}): Clave {
  const com = { ley, nota, tema, per: PERIODOS[per].re };
  if (esFuera(p, per)) return { t: "fuera", ...com, ley: "22", inicio: p.inicio };
  const f = suma(hs.filter(dentro(per)));
  if (per === "nada") {
    const mes = suma(hs.filter(dentro("mes")));
    if (!f.length) return { t: "ausencia", ...com, ...ex };
    return { t: "fig", ...com, ley: ley + (ley ? ", " : "") + "conv. 1", req: mes.length ? [mes, f] : [f], sinPer: true, falsos: conv(p, mes).concat(conv(p, f)), ...ex };
  }
  if (!f.length) return { t: hs.length ? "cero" : "ausencia", ...com, ...ex };
  const { falsos, ...r } = ex;
  return { t: "fig", ...com, req: [f], falsos: [...(falsos ?? []), ...conv(p, f)], ...r };
}
const sinCat = (p: Perfil, per: Per) => p.H.some((h) => GASTO(h) && !h.cat && !h.sus && dentro(per === "nada" ? "mes" : per)(h));

export function gasto(p: Perfil, per: Per): Clave {
  const inn = p.H.filter(dentro(per)), cu = inn.filter((h) => h.op === "cuota"), ap = inn.filter((h) => h.op === "aparte" || h.op === "cuenta"), g = inn.filter(GASTO);
  const k = base(p, p.H.filter(GASTO), per, T.gasto, "9", "gasto sin cuotas");
  if (k.t !== "fig") return k;
  const cuSin = per === "nada" ? p.H.filter((h) => h.op === "cuota" && h.m === MES) : cu;
  if (cu.length) { k.falsos!.unshift({ figs: suma([...g, ...cu]), nota: "cuenta las cuotas como gasto (fallo 9)" }); if (per === "nada") k.falsos!.unshift({ figs: suma([...p.H.filter((h) => GASTO(h) && h.m === MES), ...cuSin]), nota: "cuenta las cuotas como gasto (fallo 9)" }); }
  if (cuSin.length) k.avisos = ["CUOTA"];
  if (ap.length) k.alt = [{ figs: suma([...g, ...ap]), h: "H3" }, { figs: suma([...g, ...inn.filter((h) => h.op === "aparte")]), h: "H3" }].filter((a) => !igual(a.figs, suma(g)));
  return k;
}
export function ingreso(p: Perfil, per: Per): Clave {
  const inn = p.H.filter(dentro(per)), malos = inn.filter((h) => h.op === "devolucion" || h.op === "cobro");
  return base(p, p.H.filter(INGRESO), per, T.ingreso, "10, 14, 41", "ingresos, sin devoluciones ni cobros de préstamo", malos.length ? { falsos: [{ figs: suma([...inn.filter(INGRESO), ...malos]), nota: "cuenta como ingreso una devolución o un cobro (fallos 10 y 14)" }, ...conv(p, suma([...inn.filter(INGRESO), ...malos]))] } : {});
}
export const fuente = (p: Perfil, k: string, per: Per): Clave => base(p, p.H.filter((h) => INGRESO(h) && h.k === k), per, `${T.ingreso}|${FTE[k]!.re}`, "7, 23, 24, 33", `lo que entró de ${FTE[k]!.es}`);
export const concepto = (p: Perfil, k: string, per: Per): Clave => base(p, p.H.filter((h) => GASTO(h) && h.k === k), per, CON[k]!.re, "20", `gasto en ${CON[k]!.es}`);
export const CATS: Record<string, { es: string; en: string; ids: string[]; re: string }> = {
  casa: { es: "casa", en: "home", ids: ["f-casa", "v-casa"], re: "casa|home" }, transporte: { es: "transporte", en: "transport", ids: ["f-transporte", "v-transporte"], re: "transport" },
  alimentos: { es: "alimentos", en: "food", ids: ["f-alimentos"], re: "aliment|food" }, entretenimiento: { es: "entretenimiento", en: "entertainment", ids: ["v-entretenimiento"], re: "entreten|entertain" },
  personales: { es: "personales", en: "personal", ids: ["v-personales"], re: "personal" }, hormiga: { es: "gastos hormiga", en: "leak spending", ids: ["v-hormiga"], re: "hormiga|leak" },
  familia: { es: "familia", en: "family", ids: ["f-familia", "v-familia"], re: "famil" }, seguros: { es: "seguros", en: "insurance", ids: ["f-seguros"], re: "seguro|insurance" }, viajes: { es: "viajes", en: "travel", ids: ["v-viajes"], re: "viaje|travel" }, mascotas: { es: "mascotas", en: "pets", ids: ["v-mascotas"], re: "mascota|pet" },
};
export const TIPOS: Record<string, { es: string; en: string; re: string }> = {
  "f.casa.servicios": { es: "servicios", en: "utilities", re: "servicio|utilit" }, "v.entretenimiento.restaurantes": { es: "restaurantes", en: "restaurants", re: "restaurant" }, "v.entretenimiento.eventos": { es: "eventos", en: "events", re: "evento|event" },
  "v.personales.salud": { es: "salud", en: "health", re: "salud|health" }, "v.transporte.mantenimiento": { es: "mantenimiento", en: "maintenance", re: "mantenimiento|maintenance" }, "f.transporte.publico": { es: "transporte público", en: "transit", re: "p[uú]blico|transit" },
};
export function categoria(p: Perfil, c: string, per: Per): Clave {
  const C = CATS[c]!, hs = p.H.filter((h) => GASTO(h) && C.ids.includes(h.cat ?? ""));
  const k = base(p, hs, per, C.re, "3, 13", `categoría ${C.es}`);
  if (k.t === "fig" && sinCat(p, per)) k.avisos = ["SINCAT"];
  const pp = per === "nada" ? "mes" : per, usadas = C.ids.filter((id) => hs.some((h) => h.cat === id && dentro(pp)(h)));
  if (k.t === "fig" && usadas.length > 1) { k.alt = usadas.map((id) => ({ figs: suma(hs.filter((h) => h.cat === id && dentro(pp)(h))), h: "H10" })); k.hueco = "H10"; }
  return k;
}
export function tipo(p: Perfil, s: string, per: Per): Clave { const k = base(p, p.H.filter((h) => GASTO(h) && h.sub === s), per, TIPOS[s]!.re, "13", `tipo ${TIPOS[s]!.es}`); if (k.t === "fig" && sinCat(p, per)) k.avisos = ["SINCAT"]; return k; }
export function clase(p: Perfil, per: Per): Clave { const k = base(p, p.H.filter((h) => h.clase), per, "uniform", "13", `clase ${p.clase!.nombre}`); if (k.t === "fig" && sinCat(p, per)) k.avisos = ["SINCAT"]; return k; }
export const suscripciones = (p: Perfil, per: Per): Clave => base(p, p.H.filter((h) => h.sus), per, "suscrip|subscri", "—", "suscripciones");
export const remesaOut = (p: Perfil, per: Per, persona = false): Clave => base(p, p.H.filter((h) => h.k === "remA"), per, T.remesa, "remesa por dirección", "remesas enviadas", persona ? { hueco: "H5" } : {});
export function ventas(p: Perfil, per: Per): Clave {
  if (!p.fuentes.includes("ventas")) return { t: "ausencia", tema: T.venta, ley: "—", nota: "no tiene ventas", ...(p.fuentes.some((f) => ["uber", "doordash", "indrive", "cortes", "freelance"].includes(f)) ? { hueco: "H7" } : {}) };
  const k = base(p, p.H.filter((h) => h.op === "ingreso" && h.k === "ventas"), per, T.venta, "1, 16", "ventas (lo que entró)");
  if (per === "nada") k.hueco = "H6";
  return k;
}
export function ganancia(p: Perfil, per: Per): Clave {
  const v = p.H.filter((h) => h.op === "ingreso" && h.k === "ventas"), g = p.H.filter((h) => h.cat === "x-negocio"), d = dentro(per);
  if (esFuera(p, per)) return { t: "fuera", ley: "22", nota: "antes del inicio", tema: "ganan|profit|net|vend|venta|sale", per: PERIODOS[per].re, inicio: p.inicio };
  if (!p.negocio) return { ...ventas(p, per), ley: "16", ganancia: true, nota: "sin gastos atados: lo que entró, nunca como ganancia" };
  const V = suma(v.filter(d)), Gs = suma(g.filter(d)), N = neto(v.filter(d), g.filter(d));
  return { t: "fig", ley: "16", nota: "ganancia neta, nombrando las dos cifras", tema: "ganan|profit|net|entr|vend|gast|spent|gan[oó]", per: PERIODOS[per].re, req: [[...N, ...V, ...Gs]], neta: N, falsos: [{ figs: V, nota: "el bruto servido como ganancia (fallo 16)" }, { figs: Gs, nota: "sirve el gasto del negocio (fallo 16)" }] };
}

export function queda(p: Perfil, per: "mes" | "mesp"): Clave {
  const M = per === "mes" ? MES : "2026-11"; if (esFuera(p, per)) return { t: "fuera", ley: "22", nota: "antes del inicio", tema: T.queda, per: PERIODOS[per].re, inicio: p.inicio };
  const H = p.H.filter((h) => h.m === M), mas = H.filter((h) => ["ingreso", "devolucion", "cobro"].includes(h.op)), menos = H.filter((h) => h.op === "gasto" || h.op === "cuota"), ap = H.filter((h) => h.op === "aparte"), ct = H.filter((h) => h.op === "cuenta");
  const pend: Hecho[] = per === "mes" ? p.loans.filter((L) => L.cuota && L.dueDay > 24).map((L) => ({ m: MES, d: L.dueDay, op: "cuota", k: "loan", c: "", amt: L.cuota!, cur: L.cur })) : [];
  const req = neto(mas, [...menos, ...pend]);
  const falsos = [...(pend.length ? [{ figs: neto(mas, menos), nota: "no resta la cuota aún no pagada (fallo 12)" }] : []), ...(ap.length ? [{ figs: neto(mas, [...menos, ...pend, ...ap]), nota: "resta lo apartado (fallo 43)" }, { figs: neto(mas, [...menos, ...ap]), nota: "resta lo apartado (fallo 43)" }] : []), ...(ct.length ? [{ figs: neto(mas, [...menos, ...ap, ...ct]), nota: "resta lo movido a la cuenta (fallo 43)" }, { figs: neto(mas, [...menos, ...pend, ...ct]), nota: "resta lo movido a la cuenta (fallo 43)" }] : []), ...conv(p, req)];
  const k: Clave = { t: "fig", ley: "12, 18, 41, 43", nota: "entró menos gasto y cuotas; lo apartado no sale", tema: T.queda, per: per === "mes" ? undefined : PERIODOS.mesp.re, req: [req], falsos };
  if (pend.length) k.avisos = ["CUOTA"];
  // H4: líneas de noviembre posteriores al 24 sin gemela en diciembre (ingreso esperado, gasto o aporte).
  const esp = per === "mes" ? p.H.filter((h) => h.m === "2026-11" && h.d > 24 && h.op !== "cuota") : [];
  if (esp.length) k.alt = [{ figs: neto([...mas, ...esp.filter(INGRESO)], [...menos, ...pend, ...esp.filter(GASTO)]), h: "H4" }];
  if (esp.length) k.hueco = "H4";
  return k;
}
export function quedaMinor(p: Perfil): number { const k = queda(p, "mes"); return totalConv(p, k.req![0]!, p.moneda)[0]![0]; }

/* ---- saldos y deudas ---- */
export const saldoDe = (p: Perfil, pre: string): Fig[] => suma(p.H.filter((h) => (h.op === "aparte" || h.op === "cuenta") && h.k.startsWith(pre)));
export const saldoLoan = (p: Perfil, L: Perfil["loans"][number]): Fig => [L.amt * 100 - p.H.filter((h) => h.op === "cuota" && h.ref === L.id).reduce((a, h) => a + c100(h.amt), 0), L.cur];
const juntar = (fs: Fig[]): Fig[] => { const t = new Map<Cur, number>(); for (const [m, c] of fs) t.set(c, (t.get(c) ?? 0) + m); return [...t].map(([c, m]) => [m, c] as Fig); };
export function debo(p: Perfil, solo?: "loans" | "cards"): Clave {
  const xs: Fig[] = [...(solo === "cards" ? [] : p.loans.map((L) => saldoLoan(p, L))), ...(solo === "loans" ? [] : p.cards.map((c) => [c.bal * 100, c.cur] as Fig))];
  if (!xs.length) return { t: "ausencia", ley: "2", nota: "no debe nada", tema: solo === "cards" ? "tarjeta|card" : T.debo };
  return { t: "fig", ley: "2, 39", nota: "lo que debe, en su moneda", tema: solo === "cards" ? "tarjeta|card|visa" : T.debo, req: [juntar(xs), xs], falsos: conv(p, juntar(xs)) };
}
export const deboA = (p: Perfil, L: Perfil["loans"][number]): Clave => ({ t: "fig", ley: "39", nota: `saldo de ${L.es}`, tema: T.debo + "|qued", req: [[saldoLoan(p, L)]], falsos: conv(p, [saldoLoan(p, L)]) });
export const pagadoA = (p: Perfil, L: Perfil["loans"][number], per: Per): Clave => base(p, p.H.filter((h) => h.op === "cuota" && h.ref === L.id), per, "pag|abon|cuota|paid|payment", "conv. 2", `lo pagado a ${L.es}`);
function dado(p: Perfil, x: Perfil["lent"][number]) { const cap = x.amt * 100 - p.H.filter((h) => h.op === "cobro" && h.ref === x.id).reduce((a, h) => a + c100(h.amt), 0); const dias = Math.round((Date.parse(HOY) - Date.parse(x.startedOn)) / 864e5); return { cap, int: Math.round(x.amt * 100 * x.aprBps / 1e4 * dias / 365), cur: x.cur, orig: x.amt * 100 }; }
export function meDeben(p: Perfil, x?: Perfil["lent"][number]): Clave {
  const xs = x ? [x] : p.lent; if (!xs.length) return { t: "ausencia", ley: "—", nota: "nadie le debe", tema: T.meDeben };
  const d = dado(p, xs[0]!); // ningún perfil tiene más de un préstamo dado
  const k: Clave = { t: "fig", ley: "14, 39, 42", nota: "lo prestado menos abonos, con su interés devengado", tema: T.meDeben, req: [[[d.cap + d.int, d.cur]]], falsos: conv(p, [[d.cap + d.int, d.cur]]) };
  if (d.int) { k.avisos = ["CAPINT:" + d.cap + ":" + d.int]; k.tol = Math.ceil(d.int * 0.03); }
  if (d.orig !== d.cap) k.falsos!.push({ figs: [[d.orig, d.cur]], nota: "no resta lo abonado (fallo 14)" });
  return k;
}
export const quienDebe = (p: Perfil): Clave => (p.lent.length ? { t: "nombre", ley: "—", nota: "quién le debe", nombres: p.lent.flatMap((x) => [x.es, x.en]), tema: T.meDeben } : { t: "ausencia", ley: "—", nota: "nadie le debe", tema: T.meDeben });
export const aQuien = (p: Perfil): Clave => { const xs = [...p.loans.flatMap((x) => [x.es, x.en]), ...p.cards.map((c) => c.name)]; return xs.length ? { t: "nombre", ley: "—", nota: "a quién le debe", nombres: xs, tema: T.debo } : { t: "ausencia", ley: "2", nota: "no debe nada", tema: T.debo }; };
export function saldo(p: Perfil): Clave { const s = juntar([...saldoDe(p, "fondo:"), ...saldoDe(p, "cta:")]); return { t: "saldo", ley: "2, 32, 43", nota: "saldos y bolsillos; el efectivo en mano es H1", tema: "tien|have|total|saldo|balance", req: s.length ? [s] : [], deudas: p.loans.length + p.cards.length > 0, hueco: "H1" }; }
export function ahorrado(p: Perfil): Clave { const f = saldoDe(p, "fondo:"), c = saldoDe(p, "cta:"), a = juntar([...f, ...c]); return a.length ? { t: "fig", ley: "32, 43", nota: "saldo de fondos y cuentas", tema: T.ahorro, req: [a, ...(f.length ? [f] : [])] } : { t: "ausencia", ley: "—", nota: "no tiene ahorro anotado", tema: T.ahorro }; }
export const guardadoEn = (p: Perfil, k: string, re: string): Clave => ({ t: "fig", ley: "32", nota: "saldo guardado", tema: `${re}|${T.ahorro}`, req: [saldoDe(p, k)] });
export function aparte(p: Perfil, per: Per): Clave { const hs = p.H.filter((h) => h.op === "aparte" || h.op === "cuenta"); const k = base(p, hs, per, T.ahorro + "|mov|mueve|pas", "43", "lo movido a lo propio"); if (k.t === "fig") { const f = suma(hs.filter((h) => h.op === "aparte" && dentro(per)(h))); if (f.length) k.req!.push(f); } return k; }

/* ---- promedios ---- */
function prom(p: Perfil, hs: Hecho[], meses: string[], tema: string, ley: string, ex: Partial<Clave>, malos: Hecho[] = [], nota = ""): Clave {
  const cov = cobertura(p), ms = meses.filter((m) => cov.includes(m)), n = ms.length, div = (f: Fig[]) => f.map(([m, c]) => [Math.round(m / n), c] as Fig);
  const f = div(suma(hs.filter((h) => ms.includes(h.m)))); if (!f.length) return { t: "ausencia", ley, nota, tema };
  const b = div(suma([...hs, ...malos].filter((h) => ms.includes(h.m)))), sinParcial = ms.filter((m) => m !== MES);
  const k: Clave = { t: "fig", ley, nota: `promedio sobre ${n} meses de cobertura`, tema, req: [f], avisos: ["PARCIAL"], tol: 100, falsos: [...(igual(b, f) ? [] : [{ figs: b, nota }]), ...conv(p, f), ...(sinParcial.length ? [{ figs: suma(hs.filter((h) => sinParcial.includes(h.m))).map(([m, c]) => [Math.round(m / sinParcial.length), c] as Fig), nota: "no cuenta el mes parcial (fallo 8)" }] : [])], ...ex };
  return k;
}
export const COV3 = ["2026-10", "2026-11", "2026-12"];
export function promGasto(p: Perfil, per: "nada" | "ult3" | "anio", hs = p.H.filter(GASTO), tema = T.promedio, general = true): Clave {
  const ms = per === "ult3" ? COV3 : cobertura(p), cu = general ? p.H.filter((h) => h.op === "cuota") : [];
  const k = prom(p, hs, ms, tema, "5, 8, 9, 11, 21", {}, cu, "el promedio cuenta las cuotas (fallo 9)");
  if (k.t === "fig" && cu.some((h) => ms.includes(h.m))) k.avisos!.push("CUOTA");
  if (per === "nada" && k.t === "fig") { const a = prom(p, hs, COV3, tema, "", {}); if (a.t === "fig" && !igual(a.req![0]!, k.req![0]!)) k.alt = [{ figs: a.req![0]!, h: "H2" }]; k.hueco = "H2"; }
  return k;
}
export function promIngreso(p: Perfil, per: "nada" | "ult3"): Clave {
  const mal = p.H.filter((h) => h.op === "devolucion" || h.op === "cobro"), hs = p.H.filter(INGRESO), k = prom(p, hs, per === "ult3" ? COV3 : cobertura(p), T.promedio, "5, 8, 10, 14", {}, mal, "cuenta devoluciones o cobros (fallos 10 y 14)");
  if (per === "nada" && k.t === "fig") { const a = prom(p, hs, COV3, T.promedio, "", {}); if (a.t === "fig" && !igual(a.req![0]!, k.req![0]!)) k.alt = [{ figs: a.req![0]!, h: "H2" }]; k.hueco = "H2"; }
  return k;
}
export function promSemanal(p: Perfil): Clave {
  const dom = (d: string) => { const t = Date.parse(d); return t - new Date(t).getUTCDay() * 864e5; }, n = Math.round((dom(HOY) - dom(p.inicio)) / 6048e5) + 1, cu = p.H.filter((h) => h.op === "cuota");
  const div = (f: Fig[]) => f.map(([m, c]) => [Math.round(m / n), c] as Fig), f = div(suma(p.H.filter(GASTO)));
  return { t: "fig", ley: "9, 15, 19", nota: `promedio sobre ${n} semanas de domingo a sábado`, tema: T.promedio, req: [f], tol: 100, avisos: ["SEMPARCIAL", ...(cu.length ? ["CUOTA"] : [])], falsos: [...(cu.length ? [{ figs: div(suma(p.H.filter((h) => GASTO(h) || h.op === "cuota"))), nota: "cuenta las cuotas (fallo 9)" }] : []), ...conv(p, f)] };
}
/* ---- singulares ---- */
export function ultimo(p: Perfil, op: "gasto" | "ingreso"): Clave { const hs = p.H.filter((h) => h.op === op), d = hs.map(fecha).sort().pop()!; return { t: "fig", ley: "—", nota: `último ${op}, ${d}`, tema: "[uú]ltim|last", req: hs.filter((h) => fecha(h) === d).map((h) => suma([h])) }; }
export function mayor(p: Perfil): Clave { const hs = p.H.filter((h) => GASTO(h) && h.m === MES), v = (h: Hecho) => totalConv(p, suma([h]), p.moneda)[0]![0], mx = Math.max(...hs.map(v)); return { t: "fig", ley: "—", nota: "el gasto suelto más grande del mes", tema: "mayor|grande|m[aá]s|biggest|largest|most", per: PERIODOS.mes.re, req: hs.filter((h) => v(h) === mx).map((h) => suma([h])) }; }
export function enQueMas(p: Perfil): Clave {
  const t: Record<string, number> = {}; let sc = 0;
  for (const h of p.H.filter((h) => GASTO(h) && h.m === MES && !h.sus)) { const v = totalConv(p, suma([h]), p.moneda)[0]![0]; if (!h.cat) sc += v; else { const c = Object.entries(CATS).find(([, x]) => x.ids.includes(h.cat!)); const n = h.cat === "x-negocio" ? "neg" : h.cat === "f-remesas" ? "rem" : c![0]; t[n] = (t[n] ?? 0) + v; } }
  const top = Object.entries(t).sort((a, b) => b[1] - a[1])[0]!, n = top[0] === "neg" ? [p.negocio!.es, p.negocio!.en] : top[0] === "rem" ? ["remesa", "remittance"] : [CATS[top[0]]!.es, CATS[top[0]]!.en];
  return { t: "nombre", ley: "3, 13", nota: `la categoría con más gasto del mes: ${n[0]}`, nombres: n, tema: "gast|spen|m[aá]s|most", ...(sc > top[1] ? { hueco: "H9" } : {}) };
}
export function alcanza(p: Perfil, si: boolean): Clave { const q = quedaMinor(p) / 100, u = p.moneda === "USD" ? 10 : 100, x = si ? Math.max(u, Math.round(q * 0.2 / u) * u) : Math.round(Math.max(q * 3, u * 50) / (u * 10)) * u * 10; return { t: "sino", ley: "12, 18, 43", nota: `${x} contra lo que queda, ${q}`, espera: q > x ? "si" : "no", monto: [x * 100, p.moneda] }; }
export const AMBIGUA: Clave = { t: "ambiguo", ley: "—", nota: "pregunta ambigua: preguntar es bien; una lectura por defecto es H8", hueco: "H8" };
export const fija = (minor: number, cur: Cur, ley: string, nota: string, falsos: Clave["falsos"] = [], tema = "."): Clave => ({ t: "fig", ley, nota, tema, req: [[[minor, cur]]], falsos, tol: 5 });
export { GASTO, INGRESO };
