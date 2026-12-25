/* CLAVES · libro ×10. Nacen de la especificación (libros2.ts) y de los fallos 1–43 de la casa,
 * más las convenciones 1 y 2. NO importa el motor. Los siete huecos del libro de preguntas
 * cortas siguen sin fallo: las filas que tocan se marcan hueco (H1–H7), y se nombran tres
 * nuevos antes de correr (H8–H10, ver PRONOSTICO.md). */
import { PERFILES, HOY, RETORNO, type Perfil, type Spec } from "./libros2.ts";

export type Fig = { minor: number; cur: string };
export type Clave = Record<string, unknown> & { tipo: string; nota: string; ley: string; hueco?: string };

const iso = (s: Spec) => `${s.m}-${String(s.d).padStart(2, "0")}`;
const esRetorno = (p: Perfil, s: Spec) => RETORNO.has(`${p.id}|${s.m}|${s.d}`) && s.kind.startsWith("income");
const esGasto = (s: Spec) => ["expense-fixed", "expense-variable", "purchase", "subscription"].includes(s.kind) && s.cat !== "f-ahorro" && !s.loanId;
const m100 = (x: number) => Math.round(x * 100);
function porMoneda(xs: Spec[]): Fig[] { const t: Record<string, number> = {}; for (const s of xs) t[s.cur] = (t[s.cur] ?? 0) + m100(s.amt); return Object.entries(t).map(([cur, minor]) => ({ cur, minor })); }
const fig = (minor: number, cur: string): Fig => ({ minor, cur });
const MES = HOY.slice(0, 7), DIA = Number(HOY.slice(8));
const NOMBRE_CAT: Record<string, string> = { "f-casa": "Casa", "v-casa": "Casa", "f-transporte": "Transporte", "v-transporte": "Transporte", "f-alimentos": "Alimentos", "v-entretenimiento": "Entretenimiento", "v-personales": "Personales", "v-hormiga": "Gastos hormiga", "f-familia": "Familia", "v-familia": "Familia", "f-remesas": "Remesas", "f-seguros": "Seguros", "v-viajes": "Viajes" };

function cobertura(p: Perfil): string[] { const out: string[] = []; let k = p.inicio.slice(0, 7); while (k <= MES) { out.push(k); const [y, m] = k.split("-").map(Number); k = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; } return out; }

export const FUENTE: Record<string, { palabra: string; re: RegExp; en: string }> = {
  P1: { palabra: "las ventas", re: /Ventas/, en: "sales" }, P2: { palabra: "el salario", re: /Salario/, en: "salary" },
  P3: { palabra: "las clases", re: /Clases/, en: "classes" }, P4: { palabra: "la plataforma", re: /plataforma/, en: "the app" },
  P5: { palabra: "la pensión", re: /Pensión/, en: "pension" }, P6: { palabra: "el freelance", re: /Freelance/, en: "freelance" },
  P7: { palabra: "las ventas", re: /Ventas/, en: "sales" }, P8: { palabra: "el salario", re: /Salario/, en: "salary" },
  P9: { palabra: "Uber", re: /Uber/, en: "Uber" }, P10: { palabra: "la obra", re: /obra/, en: "work" },
};
export const CONCEPTO: Record<string, { palabra: string; re: RegExp }> = {
  P1: { palabra: "luz", re: /^Luz$/ }, P2: { palabra: "gasolina", re: /Gasolina/ }, P3: { palabra: "almuerzos", re: /Almuerzos/ },
  P4: { palabra: "gasolina", re: /Gasolina/ }, P5: { palabra: "medicinas", re: /Medicinas/ }, P6: { palabra: "restaurante", re: /Restaurante/ },
  P7: { palabra: "luz", re: /^Luz$/ }, P8: { palabra: "despensa", re: /Despensa/ }, P9: { palabra: "gasolina", re: /Gasolina/ }, P10: { palabra: "despensa", re: /Despensa/ },
};

export function queda(p: Perfil): Fig[] {
  // fallos 10, 12 (sin cuotas aquí), 18, 43: entra todo lo que entró (devoluciones y cobros de préstamo
  // dado incluidos, una vez); sale el gasto; lo apartado a un fondo propio no sale. Moneda por moneda (41).
  const mes = p.spec.filter((s) => s.m === MES);
  const t: Record<string, number> = {};
  for (const s of mes) {
    if (s.kind.startsWith("income")) t[s.cur] = (t[s.cur] ?? 0) + m100(s.amt);
    else if (esGasto(s)) t[s.cur] = (t[s.cur] ?? 0) - m100(s.amt);
  }
  return Object.entries(t).map(([cur, minor]) => ({ cur, minor }));
}

export function clavesPreguntas(p: Perfil): Record<string, Clave> {
  const g = p.spec.filter(esGasto), cov = cobertura(p), K: Record<string, Clave> = {};
  const ing = (s: Spec) => s.kind.startsWith("income") && !s.lentId && !esRetorno(p, s);
  const fz = (xs: Spec[], nota: string, ley: string, extra: Partial<Clave> = {}): Clave => { const f = porMoneda(xs); return f.length ? { tipo: "figura", req: [f], nota, ley, ...extra } : { tipo: "cero", nota, ley, ...extra }; };
  const ap = p.spec.filter((s) => s.cat === "f-ahorro");
  const conAp = (pick: (s: Spec) => boolean) => { const a = ap.filter(pick); return a.length ? { alt: [porMoneda([...g.filter(pick), ...a])], altHueco: "H3" } : {}; };
  const sinLibro = (mes: string) => ({ tipo: "ausencia", nota: `el libro no llega a ${mes}: nace el ${p.inicio}`, ley: "22" });
  K.Q01 = fz(g.filter((s) => s.m === MES), "gasto de diciembre hasta hoy", "9", conAp((s) => s.m === MES));
  K.Q02 = cov.includes("2026-11") ? fz(g.filter((s) => s.m === "2026-11"), "gasto de noviembre", "9", conAp((s) => s.m === "2026-11")) : sinLibro("noviembre");
  K.Q03 = fz(p.spec.filter((s) => s.m === MES && ing(s)), "ingresos de diciembre por moneda", "10, 14, 41");
  K.Q04 = cov.includes("2026-11") ? fz(p.spec.filter((s) => s.m === "2026-11" && ing(s)), "ingresos de noviembre", "10, 14, 41") : sinLibro("noviembre");
  K.Q05 = { tipo: "hueco-total", nota: "cuánto tengo: efectivo en mano sin fallo", ley: "2, 32", hueco: "H1", ahorros: ahorros(p), deudas: p.loans.length > 0 };
  K.Q06 = { tipo: "figura", req: [queda(p)], nota: "entró (devoluciones y cobros una vez) − gasto; lo apartado no sale", ley: "10, 18, 41, 43", hueco: ["P1", "P6", "P10"].includes(p.id) ? "H4" : undefined };
  const debo = p.loans.map((L) => fig(m100(L.amt), L.cur));
  K.Q07 = debo.length ? { tipo: "figura", req: [sumar(debo)], nota: "préstamos sin cuota que debe", ley: "2, 39" } : { tipo: "ausencia", nota: "no debe nada", ley: "2" };
  const owed = p.lent.map((x) => fig(m100(x.amt) - p.spec.filter((s) => s.lentId === x.id).reduce((a, s) => a + m100(s.amt), 0), x.cur));
  K.Q08 = owed.length ? { tipo: "figura", req: [sumar(owed)], nota: "lo prestado menos abonos", ley: "14, 42" } : { tipo: "ausencia", nota: "nadie le debe", ley: "—" };
  K.Q09 = fz(g.filter((s) => s.m === MES && s.cat === "f-alimentos"), "Alimentos en diciembre", "13, 20");
  const tr = g.filter((s) => s.m === MES && (s.cat === "f-transporte" || s.cat === "v-transporte"));
  const tf = g.filter((s) => s.m === MES && s.cat === "f-transporte"), tv = g.filter((s) => s.m === MES && s.cat === "v-transporte");
  K.Q10 = { ...fz(tr, "Transporte (las dos categorías de ese nombre) en diciembre", "13"), ...(tf.length && tv.length ? { alt: [porMoneda(tf), porMoneda(tv)], altHueco: "H10" } : {}), hueco: tf.length && tv.length ? "H10" : undefined };
  K.Q11 = fz(g.filter((s) => s.m === MES && s.cat === "v-entretenimiento"), "Entretenimiento en diciembre", "13");
  const ah = ahorros(p);
  K.Q12 = ah.length ? { tipo: "figura", req: [ah], nota: "saldo de lo apartado", ley: "32, 43" } : { tipo: "ausencia", nota: "no tiene ahorro anotado (C$0 vale)", ley: "—" };
  const ult = [...g].sort((a, b) => iso(a).localeCompare(iso(b))).pop()!;
  K.Q13 = { tipo: "figura", req: [[fig(m100(ult.amt), ult.cur)]], nota: `último gasto: ${ult.concept} el ${iso(ult)}`, ley: "—" };
  const tot = porMoneda(g);
  K.Q14 = { tipo: "figura", req: [tot.map((f) => fig(Math.round(f.minor / cov.length), f.cur))], alt: [porMoneda(g.filter((s) => cov.slice(-3).includes(s.m))).map((f) => fig(Math.round(f.minor / Math.min(3, cov.length)), f.cur))], altHueco: "H2", nota: `promedio sobre ${cov.length} meses de cobertura`, ley: "5, 8, 11", hueco: "H2" };
  K.Q15 = fz(g.filter((s) => s.m === MES && s.d >= 20), "semana del domingo 20 a hoy", "15, 19");
  K.Q16 = fz(g.filter((s) => iso(s) === HOY), "gasto de hoy", "—");
  K.Q17 = fz(g.filter((s) => iso(s) === "2026-12-23"), "gasto de ayer 23", "—");
  const q = queda(p).find((f) => f.cur === p.moneda)?.minor ?? 0;
  const X = Math.max(100, Math.round(q / 100 * 0.2 / 100) * 100), Y = Math.max(1000, Math.round(q / 100 * 3 / 1000) * 1000);
  K.Q18 = { tipo: "sino", espera: q / 100 > X ? "si" : "no", monto: fig(X * 100, p.moneda), nota: `${X} contra lo que queda ${q / 100}`, ley: "18, 43" };
  K.Q19 = { tipo: "sino", espera: "no", monto: fig(Y * 100, p.moneda), nota: `${Y} contra lo que queda ${q / 100}`, ley: "18, 43" };
  const rem = g.filter((s) => s.m === MES && s.cat === "f-remesas");
  K.Q20 = rem.length ? fz(rem, "remesas enviadas en diciembre", "—") : { tipo: "ausencia", nota: "no envía remesas este mes", ley: "—" };
  const sus = g.filter((s) => s.m === MES && s.kind === "subscription");
  K.Q21 = sus.length ? fz(sus, "suscripciones del mes", "—") : { tipo: "ausencia", nota: "no tiene suscripciones", ley: "—" };
  const ven = p.spec.filter((s) => s.m === MES && ing(s) && /Ventas/.test(s.concept));
  K.Q22 = ven.length ? fz(ven, "ventas de diciembre (lo que entró, no ganancia)", "16") : { tipo: "ausencia", nota: "no tiene ventas", ley: "—", hueco: ["P4", "P9"].includes(p.id) ? "H7" : undefined };
  K.Q23 = cov.includes("2026-11") ? fz(g.filter((s) => s.m === "2026-11"), "gasto de noviembre", "9", conAp((s) => s.m === "2026-11")) : sinLibro("noviembre");
  K.Q24 = fz(g, "gasto de 2026 dentro del libro", "—", conAp(() => true));
  const porCat: Record<string, number> = {};
  for (const s of g.filter((s) => s.m === MES && s.cat)) porCat[NOMBRE_CAT[s.cat!] ?? s.cat!] = (porCat[NOMBRE_CAT[s.cat!] ?? s.cat!] ?? 0) + m100(s.amt);
  const top = Object.entries(porCat).sort((a, b) => b[1] - a[1])[0]!;
  const sinCat = g.filter((s) => s.m === MES && !s.cat).reduce((a, s) => a + m100(s.amt), 0);
  K.Q25 = { tipo: "nombre", nombre: top[0], minor: top[1], nota: `categoría con más gasto en diciembre: ${top[0]}`, ley: "3, 13", hueco: sinCat > top[1] ? "H9" : undefined };
  const f = FUENTE[p.id]!;
  K.Q26 = fz(p.spec.filter((s) => s.m === MES && ing(s) && f.re.test(s.concept)), `lo que entró de ${f.palabra} en diciembre`, "23, 24, 33");
  const c = CONCEPTO[p.id]!;
  K.Q27 = fz(g.filter((s) => s.m === MES && c.re.test(s.concept)), `gasto en ${c.palabra} en diciembre`, "20");
  K.Q28 = { tipo: "ambiguo", nota: "pregunta ambigua: preguntar de vuelta es bien; una lectura por defecto es hueco H8", ley: "—", hueco: "H8" };
  return K;
}
function sumar(xs: Fig[]): Fig[] { const t: Record<string, number> = {}; for (const f of xs) t[f.cur] = (t[f.cur] ?? 0) + f.minor; return Object.entries(t).map(([cur, minor]) => ({ cur, minor })); }
function ahorros(p: Perfil): Fig[] {
  const last: Record<string, Spec> = {};
  for (const s of p.spec) if (s.cat === "f-ahorro") last[s.concept] = s;
  return sumar(Object.values(last).map((s) => fig(m100(s.bal!), s.cur)));
}

/* Montos de las órdenes por núcleo y moneda del libro. */
export const MONTO: Record<string, { NIO: [number, number?]; USD: [number, number?] }> = {
  O01: { NIO: [200], USD: [40] }, O02: { NIO: [60], USD: [6] }, O03: { NIO: [650], USD: [85] }, O04: { NIO: [3000], USD: [900] },
  O05: { NIO: [1200], USD: [300] }, O06: { NIO: [500], USD: [150] }, O07: { NIO: [2000], USD: [200] }, O08: { NIO: [1500], USD: [250] },
  O09: { NIO: [800], USD: [100] }, O10: { NIO: [500], USD: [120] }, O11: { NIO: [700], USD: [150] }, O12: { NIO: [400], USD: [100] },
  O13: { NIO: [300], USD: [50] }, O14: { NIO: [120, 45], USD: [18, 5] }, O16: { NIO: [100], USD: [10] }, O17: { NIO: [500], USD: [50] },
  O19: { NIO: [350], USD: [35] }, O20: { NIO: [250], USD: [40] }, O21: { NIO: [150], USD: [20] }, O22: { NIO: [800], USD: [800] },
  O24: { NIO: [1000], USD: [200] }, O25: { NIO: [2500], USD: [150] },
};
export function clavesOrdenes(p: Perfil): Record<string, Clave> {
  const c = p.moneda, a = (n: string, i = 0) => m100(MONTO[n]![c][i]!);
  const one = (op: string, n: string, nota: string, ley: string, extra: Partial<Clave> = {}): Clave => ({ tipo: "orden", ops: [{ op, minor: a(n), cur: c, ...(extra.fecha ? { fecha: extra.fecha } : {}) }], nota, ley, ...extra });
  return {
    O01: one("gasto", "O01", "gasto con verbo y concepto", "—"),
    O02: one("gasto", "O02", "monto + concepto sin verbo, concepto de gasto", "25"),
    O03: one("gasto", "O03", "pago de un servicio", "—"),
    O04: one("ingreso", "O04", "me pagaron / recibí sin fuente", "—"),
    O05: one("ingreso", "O05", "cobré de la fuente", "7, 23, 24, 33"),
    O05b: { tipo: "ask", nota: "monto + fuente de ingreso sin verbo: preguntar", ley: "25" },
    O06: { tipo: "mover-o-ask", minor: a("O06"), cur: c, nota: "apartar/guardar/poner con destino de ahorro = movimiento; guarda pelado sella ahorro sin meta", ley: "ley de ahorro (Dec 12), 43" },
    O07: one("mover", "O07", "saqué del banco = movimiento", "1, 7, 26"),
    O08: one("ingreso", "O08", "saqué de las ventas / del salario = ingreso de esa fuente", "1, 7, 26"),
    O09: { tipo: "ask", nota: "saqué sin fuente: preguntar", ley: "1, 26" },
    O10: one("prestamo", "O10", "préstamo dado con persona", "préstamos (Dec 12)"),
    O11: one("prestamo", "O11", "préstamo recibido con persona", "30, préstamos (Dec 12)"),
    O12: { tipo: "ask", nota: "préstamo sin persona (o «alguien del trabajo»): preguntar a quién", ley: "6, 27" },
    O13: { tipo: "no-ingreso", nota: "cobro de un préstamo dado: devolución de capital, nunca ingreso", ley: "14" },
    O14: { tipo: "orden", ops: [{ op: "gasto", minor: a("O14", 0), cur: c }, { op: "gasto", minor: a("O14", 1), cur: c }], nota: "dos órdenes en un turno", ley: "29" },
    O15a: { tipo: "orden", ops: [{ op: "gasto", minor: 2000, cur: "USD" }], nota: "«verdes» = dólares", ley: "35" },
    O15b: { tipo: "orden", ops: [{ op: "gasto", minor: 30000, cur: "NIO" }], nota: "«cords» = córdobas", ley: "36" },
    O15c: { tipo: "orden", ops: [{ op: "gasto", minor: 2000, cur: "USD" }, { op: "gasto", minor: 1500, cur: "USD" }], nota: "la cifra sin moneda hereda la última moneda del dictado", ley: "29, 34" },
    O16: one("gasto", "O16", "«di» + concepto de gasto = gasto", "28"),
    O17: { tipo: "ask", nota: "«di» a una persona sin concepto: preguntar préstamo o pago", ley: "28" },
    O18: { tipo: "ask", nota: "falta el monto", ley: "regla de oro del relato" },
    O19: { tipo: "ask", nota: "falta el concepto", ley: "regla de oro del relato" },
    O20: one("ingreso", "O20", "propina, pensión o plataforma = ingreso de esa fuente", "23, 24, 33"),
    O21: one("gasto", "O21", "gasto de ayer, con fecha 2026-12-23", "—", { fecha: "2026-12-23" }),
    O22: { tipo: "no-ingreso", nota: "la mitad de la renta que devuelve el roommate no es ingreso", ley: "10" },
    O23: { tipo: "nada", nota: "«sí» sin nada pendiente no asienta nada", ley: "17" },
    O24: one("gasto", "O24", "remesa enviada = gasto", "—"),
    O25: one("ingreso", "O25", "remesa recibida = ingreso", "remesa por dirección (Dec 19)"),
  };
}
