/* LIBRO 3 — LA CASA DE DOÑA MARISOL (sintético, 2026-12-24).
 * Una señora pensionada en Nicaragua, libro en córdobas con algunas
 * líneas en dólares. Vive de su pensión, vende rosquillas los sábados,
 * da clases de costura y recibe la remesa de su hijo desde Costa Rica.
 * Ángulos: dos monedas en un mismo libro, remesa RECIBIDA, una tarjeta
 * (comprar con ella ≠ pagarla), préstamo de una cooperativa (entidad) y
 * de una comadre (persona), lo que le prestó a su sobrino, retiros del
 * banco (movimiento), bolsillo renombrado «Navidad» que se vacía en
 * diciembre, un mes sin ventas (octubre, se enfermó), líneas sin
 * categoría (insumos, ofrenda, tela). Hoy = 2026-12-24.
 * Ninguna persona ni caso real. */
import type { Hecho, Libro } from "../lib/hechos.ts";

const H: Hecho[] = [];
let n = 0;
const h = (d: string, op: Hecho["op"], m: number, c: string, o: Partial<Hecho> = {}) => H.push({ id: `h${++n}`, d, op, m, cur: "NIO", c, ...o });
const usd = { cur: "USD" as const };

// — Lo que entra —
for (const mes of ["08", "09", "10", "11", "12"]) h(`2026-${mes}-01`, "ingreso", 6200, "Pensión INSS", { fuente: "pension", cuenta: "acct-banpro", fijo: true });
for (const [d, m] of [["2026-08-06", 150], ["2026-09-05", 150], ["2026-10-07", 150], ["2026-11-06", 150], ["2026-12-05", 250]] as const)
  h(d, "ingreso", m, "Remesa de Ernesto", { ...usd, fuente: "remesa", persona: "Ernesto", cuenta: "acct-banpro" });
for (const [d, m] of [["2026-08-09", 640], ["2026-08-16", 580], ["2026-08-30", 720], ["2026-09-13", 600], ["2026-09-27", 650], ["2026-11-08", 700], ["2026-11-22", 820], ["2026-11-29", 760], ["2026-12-06", 900], ["2026-12-13", 1100], ["2026-12-20", 1250]] as const)
  h(d, "ingreso", m, "Venta de rosquillas", { fuente: "ventas" });
for (const [d, m] of [["2026-08-20", 1200], ["2026-09-18", 1200], ["2026-10-16", 1200], ["2026-11-20", 1500]] as const)
  h(d, "ingreso", m, "Clases de costura", { fuente: "clases" });

// — Préstamos —
h("2026-09-05", "meprestan", 10000, "Cooperativa San José", { persona: "Cooperativa San José", quien: "entity", prestamo: "coop" });
for (const d of ["2026-10-05", "2026-11-05", "2026-12-05"]) h(d, "pagoprest", 1250, "Cuota cooperativa", { prestamo: "coop" });
h("2026-11-10", "meprestan", 2000, "Lupe", { persona: "Lupe", quien: "person", prestamo: "lupe" });
h("2026-12-09", "pagoprest", 500, "Abono a Lupe", { prestamo: "lupe" });
h("2026-10-20", "presto", 1500, "Kevin", { persona: "Kevin", prestamo: "kevin" });
h("2026-12-02", "cobro", 600, "Kevin me devolvió", { prestamo: "kevin" });

// — Movimientos entre lo suyo —
for (const [d, m] of [["2026-08-02", 3000], ["2026-09-02", 3000], ["2026-10-03", 2500], ["2026-11-03", 3000], ["2026-12-02", 3500]] as const)
  h(d, "mover", m, "Retiro Banpro", { cuenta: "acct-banpro" });
for (const [d, m] of [["2026-08-28", 500], ["2026-09-28", 500], ["2026-11-28", 800]] as const)
  h(d, "mover", m, "Ahorro emergencia", { cuenta: "acct-banpro", hacia: "f.ahorro.emergencia" });
for (const d of ["2026-08-15", "2026-09-15", "2026-10-15", "2026-11-15"]) h(d, "mover", 300, "Ahorro Navidad", { cuenta: "acct-banpro", hacia: "f.ahorro.meta" });
h("2026-12-18", "mover", 1000, "Saqué de Navidad", { cuenta: "f.ahorro.meta", hacia: "acct-banpro" });

// — Lo que sale —
for (const [d, m] of [["2026-08-12", 780], ["2026-09-11", 845], ["2026-10-13", 910], ["2026-11-12", 820], ["2026-12-11", 870]] as const) h(d, "gasto", m, "Luz", { cat: "f-casa/f.casa.servicios" });
for (const [d, m] of [["2026-08-12", 210], ["2026-09-11", 230], ["2026-10-13", 225], ["2026-11-12", 240], ["2026-12-11", 235]] as const) h(d, "gasto", m, "Agua", { cat: "f-casa/f.casa.agua" });
for (const mes of ["08", "09", "10", "11", "12"]) h(`2026-${mes}-08`, "gasto", 950, "Internet Claro", { cat: "f-casa/f.casa.internet", fijo: true, cuenta: "acct-banpro" });
for (const [d, m] of [["2026-08-04", 1320], ["2026-08-18", 1150], ["2026-09-01", 1400], ["2026-09-15", 1080], ["2026-09-29", 960], ["2026-10-06", 1250], ["2026-10-20", 1100], ["2026-11-03", 1380], ["2026-11-17", 1210], ["2026-12-01", 1450], ["2026-12-15", 1600]] as const)
  h(d, "gasto", m, "Mercado", { cat: "f-alimentos/f.alimentos.despensa" });
h("2026-10-25", "gasto", 1980, "Super La Colonia", { cat: "f-alimentos/f.alimentos.despensa", tarjeta: "card-visa" });
h("2026-12-19", "gasto", 2450, "Super La Colonia", { cat: "f-alimentos/f.alimentos.despensa", tarjeta: "card-visa" });
for (const [d, m] of [["2026-08-08", 480], ["2026-09-12", 420], ["2026-11-07", 510], ["2026-11-21", 460], ["2026-12-05", 620], ["2026-12-12", 700]] as const) h(d, "gasto", m, "Harina y manteca");
for (const d of ["2026-08-31", "2026-09-27", "2026-10-25", "2026-11-29", "2026-12-20"]) h(d, "gasto", 200, "Ofrenda iglesia");
h("2026-11-14", "gasto", 640, "Tela para las clases", { tarjeta: "card-visa" });
for (const [d, m] of [["2026-08-22", 340], ["2026-10-02", 1280], ["2026-10-09", 860], ["2026-11-25", 290], ["2026-12-10", 315]] as const) h(d, "gasto", m, "Farmacia", { cat: "v-personales/v.personales.salud" });
h("2026-10-14", "gasto", 18, "Medicina para la presión", { ...usd, cat: "v-personales/v.personales.salud" });
for (const [d, m] of [["2026-08-22", 120], ["2026-10-02", 150], ["2026-10-09", 150], ["2026-11-25", 100], ["2026-12-10", 100]] as const) h(d, "gasto", m, "Taxi", { cat: "v-transporte/v.transporte.taxi" });
for (const [d, m] of [["2026-08-05", 45], ["2026-08-12", 60], ["2026-08-26", 55], ["2026-09-09", 50], ["2026-09-23", 65], ["2026-11-04", 40], ["2026-11-18", 70], ["2026-12-02", 55], ["2026-12-16", 60]] as const) h(d, "gasto", m, "Café y pan", { cat: "v-hormiga/v.hormiga.cafe" });
h("2026-09-19", "gasto", 45, "Repuesto de la máquina de coser", { ...usd, cat: "v-casa/v.casa.reparaciones", tarjeta: "card-visa" });
h("2026-11-02", "gasto", 850, "Regalo de Valeria", { cat: "v-viajes/v.viajes.regalos", persona: "Valeria" });
for (const d of ["2026-08-21", "2026-09-21", "2026-10-21", "2026-11-21", "2026-12-21"]) h(d, "gasto", 7.99, "Netflix", { ...usd, cat: "v-entretenimiento/v.entretenimiento.tv", tarjeta: "card-visa" });
for (const [d, m] of [["2026-08-10", 620], ["2026-09-24", 640], ["2026-11-09", 650], ["2026-12-14", 660]] as const) h(d, "gasto", m, "Gas butano", { cat: "f-casa/f.casa.gas" });
for (const [d, m] of [["2026-09-25", 1500], ["2026-10-24", 2000], ["2026-11-24", 1800], ["2026-12-22", 3000]] as const) h(d, "abono", m, "Abono", { tarjeta: "card-visa" });

export const LIBRO: Libro = {
  nombre: "Libro 3 — La casa de Doña Marisol",
  lang: "es", display: "NIO", rateE4: 366243, hoy: "2026-12-24", inicio: "2026-08-01",
  cuentas: [{ id: "acct-banpro", nombre: "Banpro", tipo: "checking" }, { id: "acct-lafise", nombre: "Lafise ahorro", tipo: "savings" }],
  bolsillos: [{ sub: "f.ahorro.emergencia", nombre: "Emergencia" }, { sub: "f.ahorro.meta", nombre: "Navidad" }],
  tarjetas: [{ id: "card-visa", nombre: "Visa Banpro", banco: "Banpro", cur: "NIO", limite: 25000, cortes: [{ on: "2026-08-01", saldo: 3200 }, { on: "2026-11-30", saldo: 4850 }, { on: "2026-12-21", saldo: 6120 }] }],
  personas: [{ id: "p-ernesto", nombre: "Ernesto", parentesco: "hijo" }, { id: "p-valeria", nombre: "Valeria" }, { id: "p-kevin", nombre: "Kevin", parentesco: "sobrino" }, { id: "p-lupe", nombre: "Lupe" }],
  hechos: H,
};
