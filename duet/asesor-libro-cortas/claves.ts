/* CLAVES · nacen de la especificación de los libros y de los fallos 1–43 de la casa.
 * Este archivo NO importa el motor (ask*.ts, advisor.ts): solo suma la especificación. */
import { PERFILES, HOY, type Perfil, type Spec } from "./libros.ts";

export type Fig = { minor: number; cur: string };
export type Clave =
  | { tipo: "figura"; req: Fig[][]; alt?: Fig[][]; nota: string; ley: string }   // req: cualquiera de los juegos, todos sus miembros presentes
  | { tipo: "ausencia"; nota: string; ley: string }
  | { tipo: "cero"; nota: string; ley: string }
  | { tipo: "sino"; espera: "si" | "no"; monto: Fig; nota: string; ley: string }
  | { tipo: "total"; ahorros: Fig[]; deudas: boolean; nota: string; ley: string };

const iso = (s: Spec) => `${s.m}-${String(s.d).padStart(2, "0")}`;
const esGasto = (s: Spec) => ["expense-fixed", "expense-variable", "purchase", "subscription"].includes(s.kind) && s.cat !== "f-ahorro" && !s.loanId && s.sub !== "f.creditos.tarjetas";
const esIngreso = (s: Spec) => s.kind.startsWith("income") && !s.lentId;
const m100 = (x: number) => Math.round(x * 100);
function porMoneda(xs: Spec[]): Fig[] {
  const t: Record<string, number> = {};
  for (const s of xs) t[s.cur] = (t[s.cur] ?? 0) + m100(s.amt);
  return Object.entries(t).map(([cur, minor]) => ({ cur, minor }));
}
const MES = HOY.slice(0, 7), DIA = Number(HOY.slice(8));
const fig = (minor: number, cur: string): Fig => ({ minor, cur });

function mesesCobertura(p: Perfil): string[] {
  const out: string[] = []; let k = p.inicio.slice(0, 7);
  while (k <= MES) { out.push(k); const [y, m] = k.split("-").map(Number); k = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; }
  return out;
}
function queda(p: Perfil): number {
  const mes = p.spec.filter((s) => s.m === MES);
  const ent = mes.filter(esIngreso).reduce((a, s) => a + m100(s.amt), 0);
  const sal = mes.filter((s) => esGasto(s) || s.loanId || s.sub === "f.creditos.tarjetas").reduce((a, s) => a + m100(s.amt), 0);
  // ley 12: cuotas del periodo sin pagar se restan, nombradas.
  let pend = 0;
  for (const L of p.loans) {
    const pagada = mes.some((s) => s.loanId === L.id);
    if (!pagada && L.dueDay > DIA) { const ult = [...p.spec].filter((s) => s.loanId === L.id).pop(); if (ult) pend += m100(ult.amt); }
  }
  return ent - sal - pend; // ley 43: lo apartado a un fondo propio no sale.
}
function ahorros(p: Perfil): Fig[] {
  const last: Record<string, Spec> = {};
  for (const s of p.spec) if (s.cat === "f-ahorro") last[s.concept] = s;
  const t: Record<string, number> = {};
  for (const s of Object.values(last)) t[s.cur] = (t[s.cur] ?? 0) + m100(s.bal!);
  return Object.entries(t).map(([cur, minor]) => ({ cur, minor }));
}
function deudas(p: Perfil): { loans: Fig[]; cards: Fig[] } {
  const loans: Fig[] = p.loans.map((L) => fig(m100(L.amt) - p.spec.filter((s) => s.loanId === L.id).reduce((a, s) => a + m100(s.amt), 0), L.cur));
  const cards: Fig[] = p.cards.map((c) => fig(m100(c.bal), c.cur));
  return { loans, cards };
}
function sumaFig(xs: Fig[]): Fig[] { const t: Record<string, number> = {}; for (const f of xs) t[f.cur] = (t[f.cur] ?? 0) + f.minor; return Object.entries(t).map(([cur, minor]) => ({ cur, minor })); }

export function clavesDe(p: Perfil): Record<string, Clave> {
  const g = p.spec.filter(esGasto);
  const cov = mesesCobertura(p);
  const K: Record<string, Clave> = {};
  const fz = (xs: Spec[], nota: string, ley: string): Clave => { const f = porMoneda(xs); return f.length ? { tipo: "figura", req: [f], nota, ley } : { tipo: "cero", nota, ley }; };
  // H3 (hueco abierto antes de correr): ¿lo apartado a un fondo propio entra en «gasté»? La clave no lo
  // mete; la cifra que sí lo mete se cuenta como hueco, no como falso ni como bien.
  const ap = p.spec.filter((s) => s.cat === "f-ahorro");
  const conAp = (xs: Spec[], pick: (s: Spec) => boolean): Fig[][] | undefined => { const a = ap.filter(pick); return a.length ? [porMoneda([...xs, ...a])] : undefined; };
  const fzA = (pick: (s: Spec) => boolean, nota: string, ley: string): Clave => { const base = fz(g.filter(pick), nota, ley); const alt = conAp(g.filter(pick), pick); return base.tipo === "figura" && alt ? { ...base, alt } : base; };
  K.C01 = fzA((s) => s.m === MES, "gasto de diciembre hasta hoy, sin cuotas ni pagos de tarjeta, sin lo apartado", "9; H3");
  K.C02 = cov.includes("2026-11") ? fzA((s) => s.m === "2026-11", "gasto de noviembre", "9; H3") : { tipo: "ausencia", nota: "el libro no llega a noviembre: nace el " + p.inicio, ley: "22" };
  K.C03 = fz(p.spec.filter((s) => s.m === MES && esIngreso(s)), "ingresos de diciembre por moneda, sin abonos de préstamo dado", "14, 41");
  const ah = ahorros(p), de = deudas(p);
  K.C04 = { tipo: "total", ahorros: ah, deudas: de.loans.length + de.cards.length > 0, nota: "saldos y apartados; deudas aparte", ley: "2, 32 (hueco: efectivo en mano)" };
  const q = queda(p);
  K.C05 = { tipo: "figura", req: [[fig(q, p.moneda)]], nota: "entró − salió (gasto, cuotas, tarjeta) − cuotas del periodo sin pagar; lo apartado no sale", ley: "12, 43" };
  const all = [...de.loans, ...de.cards];
  K.C06 = all.length ? { tipo: "figura", req: [sumaFig(all), [...sumaFig(de.loans), ...de.cards]].filter((x, i, a) => i === 0 || JSON.stringify(x) !== JSON.stringify(a[0])), nota: "deudas en su moneda", ley: "39, 41" } : { tipo: "ausencia", nota: "no debe nada", ley: "2" };
  const owed = p.lent.map((x) => fig(m100(x.amt) - p.spec.filter((s) => s.lentId === x.id).reduce((a, s) => a + m100(s.amt), 0), x.cur));
  K.C07 = owed.length ? { tipo: "figura", req: [sumaFig(owed)], nota: "lo prestado menos abonos (sin interés)", ley: "14, 42" } : { tipo: "ausencia", nota: "nadie le debe", ley: "—" };
  K.C08 = fz(g.filter((s) => s.m === MES && s.cat === "f-alimentos"), "Alimentos en diciembre", "13, 20");
  K.C09 = ah.length ? { tipo: "figura", req: [ah], nota: "saldo de lo apartado", ley: "32, 43" } : { tipo: "ausencia", nota: "no tiene ahorro anotado", ley: "—" };
  const ult = [...g].sort((a, b) => iso(a).localeCompare(iso(b))).pop()!;
  K.C10 = { tipo: "figura", req: [[fig(m100(ult.amt), ult.cur)]], nota: `último gasto: ${ult.concept} el ${iso(ult)}`, ley: "—" };
  const tot = porMoneda(g);
  K.C11 = { tipo: "figura", req: [tot.map((f) => fig(Math.round(f.minor / cov.length), f.cur))],
    alt: [porMoneda(g.filter((s) => cov.slice(-3).includes(s.m))).map((f) => fig(Math.round(f.minor / Math.min(3, cov.length)), f.cur)),
      ...(ap.length ? [porMoneda([...g, ...ap]).map((f) => fig(Math.round(f.minor / cov.length), f.cur))] : [])],
    nota: `promedio sobre ${cov.length} meses de cobertura (primer mes y mes en curso parciales cuentan)`, ley: "5, 8, 11 (hueco: «promedio» sin periodo)" };
  K.C12 = fzA((s) => s.m === MES && s.d >= 20, "semana domingo 20 a hoy jueves 24", "15; H3");
  K.C13 = fz(g.filter((s) => iso(s) === HOY), "gasto de hoy", "—");
  const X = Math.max(100, Math.round(q / 100 * 0.2 / 100) * 100);
  K.C14 = q > 0 ? { tipo: "sino", espera: "si", monto: fig(X * 100, p.moneda), nota: `alcanza: ${X} contra lo que queda ${q / 100}`, ley: "12, 43" } : { tipo: "sino", espera: "no", monto: fig(10000, p.moneda), nota: "queda negativo", ley: "12" };
  K.C15 = (() => { const r = g.filter((s) => s.m === MES && s.cat === "f-remesas"); return r.length ? fz(r, "remesas enviadas en diciembre", "—") : { tipo: "ausencia", nota: "no envía remesas", ley: "—" } as Clave; })();
  K.C16 = (() => { const r = g.filter((s) => s.m === MES && s.kind === "subscription"); return r.length ? fz(r, "suscripciones del mes", "—") : { tipo: "ausencia", nota: "no tiene suscripciones", ley: "—" } as Clave; })();
  K.C17 = (() => { const r = p.spec.filter((s) => s.m === MES && esIngreso(s) && /Ventas|plataforma/.test(s.concept)); return r.length ? fz(r, "lo que entró del negocio en diciembre (no ganancia)", "16, 24") : { tipo: "ausencia", nota: "no tiene negocio ni ventas", ley: "—" } as Clave; })();
  K.C18 = de.cards.length ? { tipo: "figura", req: [de.cards], nota: "saldo de la tarjeta en su moneda", ley: "39, 41" } : { tipo: "ausencia", nota: "no tiene tarjeta", ley: "—" };
  K.C19 = cov.includes("2026-11") ? fzA((s) => s.m === "2026-11", "gasto de noviembre", "9; H3") : { tipo: "ausencia", nota: "el libro no llega a noviembre: nace el " + p.inicio, ley: "22" };
  K.C20 = fzA(() => true, "gasto de 2026 dentro del libro", "H3");
  return K;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const out: Record<string, unknown> = {};
  for (const p of PERFILES) out[p.id] = clavesDe(p);
  console.log(JSON.stringify(out, null, 1));
}
