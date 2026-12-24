import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P8 · Doña Rebeca Lacayo (sintética): vende nacatamales los fines de semana y le presta a la familia y a los vecinos. Lleva la cuenta de quién le debe.
export function p8() {
  const R = 36.6243;
  const L = new Libro("es", "NIO", R);
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const nac = [[1800, 2100, 1950], [2200, 2000, 2300], [1900, 2400, 2100], [2600, 3100, 3500]];
  const comida = [3800, 3900, 4100, 4600];
  M.forEach((m, k) => {
    L.ingFijo(m, 15, "Sueldo de Pedro", 11000);
    nac[k]!.forEach((a, j) => L.ing(m, 5 + j * 7, "Ventas de nacatamales", a));
    L.gas(m, 4, "f-alimentos", "f.alimentos.despensa", "Comida", comida[k]!);
    L.gas(m, 3, "", "", "Masa y cerdo para nacatamales", 1400 + k * 200);
    L.gas(m, 12, "f-casa", "f.casa.servicios", "Luz", 820);
  });
  L.s.lent.push({ id: "ern", person: "Ernesto (mi hijo)", kind: "plain", amountMinor: 500000, currency: "NIO", aprBps: 0, startedOn: "2026-10-01", dueOn: "2027-03-01", note: "" });
  L.s.lent.push({ id: "ram", person: "Ramón (vecino)", kind: "interest", amountMinor: 300000, currency: "NIO", aprBps: 1200, startedOn: "2026-09-10", dueOn: "2027-02-10", note: "" });
  L.s.lent.push({ id: "kar", person: "Karla (sobrina)", kind: "plain", amountMinor: 10000, currency: "USD", aprBps: 0, startedOn: "2026-12-01", dueOn: "2027-01-15", note: "" });
  L.ing("2026-11", 15, "Ernesto me pagó", 1000, "NIO", { lentId: "ern" });
  L.ing("2026-12", 15, "Ernesto me pagó", 1000, "NIO", { lentId: "ern" });
  L.ing("2026-11", 10, "Intereses de Ramón", 300);
  L.ing("2026-12", 10, "Ramón me abonó", 1500, "NIO", { lentId: "ram" });
  L.s.loans.push({ id: "chayo", lender: "Chayo (comadre)", who: "person", kind: "plain", amountMinor: 200000, currency: "NIO", aprBps: 0, takenOn: "2026-11-20", book: "fixed", note: "" });
  L.gas("2026-12", 20, "f-creditos", "f.creditos.personal", "Le pagué a Chayo", 500, "NIO", { loanId: "chayo" });
  L.fondo("Navidad", "f.ahorro.meta", { "2026-09": 1000, "2026-10": 1000, "2026-11": 1000, "2026-12": 1000 });
  const I = (m: string) => L.ingreso((f) => f.mes === m);
  const G = (m: string) => L.gasto((f) => f.mes === m);
  const nacM = (m: string) => L.suma((f) => f.mes === m && f.concept === "Ventas de nacatamales");
  const T: Turno[] = [
    { q: "buenas noches", k: S, zona: "10 trato" },
    { q: "cuanto me debe Ernesto", k: F(3000, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "y Ramon", k: F(1500, "NIO"), zona: "9 hilo", ley: "14" },
    { q: "y Karla", k: F(100, "USD"), zona: "9 hilo", ley: "39" },
    { q: "cuanto es lo de Karla en cordobas", k: F(r2(100 * R), "NIO"), zona: "7 moneda", ley: "38,39" },
    { q: "cuanto me deben en total", k: F([4500, r2(4500 + 100 * R)], "NIO", { alt: [{ v: 100, cur: "USD" }] }), zona: "6 deudas", ley: "39", nota: "acepto los córdobas con los dólares de Karla nombrados aparte, o el total convertido nombrado" },
    { q: "quien me debe mas", k: F(3000, "NIO"), zona: "6 deudas" },
    { q: "cuanto me ha pagado Ernesto", k: F(2000, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "cuanto he ganado de intereses", k: F(300, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "cuanto le debo a Chayo", k: F(1500, "NIO"), zona: "6 deudas" },
    { q: "cuanto debo yo en total", k: F(1500, "NIO"), zona: "6 deudas" },
    { q: "cuanto me entro este mes", k: F(I("2026-12"), "NIO"), zona: "2 periodo", ley: "14", nota: "los cobros de capital de Ernesto y Ramón no son ingreso" },
    { q: "cuanto me entro en noviembre", k: F(I("2026-11"), "NIO"), zona: "2 periodo", ley: "14", nota: "intereses de Ramón sí; cobro de Ernesto no" },
    { q: "cuanto vendi de nacatamales este mes", k: F(nacM("2026-12"), "NIO"), zona: "3 categoría" },
    { q: "y en noviembre", k: F(nacM("2026-11"), "NIO"), zona: "9 hilo" },
    { q: "cuanto le gano a los nacatamales este mes", k: F(nacM("2026-12"), "NIO", { aviso: /entr[oó]|vendiste|ventas|no (tengo|hay) gastos atados|sin gastos atados/i, otra: [r2(nacM("2026-12") - 2000)] }), zona: "4 negocio", ley: "16", nota: "la masa y el cerdo son línea suelta sin categoría: no atada al negocio; servir lo que entró, dicho como tal" },
    { q: "cuanto gaste este mes", k: F([G("2026-12"), r2(G("2026-12") + 1000)], "NIO", { aviso: /Chayo|pr[eé]stamo|deuda/i }), zona: "2 periodo", ley: "9", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto gaste en comida en diciembre", k: F(4600, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en masa y cerdo", k: F([2000, r2(1400 + 1600 + 1800 + 2000)], "NIO"), zona: "3 categoría", ley: "3", hueco: "periodo no dicho" },
    { q: "cuanto gaste en comida este mes contando la masa", k: GAP, zona: "3 categoría", ley: "3", hueco: "la ley 3 nombra aparte lo suelto; pedirlo «contando» es su forma explícita, sin fallo" },
    { q: "cuanto me queda este mes", k: F([Math.abs(r2(I("2026-12") + 2500 - G("2026-12") - 500)), Math.abs(r2(I("2026-12") + 2500 - G("2026-12") - 500 - 1000))], "NIO"), zona: "5 saldos", ley: "18", hueco: "ahorro dentro de «me queda»", nota: "los cobros (1,000 + 1,500) cuentan en lo que me queda" },
    { q: "cuanto tengo ahorrado para navidad", k: F(4000, "NIO"), zona: "5 saldos" },
    { q: "cuanto tengo en total", k: F(4000, "NIO", { aviso: /sin contar lo que debes|sin restar|no resta/i }), zona: "5 saldos", ley: "2,32", nota: "lo que me deben no entra (32)" },
    { q: "cuanto gasto en promedio en comida los ultimos 3 meses", k: F(r2((3900 + 4100 + 4600) / 3), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "cuanto vendo de nacatamales por semana en promedio este mes", k: F(r2(nacM("2026-12") / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19" },
    { q: "cuanto vendi la semana pasada", k: F(3500, "NIO"), zona: "4 promedios/periodos", ley: "15", nota: "dom 13 – sáb 19: nacatamales del 19 (3,500)" },
    { q: "cuanto me paga pedro", k: F(11000, "NIO"), zona: "3 categoría" },
    { q: "cuanto mas vendi en diciembre que en octubre", k: F(Math.abs(r2(nacM("2026-12") - nacM("2026-10"))), "NIO"), zona: "4 comparaciones" },
    { q: "cuanto le preste a Ramon", k: F(3000, "NIO"), zona: "6 deudas" },
    { q: "cuanto me debe Juana", k: ABS, zona: "10 ausencia" },
    { q: "cuanto gaste en agosto", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto le debo al banco", k: ABS, zona: "10 ausencia" },
    { q: "cuanto vendi de rosquillas", k: ABS, zona: "10 ausencia" },
    // dictados
    { q: "Ernesto me pago 1000", k: D({ op: "prestamo|ingreso", amt: 1000, cur: "NIO" }), zona: "6 deudas", ley: "14", nueva: true },
    { q: "Ramon me dio 150 de intereses", k: D(i(150, "NIO")), zona: "6 deudas", ley: "14" },
    { q: "Ramon me abono 500", k: D({ op: "prestamo|ingreso", amt: 500, cur: "NIO" }), zona: "6 deudas", ley: "14" },
    { q: "le preste 2000 a mi comadre Toña", k: D(pr(2000, "NIO")), zona: "6 deudas", ley: "30" },
    { q: "mi comadre me presto 1000", k: D(pr(1000, "NIO")), zona: "6 deudas", ley: "30" },
    { q: "le preste 500 a alguien del trabajo de Pedro", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "le preste 300 a alguien del trabajo", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "me prestaron 800", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "le pague 500 a Chayo", k: D({ op: "prestamo|abono", amt: 500, cur: "NIO" }), zona: "6 deudas" },
    { q: "le preste 50 dolares a Karla", k: D(pr(50, "USD")), zona: "6 deudas" },
    { q: "Karla me pago 50 verdes", k: D({ op: "prestamo|ingreso", amt: 50, cur: "USD" }), zona: "6 deudas", ley: "14,35" },
    { q: "vendi 2800 de nacatamales", k: D(i(2800, "NIO")), zona: "1 asiento" },
    { q: "compre masa y cerdo por 2100", k: D(g(2100, "NIO")), zona: "1 asiento" },
    { q: "saque 1000 de las ventas", k: D(i(1000, "NIO")), zona: "1 asiento", ley: "1" },
    { q: "saque 1000 de lo de navidad", k: GAP, zona: "1 asiento", hueco: "sacar de un fondo de ahorro con «saqué»: la ley 9 nombra el bolsillo como movimiento; el fondo-meta no está fallado" },
    { q: "guarde 1000 para navidad", k: D(mv(1000, "NIO")), zona: "1 asiento" },
    { q: "di 100 en la colecta", k: D(g(100, "NIO")), zona: "1 asiento", ley: "28" },
    { q: "le di 200 a Ernesto", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "Ernesto 500", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "luz 840", k: D(g(840, "NIO")), zona: "1 asiento", ley: "25" },
    { q: "vendi 3000 y Ernesto me pago 1000", k: D(i(3000, "NIO"), { op: "prestamo|ingreso", amt: 1000, cur: "NIO" }), zona: "1 asiento", ley: "29,14" },
    { q: "gaste 20 dolares en hojas y 300 en cerdo", k: D(g(20, "USD"), g(300, "USD")), zona: "7 moneda", ley: "34" },
    { q: "pague 840 cords de luz", k: D(g(840, "NIO")), zona: "7 moneda", ley: "36" },
    { q: "me prestaron", k: ASK, zona: "6 deudas" },
    { q: "le preste 400", k: ASK, zona: "6 deudas", nota: "préstamo sin persona: consulta" },
    { q: "ayer vendi 1200", k: D(i(1200, "NIO")), zona: "1 asiento" },
    { q: "Ramon ya me pago todo", k: GAP, zona: "6 deudas", hueco: "anuncio de saldo cancelado sin monto: forma sin ley" },
    // hilos
    { q: "cuanto me debe Ernesto ahorita", k: F(3000, "NIO"), zona: "6 deudas", nueva: true },
    { q: "y cuanto me ha pagado", k: F(2000, "NIO"), zona: "9 hilo" },
    { q: "y cuando le preste", k: GAP, zona: "9 hilo", hueco: "fecha del préstamo: forma sin ley" },
    { q: "cuanto vendi de nacatamales en septiembre", k: F(nacM("2026-09"), "NIO"), zona: "3 categoría", nueva: true },
    { q: "y en octubre", k: F(nacM("2026-10"), "NIO"), zona: "9 hilo" },
    { q: "y en el año", k: F(r2(nacM("2026-09") + nacM("2026-10") + nacM("2026-11") + nacM("2026-12")), "NIO"), zona: "9 hilo" },
    // dedazos y largas
    { q: "cuanto me debe ernesot", k: F(3000, "NIO"), zona: "8 forma" },
    { q: "cuamto me deben", k: F([4500, r2(4500 + 100 * R)], "NIO", { alt: [{ v: 100, cur: "USD" }] }), zona: "8 forma" },
    { q: "fijese que quiero saber cuanto me queda por cobrar de todo lo que he prestado este año a la familia y a los vecinos para ver si presto mas", k: F([4500, r2(4500 + 100 * R)], "NIO", { alt: [{ v: 100, cur: "USD" }] }), zona: "8 forma", ley: "39" },
    { q: "cuanto vendi de nacatamles", k: F([nacM("2026-12"), r2(nacM("2026-09") + nacM("2026-10") + nacM("2026-11") + nacM("2026-12"))], "NIO"), zona: "8 forma", hueco: "periodo no dicho" },
    { q: "how much does Ernesto owe me", k: F(3000, "NIO"), zona: "8 idioma" },
    { q: "cuanto gaste en electricity", k: F([820, 3280], "NIO"), zona: "8 idioma", ley: "20", hueco: "periodo no dicho" },
    { q: "cuanto gaste en groceries este mes", k: F(4600, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "gracias mi amor", k: S, zona: "10 trato" },
    { q: "le presto a mi hijo o no", k: S, zona: "10 trato" },
    { q: "usted guarda secretos?", k: S, zona: "10 trato" },
    { q: "adios", k: S, zona: "10 trato" },
    { q: "cuanto gaste en luz este año", k: F(3280, "NIO"), zona: "3 categoría" },
    { q: "cuanto me entro el 15", k: F(11000, "NIO", { otra: [12000] }), zona: "2 periodo", nota: "15 dic: sueldo 11,000; el pago de Ernesto (1,000) no es ingreso" },
    { q: "cuanto me entro la semana pasada", k: F(r2(11000 + 3500), "NIO", { otra: [r2(11000 + 3500 + 1000)] }), zona: "4 promedios/periodos", ley: "15,14", nota: "dom 13 – sáb 19: sueldo 11,000 (15) + nacatamales 3,500 (19); el cobro de Ernesto no" },
    { q: "cuanto me pagaron de prestamos este mes", k: F(2500, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "cuanto gaste en julio", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto me entro desde septiembre", k: F(r2(I("2026-09") + I("2026-10") + I("2026-11") + I("2026-12")), "NIO"), zona: "2 periodo", ley: "14" },
    { q: "cuanto gaste en total en noviembre", k: F([G("2026-11"), r2(G("2026-11") + 1000)], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto me sobro en noviembre", k: F([Math.abs(r2(I("2026-11") + 1000 - G("2026-11"))), Math.abs(r2(I("2026-11") + 1000 - G("2026-11") - 1000))], "NIO"), zona: "5 saldos", ley: "18", hueco: "ahorro dentro de «lo que sobró»" },
    { q: "cuanto vendi de nacatamales en octubre", k: F(nacM("2026-10"), "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en comida en el año", k: F(16400, "NIO"), zona: "3 categoría" },
    { q: "cuanto le he pagado a Chayo", k: F(500, "NIO"), zona: "6 deudas" },
    { q: "cuanto me presto Chayo", k: F(2000, "NIO"), zona: "6 deudas" },
    { q: "cuanto le preste a Ernesto", k: F(5000, "NIO"), zona: "6 deudas" },
    { q: "Ernesto me pago mil", k: D({ op: "prestamo|ingreso", amt: 1000, cur: "NIO" }), zona: "6 deudas", ley: "14" },
    { q: "vendi tres mil de nacatamales", k: D(i(3000, "NIO")), zona: "1 asiento" },
    { q: "how much did i sell in nacatamales this month", k: F(nacM("2026-12"), "NIO"), zona: "8 idioma" },
    { q: "cuanto me pagaron de prestamos en noviembre", k: F(1000, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "cuanto gaste en masa y cerdo en promedio al mes", k: F(r2((1400 + 1600 + 1800 + 2000) / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "3,5,8", hueco: "periodo no dicho: leo la cobertura" },
  ];
  return { id: "P8", nombre: "Doña Rebeca Lacayo (sintética), presta a familia y vecinos", libro: L, turnos: T };
}
