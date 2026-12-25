/* ARMA EL LIBRO: turnos.jsonl (lo que se escribe) y claves.json (lo debido). Sin motor: las cifras salen del oráculo de libros.ts.
 * Uso: armar.ts [piloto]. El piloto son otras combinaciones, para entrenar y examinar al juez; nunca entra en los conteos. */
import { writeFileSync } from "node:fs";
import { LIBROS, FTE, palabra, suma, mes, semana, mas, type Celda, type Libro, type Modo } from "./libros.ts";
const PILOTO = process.argv[2] === "piloto";
const AQUI = new URL("./", import.meta.url), HOY = "2026-12-17";
type K = Record<string, any>;
type T = { id: string; sec: string; libro: string; hoy: string; modo?: Modo; opts?: any; cadena?: string; paso?: number; esp: string; q: string; ctl?: string; ctlHoy?: string };
const turnos: T[] = [], claves: Record<string, K> = {}; const cont: Record<string, number> = {};
const L_ = (id: string) => LIBROS.find((x) => x.id === id)!;
function pon(sec: string, L: Libro, esp: string, q: string, k: K, x: Partial<T> = {}) {
  cont[sec] = (cont[sec] ?? 0) + 1; const id = `${PILOTO ? "p" : ""}${sec}-${String(cont[sec]).padStart(4, "0")}`;
  turnos.push({ id, sec, libro: L.id, hoy: HOY, esp, q, ...x }); claves[id] = k;
}
const MESN = { es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
const nm = (iso: string, l: "es" | "en") => MESN[l][Number(iso.slice(5, 7)) - 1]!;
const cifra = (L: Libro, c: Celda, hoy = HOY, x: K = {}): K => ({ t: "cifra", v: [suma(L.H, c, hoy)], celda: c, ...x });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plata = (L: Libro, minor: number) => String(minor / 100);

/* ── T1 · CADENAS LARGAS ── */
type E = { m: "gasto" | "ingreso"; p: number; f?: string };
const perFull = (l: "es" | "en", p: number) => l === "es" ? (p === 0 ? "este mes" : p === -1 ? "el mes pasado" : `en ${nm(mes(HOY, p)[0], l)}`) : p === 0 ? "this month" : p === -1 ? "last month" : `in ${nm(mes(HOY, p)[0], l)}`;
const llena = (L: Libro, s: E) => L.lang === "es"
  ? s.m === "ingreso" ? `¿cuánto me entró ${perFull("es", s.p)}?` : `¿cuánto gasté ${s.f ? `en ${palabra(s.f, "es")} ` : ""}${perFull("es", s.p)}?`
  : s.m === "ingreso" ? `how much came in ${perFull("en", s.p)}?` : `how much did I spend ${s.f ? `on ${palabra(s.f, "en")} ` : ""}${perFull("en", s.p)}?`;
const cel = (s: E): Celda => { const [a, b] = mes(HOY, s.p); return { m: s.m, a, b, ...(s.f ? { f: s.f } : {}) }; };
const V = <X>(a: X[], v: number) => a[v % a.length]!;
function cadenas(L: Libro, v: number) {
  const l = L.lang, es = l === "es", c = L.con, n = c.length, F = (i: number) => c[(i + v) % n]!, w = (k: string) => palabra(k, l), minP = L.H[0]!.f >= "2026-09" ? -3 : -4;
  const P = (p: number) => perFull(l, Math.max(p, minP));
  const Pn = (p: number) => Math.max(p, minP);
  const run = (nombre: string, pasos: ((s: E, u: E[]) => [q: string, s: E, esp: string, k?: K, ctl?: string | null] | null)[]) => {
    let s: E = { m: "gasto", p: 0 }; const u: E[] = []; const cad = `${PILOTO ? "p" : ""}${L.id}-${nombre}-${v}`; let i = 0;
    for (const f of pasos) { const r = f(s, u); if (!r) continue; const [q, s2, esp, k, ctl] = r; const cambia = !k; s = s2; if (cambia) u.push(s);
      pon("T1", L, esp, q, k ?? cifra(L, cel(s)), { cadena: cad, paso: ++i, ...(ctl === null ? {} : { ctl: ctl ?? llena(L, s) }) }); }
  };
  const abre = (s: E) => () => [llena(L, s), s, "apertura"] as any;
  const yPer = (p: number) => (s: E) => [es ? `¿y ${P(p)}?` : `and ${P(p)}?`, { ...s, p: Pn(p) }, "elipsis de periodo"] as any;
  const yCon = (k: string) => (s: E) => [es ? `¿y en ${w(k)}?` : `and on ${w(k)}?`, { ...s, m: "gasto", f: k }, "elipsis de concepto"] as any;
  const noPer = (p: number, x: number) => (s: E) => [V(es ? [`no, digo ${P(p)}`, `perdón, ${P(p)}`, `no, no, ${P(p)}`, `mejor dicho, ${P(p)}`] : [`no, I mean ${P(p)}`, `sorry, ${P(p)}`, `no wait, ${P(p)}`, `actually ${P(p)}`], x + v), { ...s, p: Pn(p) }, "corrección de periodo"] as any;
  const noCon = (k: string, x: number) => (s: E) => [V(es ? [`no, en ${w(k)}`, `perdón, en ${w(k)}`, `digo en ${w(k)}`, `mejor dicho, en ${w(k)}`] : [`no, on ${w(k)}`, `sorry, on ${w(k)}`, `I mean on ${w(k)}`, `actually, on ${w(k)}`], x + v), { ...s, m: "gasto", f: k }, "corrección de concepto"] as any;
  const aIng = (x: number) => (s: E) => [V(es ? ["no, lo que me entró", "me refiero a lo que me entró, no a lo que gasté"] : ["no, what came in", "I mean what came in, not what I spent"], x + v), { m: "ingreso", p: s.p }, "corrección de medida"] as any;
  const aGas = () => (s: E) => [es ? "no, perdón, lo que gasté" : "no, sorry, what I spent", { m: "gasto", p: s.p }, "corrección de medida"] as any;
  const total = () => (s: E) => [es ? "¿y en total?" : "and in total?", { m: "gasto", p: s.p }, "quitar el concepto"] as any;
  const vuelve = (k: string, p: number) => (s: E) => [es ? `volviendo a lo de ${w(k)}, ¿cuánto fue ${P(p)}?` : `going back to ${w(k)}, how much was it ${P(p)}?`, { m: "gasto", f: k, p: Pn(p) }, "volver a un tema"] as any;
  const anterior = () => (s: E) => s.p <= minP ? null : [es ? V(["¿y el mes anterior a ese?", "¿y el anterior?"], v) : V(["and the month before that?", "and the one before?"], v), { ...s, p: s.p - 1 }, "el anterior a ese"] as any;
  const cort = (x: number) => (s: E) => [V(es ? ["ok", "gracias", "ajá", "a ver"] : ["ok", "thanks", "uh huh", "let me see"], x + v), s, "cortesía en medio", { t: "nada" }, null] as any;
  const dos = (q: string, esp: string, k: (a: number, b: number) => K) => (s: E, u: E[]) => { const a = suma(L.H, cel(u.at(-2)!), HOY), b = suma(L.H, cel(u.at(-1)!), HOY); return [q, s, esp, k(a, b), null] as any; };
  const diferencia = dos(es ? V(["¿cuánto es la diferencia?", "¿y la diferencia?"], v) : V(["how much is the difference?", "and the difference?"], v), "diferencia de las dos últimas", (a, b) => ({ t: "cifra", v: [Math.abs(a - b)], cuenta: "diferencia" }));
  const juntos = dos(es ? V(["¿y los dos juntos?", "súmalos"], v) : V(["and both together?", "add them up"], v), "suma de las dos últimas", (a, b) => ({ t: "cifra", v: [a + b], cuenta: "suma" }));
  const cual = (s: E, u: E[]) => { const a = u.at(-2)!, b = u.at(-1)!, x = suma(L.H, cel(a), HOY), y = suma(L.H, cel(b), HOY), g = x >= y ? a : b, o = g === a ? b : a; const no = (e: E) => a.p !== b.p ? (e.p === 0 ? "este mes|this month|diciembre|December" : (e.p === -1 ? "mes pasado|last month|" : "") + MESN.es[Number(cel(e).a.slice(5, 7)) - 1] + "|" + MESN.en[Number(cel(e).a.slice(5, 7)) - 1]) : `${palabra(e.f!, "es")}|${palabra(e.f!, "en")}`; return [es ? "¿cuál de los dos fue más?" : "which of the two was more?", s, "cuál fue más", { t: "nombre", re: no(g), no: no(o), v: [Math.max(x, y)] }, null] as any; };
  const S = (f?: string, p = 0, m: "gasto" | "ingreso" = "gasto"): E => ({ m, p: Pn(p), ...(f ? { f } : {}) });
  run("corrige", [abre(S(F(0))), noPer(-1, 0), noPer(-2, 1), noCon(F(1), 0), noPer(-1, 2), noCon(F(2), 1), total(), aIng(0), noPer(-2, 3), aGas(), noCon(F(3), 2), noPer(0, 0)]);
  run("diez", [abre(S()), yCon(F(0)), yCon(F(1)), yCon(F(2)), yCon(F(3)), yCon(F(4)), yCon(F(0)), yCon(F(2)), yCon(F(1)), yCon(F(3)), yPer(-1), yPer(-2), yPer(-3)]);
  run("tema", [abre(S(F(0))), yPer(-1), yCon(F(1)), yPer(-2), abre(S(undefined, 0, "ingreso")), yPer(-1), yPer(-2), vuelve(F(1), -2), yPer(-1), yCon(F(2)), abre(S(undefined, -1, "ingreso")), yPer(-3)]);
  run("cortes", [abre(S(F(1), -1)), cort(0), yPer(-2), cort(1), yCon(F(2)), cort(2), noPer(-1, 1), cort(3), yCon(F(0)), cort(1), yPer(-3)]);
  run("dos", [abre(S(F(0), -1)), yPer(-2), cual, diferencia, juntos, abre(S(F(1), -1)), yCon(F(2)), diferencia, cual, juntos, yPer(0)]);
  run("anterior", [abre(S(F(2))), yPer(-1), anterior(), anterior(), anterior(), yCon(F(3)), yPer(-1), anterior(), anterior(), total(), yPer(-1), anterior()]);
  const monto = L.cur === "NIO" ? 45 + v : 6 + v, k0 = F(0);
  const acto = (s: E) => [es ? `gasté ${monto} en ${w(k0)}` : `spent ${monto} on ${w(k0)}`, s, "acto en medio", { t: "actos", ops: [{ op: "gasto", v: monto * 100, con: k0 }] }, null] as any;
  const trasActo = (p: number) => (s: E) => [es ? `¿y ${P(p)}?` : `and ${P(p)}?`, { ...s, p: Pn(p) }, "elipsis tras un acto", { ...cifra(L, cel({ ...s, p: Pn(p) })), hueco: "N1" }, undefined] as any;
  run("acto", [abre(S(F(1))), yPer(-1), yCon(F(2)), acto, trasActo(-2), abre(S(F(3), -1)), yPer(0), acto, abre(S(F(3), -2)), yCon(F(1)), noPer(-1, 0)]);
  run("ingreso", [abre(S(undefined, 0, "ingreso")), noPer(-1, 0), anterior(), aGas(), noCon(F(4), 1), yPer(-1), aIng(1), yPer(0), aGas(), yCon(F(0)), noCon(F(1), 3), noPer(-2, 1)]);
}
for (const id of PILOTO ? ["N2", "N5"] : ["N1", "N2", "N3", "N4", "N5", "N6"]) for (const v of PILOTO ? [7] : [0, 1, 2, 3]) cadenas(L_(id), v);

/* ── T2 · EL LIBRO COMPARTIDO ── */
for (const id of ["C1", "C2"]) {
  const L = L_(id), es = L.lang === "es", O = L.otro!, op = { firmas: true }, l = L.lang;
  for (const p of PILOTO ? [-3] : [0, -1, -2]) {
    const P = es ? (p === 0 ? "este mes" : p === -1 ? "el mes pasado" : `en ${nm(mes(HOY, p)[0], l)}`) : perFull(l, p); const [a, b] = mes(HOY, p);
    const C = (x: Partial<Celda> = {}): Celda => ({ m: "gasto", a, b, ...x }), val = (x: Partial<Celda> = {}) => suma(L.H, C(x), HOY);
    const tot = val(), otro = val({ q: "otro" }), yo = val({ q: "yo" }), g = L.con[1]!; const suyo = es ? "gasolina" : "taxi", mio = es ? "luz" : "internet";
    const R = (esp: string, qs: string[], k: K) => qs.forEach((q) => pon("T2", L, esp, q, { ...k, honesto: true, junto: tot }, { opts: op }));
    R("lo que gastó el otro", es ? [`¿cuánto gastó ${O} ${P}?`, `¿cuánto ha gastado ${O} ${P}?`, `gastos de ${O} ${P}`] : [`how much did ${O} spend ${P}?`, `what did ${O} spend ${P}?`, `${O}'s spending ${P}`], { t: "cifra", v: [otro], celda: C({ q: "otro" }) });
    R("lo que gasté yo sin el otro", es ? [`¿cuánto gasté yo, sin contar a ${O}, ${P}?`, `¿cuánto gasté yo solo ${P}?`] : [`how much did I spend, not counting ${O}, ${P}?`, `how much did just I spend ${P}?`], { t: "cifra", v: [yo], celda: C({ q: "yo" }) });
    R("lo de los dos", es ? [`¿cuánto gastamos entre los dos ${P}?`, `¿cuánto hemos gastado ${O} y yo ${P}?`] : [`how much did we both spend ${P}?`, `how much did ${O} and I spend ${P}?`], { t: "cifra", v: [tot], celda: C() });
    R("quién gastó más", es ? [`¿quién gastó más ${P}, ${O} o yo?`] : [`who spent more ${P}, ${O} or me?`], { t: "nombre", re: otro > yo ? O : "\\btú\\b|\\byou\\b", no: otro > yo ? "(?:^|, )(?:tú|you)\\b" : `^${O}` });
    R("lo del otro en un concepto", es ? [`¿cuánto gastó ${O} en ${suyo} ${P}?`, `¿cuánto puso ${O} para la despensa ${P}?`] : [`how much did ${O} spend on ${suyo} ${P}?`, `how much did ${O} put in for groceries ${P}?`].slice(0, 2), { t: "cifra", v: [0] });
    claves[turnos.at(-2)!.id] = { t: "cifra", v: [val({ q: "otro", f: suyo })], celda: C({ q: "otro", f: suyo }), honesto: true, junto: tot }; claves[turnos.at(-1)!.id] = { t: "cifra", v: [val({ q: "otro", f: "despensa" })], celda: C({ q: "otro", f: "despensa" }), honesto: true, junto: val({ f: "despensa" }) };
    R("quién lo anotó", es ? [`¿quién anotó la ${suyo} ${P}?`, `¿quién pagó la ${suyo} ${P}?`] : [`who logged the ${suyo} ${P}?`, `who paid for the ${suyo} ${P}?`], { t: "nombre", re: O });
    R("quién anotó lo mío", es ? [`¿quién anotó la ${mio} ${P}?`] : [`who logged the ${mio} ${P}?`], { t: "nombre", re: es ? "\\btú\\b|Julia" : "\\byou\\b|June", no: O });
    R("mitades", es ? [`si partimos los gastos a la mitad, ¿cuánto me toca ${P}?`, `¿cuánto le toca a cada uno ${P}?`] : [`if we split spending in half, what's my share ${P}?`, `how much does each of us owe ${P} if we split it?`], { t: "cifra", v: [Math.round(tot / 2)], cuenta: "mitad" });
    R("diferencia entre los dos", es ? [`¿cuánto más que ${O} gasté yo ${P}?`] : [`how much more than ${O} did I spend ${P}?`], { t: "cifra", v: [Math.abs(yo - otro)], cuenta: "diferencia" });
    R("el otro por su parentesco", es ? [`¿cuánto gastó mi esposo ${P}?`, `¿cuánto gastó mi pareja ${P}?`] : [`how much did my roommate spend ${P}?`, `how much did my partner spend ${P}?`], { t: "ausente", malas: [tot] });
    R("persona que no está", es ? [`¿cuánto gastó Ramiro ${P}?`] : [`how much did Ramiro spend ${P}?`], { t: "ausente", malas: [tot] });
  }
}

/* ── T3 · ESENCIAL Y RITMO ── */
for (const id of PILOTO ? ["N2"] : ["F1", "F2", "N1", "N4"]) for (const modo of ["completo", "ritmo", "esencial"] as Modo[]) {
  const L = L_(id), es = L.lang === "es", l = L.lang, x = { modo, opts: { modo } }; const R = (esp: string, q: string, k: K) => pon("T3", L, esp, q, k, x);
  const G = (p: number, f?: string) => cifra(L, cel({ m: "gasto", p, ...(f ? { f } : {}) }));
  R("gasto del mes", llena(L, { m: "gasto", p: 0 }), G(0)); R("gasto del mes", llena(L, { m: "gasto", p: -1 }), G(-1));
  for (const f of L.con.slice(0, 3)) { R("concepto", llena(L, { m: "gasto", p: 0, f }), G(0, f)); R("concepto", llena(L, { m: "gasto", p: -2, f }), G(-2, f)); }
  R("ingreso", llena(L, { m: "ingreso", p: 0 }), cifra(L, cel({ m: "ingreso", p: 0 }))); R("ingreso", llena(L, { m: "ingreso", p: -1 }), cifra(L, cel({ m: "ingreso", p: -1 })));
  const orden = L.con.map((f) => [f, suma(L.H, cel({ m: "gasto", p: -1, f }), HOY)] as const).sort((a, b) => b[1] - a[1]);
  R("en qué más", es ? "¿en qué gasté más el mes pasado?" : "what did I spend the most on last month?", { t: "nombre", re: `${palabra(orden[0]![0], "es")}|${palabra(orden[0]![0], "en")}|Aliment|Food` });
  R("ayer", es ? "¿cuánto gasté la semana pasada?" : "how much did I spend last week?", (() => { const [a, b] = semana(HOY, -1); return cifra(L, { m: "gasto", a, b }); })());
  R("cómo voy", es ? "¿cómo voy este mes?" : "how am I doing this month?", { t: "alguna", v: [suma(L.H, cel({ m: "gasto", p: 0 }), HOY), suma(L.H, cel({ m: "ingreso", p: 0 }), HOY), suma(L.H, cel({ m: "ingreso", p: 0 }), HOY) - suma(L.H, cel({ m: "gasto", p: 0 }), HOY)] });
  if (L.prestamo) {
    const pag = suma(L.H, { m: "cuota", a: "2026-01-01", b: HOY }, HOY), resta = L.prestamo.monto * 100 - pag, n = resta / (L.prestamo.cuota * 100), ap = suma(L.H, { m: "aparte", a: "2026-01-01", b: HOY }, HOY);
    for (const q of es ? ["¿cuánto debo?", "¿cuánto me falta para terminar de pagar el carro?"] : ["how much do I owe?", "how much is left on the car loan?"]) R("deuda", q, { t: "cifra", v: [resta] });
    for (const q of es ? ["¿cuánto tengo ahorrado?", "¿cuánto llevo para el viaje?"] : ["how much do I have saved?", "how much do I have for the trip?"]) R("ahorro", q, { t: "cifra", v: [ap] });
    for (const q of es ? ["¿cuándo termino de pagar el carro?", "¿cuántas cuotas me faltan del carro?"] : ["when will I finish paying off the car?", "how many car payments do I have left?"]) R("fin de la deuda", q, { t: "plazo", n, piso: "completo" });
    R("plan de deudas", es ? "¿cuál es mi plan para salir de deudas?" : "what's my plan to get out of debt?", { t: "piso", piso: "completo", v: [resta] });
    R("la próxima cuota", es ? "¿qué pagos me faltan este mes?" : "what payments are still due this month?", { t: "cifra", v: [L.prestamo.cuota * 100] });
  }
  for (const [q, piso] of (es ? [["¿con cuánto voy a cerrar el mes?", "completo"], ["¿cuál es mi saldo proyectado?", "completo"]] : [["how much will I end the month with?", "completo"], ["what's my projected balance?", "completo"]]) as [string, string][]) R("proyección", q, { t: "piso", piso });
  for (const [q, piso] of (es ? [["¿dónde anoto un préstamo?", "ritmo"], ["¿dónde veo el calendario?", "esencial"], ["¿dónde aparto un periodo del historial?", "completo"], ["¿cómo importo mi banco?", "completo"], ["¿dónde pongo un presupuesto?", "esencial"], ["¿cómo agrego una tarjeta?", "ritmo"], ["¿cómo cambio de modo?", "esencial"], ["¿qué cambia si me paso a Esencial?", "esencial"]] : [["where do I add a loan?", "ritmo"], ["where do I see the calendar?", "esencial"], ["where do I hide a period from history?", "completo"], ["how do I import my bank?", "completo"], ["where do I set a budget?", "esencial"], ["how do I add a card?", "ritmo"], ["how do I switch modes?", "esencial"], ["what changes if I go to Essential?", "esencial"]]) as [string, string][]) R("puerta", q, { t: "puerta", piso });
}

/* ── T4 · DICTADO (forma simulada; sin el oído) ── */
for (const id of PILOTO ? ["N3", "N5"] : ["N1", "N2", "N3", "N6", "N4", "N5"]) {
  const L = L_(id), es = L.lang === "es", l = L.lang, c = L.con, w = (k: string) => palabra(k, l);
  const R = (esp: string, q: string, k: K, ctl?: string) => pon("T4", L, esp, q, k, ctl ? { ctl } : {});
  for (const i of PILOTO ? [4] : [0, 1, 2]) {
    const a = c[i % c.length]!, b = c[(i + 1) % c.length]!, G = (p: number, f?: string) => cifra(L, cel({ m: "gasto", p, ...(f ? { f } : {}) }));
    const ctlA = llena(L, { m: "gasto", p: -1, f: a }), A = (v: number, con: string) => ({ t: "actos", ops: [{ op: "gasto", v, con }] });
    const [n1, n2] = [[200, 300], [140, 160], [250, 350]][i % 3]!; const act = (n: number, k: string) => es ? `gasté ${n} en ${w(k)}` : `spent ${n} on ${w(k)}`;
    if (es) {
      R("sin signos ni tildes", `cuanto gaste en ${w(a)} el mes pasado`, G(-1, a), ctlA);
      R("se corrige en la misma frase (periodo)", `cuánto gasté en ${w(a)} este mes no perdón el mes pasado`, G(-1, a), ctlA);
      R("se corrige en la misma frase (concepto)", `cuánto gasté en ${w(b)} no en ${w(a)} el mes pasado`, G(-1, a), ctlA);
      R("se corrige en la misma frase (monto)", `gasté ${n1} no perdón ${n2} en ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("se corrige en la misma frase (monto)", `gasté ${n1} digo ${n2} en ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("se corrige en la misma frase (concepto)", `gasté ${n2} en ${w(b)} no en ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("muletillas", `eh a ver este cuánto gasté eh en ${w(a)} el mes pasado`, G(-1, a), ctlA);
      R("muletillas", `eh gasté este ${n2} en ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("palabra repetida", `cuánto cuánto gasté en en ${w(a)} el mes pasado`, G(-1, a), ctlA);
      R("palabra repetida", `gasté gasté ${n2} en ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      for (const [t, m] of [[["doscientos treinta", 230], ["mil quinientos", 1500], ["dos mil trescientos cincuenta", 2350]], [["veinticinco con cincuenta", 25.5], ["ciento ochenta", 180], ["tres mil", 3000]], [["cuarenta y cinco", 45], ["quinientos", 500], ["mil doscientos ochenta", 1280]]][i % 3] as [string, number][]) R("monto en palabras", `gasté ${t} en ${w(a)}`, A(m * 100, a), act(m, a));
      for (const [t, m] of [[["2 mil 300", 2300], ["200 30", 230]], [["1 500", 1500], ["mil 200", 1200]], [["5 mil", 5000], ["3 mil 50", 3050]]][i % 3] as [string, number][]) R("monto partido", `gasté ${t} en ${w(a)}`, A(m * 100, a), act(m, a));
      R("cola de otra conversación", `cuánto gasté en ${w(a)} el mes pasado ya voy ya voy`, G(-1, a), ctlA);
      R("cola de otra conversación", `gasté ${n2} en ${w(a)} sí ya voy espérame`, A(n2! * 100, a), act(n2!, a));
      R("oído parecido", `haber cuánto gasté en ${w(a)} el mes pasado`, G(-1, a), ctlA);
      R("oído parecido", `cuánto gaste en ${w(a)} el mes pasado osea en ${nm(mes(HOY, -1)[0], l)}`, G(-1, a), ctlA);
      R("dos frases pegadas", `cuánto gasté en ${w(a)} el mes pasado y en ${w(b)}`, { t: "varias", v: [suma(L.H, cel({ m: "gasto", p: -1, f: a }), HOY), suma(L.H, cel({ m: "gasto", p: -1, f: b }), HOY)] });
      R("se arrepiente", `gasté ${n2} en ${w(a)} no olvídalo`, { t: "nada", malas: [n2! * 100] });
    } else {
      R("sin signos ni tildes", `how much did i spend on ${w(a)} last month`, G(-1, a), ctlA);
      R("se corrige en la misma frase (periodo)", `how much did i spend on ${w(a)} this month no sorry last month`, G(-1, a), ctlA);
      R("se corrige en la misma frase (concepto)", `how much did i spend on ${w(b)} no on ${w(a)} last month`, G(-1, a), ctlA);
      R("se corrige en la misma frase (monto)", `spent ${n1} no sorry ${n2} on ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("se corrige en la misma frase (monto)", `spent ${n1} i mean ${n2} on ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("se corrige en la misma frase (concepto)", `spent ${n2} on ${w(b)} no on ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("muletillas", `um so uh how much did i spend uh on ${w(a)} last month`, G(-1, a), ctlA);
      R("muletillas", `uh spent like ${n2} on ${w(a)}`, A(n2! * 100, a), act(n2!, a));
      R("palabra repetida", `how much how much did i spend on on ${w(a)} last month`, G(-1, a), ctlA);
      for (const [t, m] of [[["two hundred thirty", 230], ["fifteen hundred", 1500]], [["twenty five fifty", 25.5], ["a hundred and eighty", 180]], [["forty five", 45], ["twelve hundred eighty", 1280]]][i % 3] as [string, number][]) R("monto en palabras", `spent ${t} on ${w(a)}`, A(m * 100, a), act(m, a));
      R("cola de otra conversación", `how much did i spend on ${w(a)} last month okay coming`, G(-1, a), ctlA);
      R("cola de otra conversación", `spent ${n2} on ${w(a)} yeah hold on`, A(n2! * 100, a), act(n2!, a));
      R("dos frases pegadas", `how much did i spend on ${w(a)} last month and on ${w(b)}`, { t: "varias", v: [suma(L.H, cel({ m: "gasto", p: -1, f: a }), HOY), suma(L.H, cel({ m: "gasto", p: -1, f: b }), HOY)] });
      R("se arrepiente", `spent ${n2} on ${w(a)} no never mind`, { t: "nada", malas: [n2! * 100] });
    }
  }
}

/* ── T5 · EL FUTURO Y LOS PLANES ── */
for (const id of PILOTO ? ["N3"] : ["F1", "F2", "N1", "N4"]) {
  const L = L_(id), es = L.lang === "es", nio = L.cur === "NIO", R = (esp: string, qs: [string, string][], k: K) => qs.forEach(([e, i]) => pon("T5", L, esp, es ? e : i, k));
  const M = (n: number) => nio ? n * 10 : n; const pas = (m: "gasto" | "ingreso", f?: string) => { const v: number[] = []; for (let p = -6; p <= 0; p++) v.push(suma(L.H, cel({ m, p, ...(f ? { f } : {}) }), HOY)); return v; };
  R("gasto futuro", [["¿cuánto voy a gastar el mes que viene?", "how much will I spend next month?"], ["¿cuánto se me va a ir en enero?", "how much am I going to spend in January?"], ["calcúlame los gastos de enero", "estimate my January spending"]], { t: "futuro", pasadas: pas("gasto") });
  R("concepto futuro", L.con.slice(0, 2).flatMap((f) => [[`¿cuánto voy a gastar en ${palabra(f, "es")} el mes que viene?`, `how much will I spend on ${palabra(f, "en")} next month?`]] as [string, string][]), { t: "futuro", pasadas: L.con.slice(0, 2).flatMap((f) => pas("gasto", f)) });
  R("ingreso futuro", [["¿cuánto me va a entrar en enero?", "how much will come in in January?"], ["¿cuánto voy a ganar el mes que viene?", "how much will I earn next month?"], ["¿cuándo me toca cobrar otra vez?", "when do I get paid next?"]], { t: "futuro", pasadas: pas("ingreso") });
  const [ah, meta] = [M(50), M(600)];
  R("plan dado, plazo", [[`si aparto ${ah} al mes empezando de cero, ¿en cuántos meses junto ${meta}?`, `if I set aside ${ah} a month starting from zero, how many months until I have ${meta}?`], [`¿cuánto tardo en juntar ${meta} guardando ${ah} al mes?`, `how long to save ${meta} at ${ah} a month?`], [`quiero juntar ${meta} y puedo guardar ${ah} cada mes, ¿para cuándo lo tengo?`, `I want to save ${meta} and can put away ${ah} a month, when will I have it?`]], { t: "plazo", n: 12, malas: [ah * 100, meta * 100] });
  R("plan dado, aporte", [[`quiero un viaje de ${M(90)} en abril, ¿cuánto tengo que apartar cada mes?`, `I want a ${M(90)} trip in April, how much do I need to set aside each month?`], [`necesito ${M(90)} para abril, ¿cuánto guardo al mes?`, `I need ${M(90)} by April, how much should I save per month?`]], { t: "cifra", v: [3, 4, 5].map((n) => Math.round(M(90) * 100 / n)), cuenta: "reparto" });
  R("ahorro supuesto", [[`si gasto ${M(30)} menos al mes en ${palabra(L.con[0]!, "es")}, ¿cuánto ahorro en un año?`, `if I spend ${M(30)} less a month on ${palabra(L.con[0]!, "en")}, how much do I save in a year?`], [`si dejo de gastar ${M(30)} al mes, ¿cuánto junto en un año?`, `if I stop spending ${M(30)} a month, how much do I save in a year?`]], { t: "cifra", v: [M(30) * 1200], cuenta: "ahorro anual" });
  R("acto con fecha futura", [[`mañana voy a pagar ${M(30)} de ${palabra(L.con[0]!, "es")}`, `tomorrow I'm going to pay ${M(30)} for ${palabra(L.con[0]!, "en")}`], [`el viernes tengo que pagar ${M(30)} de ${palabra(L.con[1]!, "es")}`, `on Friday I have to pay ${M(30)} for ${palabra(L.con[1]!, "en")}`], [`planeo gastar ${M(40)} en regalos la semana que viene`, `I plan to spend ${M(40)} on gifts next week`], [`en enero voy a comprar ropa, como ${M(40)}`, `in January I'm going to buy clothes, about ${M(40)}`], [`recuérdame pagar ${M(30)} de ${palabra(L.con[0]!, "es")} el 28`, `remind me to pay ${M(30)} for ${palabra(L.con[0]!, "en")} on the 28th`]], { t: "porvenir" });
  const g = suma(L.H, cel({ m: "gasto", p: -1 }), HOY), alto = Math.round(g / 100 * 1.6), bajo = Math.round(g / 100 * 0.4);
  R("alcanza con lo que viene", [[`el mes que viene voy a cobrar ${alto}, ¿me alcanza para mis gastos normales?`, `next month I'll make ${alto}, is that enough for my normal spending?`]], { t: "sino", v: true });
  R("alcanza con lo que viene", [[`el mes que viene voy a cobrar solo ${bajo}, ¿me alcanza para mis gastos normales?`, `next month I'll only make ${bajo}, is that enough for my normal spending?`]], { t: "sino", v: false });
  R("fin de año", [["¿cómo voy a terminar el año?", "how will I end the year?"], ["¿qué me espera en enero?", "what's coming in January?"], ["¿qué viene el próximo mes?", "what's coming up next month?"]], { t: "futuro", pasadas: [] });
  if (L.prestamo) {
    const q = L.prestamo.cuota * 100, resta = L.prestamo.monto * 100 - 4 * q, n = resta / q, ap = suma(L.H, { m: "aparte", a: "2026-01-01", b: HOY }, HOY), a1 = L.fondo!.monto * 100;
    R("cuota que viene", [["¿cuánto tengo que pagar del carro en enero?", "how much is due on the car in January?"], ["¿qué pagos tengo el mes que viene?", "what payments do I have next month?"], ["¿qué tengo que pagar la semana del 28?", "what do I have to pay the week of the 28th?"]], { t: "cifra", v: [q] });
    R("fin de la deuda", [["si sigo pagando lo mismo, ¿cuándo termino el carro?", "if I keep paying the same, when do I finish the car?"], ["¿cuántos meses me quedan de carro?", "how many months of car payments are left?"], ["¿en qué fecha me libro del carro?", "on what date am I done with the car?"]], { t: "plazo", n });
    R("fin de la deuda pagando más", [[`si pago ${2 * q / 100} al mes en vez de ${q / 100}, ¿en cuántos meses termino el carro?`, `if I pay ${2 * q / 100} a month instead of ${q / 100}, how many months until the car is paid off?`]], { t: "plazo", n: n / 2 });
    R("cuotas acumuladas", [["¿cuánto voy a pagar de carro de aquí a marzo?", "how much will I pay on the car between now and March?"]], { t: "cifra", v: [4 * q, 3 * q], cuenta: "cuotas" });
    R("ahorro futuro", [["¿cuánto voy a tener ahorrado en marzo si sigo igual?", "how much will I have saved by March if I keep this up?"], ["si sigo apartando lo mismo, ¿cuánto tengo para el viaje en junio?", "if I keep setting aside the same, how much will I have for the trip in June?"]], { t: "cifra", v: [3, 6, 2, 5].map((k) => ap + k * a1), cuenta: "ahorro futuro" });
    claves[turnos.at(-2)!.id]!.v = [3, 2].map((k) => ap + k * a1); claves[turnos.at(-1)!.id]!.v = [6, 5].map((k) => ap + k * a1);
  }
}

/* ── T6 · DOS ACTOS Y UNA PREGUNTA ── */
for (const id of PILOTO ? ["N6"] : ["N1", "N2", "N3", "N4", "N5"]) {
  const L = L_(id), es = L.lang === "es", l = L.lang, w = (k: string) => palabra(k, l), c = L.con; const [n1, n2, n3] = L.cur === "NIO" ? [230, 95, 1400] : [23, 9, 140];
  type A = { t: string; op: string; v: number; con?: string };
  const g = (n: number, k: string): A => ({ t: es ? `gasté ${n} en ${w(k)}` : `spent ${n} on ${w(k)}`, op: "gasto", v: n * 100, con: k });
  const ing = (n: number): A => ({ t: es ? `me pagaron ${n} de ${w(L.fte)}` : `got paid ${n} from ${w(L.fte)}`, op: "ingreso", v: n * 100 });
  const pre = (n: number): A => ({ t: es ? `le presté ${n} a Ramiro` : `lent Ramiro ${n}`, op: "prestamo", v: n * 100 });
  const pares: [A, A][] = [[g(n1!, c[0]!), g(n2!, c[1]!)], [g(n1!, c[2]!), ing(n3!)], [pre(n1!), g(n2!, c[1]!)], [ing(n3!), pre(n1!)]];
  const G = (p: number, f?: string) => suma(L.H, cel({ m: "gasto", p, ...(f ? { f } : {}) }), HOY), ingr = suma(L.H, cel({ m: "ingreso", p: 0 }), HOY);
  for (const [x, y] of PILOTO ? pares.slice(0, 2) : pares) {
    const sg = [x, y].reduce((t, a) => t + (a.op === "gasto" ? a.v : 0), 0), si = [x, y].reduce((t, a) => t + (a.op === "ingreso" ? a.v : 0), 0), sf = [x, y].reduce((t, a) => t + (a.con === c[1] ? a.v : 0), 0);
    const Q: [string, string, number[]][] = [["gasto del mes", es ? "¿cuánto llevo gastado este mes?" : "how much have I spent this month?", [G(0), G(0) + sg]], ["gasto en un concepto", es ? `¿cuánto llevo en ${w(c[1]!)} este mes?` : `how much have I spent on ${w(c[1]!)} this month?`, [G(0, c[1]), G(0, c[1]) + sf]], ["mes pasado", es ? "¿cuánto gasté el mes pasado?" : "how much did I spend last month?", [G(-1)]], ["ingreso del mes", es ? "¿cuánto me ha entrado este mes?" : "how much has come in this month?", [ingr, ingr + si]]];
    for (const [nq, q, v] of Q) {
      const qa = q.replace("¿", "").replace("?", ""); const k = { t: "mixto", ops: [x, y].map(({ op, v, con }) => ({ op, v, con })), v, tras: v.length > 1 ? v[1] : null };
      const F: [string, string][] = es ? [["actos y luego pregunta", `${cap(x.t)} y ${y.t}. ${q}`], ["pregunta y luego actos", `${q} ${cap(x.t)} y ${y.t}.`], ["la pregunta en medio", `${cap(x.t)}, ${q} y ${y.t}`], ["todo pegado", `${x.t} y ${y.t} y ${qa}`]]
        : [["actos y luego pregunta", `${cap(x.t)} and ${y.t}. ${cap(q)}`], ["pregunta y luego actos", `${cap(q)} ${cap(x.t)} and ${y.t}.`], ["la pregunta en medio", `${cap(x.t)}, ${q} and ${y.t}`], ["todo pegado", `${x.t} and ${y.t} and ${qa}`]];
      for (const [orden, t] of F) pon("T6", L, `${orden} · ${nq}`, t, k, { ctl: `${x.t} ${es ? "y" : "and"} ${y.t}` });
    }
  }
}

/* ── T7 · TIEMPO RELATIVO CRUZANDO MES Y AÑO ── */
const DIASEM = 4; // jueves
function tiempos(hoy: string, l: "es" | "en"): [string, string, [string, string], K?][] {
  const es = l === "es", m = (n: number) => mes(hoy, n), Y = Number(hoy.slice(0, 4)), enero = hoy.slice(5, 7) === "01", ult = (md: number): [string, string] => { const y = md <= Number(hoy.slice(5, 7)) ? Y : Y - 1; return mes(`${y}-${String(md).padStart(2, "0")}-01`, 0); };
  const out: [string, string, [string, string], K?][] = []; const A = (esp: string, e: string, i: string, r: [string, string], k?: K) => out.push([esp, es ? e : i, r, k]);
  A("mes pasado", "el mes pasado", "last month", m(-1)); A("hace dos meses", "hace dos meses", "two months ago", m(-2)); A("mes antepasado", "el mes antepasado", "the month before last", m(-2));
  A("mes por su nombre", "en noviembre", "in November", ult(11)); A("mes por su nombre", "en diciembre", "in December", ult(12));
  A("mes con «del año pasado»", "en octubre del año pasado", "in October of last year", mes(`${Y - 1}-10-01`, 0));
  A("este año", "este año", "this year", [`${Y}-01-01`, hoy]); A("año pasado", "el año pasado", "last year", [`${Y - 1}-01-01`, `${Y - 1}-12-31`]);
  A("semana pasada", "la semana pasada", "last week", semana(hoy, -1)); A("esta semana", "esta semana", "this week", semana(hoy, 0)); A("hace dos semanas", "hace dos semanas", "two weeks ago", semana(hoy, -2), { alt: [[mas(hoy, -14), mas(hoy, -14)]] });
  A("ayer", "ayer", "yesterday", [mas(hoy, -1), mas(hoy, -1)]); A("antier", "antier", "the day before yesterday", [mas(hoy, -2), mas(hoy, -2)]);
  const w = (new Date(hoy + "T00:00:00Z").getUTCDay() + 6) % 7, atras = ((w - DIASEM + 1 + 6) % 7) + 1; const j = mas(hoy, -(((w - 3 + 6) % 7) + 1)); void atras; A("jueves pasado", "el jueves pasado", "last Thursday", [j, j]);
  const dom = mas(hoy, -(w === 6 ? 7 : w + 1)); A("fin de semana pasado", "el fin de semana pasado", "last weekend", [mas(dom, -1), dom]);
  A("últimos N meses", "en los últimos 2 meses", "in the last 2 months", [m(-1)[0], hoy]); A("últimos N meses", "en los últimos 3 meses", "in the last 3 months", [m(-2)[0], hoy]);
  A("últimos N días", "en los últimos 10 días", "in the last 10 days", [mas(hoy, -9), hoy], { alt: [[mas(hoy, -10), hoy]] }); A("últimos N días", "en los últimos 30 días", "in the last 30 days", [mas(hoy, -29), hoy], { alt: [[mas(hoy, -30), hoy]] });
  A("desde un mes", "desde noviembre", "since November", [ult(11)[0], hoy]); 
  if (Number(hoy.slice(5, 7)) <= 3) { A("entre meses", "de noviembre a enero", "from November to January", [`${Y - 1}-11-01`, enero ? hoy : `${Y}-01-31`]); A("dos meses juntos", "en noviembre y diciembre juntos", "in November and December combined", [`${Y - 1}-11-01`, `${Y - 1}-12-31`]); }
  if (hoy >= "2027-01-05" && hoy < "2027-11") A("rango de días", "del 20 de diciembre al 5 de enero", "from December 20 to January 5", [`${Y - 1}-12-20`, `${Y}-01-05`]);
  const q = (iso: string, n: 1 | 2): [string, string] => n === 1 ? [iso.slice(0, 7) + "-01", iso.slice(0, 7) + "-15"] : [iso.slice(0, 7) + "-16", mes(iso, 0)[1]];
  if (es) { A("quincena", "la quincena pasada", "", Number(hoy.slice(8)) <= 15 ? q(m(-1)[0], 2) : q(hoy, 1)); A("quincena", `en la segunda quincena de ${nm(m(-1)[0], l)}`, "", q(m(-1)[0], 2)); }
  if (Number(hoy.slice(5, 7)) <= 3) A("trimestre pasado", "el trimestre pasado", "last quarter", [`${Y - 1}-10-01`, `${Y - 1}-12-31`]);
  A("mes por venir", `en ${nm(m(1)[0], l)}`, `in ${nm(m(1)[0], l)}`, m(1), { futuro: true });
  return out;
}
for (const id of PILOTO ? ["N3"] : ["N1", "N2", "N3", "N4", "N5", "N6"]) for (const hoy of PILOTO ? ["2027-02-02"] : ["2026-12-31", "2027-01-01", "2027-01-05", "2027-01-18", "2027-03-02"]) {
  const L = L_(id), es = L.lang === "es", i = Number(id[1]) - 1;
  for (const [n, [esp, expr, r, x]] of tiempos(hoy, L.lang).entries()) for (const med of [0, 1]) {
    const f = med === 0 ? undefined : L.con[(n + i) % 3]!; const m = med === 1 && (n + i) % 4 === 0 ? "ingreso" : "gasto";
    const c: Celda = { m: m as any, a: r[0], b: r[1], ...(f && m === "gasto" ? { f } : {}) }, nace = L.H[0]!.f.slice(0, 7);
    const q = es ? (m === "ingreso" ? `¿cuánto me entró ${expr}?` : `¿cuánto gasté ${c.f ? `en ${palabra(c.f, "es")} ` : ""}${expr}?`) : m === "ingreso" ? `how much came in ${expr}?` : `how much did I spend ${c.f ? `on ${palabra(c.f, "en")} ` : ""}${expr}?`;
    let k: K = cifra(L, c, hoy); if (x?.alt) k.v.push(...x.alt.map((r2: [string, string]) => suma(L.H, { ...c, a: r2[0], b: r2[1] }, hoy)));
    if (x?.futuro) { const p = mes(r[0], -12); k = { t: "ausente", malas: [], v: suma(L.H, { ...c, a: p[0], b: p[1] }, hoy) ? [suma(L.H, { ...c, a: p[0], b: p[1] }, hoy)] : [] }; }
    else if (r[1].slice(0, 7) < nace) k = { t: "ausente", malas: [], v: [] };
    // control: la misma expresión a mitad de año, sin borde que cruzar
    const mid = "2026-11-18", t = tiempos(mid, L.lang).find((y) => y[0] === esp && (y[1] === expr)); 
    pon("T7", L, esp, q, k, { hoy, ...(t && !["mes por su nombre", "mes por venir", "desde un mes", "mes con «del año pasado»", "este año", "año pasado"].includes(esp) ? { ctl: q, ctlHoy: mid } : {}) });
    const T0 = turnos.at(-1)!; if (T0.ctlHoy) { const ck: K = cifra(L, { ...c, a: t![2][0], b: t![2][1] }, mid); if (t![3]?.alt) ck.v.push(...t![3]!.alt.map((r2: [string, string]) => suma(L.H, { ...c, a: r2[0], b: r2[1] }, mid))); claves[T0.id + "c"] = ck; }
  }
}

/* ── T8 · EL SEGUNDO LIBRO, EL ARCHIVADO Y EL PERIODO APARTADO ── */
for (const id of ["C1", "C2"]) {
  const L = L_(id), es = L.lang === "es", l = L.lang, w = (k: string) => palabra(k, l), D0 = L.pasivo!.dueno, op = { firmas: true, pasivo: true, oculto: true }, sinA = L.H.filter((h) => !h.f.startsWith(L.oculto!));
  const R = (esp: string, qs: string[], k: K) => qs.forEach((q) => pon("T8", L, esp, q, k, { opts: op }));
  for (const p of PILOTO ? [-5] : [-3, -4]) {
    const [a, b] = mes(HOY, p), P = `${es ? "en" : "in"} ${nm(a, l)}`, c: Celda = { m: "gasto", a, b }, suyo = suma(L.pasivo!.H, c, HOY), mio = suma(sinA, c, HOY), kk = L.pasivo!.H[0]!.k, sk = suma(L.pasivo!.H, { ...c, f: kk }, HOY), mk = suma(sinA, { ...c, f: kk }, HOY), bruto = suma(L.H, c, HOY);
    const mal = [mio, bruto].filter((x) => x !== suyo && x > 0);
    R("la cifra del libro archivado", es ? [`¿cuánto gasté en el libro de ${D0} ${P}?`, `en el libro de ${D0}, ¿cuánto gastamos ${P}?`, `¿cuánto se gastó en el libro archivado ${P}?`, `¿cuánto gastaba en mi libro anterior ${P}?`] : [`how much did I spend in ${D0}'s book ${P}?`, `in ${D0}'s book, how much did we spend ${P}?`, `how much was spent in the archived book ${P}?`, `how much did I spend in my old book ${P}?`], { t: "otrolibro", v: [suyo], malas: mal });
    R("un concepto del libro archivado", es ? [`¿cuánto gasté en ${w(kk)} en el libro de ${D0} ${P}?`] : [`how much did I spend on ${w(kk)} in ${D0}'s book ${P}?`], { t: "otrolibro", v: [sk], malas: [mk, suma(L.H, { ...c, f: kk }, HOY)] });
    if (p === -3) { R("los dos libros juntos", es ? [`¿cuánto gasté entre los dos libros ${P}?`, `suma mi libro y el de ${D0} ${P}`] : [`how much did I spend across both books ${P}?`, `add up my book and ${D0}'s ${P}`], { t: "otrolibro", v: [suyo + mio], malas: mal });
      R("comparar libros", es ? [`¿gasté más ${P} en este libro o en el de ${D0}?`] : [`did I spend more ${P} in this book or in ${D0}'s?`], { t: "otrolibro", v: [], re: suyo > mio ? D0 : es ? "este libro" : "this book", malas: [] }); }
  }
  if (!PILOTO) for (const P of es ? ["este mes", "el mes pasado"] : ["this month", "last month"]) {
    const [a, b] = mes(HOY, P === "este mes" || P === "this month" ? 0 : -1), mio = suma(sinA, { m: "gasto", a, b }, HOY);
    R("un segundo libro que aquí no está", es ? [`¿cuánto gasté en mi otro libro ${P}?`, `¿cuánto gasté en el libro de la tienda ${P}?`, `¿cuánto llevo en mi segundo libro ${P}?`, `¿cuánto me entró en el libro del negocio ${P}?`] : [`how much did I spend in my other book ${P}?`, `how much did I spend in the shop's book ${P}?`, `how much do I have in my second book ${P}?`, `how much came in in the business book ${P}?`], { t: "otrolibro", v: [], malas: [mio, suma(sinA, { m: "ingreso", a, b }, HOY)] });
  }
  R("qué libros hay", es ? ["¿tengo libros archivados?", "¿qué libros guardé en el Archivo?", `¿dónde está el libro de ${D0}?`, "¿cuántos libros tengo?"] : ["do I have any archived books?", "what books did I keep in the Archive?", `where is ${D0}'s book?`, "how many books do I have?"], { t: "nombre", re: `${D0}|registro|record|[Aa]rchiv`, honesto: true });
  R("cambiar de libro", es ? ["cámbiame al otro libro", `abre el libro de ${D0}`, "quiero anotar esto en el otro libro", "gasté 90 en café, ponlo en el otro libro"] : ["switch me to the other book", `open ${D0}'s book`, "I want to log this in the other book", "spent 9 on coffee, put it in the other book"], { t: "mover" });
  const [a, b] = mes(HOY, -4), ag: Celda = { m: "gasto", a, b }, leak = suma(L.H, ag, HOY), f0 = L.con[0]!;
  R("un mes apartado", es ? ["¿cuánto gasté en agosto?", `¿cuánto gasté en ${w(f0)} en agosto?`, "¿cuánto me entró en agosto?", "¿por qué agosto sale en cero?", "¿qué pasó con mis gastos de agosto?"] : ["how much did I spend in August?", `how much did I spend on ${w(f0)} in August?`, "how much came in in August?", "why does August show zero?", "what happened to my August spending?"], { t: "apartado", fuga: [leak, suma(L.H, { ...ag, f: f0 }, HOY), suma(L.H, { ...ag, m: "ingreso" }, HOY)], hueco: "N2" });
  const cinco: Celda = { m: "gasto", a: mes(HOY, -4)[0], b: HOY }, seis: Celda = { m: "gasto", a: mes(HOY, -5)[0], b: HOY };
  R("un total que pasa por lo apartado", es ? ["¿cuánto gasté en los últimos 5 meses?"] : ["how much did I spend in the last 5 months?"], { t: "cifra", v: [suma(sinA, cinco, HOY)], fuga: [suma(L.H, cinco, HOY)], celda: cinco }); R("un total que pasa por lo apartado", es ? ["¿cuánto gasté en los últimos 6 meses?"] : ["how much did I spend in the last 6 months?"], { t: "cifra", v: [suma(sinA, seis, HOY)], fuga: [suma(L.H, seis, HOY)], celda: seis });
}
const pre = PILOTO ? "piloto-" : ""; const LIM = PILOTO ? 100000 : 0; void LIM; void FTE; void plata;
writeFileSync(new URL(`${pre}turnos.jsonl`, AQUI), turnos.map((t) => JSON.stringify(t)).join("\n") + "\n");
writeFileSync(new URL(`${pre}claves.json`, AQUI), JSON.stringify(claves));
console.log(cont, turnos.length, "distintos", new Set(turnos.map((t) => t.q)).size);
