/* PERFILES Y LIBROS SINTÉTICOS · libro ×12 (x12-app-v1).
 * Veinticuatro personas inventadas, por su lente; ningún nombre ni caso real. Hoy = jueves 24 de
 * diciembre de 2026. Cada libro es una lista de HECHOS llanos: de ella salen, por caminos
 * separados, el libro que lee el Asesor (libroDe) y las claves (claves.ts, sin motor). */
import { createInitial } from "@/lib/faro/defaults.ts";

export const HOY = "2026-12-24", MES = "2026-12";
export type Cur = "NIO" | "USD";
export type Lang = "es" | "en";
export type Op = "gasto" | "ingreso" | "devolucion" | "cuota" | "cobro" | "aparte" | "cuenta";
export type Hecho = { m: string; d: number; op: Op; k: string; c: string; amt: number; cur: Cur; cat?: string; sub?: string; ref?: string; sus?: boolean; clase?: string };
/** Vocabulario de los conceptos de gasto: palabra en cada lengua, categoría, tipo y raíz para reconocerlo. */
export const CON: Record<string, { es: string; en: string; cat: string; sub: string; re: string }> = {
  despensa: { es: "despensa", en: "groceries", cat: "f-alimentos", sub: "f.alimentos.despensa", re: "despensa|grocer|super" },
  luz: { es: "luz", en: "electricity", cat: "f-casa", sub: "f.casa.servicios", re: "luz|electric|light" },
  agua: { es: "agua", en: "water", cat: "f-casa", sub: "f.casa.agua", re: "agua|water" },
  renta: { es: "renta", en: "rent", cat: "f-casa", sub: "f.casa.renta", re: "renta|rent" },
  internet: { es: "internet", en: "internet", cat: "f-casa", sub: "f.casa.internet", re: "internet" },
  celular: { es: "celular", en: "cell phone", cat: "f-casa", sub: "f.casa.celular", re: "celular|cell|phone|mobile" },
  gasolina: { es: "gasolina", en: "gas", cat: "f-transporte", sub: "f.transporte.gasolina", re: "gasolina|\\bgas\\b|fuel" },
  bus: { es: "pasaje de bus", en: "bus fare", cat: "f-transporte", sub: "f.transporte.publico", re: "pasaje|bus" },
  taxi: { es: "taxi", en: "taxi", cat: "v-transporte", sub: "v.transporte.taxi", re: "taxi" },
  llantas: { es: "llantas", en: "tires", cat: "v-transporte", sub: "v.transporte.mantenimiento", re: "llanta|tire" },
  medicinas: { es: "medicinas", en: "medicine", cat: "v-personales", sub: "v.personales.salud", re: "medicin" },
  ropa: { es: "ropa", en: "clothes", cat: "v-personales", sub: "v.personales.ropa", re: "ropa|cloth" },
  restaurante: { es: "restaurante", en: "restaurant", cat: "v-entretenimiento", sub: "v.entretenimiento.restaurantes", re: "restaurant" },
  cine: { es: "cine", en: "movies", cat: "v-entretenimiento", sub: "v.entretenimiento.eventos", re: "cine|movie" },
  cafe: { es: "café", en: "coffee", cat: "v-hormiga", sub: "v.hormiga.cafe", re: "caf[eé]|coffee" },
  pan: { es: "pan dulce", en: "pastries", cat: "v-hormiga", sub: "v.hormiga.dulces", re: "pan dulce|pastr" },
  colegio: { es: "colegiatura", en: "tuition", cat: "f-familia", sub: "f.familia.colegiaturas", re: "colegiatura|tuition" },
  vet: { es: "veterinario", en: "vet", cat: "v-mascotas", sub: "v.mascotas.vet", re: "veterinari|\\bvet\\b" },
  seguro: { es: "seguro del carro", en: "car insurance", cat: "f-seguros", sub: "f.seguros.auto", re: "seguro|insurance" },
  regalos: { es: "regalos", en: "gifts", cat: "v-viajes", sub: "v.viajes.regalos", re: "regalo|gift" },
  varios: { es: "cosas varias", en: "random stuff", cat: "", sub: "", re: "cosas varias|random stuff" },
  bolsas: { es: "bolsas y hielo", en: "bags and ice", cat: "", sub: "", re: "bolsas|bags" },
};
/** Fuentes de ingreso. */
export const FTE: Record<string, { es: string; en: string; re: string; tipo: "venta" | "gana" | "remesa" }> = {
  ventas: { es: "las ventas", en: "sales", re: "venta|sale", tipo: "venta" },
  salario: { es: "el salario", en: "my salary", re: "salario|salary|paycheck", tipo: "gana" },
  freelance: { es: "el freelance", en: "freelance", re: "freelance", tipo: "gana" },
  clases: { es: "las clases", en: "tutoring", re: "clase|tutoring|class", tipo: "gana" },
  uber: { es: "Uber", en: "Uber", re: "uber", tipo: "gana" },
  doordash: { es: "DoorDash", en: "DoorDash", re: "doordash", tipo: "gana" },
  indrive: { es: "inDrive", en: "inDrive", re: "indrive", tipo: "gana" },
  propinas: { es: "las propinas", en: "tips", re: "propina|\\btips?\\b", tipo: "gana" },
  pension: { es: "la pensión", en: "my pension", re: "pensi[oó]n", tipo: "gana" },
  obra: { es: "la obra", en: "the construction job", re: "obra|construction", tipo: "gana" },
  cortes: { es: "los cortes de pelo", en: "haircuts", re: "corte|haircut", tipo: "gana" },
  mesada: { es: "la mesada", en: "my allowance", re: "mesada|allowance", tipo: "gana" },
  remesaIn: { es: "la remesa", en: "the remittance", re: "remesa|remittance", tipo: "remesa" },
};
export type Prestamo = { id: string; es: string; en: string; who: "person" | "entity"; amt: number; cur: Cur; takenOn: string; dueDay: number; cuota?: number; desde?: string; ultima?: string };
export type Dado = { id: string; es: string; en: string; amt: number; cur: Cur; startedOn: string; dueOn: string; aprBps: number };
export type Perfil = {
  id: string; lente: string; lang: Lang; moneda: Cur; inicio: string; rateE4: number; H: Hecho[];
  fuentes: string[]; conceptos: string[]; fondos: { k: string; es: string; en: string; cur: Cur }[]; cuentas: { k: string; nombre: string; cur: Cur }[];
  loans: Prestamo[]; lent: Dado[]; cards: { id: string; name: string; cur: Cur; bal: number }[];
  negocio?: { cat: string; es: string; en: string; fuente: string }; remesaA?: { es: string; en: string }; remesaDe?: { es: string; en: string };
  clase?: { nombre: string; padre: string }; persona: { es: string; en: string };
};
type Fila = [k: string, dias: number[], base: number, paso: number, cur?: Cur];
type Cfg = {
  id: string; lente: string; lang?: Lang; cur: Cur; ini: string; inc: Fila[]; gas: Fila[]; rate?: number;
  neg?: { es: string; en: string; fuente: string; gas: [string, string, number[], number, number][] };
  sus?: [string, number, number][]; remA?: [string, string, number, number, number]; remDe?: [string, string, number, number, Cur];
  fondo?: [string, string, string, number, number, number, Cur?][]; cta?: [string, number, number, Cur?][]; loans?: Prestamo[]; lent?: Dado[]; abono?: [string, string, number, number][];
  cards?: [string, Cur, number][]; roomie?: [number, number]; clase?: [string, string, number, number, number]; persona: [string, string];
};
const MESES = ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
const iso = (m: string, d: number) => `${m}-${String(d).padStart(2, "0")}`;
export const fecha = (h: { m: string; d: number }) => iso(h.m, h.d);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const PERFILES: Perfil[] = [];

function P(c: Cfg) {
  const lang = c.lang ?? "es", H: Hecho[] = [];
  const add = (h: Hecho) => { const f = fecha(h); if (f >= c.ini && f <= HOY) H.push(h); };
  const w = (o: { es: string; en: string }) => cap(o[lang].replace(/^(las|los|el|la|my|the) /, ""));
  MESES.filter((m) => m >= c.ini.slice(0, 7)).forEach((m) => {
    const i = MESES.indexOf(m);
    for (const [k, ds, b, s, cu] of c.inc) ds.forEach((d, j) => add({ m, d, op: "ingreso", k, c: w(FTE[k]!), amt: b + i * s + j * 10, cur: cu ?? c.cur }));
    for (const [k, ds, b, s, cu] of c.gas) ds.forEach((d, j) => add({ m, d, op: "gasto", k, c: w(CON[k]!), amt: b + i * s + j * 5, cur: cu ?? c.cur, cat: CON[k]!.cat, sub: CON[k]!.sub }));
    for (const [es, en, ds, b, s] of c.neg?.gas ?? []) ds.forEach((d) => add({ m, d, op: "gasto", k: "neg:" + es, c: cap(lang === "es" ? es : en), amt: b + i * s, cur: c.cur, cat: "x-negocio", sub: "x.negocio." + es.replace(/\W/g, "") }));
    for (const [n, d, a] of c.sus ?? []) add({ m, d, op: "gasto", k: "sus", c: n, amt: a, cur: c.cur, sus: true });
    if (c.remA) add({ m, d: c.remA[2], op: "gasto", k: "remA", c: lang === "es" ? `Remesa a ${c.remA[0]}` : `Remittance to ${c.remA[1]}`, amt: c.remA[3] + i * c.remA[4], cur: c.cur, cat: "f-remesas", sub: "f.remesas.envios" });
    if (c.remDe) add({ m, d: c.remDe[2], op: "ingreso", k: "remesaIn", c: lang === "es" ? `Remesa de ${c.remDe[0]}` : `Remittance from ${c.remDe[1]}`, amt: c.remDe[3] + i * 5, cur: c.remDe[4] });
    for (const [k, es, en, d, b, s, cu] of c.fondo ?? []) add({ m, d, op: "aparte", k: "fondo:" + k, c: lang === "es" ? es : en, amt: b + i * s, cur: cu ?? c.cur, cat: "f-ahorro", sub: k === "emergencia" ? "f.ahorro.emergencia" : k === "retiro" ? "f.ahorro.retiro" : "f.ahorro.meta" });
    for (const [n, b, s, cu] of c.cta ?? []) add({ m, d: 2, op: "cuenta", k: "cta:" + n, c: n, amt: m === c.ini.slice(0, 7) || i === 0 ? b : s, cur: cu ?? c.cur, cat: "f-ahorro", sub: "x.cta." + n.replace(/\W/g, "") });
    for (const L of c.loans ?? []) if (L.cuota && L.dueDay && m >= (L.desde ?? "2026-08")) add({ m, d: L.dueDay, op: "cuota", k: "loan:" + L.id, c: lang === "es" ? `Cuota ${L.es.replace(/^(la|el) /, "")}` : `${cap(L.en.replace(/^the /, ""))} payment`, amt: L.cuota, cur: L.cur, cat: "f-creditos", sub: "f.creditos.personal", ref: L.id });
    if (c.roomie) add({ m, d: c.roomie[0], op: "devolucion", k: "roomie", c: lang === "es" ? "Mi roommate me pagó su mitad de la renta" : "My roommate paid me their half of the rent", amt: c.roomie[1], cur: c.cur });
    if (c.clase) add({ m, d: c.clase[2], op: "gasto", k: "clase", c: lang === "es" ? "Pago escolar" : "School payment", amt: c.clase[3] + i * c.clase[4], cur: c.cur, cat: "f-familia", sub: "f.familia.colegiaturas", clase: c.clase[0] });
  });
  for (const [id, m, d, a] of c.abono ?? []) { const L = c.lent!.find((x) => x.id === id)!; add({ m, d, op: "cobro", k: "lent:" + id, c: lang === "es" ? `Abono · ${L.es}` : `Repayment · ${L.en}`, amt: a, cur: L.cur, ref: id }); }
  PERFILES.push({
    id: c.id, lente: c.lente, lang, moneda: c.cur, inicio: c.ini, rateE4: c.rate ?? 366243, H,
    fuentes: [...c.inc.map((x) => x[0]), ...(c.remDe ? ["remesaIn"] : [])], conceptos: c.gas.map((x) => x[0]),
    fondos: (c.fondo ?? []).map(([k, es, en, , , , cu]) => ({ k, es, en, cur: cu ?? c.cur })), cuentas: (c.cta ?? []).map(([n, , , cu]) => ({ k: n, nombre: n, cur: cu ?? c.cur })),
    loans: c.loans ?? [], lent: c.lent ?? [], cards: (c.cards ?? []).map(([name, cur, bal], i) => ({ id: `${c.id}-card${i}`, name, cur, bal })),
    ...(c.neg ? { negocio: { cat: "x-negocio", es: c.neg.es, en: c.neg.en, fuente: c.neg.fuente } } : {}),
    ...(c.remA ? { remesaA: { es: c.remA[0], en: c.remA[1] } } : {}), ...(c.remDe ? { remesaDe: { es: c.remDe[0], en: c.remDe[1] } } : {}),
    ...(c.clase ? { clase: { nombre: c.clase[0], padre: c.clase[1] } } : {}), persona: { es: c.persona[0], en: c.persona[1] },
  });
}
const loan = (id: string, es: string, en: string, who: "person" | "entity", amt: number, cur: Cur, takenOn: string, dueDay = 0, cuota?: number, desde?: string): Prestamo => ({ id, es, en, who, amt, cur, takenOn, dueDay, cuota, desde });
const dado = (id: string, es: string, en: string, amt: number, cur: Cur, startedOn: string, aprBps = 0): Dado => ({ id, es, en, amt, cur, startedOn, dueOn: "2027-03-01", aprBps });

P({ id: "P01", lente: "vendedora de mercado; córdobas; cuota a la cooperativa ya pagada; tarjeta en dólares", cur: "NIO", ini: "2026-09-07", inc: [["ventas", [8, 15, 21], 5210, 130]],
  gas: [["despensa", [9], 3180, 40], ["luz", [10], 655, 15], ["bus", [14], 310, 5], ["restaurante", [18], 430, 20], ["pan", [23], 62, 3]], fondo: [["emergencia", "Emergencia", "Emergency", 11, 480, 20]],
  loans: [loan("coop", "la cooperativa", "the co-op", "entity", 12000, "NIO", "2026-09-10", 22, 1510, "2026-10")], cards: [["Tarjeta Visa", "USD", 183]], persona: ["mi vecina", "my neighbor"] });
P({ id: "P02", lente: "enfermero en EE.UU.; dólares; cuota del carro del 28 sin pagar; manda remesa", cur: "USD", ini: "2026-08-01", inc: [["salario", [1, 15], 2105, 12]],
  gas: [["renta", [1], 1405, 0], ["despensa", [6, 20], 382, 7], ["gasolina", [9], 118, 4], ["celular", [11], 64, 0], ["restaurante", [22], 47, 3], ["cafe", [24], 6, 1]], remA: ["mi mamá", "my mom", 3, 300, 6],
  sus: [["Netflix", 14, 15.5]], cta: [["Chase", 2400, 260]], loans: [loan("carro", "la financiera del carro", "the car lender", "entity", 9000, "USD", "2026-06-01", 28, 352)], persona: ["Ana", "Ana"] });
P({ id: "P03", lente: "estudiante; córdobas; libro nacido el 15 de octubre; sin deudas ni ahorro", cur: "NIO", ini: "2026-10-15", inc: [["mesada", [1], 3010, 25], ["clases", [16, 20], 640, 15]],
  gas: [["bus", [17], 405, 5], ["celular", [18], 252, 0], ["restaurante", [19], 355, 10], ["ropa", [21], 610, 35], ["cafe", [23], 48, 2]], persona: ["mi prima", "my cousin"] });
P({ id: "P04", lente: "taxista de plataforma; córdobas; cuota del carro del 28 sin pagar; le prestó al compadre, que abonó", cur: "NIO", ini: "2026-08-01", inc: [["indrive", [7, 14, 21], 4520, 110]],
  gas: [["gasolina", [3, 17], 2710, 30], ["despensa", [4], 2515, 20], ["celular", [6], 305, 0], ["llantas", [12], 1210, 45]], loans: [loan("carro", "la financiera", "the lender", "entity", 60000, "NIO", "2026-07-15", 28, 4050)],
  lent: [dado("compadre", "mi compadre", "my compadre", 2300, "NIO", "2026-11-05")], abono: [["compadre", "2026-12", 10, 540]], persona: ["mi compadre", "my compadre"] });
P({ id: "P05", lente: "jubilada; pensión en córdobas y remesa recibida en dólares; le prestó a la vecina con interés", cur: "NIO", ini: "2026-09-01", inc: [["pension", [1], 9810, 15]], remDe: ["mi hijo", "my son", 15, 145, "USD"],
  gas: [["medicinas", [5, 20], 1010, 35], ["despensa", [6], 3105, 25], ["luz", [12], 515, 10], ["agua", [13], 183, 2]], lent: [dado("vecina", "mi vecina", "my neighbor", 2000, "NIO", "2026-10-02", 1200)], persona: ["mi sobrina", "my niece"] });
P({ id: "P06", lente: "diseñadora freelance; app en inglés; dólares; suscripciones; tarjeta; fondo de emergencia; le prestó a Leo", lang: "en", cur: "USD", ini: "2026-10-01", inc: [["freelance", [10, 18], 1020, 55]],
  gas: [["renta", [1], 955, 0], ["despensa", [8], 262, 6], ["internet", [9], 56, 0], ["restaurante", [19], 71, 4], ["taxi", [22], 17, 2]], sus: [["Spotify", 3, 12], ["Adobe", 4, 60]], fondo: [["emergencia", "Emergencia", "Emergency", 12, 205, 10]],
  lent: [dado("leo", "Leo", "Leo", 310, "USD", "2026-11-20")], cards: [["Visa Capital One", "USD", 642]], persona: ["Leo", "Leo"] });
P({ id: "P07", lente: "dueño de pulpería; córdobas; gastos del negocio atados a su categoría; cosas sin categoría; préstamo del banco", cur: "NIO", ini: "2026-08-01", inc: [["ventas", [3, 10, 17, 23], 6040, 160]],
  neg: { es: "pulpería", en: "corner store", fuente: "ventas", gas: [["mercadería", "merchandise", [2, 16], 5120, 90], ["ayudante", "helper", [15], 2600, 0]] }, gas: [["despensa", [5], 2810, 30], ["luz", [10], 1105, 25], ["bolsas", [22], 243, 8]],
  loans: [loan("banco", "Banpro", "Banpro", "entity", 25000, "NIO", "2026-10-01", 15, 2510, "2026-11")], persona: ["Chepe", "Chepe"] });
P({ id: "P08", lente: "libro recién nacido el 10 de diciembre; córdobas", cur: "NIO", ini: "2026-12-10", inc: [["salario", [15], 12050, 10]],
  gas: [["despensa", [11, 23], 1530, 5], ["bus", [12], 352, 1], ["celular", [14], 301, 2], ["cine", [20], 497, 3]], persona: ["mi primo", "my cousin"] });
P({ id: "P09", lente: "conductor de Uber; app en inglés; dólares; el roommate devuelve su mitad de la renta", lang: "en", cur: "USD", ini: "2026-10-01", inc: [["uber", [5, 12, 19], 598, 9], ["propinas", [20], 88, 3]],
  gas: [["renta", [1], 1610, 0], ["gasolina", [6, 17], 141, 4], ["despensa", [8], 321, 5], ["seguro", [10], 181, 0], ["celular", [13], 45, 0], ["restaurante", [23], 23, 2]], roomie: [3, 805], sus: [["Hulu", 15, 8]], persona: ["Mike", "Mike"] });
P({ id: "P10", lente: "albañil; córdobas; pago semanal de la obra; le debe a su tío sin cuota", cur: "NIO", ini: "2026-11-02", inc: [["obra", [6, 13, 20], 3480, 25]],
  gas: [["despensa", [4, 16], 2210, 30], ["bus", [3], 610, 5], ["luz", [9], 425, 10], ["celular", [14], 152, 0], ["ropa", [21], 880, 15], ["pan", [23], 55, 2]], loans: [loan("tio", "mi tío", "my uncle", "person", 3100, "NIO", "2026-11-10")], persona: ["mi cuñado", "my brother-in-law"] });
P({ id: "P11", lente: "repostera; córdobas; ingredientes atados; remesa en dólares; cuota de la tienda ya pagada", cur: "NIO", ini: "2026-08-01", inc: [["ventas", [5, 12, 19], 2830, 140]], remDe: ["mi hermano", "my brother", 8, 90, "USD"],
  neg: { es: "repostería", en: "bakery", fuente: "ventas", gas: [["ingredientes", "ingredients", [4, 14], 1190, 40], ["empaques", "packaging", [6], 310, 10]] }, gas: [["renta", [1], 3510, 0], ["luz", [9], 905, 20], ["colegio", [10], 1215, 0], ["varios", [21], 175, 12]],
  loans: [loan("tienda", "la tienda", "the store", "entity", 14000, "NIO", "2026-07-20", 18, 1260)], persona: ["mi comadre", "my comadre"] });
P({ id: "P12", lente: "mesera; propinas; dólares; cuenta de banco; manda remesa a su abuela", cur: "USD", ini: "2026-09-01", inc: [["salario", [4, 18], 742, 11], ["propinas", [7, 14, 21], 206, 8]],
  gas: [["renta", [1], 855, 0], ["despensa", [6], 243, 5], ["bus", [8], 76, 1], ["medicinas", [16], 34, 3], ["cafe", [24], 5, 1]], remA: ["mi abuela", "my grandma", 10, 180, 5], cta: [["Bank of America", 1150, 95]], persona: ["Rosa", "Rosa"] });
P({ id: "P13", lente: "maestra; salario y clases; córdobas; cuota de la cooperativa del 26 sin pagar; plan escolar con clase", cur: "NIO", ini: "2026-08-01", inc: [["salario", [15], 14020, 30], ["clases", [9, 19], 910, 35]],
  gas: [["despensa", [3, 17], 2405, 20], ["agua", [7], 236, 3], ["internet", [8], 1010, 0], ["bus", [11], 520, 5], ["cine", [20], 340, 12]], fondo: [["viaje", "Viaje", "Trip", 16, 720, 15]], clase: ["Uniformes", "Colegiatura", 12, 640, 25],
  loans: [loan("coop", "la cooperativa", "the co-op", "entity", 18000, "NIO", "2026-07-26", 26, 1640)], persona: ["mi hermana", "my sister"] });
P({ id: "P14", lente: "repartidor de DoorDash; app en inglés; dólares; le debe a su tío sin cuota", lang: "en", cur: "USD", ini: "2026-09-14", inc: [["doordash", [6, 13, 20], 412, 13], ["propinas", [21], 134, 6]],
  gas: [["renta", [2], 705, 0], ["gasolina", [5, 16], 92, 3], ["celular", [9], 51, 0], ["despensa", [11], 204, 4], ["llantas", [18], 63, 5], ["varios", [22], 28, 3]], loans: [loan("tio", "mi tío", "my uncle", "person", 640, "USD", "2026-10-05")], persona: ["Tony", "Tony"] });
P({ id: "P15", lente: "agricultor; ventas de la cosecha sin gastos atados; córdobas; le prestó en dólares a su cuñado", cur: "NIO", ini: "2026-08-01", inc: [["ventas", [11, 22], 7150, 210]],
  gas: [["varios", [5, 13], 1825, 45], ["despensa", [6], 2940, 25], ["gasolina", [8], 1330, 20], ["medicinas", [19], 415, 15]], lent: [dado("cunado", "mi cuñado", "my brother-in-law", 120, "USD", "2026-10-15")], persona: ["mi compadre", "my compadre"] });
P({ id: "P16", lente: "trabaja remoto; salario en dólares en un libro de córdobas; internet en dólares; cuenta en Lafise", cur: "NIO", ini: "2026-08-01", rate: 367000, inc: [["salario", [1], 810, 5, "USD"], ["clases", [14], 1505, 30]],
  gas: [["renta", [2], 9020, 0], ["despensa", [6, 20], 2615, 35], ["internet", [7], 38, 1, "USD"], ["luz", [12], 1190, 25], ["restaurante", [21], 720, 18]], cta: [["Lafise", 15200, 1350]], persona: ["mi suegra", "my mother-in-law"] });
P({ id: "P17", lente: "peluquera; cortes y propinas; córdobas; fondo para una silla; debe a la distribuidora sin cuota", cur: "NIO", ini: "2026-09-21", inc: [["cortes", [4, 11, 18], 2140, 60], ["propinas", [20], 415, 12]],
  gas: [["renta", [1], 4015, 0], ["luz", [8], 735, 15], ["despensa", [10], 2060, 30], ["taxi", [15], 180, 6], ["pan", [24], 45, 3]], fondo: [["silla", "Silla nueva", "New chair", 13, 390, 10]], loans: [loan("distri", "la distribuidora", "the distributor", "entity", 4200, "NIO", "2026-11-03")], persona: ["mi tía", "my aunt"] });
P({ id: "P18", lente: "ama de casa; vive de la remesa en dólares; gasta en córdobas; dos categorías Transporte", cur: "NIO", ini: "2026-08-01", inc: [["ventas", [16], 1240, 55]], remDe: ["mi esposo", "my husband", 5, 320, "USD"],
  gas: [["despensa", [6, 21], 3320, 45], ["colegio", [7], 1820, 0], ["luz", [11], 820, 15], ["agua", [11], 214, 4], ["bus", [13], 455, 10], ["taxi", [19], 265, 15], ["medicinas", [22], 390, 20]], persona: ["mi mamá", "my mom"] });
P({ id: "P19", lente: "mecánico; taller con repuestos atados; córdobas; cuota del banco del 27 sin pagar; le deben", cur: "NIO", ini: "2026-08-10", inc: [["ventas", [6, 13, 20], 5330, 170]],
  neg: { es: "taller", en: "workshop", fuente: "ventas", gas: [["repuestos", "spare parts", [5, 15], 2160, 70], ["aprendiz", "apprentice", [14], 1900, 0]] }, gas: [["renta", [2], 4510, 0], ["despensa", [7], 3015, 20], ["gasolina", [12], 905, 25], ["cafe", [23], 84, 4]],
  loans: [loan("banco", "el banco", "the bank loan", "entity", 40000, "NIO", "2026-07-27", 27, 2870)], lent: [dado("chepe", "Chepe", "Chepe", 1700, "NIO", "2026-11-12")], persona: ["Chepe", "Chepe"] });
P({ id: "P20", lente: "cuidadora; app en inglés; dólares; manda remesa; le debe en córdobas a su tía; le prestó a Rosa con interés", lang: "en", cur: "USD", ini: "2026-08-01", inc: [["salario", [7, 21], 1115, 14]],
  gas: [["renta", [1], 905, 0], ["despensa", [5, 19], 171, 6], ["bus", [8], 88, 2], ["celular", [12], 40, 0], ["medicinas", [23], 27, 4]], remA: ["mi mamá", "my mom", 9, 240, 8], loans: [loan("tia", "mi tía", "my aunt", "person", 9000, "NIO", "2026-09-15")],
  lent: [dado("rosa", "Rosa", "Rosa", 500, "USD", "2026-09-25", 1000)], persona: ["Rosa", "Rosa"] });
P({ id: "P21", lente: "vigilante; salario del 15 y del 28 (el del 28 aún no llega); córdobas; le debe a una comadre", cur: "NIO", ini: "2026-08-01", inc: [["salario", [15, 28], 5405, 25]],
  gas: [["renta", [3], 2805, 0], ["despensa", [5, 18], 1610, 25], ["bus", [10], 560, 10], ["celular", [16], 205, 0], ["restaurante", [20], 275, 10]], loans: [loan("comadre", "mi comadre", "my comadre", "person", 1850, "NIO", "2026-10-20")], persona: ["mi hermano", "my brother"] });
P({ id: "P22", lente: "traductora freelance; app en inglés; ingresos en dólares y gastos también en córdobas; plan con clase; cuenta Wise", lang: "en", cur: "USD", ini: "2026-08-17", inc: [["freelance", [6, 20], 690, 25], ["clases", [13], 215, 10]],
  gas: [["renta", [1], 610, 0], ["despensa", [8], 5150, 60, "NIO"], ["internet", [9], 42, 0], ["vet", [18], 1320, 40, "NIO"], ["restaurante", [22], 58, 5]], clase: ["Uniforms", "Tuition", 11, 74, 4], cta: [["Wise", 1820, 130]], persona: ["Sofi", "Sofi"] });
P({ id: "P23", lente: "estudiante en EE.UU.; app en inglés; tutorías; roommate; sin deudas; fondo de viaje", lang: "en", cur: "USD", ini: "2026-09-01", inc: [["clases", [5, 12, 19], 162, 7], ["mesada", [2], 455, 5]],
  gas: [["renta", [1], 1010, 0], ["despensa", [7], 208, 4], ["cafe", [16, 23], 13, 1], ["cine", [18], 31, 2], ["ropa", [20], 66, 6]], roomie: [4, 505], sus: [["Spotify", 6, 6]], fondo: [["viaje", "Viaje", "Trip", 10, 76, 4]], persona: ["Sam", "Sam"] });
P({ id: "P24", lente: "vende ropa; córdobas; casi todo sin categoría; le debe en dólares al proveedor, sin cuota; tarjeta en córdobas", cur: "NIO", ini: "2026-08-01", inc: [["ventas", [4, 11, 18, 22], 3460, 95]],
  gas: [["varios", [3, 14], 4210, 80], ["despensa", [6], 2620, 25], ["taxi", [9], 340, 10], ["celular", [12], 410, 0], ["regalos", [21], 530, 30], ["bolsas", [23], 118, 6]], loans: [loan("prov", "el proveedor", "the supplier", "entity", 260, "USD", "2026-11-18")], cards: [["Tarjeta Lafise", "NIO", 3380]], persona: ["mi socia", "my partner"] });

/** El libro que lee el Asesor, armado con las formas de los libros anteriores. */
export function libroDe(p: Perfil): any {
  const s: any = createInitial(p.lang, "oscuro");
  s.settings = { ...s.settings, display: p.moneda, rateE4: p.rateE4 };
  const custom = (id: string, name: string, group: string, subs: [string, string][]) => ({ id, nameKey: "", customName: name, icon: "tag", hidden: false, order: 99, group, role: "custom", subs: subs.map(([sid, sn], i) => ({ id: sid, nameKey: "", customName: sn, icon: "tag", hidden: false, order: i })) });
  if (p.negocio) { const subs = [...new Map(p.H.filter((h) => h.cat === "x-negocio").map((h) => [h.sub!, h.c] as [string, string]))]; s.structure.categories.push(custom("x-negocio", cap(p.negocio[p.lang]), "variable", subs)); }
  const ah = s.structure.categories.find((c: any) => c.id === "f-ahorro");
  p.cuentas.forEach((c, i) => ah.subs.push({ id: "x.cta." + c.nombre.replace(/\W/g, ""), nameKey: "", customName: c.nombre, icon: "vault", hidden: false, order: 50 + i }));
  const months: any = {}, acc: Record<string, number> = {}, n: Record<string, number> = {};
  for (const h of p.H) n[h.k + h.m] = (n[h.k + h.m] ?? 0) + 1;
  [...p.H].sort((a, b) => fecha(a).localeCompare(fecha(b))).forEach((h, i) => {
    const id = `${p.id.toLowerCase()}-${i}`, dia = fecha(h), minor = Math.round(h.amt * 100);
    const saldo = h.op === "aparte" || h.op === "cuenta"; if (saldo) acc[h.k] = (acc[h.k] ?? 0) + minor;
    const fijo = (h.cat ?? "").startsWith("f-");
    const kind = h.op === "ingreso" || h.op === "devolucion" || h.op === "cobro" ? (["salario", "pension", "mesada"].includes(h.k) ? "income-fixed" : "income-variable") : h.sus ? "subscription" : fijo ? "expense-fixed" : "expense-variable";
    (months[h.m] ??= { lines: [] }).lines.push({
      id, seriesId: n[h.k + h.m]! > 1 ? id : `${p.id.toLowerCase()}-s-${h.k.replace(/\W+/g, "-")}`, monthKey: h.m, kind, concept: h.c, amountMinor: minor, currency: h.cur, active: true, note: "",
      categoryId: h.cat ?? "", subId: h.sub ?? "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
      balanceMinor: saldo ? acc[h.k] : null, balanceCurrency: h.cur, icon: h.op === "cuenta" ? "vault" : "", history: [{ id: id + "-c", date: dia, amountMinor: minor, currency: h.cur, note: "" }], bookedOn: dia,
      ...(h.op === "cuota" ? { loanId: h.ref } : {}), ...(h.op === "cobro" ? { lentId: h.ref } : {}), ...(h.op === "aparte" ? { fund: "aparte" } : {}),
      ...(h.clase ? { partRef: { envId: "plan-esc", partId: "p-col", subId: "s-clase" } } : {}),
    });
  });
  if (p.clase) s.envelopes = [{ id: "plan-esc", name: p.lang === "es" ? "Escuela" : "School", categoryId: "f-familia", totalMinor: 500000, currency: p.moneda, from: "2026-08-01", to: "2026-12-31", state: "live",
    parts: [{ id: "p-col", name: p.clase.padre, amountMinor: 500000, tie: { kind: "sub", categoryId: "f-familia", subId: "f.familia.colegiaturas" }, subs: [{ id: "s-clase", name: p.clase.nombre, amountMinor: 200000 }] }] }];
  return { ...s, months, people: [], remitPeople: [],
    loans: p.loans.map((x) => ({ id: x.id, lender: x[p.lang].replace(/^(la|el|the) /, (m) => (x.who === "entity" ? "" : m)), who: x.who, kind: "plain", amountMinor: x.amt * 100, currency: x.cur, aprBps: 0, takenOn: x.takenOn, dueDay: x.dueDay, book: "fixed", note: "" })),
    lent: p.lent.map((x) => ({ id: x.id, person: x[p.lang], kind: x.aprBps ? "interest" : "plain", amountMinor: x.amt * 100, currency: x.cur, aprBps: x.aprBps, startedOn: x.startedOn, dueOn: x.dueOn, note: "" })),
    cards: p.cards.map((x) => ({ id: x.id, name: x.name, issuer: "", mark: "", color: "#334455", art: "", network: "visa", last4: "0000", currency: x.cur, limitMinor: 1000000, dueDay: 21, aprBps: 2499, autopay: null, rewards: "",
      snaps: [{ on: "2026-12-01", at: "2026-12-01T12:00:00.000Z", balanceMinor: x.bal * 100, minMinor: 2500, statementMinor: x.bal * 100, src: "manual" }] })) };
}
