/* LIBRO 4 — DANNY, CHOFER EN HOUSTON (sintético, 2026-12-24).
 * Escrito después de medir el libro 3: lo digo en el reporte, porque
 * hereda mis puntos ciegos. Busqué ángulos que el 3 no tocó y dejé fuera
 * los que el 3 ya mostró rotos (retiro de bolsillo, remesa recibida,
 * compras atadas a tarjeta), para no contar dos veces lo mismo.
 * Ángulos: libro en dólares e inglés; empieza a MITAD de mes (20 de julio);
 * ingreso semanal de plataforma con un mes en cero (octubre, el carro en
 * el taller); propinas en efectivo; trabajo de mudanzas los fines de
 * semana; renta que se parte con el compañero (él le devuelve su mitad);
 * remesa ENVIADA a la mamá en León; préstamo de una financiera (entidad) y
 * del tío (persona); lo que le prestó a un amigo; transferencias a su
 * propia cuenta de ahorro (Ally); gastos sin categoría. Hoy = 2026-12-24.
 * Ninguna persona ni caso real. */
import type { Hecho, Libro } from "../lib/hechos.ts";

const H: Hecho[] = [];
let n = 0;
const h = (d: string, op: Hecho["op"], m: number, c: string, o: Partial<Hecho> = {}) => H.push({ id: `h${++n}`, d, op, m, cur: "USD", c, ...o });

// — Lo que entra —
const payouts: [string, number][] = [
  ["2026-07-24", 412.5], ["2026-07-31", 538.2],
  ["2026-08-07", 601.75], ["2026-08-14", 575.4], ["2026-08-21", 640.1], ["2026-08-28", 590.0],
  ["2026-09-04", 612.3], ["2026-09-11", 655.8], ["2026-09-18", 598.45], ["2026-09-25", 630.0],
  // octubre: el carro en el taller, ningún pago de plataforma
  ["2026-11-06", 540.25], ["2026-11-13", 610.0], ["2026-11-20", 588.9], ["2026-11-27", 702.35],
  ["2026-12-04", 655.0], ["2026-12-11", 690.4], ["2026-12-18", 745.6],
];
for (const [d, m] of payouts) h(d, "ingreso", m, "DriveNow payout", { fuente: "plataforma", cuenta: "acct-chase" });
for (const [d, m] of [["2026-07-26", 38], ["2026-08-09", 52], ["2026-08-23", 47], ["2026-09-06", 61], ["2026-09-20", 44], ["2026-11-08", 58], ["2026-11-22", 73], ["2026-12-06", 66], ["2026-12-20", 91]] as const)
  h(d, "ingreso", m, "Cash tips", { fuente: "propinas" });
for (const [d, m] of [["2026-08-16", 180], ["2026-09-27", 220], ["2026-10-11", 300], ["2026-10-18", 260], ["2026-10-25", 280], ["2026-12-13", 200]] as const)
  h(d, "ingreso", m, "Moving help", { fuente: "freelance" });
for (const mes of ["08", "09", "10", "11", "12"]) h(`2026-${mes}-02`, "ingreso", 700, "Marco rent share", { fuente: "reembolso", persona: "Marco" });

// — Préstamos —
h("2026-08-10", "meprestan", 2000, "OneMain", { persona: "OneMain", quien: "entity", prestamo: "onemain" });
for (const d of ["2026-09-10", "2026-10-10", "2026-11-10", "2026-12-10"]) h(d, "pagoprest", 180, "OneMain payment", { prestamo: "onemain" });
h("2026-10-02", "meprestan", 800, "Tío Rafa", { persona: "Tío Rafa", quien: "person", prestamo: "rafa" });
h("2026-11-15", "pagoprest", 200, "Paid back Tío Rafa", { prestamo: "rafa" });
h("2026-12-15", "pagoprest", 200, "Paid back Tío Rafa", { prestamo: "rafa" });
h("2026-09-12", "presto", 250, "Jaylen", { persona: "Jaylen", prestamo: "jaylen" });
h("2026-10-30", "cobro", 100, "Jaylen paid me back", { prestamo: "jaylen" });

// — Lo suyo de un sitio a otro —
for (const [d, m] of [["2026-08-05", 150], ["2026-09-05", 150], ["2026-11-05", 200], ["2026-12-05", 250]] as const) h(d, "mover", m, "Transfer to Ally", { cuenta: "acct-chase", hacia: "acct-ally" });
for (const d of ["2026-08-30", "2026-09-30", "2026-11-30"]) h(d, "mover", 100, "Emergency fund", { cuenta: "acct-chase", hacia: "f.ahorro.emergencia" });
for (const [d, m] of [["2026-08-01", 200], ["2026-09-19", 100], ["2026-10-14", 300], ["2026-12-22", 200]] as const) h(d, "mover", m, "ATM withdrawal", { cuenta: "acct-chase" });

// — Lo que sale —
for (const mes of ["08", "09", "10", "11", "12"]) h(`2026-${mes}-01`, "gasto", 1400, "Rent", { cat: "f-casa/f.casa.renta", fijo: true, cuenta: "acct-chase" });
for (const mes of ["08", "09", "10", "11", "12"]) h(`2026-${mes}-15`, "gasto", 165, "Progressive car insurance", { cat: "f-seguros/f.seguros.auto", fijo: true, cuenta: "acct-chase" });
// Corrección de planta tras la corrida 1: diciembre quedaba fechado el 28, después de hoy (24).
// Un hecho futuro no es planta honesta: el recibo de diciembre aún no se paga.
for (const mes of ["07", "08", "09", "10", "11"]) h(`2026-${mes}-28`, "gasto", 55, "T-Mobile", { cat: "f-casa/f.casa.celular", fijo: true, cuenta: "acct-chase" });
for (const [d, m] of [["2026-08-03", 150], ["2026-09-03", 150], ["2026-10-03", 150], ["2026-11-03", 150], ["2026-12-03", 150], ["2026-12-19", 100]] as const)
  h(d, "gasto", m, "Remittance to Mom", { cat: "f-remesas/f.remesas.envios", persona: "Mom" });
const gas: [string, number][] = [["2026-07-22", 48.1], ["2026-07-29", 52.3], ["2026-08-05", 55.0], ["2026-08-12", 49.75], ["2026-08-19", 58.2], ["2026-08-26", 51.4], ["2026-09-02", 53.9], ["2026-09-09", 57.15], ["2026-09-16", 50.6], ["2026-09-23", 54.0], ["2026-10-20", 22.5], ["2026-11-04", 56.8], ["2026-11-11", 59.3], ["2026-11-18", 52.25], ["2026-11-25", 61.0], ["2026-12-02", 58.4], ["2026-12-09", 60.15], ["2026-12-16", 63.7]];
for (const [d, m] of gas) h(d, "gasto", m, "Shell gas", { cat: "f-transporte/f.transporte.gasolina" });
for (const [d, m, c] of [["2026-08-14", 65, "Oil change"], ["2026-10-06", 420, "Brake job"], ["2026-10-09", 185, "Alternator"], ["2026-11-20", 380, "New tires"]] as const)
  h(d, "gasto", m, c, { cat: "v-transporte/v.transporte.mantenimiento" });
const heb: [string, number][] = [["2026-07-25", 86.4], ["2026-08-08", 92.1], ["2026-08-22", 78.65], ["2026-09-05", 101.3], ["2026-09-19", 88.0], ["2026-10-03", 64.2], ["2026-10-17", 59.9], ["2026-10-31", 71.45], ["2026-11-14", 95.0], ["2026-11-28", 112.8], ["2026-12-12", 104.35]];
for (const [d, m] of heb) h(d, "gasto", m, "H-E-B", { cat: "f-alimentos/f.alimentos.despensa" });
for (const [d, m, c] of [["2026-07-27", 14.5, "Whataburger"], ["2026-08-17", 23.8, "Whataburger"], ["2026-08-29", 41.0, "Pappasito's"], ["2026-09-14", 18.25, "Whataburger"], ["2026-11-09", 27.6, "Taco Cabana"], ["2026-11-26", 64.3, "Pappasito's"], ["2026-12-14", 19.9, "Whataburger"], ["2026-12-21", 33.15, "Taco Cabana"]] as const)
  h(d, "gasto", m, c, { cat: "v-entretenimiento/v.entretenimiento.restaurantes" });
for (const [d, m] of [["2026-08-13", 12], ["2026-09-24", 12], ["2026-11-19", 15], ["2026-12-17", 15]] as const) h(d, "gasto", m, "Car wash");
for (const [d, m, c] of [["2026-09-08", 40, "Venmo to Chris"], ["2026-11-02", 75, "Parking ticket"], ["2026-12-08", 25, "Venmo to Chris"]] as const) h(d, "gasto", m, c);
for (const mes of ["08", "09", "10", "11", "12"]) h(`2026-${mes}-11`, "gasto", 11.99, "Spotify", { cat: "v-entretenimiento/v.entretenimiento.tv" });
for (const [d, m] of [["2026-08-20", 8], ["2026-09-17", 12], ["2026-11-24", 10], ["2026-12-23", 14]] as const) h(d, "gasto", m, "Airport parking", { cat: "v-transporte/v.transporte.estacionamiento" });
for (const [d, m] of [["2026-09-25", 300], ["2026-10-25", 450], ["2026-11-25", 350], ["2026-12-20", 500]] as const) h(d, "abono", m, "Payment", { tarjeta: "card-discover" });

export const LIBRO: Libro = {
  nombre: "Libro 4 — Danny, chofer en Houston",
  lang: "en", display: "USD", rateE4: 366243, hoy: "2026-12-24", inicio: "2026-07-20",
  cuentas: [{ id: "acct-chase", nombre: "Chase checking", tipo: "checking" }, { id: "acct-ally", nombre: "Ally savings", tipo: "savings" }],
  bolsillos: [{ sub: "f.ahorro.emergencia", nombre: "Emergency" }],
  tarjetas: [{ id: "card-discover", nombre: "Discover it", banco: "Discover", cur: "USD", limite: 4000, cortes: [{ on: "2026-08-01", saldo: 1250 }, { on: "2026-11-30", saldo: 1880 }] }],
  personas: [{ id: "p-marco", nombre: "Marco" }, { id: "p-rafa", nombre: "Tío Rafa" }, { id: "p-jaylen", nombre: "Jaylen" }, { id: "p-mom", nombre: "Mom", parentesco: "madre" }],
  remesaPersonas: [{ id: "r-mom", nombre: "Mom" }],
  hechos: H,
};
