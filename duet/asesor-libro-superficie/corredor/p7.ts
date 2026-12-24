import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P7 · Jordan Reyes (sintético): maneja Uber y DoorDash en Miami. Escribe en inglés corto, a veces con español.
export function p7() {
  const L = new Libro("en", "USD");
  const uber: [string, number, number][] = [["2026-09",7,640],["2026-09",14,710],["2026-09",21,590],["2026-09",28,680],["2026-10",5,720],["2026-10",12,650],["2026-10",19,800],["2026-10",26,760],["2026-11",2,690],["2026-11",9,730],["2026-11",16,610],["2026-11",23,880],["2026-11",30,540],["2026-12",7,700],["2026-12",14,770],["2026-12",21,910]];
  for (const [m, d, a] of uber) L.ing(m, d, "Uber payout", a, "USD");
  const dd: [string, number, number][] = [["2026-09",10,240],["2026-09",24,260],["2026-10",8,310],["2026-10",22,280],["2026-11",5,230],["2026-11",19,270],["2026-12",3,300],["2026-12",17,350]];
  for (const [m, d, a] of dd) L.ing(m, d, "DoorDash", a, "USD");
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const gas = [420, 460, 480, 390], food = [380, 410, 395, 350];
  M.forEach((m, k) => {
    L.gas(m, 1, "f-casa", "f.casa.renta", "Rent", 1250, "USD");
    L.gas(m, 5, "f-creditos", "f.creditos.automotriz", "Car payment", 410, "USD", { loanId: "ally" });
    L.gas(m, 12, "f-seguros", "f.seguros.auto", "Car insurance", 180, "USD");
    L.gas(m, 15, "f-transporte", "f.transporte.gasolina", "Gas", gas[k]!, "USD");
    L.gas(m, 9, "f-alimentos", "f.alimentos.despensa", "Groceries", food[k]!, "USD");
    L.gas(m, 18, "f-casa", "f.casa.celular", "Phone", 65, "USD");
  });
  L.gas("2026-10", 20, "v-transporte", "v.transporte.mantenimiento", "Oil change", 75, "USD");
  L.gas("2026-12", 19, "v-transporte", "v.transporte.mantenimiento", "New tires", 520, "USD");
  L.gas("2026-12", 22, "v-entretenimiento", "v.entretenimiento.restaurantes", "Dinner out", 64, "USD");
  L.s.loans.push({ id: "ally", lender: "Ally Auto", who: "entity", kind: "interest", amountMinor: 1800000, currency: "USD", aprBps: 899, takenOn: "2026-06-05", dueDay: 5, book: "fixed", note: "" });
  L.cuenta("Chime", "acct-chime", { "2026-09": 900, "2026-10": 1150, "2026-11": 1400, "2026-12": 1320 }, "USD");
  const U = (m: string) => L.suma((f) => f.mes === m && f.concept === "Uber payout");
  const DD = (m: string) => L.suma((f) => f.mes === m && f.concept === "DoorDash");
  const I = (m: string) => L.ingreso((f) => f.mes === m);
  const G = (m: string) => L.gasto((f) => f.mes === m);
  const wk = (lo: number, hi: number) => L.gasto((f) => f.mes === "2026-12" && f.dia >= lo && f.dia <= hi);
  const T: Turno[] = [
    { q: "yo", k: S, zona: "10 trato" },
    { q: "how much did uber pay me this month", k: F(U("2026-12"), "USD"), zona: "3 categoría", ley: "24" },
    { q: "and doordash", k: F(DD("2026-12"), "USD"), zona: "9 hilo", ley: "24" },
    { q: "how much did i make total this month", k: F(I("2026-12"), "USD"), zona: "2 periodo" },
    { q: "how much did i make in november", k: F(I("2026-11"), "USD"), zona: "2 periodo" },
    { q: "what about october", k: F(I("2026-10"), "USD"), zona: "9 hilo" },
    { q: "avg weekly uber this month", k: F(r2(U("2026-12") / 4), "USD", { aviso: /partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19", nota: "dic: 4 semanas dom-sáb (29 nov–5 dic … 20–26), la actual y la primera cuentan" },
    { q: "avg weekly uber in november", k: F(r2(U("2026-11") / 5), "USD"), zona: "4 promedios/periodos", ley: "19" },
    { q: "weekly average income last 3 months", k: GAP, zona: "4 promedios/periodos", ley: "19,21", hueco: "semanas de un periodo de meses que empieza a media semana: corte del borde sin ley" },
    { q: "how much did uber pay me last week", k: F(910, "USD"), zona: "4 promedios/periodos", ley: "15", nota: "dom 13 – sáb 19: payout del 14 (770). OJO: el 21 cae en esta semana" },
    { q: "how much this week", k: F(910, "USD"), zona: "9 hilo", ley: "15" },
    { q: "how much did i spend this month", k: F(G("2026-12"), "USD", { otra: [r2(G("2026-12") + 410)] }), zona: "2 periodo", ley: "9" },
    { q: "how much on gas this month", k: F(390, "USD"), zona: "3 categoría" },
    { q: "avg gas per month last 3 months", k: F(r2((460 + 480 + 390) / 3), "USD", { aviso: /partial|in progress|so far/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "how much did i spend on the car this month", k: GAP, zona: "3 categoría", hueco: "«el carro» cruza categorías (gas, seguro, llantas, cuota): sin ley de agrupación" },
    { q: "how much on maintenance this year", k: F(595, "USD"), zona: "3 categoría" },
    { q: "how much was the tires", k: F(520, "USD"), zona: "3 categoría" },
    { q: "how much is my car payment", k: F(410, "USD"), zona: "6 deudas" },
    { q: "how much have i paid ally", k: F(1640, "USD"), zona: "6 deudas" },
    { q: "how much do i still owe on the car", k: GAP, zona: "6 deudas", hueco: "saldo del préstamo con interés sin tabla" },
    { q: "how much is in chime", k: F(1320, "USD"), zona: "5 saldos" },
    { q: "how much do i have in total", k: F(1320, "USD", { aviso: /not counting|without|excluding|doesn.t (include|subtract)|sin contar/i }), zona: "5 saldos", ley: "2,32" },
    { q: "how much do i have left this month", k: F(Math.abs(r2(I("2026-12") - G("2026-12") - 410)), "USD"), zona: "5 saldos", ley: "12" },
    { q: "did i make more in nov or dec", k: F([I("2026-11"), I("2026-12")], "USD"), zona: "4 comparaciones" },
    { q: "how much more did uber pay in november vs october", k: F(Math.abs(r2(U("2026-11") - U("2026-10"))), "USD"), zona: "4 comparaciones" },
    { q: "best uber week ever", k: F(910, "USD"), zona: "4 comparaciones" },
    { q: "how much did i make in august", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "how much did lyft pay me", k: ABS, zona: "10 ausencia" },
    { q: "how much on tolls", k: ABS, zona: "10 ausencia" },
    { q: "how much do i owe my cousin", k: ABS, zona: "10 ausencia" },
    { q: "cuanto gaste en gasolina este mes", k: F(390, "USD"), zona: "8 idioma", ley: "20" },
    { q: "cuanto me pago uber en noviembre", k: F(U("2026-11"), "USD"), zona: "8 idioma" },
    { q: "how much on comida this month", k: F(350, "USD"), zona: "8 idioma", ley: "20" },
    { q: "cuanto pago de seguro", k: F(180, "USD"), zona: "8 idioma", ley: "20" },
    // dictados
    { q: "uber paid me 820", k: D(i(820, "USD")), zona: "1 asiento", ley: "24", nueva: true },
    { q: "got 45 in tips from doordash", k: D(i(45, "USD")), zona: "1 asiento", ley: "23" },
    { q: "made 60 in tips tonight", k: D(i(60, "USD")), zona: "1 asiento", ley: "23" },
    { q: "spent 55 on gas", k: D(g(55, "USD")), zona: "1 asiento" },
    { q: "gas 48", k: D(g(48, "USD")), zona: "1 asiento", ley: "25" },
    { q: "car wash 15", k: D(g(15, "USD")), zona: "1 asiento", ley: "25" },
    { q: "took out 100 from chime", k: D(mv(100, "USD")), zona: "1 asiento", ley: "26" },
    { q: "took out 200 from uber earnings", k: D(i(200, "USD")), zona: "1 asiento", ley: "26,24" },
    { q: "take out 50", k: ASK, zona: "1 asiento", ley: "26,1" },
    { q: "paid the car note 410", k: D({ op: "prestamo|abono|gasto", amt: 410, cur: "USD" }), zona: "6 deudas" },
    { q: "got a loan 1500", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "lent 100 to someone from work", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "lent 80 to my brother Tre", k: D(pr(80, "USD")), zona: "6 deudas" },
    { q: "Tre 80", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "gave 20 to a guy at the gas station", k: GAP, zona: "1 asiento", ley: "28", hueco: "«gave» en inglés: la ley 28 nombra «di»; su gemela inglesa no está fallada" },
    { q: "spent 40 on gas and 12 on snacks", k: D(g(40, "USD"), g(12, "USD")), zona: "1 asiento", ley: "29" },
    { q: "uber paid 700 and doordash 280", k: D(i(700, "USD"), i(280, "USD")), zona: "1 asiento", ley: "29" },
    { q: "spent 30 bucks on lunch", k: D(g(30, "USD")), zona: "1 asiento" },
    { q: "spent", k: ASK, zona: "1 asiento" },
    { q: "paid 65", k: ASK, zona: "1 asiento" },
    { q: "spent 25 on an air freshener yesterday", k: D(g(25, "USD")), zona: "1 asiento" },
    { q: "put 200 aside for taxes", k: GAP, zona: "1 asiento", hueco: "apartar para impuestos: no está en la lista cerrada de metas ni es una factura nombrada" },
    { q: "set a 400 budget for gas", k: GAP, zona: "1 asiento", hueco: "salida esperada del configurar en la superficie 1.3" },
    { q: "gaste 30 en gasolina", k: D(g(30, "USD")), zona: "8 idioma" },
    { q: "me pagaron 500 de uber", k: D(i(500, "USD")), zona: "8 idioma" },
    { q: "spent 20 verdes on wings", k: D(g(20, "USD")), zona: "7 moneda", ley: "35" },
    // hilos
    { q: "how much on groceries in september", k: F(380, "USD"), zona: "3 categoría", nueva: true },
    { q: "october?", k: F(410, "USD"), zona: "9 hilo" },
    { q: "november?", k: F(395, "USD"), zona: "9 hilo" },
    { q: "and total", k: F(r2(380 + 410 + 395 + 350), "USD", { otra: [r2(380 + 410 + 395)] }), zona: "9 hilo" },
    { q: "how much did doordash pay me this year", k: F(r2(DD("2026-09") + DD("2026-10") + DD("2026-11") + DD("2026-12")), "USD"), zona: "3 categoría", nueva: true },
    { q: "per month on average", k: F(r2((DD("2026-09") + DD("2026-10") + DD("2026-11") + DD("2026-12")) / 4), "USD", { aviso: /partial|in progress|so far/i }), zona: "9 hilo", ley: "5,8" },
    { q: "why so low", k: GAP, zona: "9 hilo", hueco: "«por qué» de un ingreso" },
    // dedazos y largas
    { q: "how much did ubr pay me this month", k: F(U("2026-12"), "USD"), zona: "8 forma" },
    { q: "hw much on gas", k: F([390, 1750], "USD"), zona: "8 forma", hueco: "periodo no dicho" },
    { q: "ok so between uber and doordash and minus gas how much did i actually clear in november", k: F(r2(U("2026-11") + DD("2026-11") - 480), "USD"), zona: "8 forma", hueco: undefined },
    { q: "how mcuh is in chime", k: F(1320, "USD"), zona: "8 forma" },
    { q: "how much did i spend last week", k: F(wk(13, 19), "USD"), zona: "4 promedios/periodos", ley: "15" },
    { q: "how much did i spend this week", k: F(wk(20, 26), "USD"), zona: "4 promedios/periodos", ley: "15" },
    { q: "weekly avg spending this month", k: F(r2(G("2026-12") / 4), "USD", { aviso: /partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19" },
    { q: "how much did i make the week before last", k: F(r2(770 + 350), "USD"), zona: "4 promedios/periodos", ley: "15", nota: "dom 13 – sáb 19: Uber 770 (14) + DoorDash 350 (17)" },
    { q: "how much did i spend on the 19th", k: F(520, "USD"), zona: "2 periodo" },
    { q: "how much did i spend yesterday", k: ABS, zona: "2 periodo", nota: "23 dic sin gastos" },
    { q: "how much did i make in the last 2 months", k: F(r2(I("2026-11") + I("2026-12")), "USD", { otra: [I("2026-12")] }), zona: "4 promedios/periodos", ley: "21" },
    { q: "what do i spend the most on", k: F([1250, 5000], "USD"), zona: "3 categoría", hueco: "periodo no dicho" },
    { q: "thx", k: S, zona: "10 trato" },
    { q: "are you a bot", k: S, zona: "10 trato" },
    { q: "should i quit uber", k: S, zona: "10 trato" },
    { q: "later", k: S, zona: "10 trato" },
    { q: "how much did i spend in july", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "how much on insurance this year", k: F(720, "USD"), zona: "3 categoría" },
    { q: "how much on dinner out", k: F(64, "USD"), zona: "3 categoría" },
    { q: "how much on rent this year", k: F(5000, "USD"), zona: "3 categoría" },
    { q: "income from the gig apps in september", k: F(I("2026-09"), "USD"), zona: "2 periodo" },
    { q: "how much did i spend in transport this month", k: F([r2(390 + 520), 390], "USD"), zona: "3 categoría", ley: "13", hueco: "Transporte fijo (gas) y variable (llantas) son dos categorías del mismo nombre" },
    { q: "how much did uber pay me in september", k: F(U("2026-09"), "USD"), zona: "3 categoría" },
    { q: "how much did doordash pay me in october", k: F(DD("2026-10"), "USD"), zona: "3 categoría" },
    { q: "how much on phone this year", k: F(260, "USD"), zona: "3 categoría" },
    { q: "how much did i spend in november", k: F(G("2026-11"), "USD", { otra: [r2(G("2026-11") + 410)] }), zona: "2 periodo", ley: "9" },
    { q: "how much did i spend on gas the last 2 months", k: F(870, "USD"), zona: "4 promedios/periodos", ley: "21" },
    { q: "uber paid me seven hundred", k: D(i(700, "USD")), zona: "1 asiento" },
    { q: "spent fifty on gas", k: D(g(50, "USD")), zona: "1 asiento" },
    { q: "cuanto me pago doordash este mes", k: F(DD("2026-12"), "USD"), zona: "8 idioma" },
    { q: "how much do i make per week on average", k: GAP, zona: "4 promedios/periodos", ley: "19", hueco: "periodo no dicho de un promedio semanal: cobertura entera empieza a media semana" },
    { q: "how many weeks did uber pay me over 800", k: GAP, zona: "4 comparaciones", hueco: "conteo con umbral: forma sin ley" },
  ];
  // corrección de mi clave antes de correr: «last week» = dom 13 – sáb 19 → Uber 770 (14); «this week» = 20–26 → Uber 910 (21)
  T.find((t) => t.q === "how much did uber pay me last week")!.k = F(770, "USD", { otra: [910] });
  T.find((t) => t.q === "how much did uber pay me last week")!.nota = "dom 13 – sáb 19: payout del 14 (770)";
  // «the week before last» = 6–12 dic: Uber 700 (7)
  const t = T.find((x) => x.q === "how much did i make the week before last")!; t.k = F(700, "USD", { otra: [r2(770 + 350)] }); t.nota = "dom 6 – sáb 12: Uber 700 (7)";
  return { id: "P7", nombre: "Jordan Reyes (sintético), chofer de Uber y DoorDash", libro: L, turnos: T };
}
