import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P2 · Wilber Castellón (sintético): obrero de construcción en Houston, manda remesas. Mezcla inglés y español.
export function p2() {
  const L = new Libro("es", "USD");
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const pagos: [string, number][] = [["2026-09",5],["2026-09",19],["2026-10",3],["2026-10",17],["2026-10",31],["2026-11",14],["2026-11",28],["2026-12",12],["2026-12",23]];
  for (const [m, d] of pagos) L.ingFijo(m, d, "Sueldo construcción", 1400, "USD");
  L.ing("2026-10", 12, "Trabajitos", 300, "USD"); L.ing("2026-12", 7, "Trabajitos", 250, "USD");
  const comida = [320, 350, 340, 410], gas = [160, 170, 150, 180];
  M.forEach((m, k) => {
    L.gas(m, 1, "f-casa", "f.casa.renta", "Renta", 950, "USD");
    L.gas(m, 6, "f-remesas", "f.remesas.envios", "Remesa a mamá", 300, "USD", { to: "rp-mama" });
    L.gas(m, 9, "f-alimentos", "f.alimentos.despensa", "Comida", comida[k]!, "USD");
    L.gas(m, 15, "f-casa", "f.casa.celular", "Phone", 55, "USD");
    L.gas(m, 18, "f-transporte", "f.transporte.gasolina", "Gas", gas[k]!, "USD");
  });
  L.gas("2026-12", 20, "f-remesas", "f.remesas.envios", "Remesa navidad", 200, "USD", { to: "rp-mama" });
  L.gas("2026-10", 21, "v-entretenimiento", "v.entretenimiento.restaurantes", "Restaurante", 60, "USD");
  L.gas("2026-11", 21, "v-entretenimiento", "v.entretenimiento.restaurantes", "Restaurante", 85, "USD");
  L.gas("2026-12", 21, "v-entretenimiento", "v.entretenimiento.restaurantes", "Restaurante", 120, "USD");
  L.s.loans.push({ id: "rudy", lender: "Rudy", who: "person", kind: "plain", amountMinor: 80000, currency: "USD", aprBps: 0, takenOn: "2026-10-05", book: "fixed", note: "" });
  L.gas("2026-11", 10, "f-creditos", "f.creditos.personal", "Pago a Rudy", 200, "USD", { loanId: "rudy" });
  L.gas("2026-12", 10, "f-creditos", "f.creditos.personal", "Pago a Rudy", 200, "USD", { loanId: "rudy" });
  L.s.remitPeople.push({ id: "rp-mama", name: "Mamá" });
  L.s.cards.push({ id: "c-disc", name: "Discover It", issuer: "Discover", mark: "discover", color: "#f60", last4: "7731", currency: "USD", limitMinor: 150000, dueDay: 20, aprBps: 2399, autopay: null, rewards: "", snaps: [{ on: "2026-12-01", at: "2026-12-01T12:00:00.000Z", balanceMinor: 64000, minMinor: 3500, src: "manual" }] });
  L.cuenta("Chase", "acct-chase", { "2026-09": 1200, "2026-10": 1650, "2026-11": 1500, "2026-12": 1720 }, "USD");
  L.fondo("Viaje a Nicaragua", "f.ahorro.meta", { "2026-09": 100, "2026-10": 100, "2026-11": 100, "2026-12": 100 }, "USD");
  const RATE = 36.6243;
  const I = (m: string) => L.ingreso((f) => f.mes === m);
  const G = (m: string, p: (f: any) => boolean = () => true) => L.gasto((f) => f.mes === m && p(f));
  const rem = (m: string) => G(m, (f) => f.cat === "f-remesas");
  const iDic = I("2026-12"), iNov = I("2026-11"), iOct = I("2026-10"), iSep = I("2026-09");
  const gDic = G("2026-12"), gNov = G("2026-11");
  const T: Turno[] = [
    { q: "que onda", k: S, zona: "10 trato" },
    { q: "cuanto me pagaron este mes", k: F(iDic, "USD"), zona: "2 periodo" },
    { q: "how much did I make in november", k: F(iNov, "USD"), zona: "8 idioma" },
    { q: "and october?", k: F(iOct, "USD"), zona: "9 hilo" },
    { q: "cuanto le mande a mi mama este mes", k: F(rem("2026-12"), "USD"), zona: "3 categoría" },
    { q: "y en noviembre", k: F(rem("2026-11"), "USD"), zona: "9 hilo" },
    { q: "how much have I sent to my mom since september", k: F(r2(rem("2026-09") + rem("2026-10") + rem("2026-11") + rem("2026-12")), "USD"), zona: "3 categoría", nueva: true },
    { q: "cuanto es en cordobas lo que le mande a mi mama este mes", k: F(r2(rem("2026-12") * RATE), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "y si el dolar esta a 36.5", k: F(r2(rem("2026-12") * 36.5), "NIO"), zona: "7 moneda", ley: "37" },
    { q: "cuanto es 10000 cordobas en dolares", k: F(r2(10000 / RATE), "USD"), zona: "7 moneda", ley: "40" },
    { q: "how many dollars are 5000 cords", k: F(r2(5000 / RATE), "USD"), zona: "7 moneda", ley: "36,40" },
    { q: "si 1 cordoba son 0.0274 dolares cuanto son 3000 cordobas", k: F(r2(3000 * 0.0274), "USD"), zona: "7 moneda", ley: "37" },
    { q: "cuanto gaste este mes", k: F([gDic, r2(gDic + 100)], "USD"), zona: "2 periodo", ley: "9", hueco: "ahorro dentro de «gasté»" },
    { q: "how much did I spend on food in december", k: F(410, "USD"), zona: "8 idioma" },
    { q: "cuanto spent en gas este mes", k: F(180, "USD"), zona: "8 idioma" },
    { q: "cuanto gaste en comida en promedio los ultimos 3 meses", k: F(r2((350 + 340 + 410) / 3), "USD", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "cuanto pago de renta", k: F(950, "USD"), zona: "3 categoría" },
    { q: "cuanto he pagado de renta desde septiembre", k: F(3800, "USD"), zona: "3 categoría" },
    { q: "how much on restaurants this month", k: F(120, "USD"), zona: "8 idioma" },
    { q: "y el mes pasado", k: F(85, "USD"), zona: "9 hilo" },
    { q: "cuanto le debo a Rudy", k: F(400, "USD"), zona: "6 deudas", ley: "39", nueva: true },
    { q: "how much do I owe Rudy in cordobas", k: F(r2(400 * RATE), "NIO"), zona: "7 moneda", ley: "38,39" },
    { q: "cuanto le he pagado a Rudy", k: F(400, "USD"), zona: "6 deudas" },
    { q: "cuanto debo en la Discover", k: F(640, "USD"), zona: "6 deudas" },
    { q: "cuanto debo en total", k: F(1040, "USD"), zona: "6 deudas", ley: "2" },
    { q: "cuanto tengo en Chase", k: F(1720, "USD"), zona: "5 saldos" },
    { q: "cuanto llevo para el viaje a Nicaragua", k: F(400, "USD"), zona: "5 saldos" },
    { q: "cuanto tengo en total", k: F(2120, "USD", { aviso: /sin contar lo que debes|without counting|not counting|sin restar/i }), zona: "5 saldos", ley: "2,32" },
    { q: "lo que tengo en total menos lo que debo", k: F(1080, "USD"), zona: "5 saldos", ley: "2" },
    { q: "how much do I have left this month", k: F([Math.abs(r2(iDic - gDic - 200)), Math.abs(r2(iDic - gDic - 200 - 100))], "USD"), zona: "5 saldos", ley: "12", hueco: "ahorro dentro de «me queda»" },
    { q: "cuanto gane en trabajitos", k: F(550, "USD"), zona: "3 categoría" },
    { q: "cuanto gane en trabajitos en octubre", k: F(300, "USD"), zona: "3 categoría" },
    { q: "how much did I make in august", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en el gym", k: ABS, zona: "10 ausencia" },
    { q: "how much do I owe my uncle Chepe", k: ABS, zona: "10 ausencia" },
    { q: "cuanto gaste en groceries este mes", k: F(410, "USD"), zona: "8 idioma", ley: "20" },
    { q: "how much did i spend on rent in october", k: F(950, "USD"), zona: "8 idioma", ley: "20" },
    { q: "how much on phone this month", k: F(55, "USD"), zona: "8 idioma" },
    { q: "cuanto gaste en el telefono", k: F([55, 220], "USD"), zona: "8 idioma", ley: "20", hueco: "periodo no dicho" },
    { q: "how much on remittances last month", k: F(300, "USD"), zona: "8 idioma", ley: "20" },
    // dictados
    { q: "le mande 300 a mi mama", k: D(g(300, "USD")), zona: "1 asiento", nueva: true },
    { q: "sent 150 to my mom", k: D(g(150, "USD")), zona: "1 asiento" },
    { q: "got paid 1400 today", k: D(i(1400, "USD")), zona: "1 asiento" },
    { q: "spent 45 on gas", k: D(g(45, "USD")), zona: "1 asiento" },
    { q: "took out 200 from chase", k: D(mv(200, "USD")), zona: "1 asiento", ley: "26" },
    { q: "take out 100 from my paycheck", k: D(i(100, "USD")), zona: "1 asiento", ley: "26,7" },
    { q: "got a loan 500", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "paid Rudy 200", k: D({ op: "prestamo|abono", amt: 200, cur: "USD" }), zona: "6 deudas" },
    { q: "le pague 200 a Rudy", k: D({ op: "prestamo|abono", amt: 200, cur: "USD" }), zona: "6 deudas" },
    { q: "Rudy me presto 300 mas", k: D(pr(300, "USD")), zona: "6 deudas" },
    { q: "pague 120 de la discover", k: D(ab(120, "USD")), zona: "6 deudas" },
    { q: "gaste 30 en tacos y 12 en sodas", k: D(g(30, "USD"), g(12, "USD")), zona: "1 asiento", ley: "29" },
    { q: "me pagaron 1400 y le mande 300 a mi mama", k: D(i(1400, "USD"), g(300, "USD")), zona: "1 asiento", ley: "29" },
    { q: "gaste 2000 cordobas en la pulperia de mi mama", k: D(g(2000, "NIO")), zona: "7 moneda" },
    { q: "spent 500 cords and 20 on a shirt", k: D(g(500, "NIO"), g(20, "NIO")), zona: "7 moneda", ley: "34,36" },
    { q: "gaste 15 verdes en uber", k: D(g(15, "USD")), zona: "7 moneda", ley: "35" },
    { q: "uber 18", k: D(g(18, "USD")), zona: "1 asiento", ley: "25" },
    { q: "walmart 64", k: D(g(64, "USD")), zona: "1 asiento", ley: "25" },
    { q: "Rudy 200", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "le di 100 a mi compa", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "di 40 de propina en el restaurante", k: D(g(40, "USD")), zona: "1 asiento", ley: "28" },
    { q: "put 100 in the Nicaragua trip", k: D(mv(100, "USD")), zona: "1 asiento", nota: "apartar a meta = movimiento" },
    { q: "aparta 50 para el viaje", k: D(mv(50, "USD")), zona: "1 asiento" },
    { q: "spent", k: ASK, zona: "1 asiento" },
    { q: "le mande", k: ASK, zona: "1 asiento" },
    { q: "spent 70 at walmart yesterday", k: D(g(70, "USD")), zona: "1 asiento" },
    { q: "me deposito 300 mi patron por el trabajito", k: D(i(300, "USD")), zona: "1 asiento" },
    { q: "programa la renta de 950 cada mes", k: GAP, zona: "1 asiento", hueco: "salida esperada del programa (borrador de cadencia) sin ley en esta superficie" },
    { q: "borra el gasto de uber", k: GAP, zona: "1 asiento", hueco: "orden de borrar en la superficie 1.3 sin ley de esta forma" },
    // hilos
    { q: "cuanto gaste en gas este año", k: F(660, "USD"), zona: "3 categoría", nueva: true },
    { q: "y en comida", k: F(1420, "USD"), zona: "9 hilo" },
    { q: "and rent", k: F(3800, "USD"), zona: "9 hilo" },
    { q: "promedio por mes", k: F(950, "USD"), zona: "9 hilo", ley: "5,8", hueco: "promedio de la renta en hilo: periodo heredado" },
    { q: "cuanto me pagaron en octubre", k: F(iOct, "USD"), zona: "2 periodo", nueva: true },
    { q: "y por que tanto", k: GAP, zona: "9 hilo", hueco: "«por qué» de un ingreso" },
    { q: "how much did i spend last week", k: F(120 + 200, "USD"), zona: "4 promedios/periodos", ley: "15", nota: "semana dom 13 – sáb 19: nada; dom 20 – hoy es esta semana. La pasada (13–19) no tiene gastos" },
    { q: "cuanto gaste esta semana", k: F(320, "USD"), zona: "4 promedios/periodos", ley: "15", nota: "dom 20: remesa navidad 200; lun 21: restaurante 120" },
    { q: "weekly average spending this month", k: GAP, zona: "4 promedios/periodos", ley: "19", hueco: "ahorro dentro de «gasté» en el promedio" },
    { q: "cuanto mas gaste en diciembre que en noviembre", k: F([r2(gDic - gNov)], "USD"), zona: "4 comparaciones" },
    { q: "en que gaste mas este mes", k: F(950, "USD"), zona: "3 categoría" },
    { q: "how much did I make this year", k: F(r2(iSep + iOct + iNov + iDic), "USD"), zona: "2 periodo" },
    { q: "cuanto me pagan cada quincena", k: F(1400, "USD"), zona: "2 periodo" },
    { q: "cuanto gane en los ultimos 2 meses", k: F(r2(iNov + iDic), "USD", { otra: [iDic] }), zona: "4 promedios/periodos", ley: "21" },
    { q: "cuanto mando en promedio a mi mama al mes", k: F(r2((300 + 300 + 300 + 500) / 4), "USD", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8", hueco: "periodo no dicho: leo la cobertura" },
    { q: "how much did i spend on food in july", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto mand a mi mama este mes", k: F(500, "USD"), zona: "8 forma" },
    { q: "cuamto debo en la discober", k: F(640, "USD"), zona: "8 forma" },
    { q: "hey so like how much did i actually spend on gas and food together this month bc my wife says its too much", k: F(590, "USD"), zona: "8 forma" },
    { q: "cuanto tengo en chas", k: F(1720, "USD"), zona: "8 forma" },
    { q: "thanks bro", k: S, zona: "10 trato" },
    { q: "quien te hizo", k: S, zona: "10 trato" },
    { q: "ya me voy a dormir", k: S, zona: "10 trato" },
    { q: "how much is left on my discover limit", k: F(860, "USD"), zona: "6 deudas" },
    { q: "when is my discover payment due", k: GAP, zona: "6 deudas", hueco: "fecha de pago de tarjeta: forma sin ley" },
    { q: "cuanto es lo minimo de la discover", k: F(35, "USD"), zona: "6 deudas" },
    { q: "cuanto le mande a mi mama en agosto", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en restaurantes desde que empece", k: F(265, "USD"), zona: "3 categoría" },
    { q: "cuanto gaste en gas en noviembre", k: F(150, "USD"), zona: "3 categoría" },
    { q: "how much did i spend in october", k: F([G("2026-10"), r2(G("2026-10") + 100)], "USD"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto mande de remesa en navidad", k: F(200, "USD"), zona: "3 categoría" },
    { q: "how much do i make per paycheck", k: F(1400, "USD"), zona: "2 periodo" },
    { q: "le mande 2 cientos a mi mama", k: D(g(200, "USD")), zona: "1 asiento" },
    { q: "spent like 40 on gas", k: D(g(40, "USD")), zona: "1 asiento" },
    { q: "cuanto llevo para el viaje en cordobas", k: F(r2(400 * RATE), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "how much is my rent in cordobas", k: F(r2(950 * RATE), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "cuanto le debia a Rudy al principio", k: F(800, "USD"), zona: "6 deudas" },
    { q: "how much did i spend on food the last 2 months", k: F(750, "USD"), zona: "4 promedios/periodos", ley: "21" },
  ];
  // corrección de mi clave antes de correr: la semana pasada (dom 13 – sáb 19) no tiene gastos; anoto 0
  const t = T.find((x) => x.q === "how much did i spend last week")!; t.k = F(0, "USD", { otra: [320] });
  return { id: "P2", nombre: "Wilber Castellón (sintético), obrero que manda remesas", libro: L, turnos: T };
}
