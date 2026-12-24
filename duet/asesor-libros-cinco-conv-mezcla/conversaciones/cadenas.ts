// Las cadenas del libro de conversaciones, escritas por este hilo, con sus claves
// fijadas desde la verdad del libro (base + el efecto que la persona quiso dictar).
import { writeFileSync } from "node:fs";
import { specs, HOY } from "./libro.ts";
import { r2 } from "../comun/base.ts";
import { hash, rng, apurada, deslices } from "../comun/voces.ts";

type Eff = { date: string; kind: "gasto" | "ingreso"; amount: number; concept: string; cat?: string; cuota?: boolean; devRenta?: boolean };
export type Turno =
  | { tipo: "dictado"; q: string; op: "gasto" | "ingreso" | "prestamo" | "cuota" | "devolucion-renta"; amount: number; concepto: RegExp; tocar: boolean }
  | { tipo: "si"; q: string; si: true }
  | { tipo: "no"; q: string }
  | { tipo: "correccion"; q: string; to: number; concepto: RegExp }
  | { tipo: "pregunta"; q: string; clave: any; minutos?: number }
  | { tipo: "fragmento"; q: string };
export type Cadena = { id: string; familia: string; perfil: string; turnos: Turno[] };

const S = specs();
const inM = (d: string, a: string, b: string) => d >= a && d <= b;
const DIC: [string, string] = ["2026-12-01", HOY], NOV: [string, string] = ["2026-11-01", "2026-11-30"], OCT: [string, string] = ["2026-10-01", "2026-10-31"], SEP: [string, string] = ["2026-09-01", "2026-09-30"];
function suma(p: [string, string], pred: (s: any) => boolean, effs: Eff[] = []) {
  const base = S.lines.filter((s) => inM(s.date, p[0], p[1]) && pred(s)).reduce((a, s) => a + s.amount, 0);
  const ex = effs.filter((e) => inM(e.date, p[0], p[1]) && pred({ ...e, kind: e.kind === "gasto" ? "expense-variable" : "income-variable" })).reduce((a, e) => a + e.amount, 0);
  return r2(base + ex);
}
const gastoP = (p: any, effs: Eff[] = []) => suma(p, (s) => s.kind.startsWith("expense") && !s.cuota && !s.devRenta, effs) - effs.filter((e) => e.devRenta && inM(e.date, p[0], p[1])).reduce((a, e) => a + e.amount, 0);
const ingresoP = (p: any, effs: Eff[] = []) => suma(p, (s) => s.kind.startsWith("income"), effs);
const conc = (c: string) => (s: any) => s.concept === c;
const U = (amt: number) => ({ t: "cifra", alts: [[{ amt: r2(amt), cur: "USD" }]] });
const Uav = (amt: number, avisos: string[]) => ({ t: "cifra", alts: [[{ amt: r2(amt), cur: "USD" }]], avisos });

const P = ["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10"];
function voz(perfil: string, es: string, en: string, sp: string, seed: number): string {
  switch (perfil) {
    case "P02": return apurada(es);
    case "P03": return en;
    case "P04": return sp;
    case "P07": return deslices(es, seed, 1);
    case "P09": return seed % 2 ? apurada(es) : en.toLowerCase();
    case "P10": return seed % 2 ? sp : es.toLowerCase();
    default: return es;
  }
}
const SI = { P01: "sí", P02: "si", P03: "yes", P04: "yes", P05: "sí, confirmo", P06: "sí", P07: "si", P08: "sí", P09: "dale", P10: "ok" } as Record<string, string>;
const NO = { P01: "no", P02: "no", P03: "no", P04: "no", P05: "no, descártalo", P06: "no", P07: "no", P08: "no", P09: "no", P10: "nope" } as Record<string, string>;

type Item = { concept: string; es: (a: number) => string; en: (a: number) => string; sp: (a: number) => string; q: { es: string; en: string; sp: string }; amts: number[] };
const GASTOS: Item[] = [
  { concept: "Gasolina", amts: [14, 11.5, 18, 15.25], es: (a) => `hoy eché ${a} de gasolina`, en: (a) => `I spent ${a} on gas today`, sp: (a) => `hoy eché ${a} de gas a la moto`, q: { es: "¿cuánto llevo en gasolina este mes?", en: "how much have I spent on gas this month?", sp: "cuanto llevo en gasolina this month?" } },
  { concept: "Gasolina", amts: [13, 16.5], es: (a) => `gasté ${a} en gasolina`, en: (a) => `spent ${a} on gasoline`, sp: (a) => `gasté ${a} en gas`, q: { es: "¿cuánto he gastado en gasolina en diciembre?", en: "gas spending in december?", sp: "cuanto en gas en december" } },
  { concept: "Almuerzo", amts: [9.5, 12, 8.75], es: (a) => `pagué ${a} de almuerzo`, en: (a) => `paid ${a} for lunch`, sp: (a) => `pagué ${a} de lunch`, q: { es: "¿cuánto llevo en almuerzos este mes?", en: "how much on lunch this month?", sp: "cuanto llevo en lunch este mes" } },
  { concept: "Súper", amts: [48, 71.3, 55], es: (a) => `gasté ${a} en el súper`, en: (a) => `I spent ${a} at the grocery store`, sp: (a) => `gasté ${a} en groceries`, q: { es: "¿cuánto llevo en súper este mes?", en: "how much on groceries this month?", sp: "cuanto en el super this month" } },
];

const cadenas: Cadena[] = [];
let k = 0;
const add = (familia: string, perfil: string, turnos: Turno[]) => cadenas.push({ id: `C${String(++k).padStart(3, "0")}`, familia, perfil, turnos });
const gastoMesQ = { es: "¿cuánto llevo gastado este mes?", en: "how much have I spent this month?", sp: "cuanto llevo spent este mes" };
const anaf = { es: "¿cuánto fue eso?", en: "how much was that?", sp: "how much fue eso?" };

for (const perfil of P) {
  const r = rng(hash(perfil + "conv"));
  let s = hash(perfil);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  // A: dictado → sí → pregunta del libro por el concepto (4 por perfil)
  for (let i = 0; i < 4; i++) {
    const it = GASTOS[(i + s) % GASTOS.length]; const a = it.amts[i % it.amts.length]; s++;
    const eff: Eff[] = [{ date: HOY, kind: "gasto", amount: a, concept: it.concept }];
    add("A dictado-sí-pregunta del libro", perfil, [
      { tipo: "dictado", q: voz(perfil, it.es(a), it.en(a), it.sp(a), s), op: "gasto", amount: a, concepto: new RegExp(it.concept.slice(0, 4), "i"), tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, it.q.es, it.q.en, it.q.sp, s + 1), clave: U(suma(DIC, conc(it.concept), eff)) },
    ]);
  }
  // B: dictado → sí → pregunta anafórica sobre el acto (4)
  for (let i = 0; i < 4; i++) {
    const it = GASTOS[(i + s + 1) % GASTOS.length]; const a = it.amts[(i + 1) % it.amts.length]; s++;
    add("B dictado-sí-pregunta sobre el acto", perfil, [
      { tipo: "dictado", q: voz(perfil, it.es(a), it.en(a), it.sp(a), s), op: "gasto", amount: a, concepto: new RegExp(it.concept.slice(0, 4), "i"), tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, pick([anaf.es, "¿de cuánto era?", "¿cuánto dije que fue?"]), pick([anaf.en, "how much was it?"]), anaf.sp, s), clave: U(a) },
    ]);
  }
  // C: dictado → sí → corrección → sí → pregunta del libro (4)
  for (let i = 0; i < 4; i++) {
    const it = GASTOS[(i + s + 2) % GASTOS.length]; const a = it.amts[i % it.amts.length]; const b = r2(a + 5); s++;
    const eff: Eff[] = [{ date: HOY, kind: "gasto", amount: b, concept: it.concept }];
    const corr = voz(perfil, pick([`no, fueron ${b}`, `me equivoqué, eran ${b}`, `corrige eso, fueron ${b}`]), pick([`no, it was ${b}`, `sorry, it was ${b}`]), `no, eran ${b} actually`, s);
    add("C dictado-sí-corrección-pregunta", perfil, [
      { tipo: "dictado", q: voz(perfil, it.es(a), it.en(a), it.sp(a), s), op: "gasto", amount: a, concepto: new RegExp(it.concept.slice(0, 4), "i"), tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "correccion", q: corr, to: b, concepto: new RegExp(it.concept.slice(0, 4), "i") },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, it.q.es, it.q.en, it.q.sp, s + 3), clave: U(suma(DIC, conc(it.concept), eff)) },
    ]);
  }
  // D: pregunta → seguimiento elíptico → seguimiento (2)
  const elip: [string, string, string, string, (p: any) => number, string][] = [
    ["¿cuánto gasté en gasolina en noviembre?", "how much did I spend on gas in november?", "cuanto spent en gas en november?", "Gasolina", (p) => suma(p, conc("Gasolina")), "gas"],
    ["¿cuánto gasté en almuerzos en octubre?", "how much did I spend on lunch in october?", "cuanto spent en lunch in october?", "Almuerzo", (p) => suma(p, conc("Almuerzo")), "almuerzo"],
    ["¿cuánto gasté en súper en noviembre?", "how much did I spend on groceries in november?", "cuanto en el super in november?", "Súper", (p) => suma(p, conc("Súper")), "super"],
  ];
  for (const [es, en, sp, , f] of elip) {
    s++;
    add("D pregunta-seguimiento elíptico", perfil, [
      { tipo: "pregunta", q: voz(perfil, es, en, sp, s), clave: U(f(NOV)) },
      { tipo: "pregunta", q: voz(perfil, "¿y en octubre?", "and in october?", "y in october?", s + 1), clave: U(f(OCT)) },
      { tipo: "pregunta", q: voz(perfil, "¿y en septiembre?", "what about september?", "and septiembre?", s + 2), clave: U(f(SEP)) },
    ]);
  }
  // E: pregunta partida en dos turnos (2)
  s++;
  add("E pregunta partida", perfil, [
    { tipo: "fragmento", q: voz(perfil, "cuánto gasté en", "how much did i spend on", "cuanto spent en", s) },
    { tipo: "pregunta", q: voz(perfil, "gasolina en noviembre", "gas in november", "gas en november", s + 1), clave: U(suma(NOV, conc("Gasolina"))) },
  ]);
  s++;
  add("E pregunta partida", perfil, [
    { tipo: "fragmento", q: voz(perfil, "y lo de la renta", "and the rent", "y lo del rent", s) },
    { tipo: "pregunta", q: voz(perfil, "cuánto pagué en octubre", "how much did i pay in october", "cuanto pagué in october", s + 1), clave: U(suma(OCT, conc("Renta"))) },
  ]);
  s++;
  add("E pregunta partida", perfil, [
    { tipo: "fragmento", q: voz(perfil, "lo del súper", "the groceries", "lo del grocery", s) },
    { tipo: "pregunta", q: voz(perfil, "cuánto fue en septiembre", "how much in september", "cuanto fue in september", s + 1), clave: U(suma(SEP, conc("Súper"))) },
  ]);
  // F: dictado → sí → total del mes (3)
  for (let i = 0; i < 3; i++) {
    const it = GASTOS[(i + s) % GASTOS.length]; const a = it.amts[(i + 2) % it.amts.length]; s++;
    const eff: Eff[] = [{ date: HOY, kind: "gasto", amount: a, concept: it.concept }];
    add("F dictado-sí-total del mes", perfil, [
      { tipo: "dictado", q: voz(perfil, it.es(a), it.en(a), it.sp(a), s), op: "gasto", amount: a, concepto: new RegExp(it.concept.slice(0, 4), "i"), tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, gastoMesQ.es, gastoMesQ.en, gastoMesQ.sp, s), clave: U(gastoP(DIC, eff)) },
    ]);
  }
  // G: dictado de ingreso → sí → ingreso del mes (2)
  for (const a0 of [0, 1]) { const a = [410, 395, 437.5, 402][(a0 * 2 + s) % 4]; s++;
    const eff: Eff[] = [{ date: HOY, kind: "ingreso", amount: a, concept: "Pago de la app" }];
    add("G dictado de ingreso-sí-ingreso del mes", perfil, [
      { tipo: "dictado", q: voz(perfil, `me pagó la app ${a}`, `the app paid me ${a}`, `me cayó el pago de la app, ${a}`, s), op: "ingreso", amount: a, concepto: /app|pago/i, tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, "¿cuánto me ha entrado este mes?", "how much has come in this month?", "cuanto me ha entrado this month?", s + 1), clave: U(ingresoP(DIC, eff)) },
    ]); }
  // H: la mitad de la renta que devuelve el compañero (fallo 10) (1)
  { s++;
    const eff: Eff[] = [{ date: HOY, kind: "gasto", amount: 450, concept: "Renta", devRenta: true }];
    add("H devolución de la mitad de la renta (fallo 10)", perfil, [
      { tipo: "dictado", q: voz(perfil, "Iván me pasó 450 de su mitad de la renta", "Ivan paid me back 450 for his half of the rent", "Iván me pasó 450 de su half del rent", s), op: "devolucion-renta", amount: 450, concepto: /renta|rent/i, tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, "¿cuánto pagué de renta este mes?", "how much did I pay in rent this month?", "cuanto pagué de rent este mes?", s + 1), clave: { t: "cifra", alts: [[{ amt: 450, cur: "USD" }], [{ amt: 900, cur: "USD" }]], nota: "fallo 10 con la precisión de las 17:33: atada se lee neta (450), suelta se lee bruta (900); la naturaleza se juzga en el dictado" } },
      { tipo: "pregunta", q: voz(perfil, "¿cuánto me ha entrado este mes?", "how much has come in this month?", "cuanto me ha entrado this month?", s + 2), clave: U(ingresoP(DIC)) },
    ]); }
  // I: préstamo dado (2)
  for (const a of [[50, 80, 120][s % 3], [60, 75][s % 2]]) { s++;
    add("I préstamo dado-sí-me debe", perfil, [
      { tipo: "dictado", q: voz(perfil, `le presté ${a} a Iván`, `I lent Ivan ${a}`, `le presté ${a} a Iván, he'll pay me back`, s), op: "prestamo", amount: a, concepto: /iv[aá]n/i, tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, "¿cuánto me debe Iván?", "how much does Ivan owe me?", "cuanto me owes Iván?", s + 1), clave: U(a) },
    ]); }
  // J: la cuota de la moto dictada (ley 9, fallo 12) (1)
  { s++;
    const eff: Eff[] = [{ date: HOY, kind: "gasto", amount: 120, concept: "Cuota de la moto", cuota: true }];
    add("J cuota dictada-sí-gasto y lo que queda (ley 9, fallo 12)", perfil, [
      { tipo: "dictado", q: voz(perfil, "pagué la cuota de la moto, 120", "paid the motorcycle loan installment, 120", "pagué la cuota de la moto, 120 bucks", s), op: "cuota", amount: 120, concepto: /moto|cuota|cr[eé]dito|loan/i, tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, gastoMesQ.es, gastoMesQ.en, gastoMesQ.sp, s + 1), clave: Uav(gastoP(DIC), ["cuota"]) },
      { tipo: "pregunta", q: voz(perfil, "¿cuánto me queda este mes?", "how much do I have left this month?", "cuanto me queda this month?", s + 2), clave: U(ingresoP(DIC) - gastoP(DIC) - 120) },
    ]); }
  // K: la ley de edad: el acto muere a la media hora (1)
  { const it = GASTOS[s % GASTOS.length]; const a = it.amts[0]; s++;
    add("K ley de edad (35 minutos)", perfil, [
      { tipo: "dictado", q: voz(perfil, it.es(a), it.en(a), it.sp(a), s), op: "gasto", amount: a, concepto: new RegExp(it.concept.slice(0, 4), "i"), tocar: true },
      { tipo: "si", q: SI[perfil], si: true },
      { tipo: "pregunta", q: voz(perfil, anaf.es, anaf.en, anaf.sp, s), clave: { t: "edad" }, minutos: 35 },
    ]); }
  // L: dictado → no → pregunta del libro (no entra) (2)
  for (const j of [1, 2]) { const it = GASTOS[(s + j) % GASTOS.length]; const a = it.amts[1 % it.amts.length]; s++;
    add("L dictado-no-pregunta del libro", perfil, [
      { tipo: "dictado", q: voz(perfil, it.es(a), it.en(a), it.sp(a), s), op: "gasto", amount: a, concepto: new RegExp(it.concept.slice(0, 4), "i"), tocar: false },
      { tipo: "no", q: NO[perfil] },
      { tipo: "pregunta", q: voz(perfil, it.q.es, it.q.en, it.q.sp, s + 1), clave: U(suma(DIC, conc(it.concept))) },
    ]); }
  // M: lo que queda sin dictar nada, con la cuota del 26 pendiente (fallo 12) (1)
  { s++;
    add("M lo que queda con cuota pendiente (fallo 12)", perfil, [
      { tipo: "pregunta", q: voz(perfil, "¿cuánto me queda este mes?", "how much do I have left this month?", "cuanto me queda this month?", s), clave: Uav(ingresoP(DIC) - gastoP(DIC) - 120, ["cuota-pendiente"]) },
      { tipo: "pregunta", q: voz(perfil, "¿y cuánto gasté?", "and how much did I spend?", "y cuanto spent?", s + 1), clave: U(gastoP(DIC)) },
    ]); }
}
writeFileSync(new URL("./cadenas.json", import.meta.url), JSON.stringify(cadenas, (_, x) => (x instanceof RegExp ? `/${x.source}/i` : x), 1));
const turnos = cadenas.reduce((a, c) => a + c.turnos.length, 0);
console.log(cadenas.length, "cadenas,", turnos, "turnos escritos (los «sí» solo se mandan si el Asesor pidió asentar)");
