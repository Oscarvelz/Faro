import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P1 · Mercedes Úbeda (sintética): vende verduras en un puesto de mercado. Escribe corto, sin tildes, con dedazos.
export function p1() {
  const L = new Libro("es", "NIO");
  L.cat("neg", "Negocio", "variable", [["neg.merca", "Mercadería"]]);
  const ventas: [string, number, number][] = [["2026-09",5,4200],["2026-09",12,4600],["2026-09",19,4300],["2026-09",26,4900],["2026-10",3,5100],["2026-10",10,5300],["2026-10",17,5000],["2026-10",24,5600],["2026-10",31,2000],["2026-11",7,4800],["2026-11",14,5200],["2026-11",21,4700],["2026-11",28,5100],["2026-12",5,5400],["2026-12",12,5900],["2026-12",19,6100]];
  for (const [m, d, a] of ventas) L.ing(m, d, "Ventas del puesto", a);
  const merca: [string, number, number][] = [["2026-09",3,6000],["2026-09",17,5500],["2026-10",2,6500],["2026-10",16,6200],["2026-11",1,6000],["2026-11",15,5800],["2026-12",1,7000],["2026-12",15,7400]];
  for (const [m, d, a] of merca) L.gas(m, d, "neg", "neg.merca", "Mercadería", a);
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const desp = [2100, 2300, 2250, 2400], tr = [400, 450, 420, 380], luz = [650, 700, 680, 720];
  M.forEach((m, k) => { L.gas(m, 6, "f-alimentos", "f.alimentos.despensa", "Despensa", desp[k]!); L.gas(m, 10, "f-transporte", "f.transporte.publico", "Bus", tr[k]!); L.gas(m, 8, "f-casa", "f.casa.celular", "Recarga celular", 300); L.gas(m, 12, "f-casa", "f.casa.servicios", "Luz", luz[k]!); L.gas(m, 15, "f-creditos", "f.creditos.consumo", "Cuota cooperativa", 1500, "NIO", { loanId: "coop" }); });
  L.gas("2026-12", 20, "f-alimentos", "f.alimentos.despensa", "Despensa", 900);
  L.gas("2026-12", 18, "", "", "Bolsas plásticas", 350);
  L.s.loans.push({ id: "coop", lender: "Cooperativa Las Flores", who: "entity", kind: "interest", amountMinor: 3000000, currency: "NIO", aprBps: 1800, takenOn: "2026-08-20", dueDay: 15, book: "fixed", note: "" });
  L.cuenta("Banpro", "acct-banpro", { "2026-09": 8000, "2026-10": 9500, "2026-11": 10200, "2026-12": 11000 });
  L.fondo("Emergencia", "f.ahorro.emergencia", { "2026-09": 500, "2026-10": 500, "2026-11": 500, "2026-12": 500 });
  const V = (m: string) => L.ingreso((f) => f.mes === m);
  const G = (m: string, p: (f: any) => boolean = () => true) => L.gasto((f) => f.mes === m && p(f));
  const GA = (m: string) => r2(G(m) + 500); // con el ahorro dentro (hueco)
  const vDic = V("2026-12"), vNov = V("2026-11"), vOct = V("2026-10"), vSep = V("2026-09");
  const tres = r2(vOct + vNov + vDic);
  const merc = (m: string) => G(m, (f) => f.cat === "neg");
  const T: Turno[] = [
    { q: "hola buenas", k: S, zona: "10 trato" },
    { q: "cuanto vendi este mes", k: F(vDic, "NIO"), zona: "2 periodo" },
    { q: "y en noviembre", k: F(vNov, "NIO"), zona: "9 hilo" },
    { q: "y octubre?", k: F(vOct, "NIO"), zona: "9 hilo" },
    { q: "cuanto vendi en septiembre", k: F(vSep, "NIO"), zona: "2 periodo", nueva: true },
    { q: "cuanto e vendido en los ultimos tres meses", k: F(tres, "NIO", { otra: [vDic] }), zona: "4 promedios/periodos", ley: "4,21" },
    { q: "cuanto vendo en promedio al mes en los ultimos 3 meses", k: F(r2(tres / 3), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "promedio semanal de ventas este mes", k: F(r2(vDic / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "15,19" },
    { q: "cuanto gaste este mes", k: F([G("2026-12"), GA("2026-12")], "NIO"), zona: "2 periodo", ley: "9", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto gaste en mercaderia este mes", k: F(merc("2026-12"), "NIO"), zona: "3 categoría" },
    { q: "y el mes pasado en mercaderia", k: F(merc("2026-11"), "NIO"), zona: "9 hilo" },
    { q: "cuanto llevo de despensa en diciembre", k: F(3300, "NIO"), zona: "3 categoría" },
    { q: "cuanto pague de luz en octubre", k: F(700, "NIO"), zona: "3 categoría" },
    { q: "cuanto se me fue en bus este mes", k: F(380, "NIO"), zona: "3 categoría" },
    { q: "en que gaste mas este mes", k: F(merc("2026-12"), "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en las bolsas plasticas", k: F(350, "NIO"), zona: "3 categoría", ley: "3" },
    { q: "cuanto llevo en la categoria Negocio este mes", k: F(merc("2026-12"), "NIO"), zona: "3 categoría", ley: "3,13" },
    { q: "le pago a la cooperativa cuanto al mes", k: F(1500, "NIO"), zona: "6 deudas" },
    { q: "cuanto le debo a la cooperativa", k: GAP, zona: "6 deudas", hueco: "saldo de préstamo con interés sin tabla de pagos" },
    { q: "cuanto he pagado de cuotas este año", k: F(6000, "NIO"), zona: "6 deudas", ley: "9" },
    { q: "cuanto gaste en noviembre sin contar la cuota", k: F([G("2026-11"), GA("2026-11")], "NIO"), zona: "2 periodo", ley: "9", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto tengo en Banpro", k: F(11000, "NIO"), zona: "5 saldos" },
    { q: "cuanto llevo ahorrado en emergencia", k: F(2000, "NIO"), zona: "5 saldos" },
    { q: "cuanto tengo en total", k: F(13000, "NIO", { aviso: /sin contar lo que debes|sin restar|no resta|without/i }), zona: "5 saldos", ley: "2,32" },
    { q: "cuanto me queda este mes", k: F([Math.abs(r2(vDic - G("2026-12") - 1500)), Math.abs(r2(vDic - GA("2026-12") - 1500))], "NIO"), zona: "5 saldos", ley: "12", hueco: "ahorro dentro de «me queda»" },
    { q: "gane mas este mes o el pasado", k: F([vDic, vNov], "NIO"), zona: "4 comparaciones" },
    { q: "cuanto mas vendi en octubre que en septiembre", k: F(r2(vOct - vSep), "NIO"), zona: "4 comparaciones" },
    { q: "cuanto vendi el 12 de diciembre", k: F(5900, "NIO"), zona: "2 periodo" },
    { q: "cuanto vendi la semana pasada", k: F(6100, "NIO"), zona: "4 promedios/periodos", ley: "15" },
    { q: "cuanto vendi en agosto", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en julio", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en gasolina", k: ABS, zona: "10 ausencia" },
    { q: "cuanto pago de agua", k: ABS, zona: "10 ausencia" },
    { q: "cuanto le debo a doña chepita", k: ABS, zona: "10 ausencia" },
    // dictados
    { q: "vendi 5200 hoy", k: D(i(5200, "NIO")), zona: "1 asiento", nueva: true },
    { q: "gaste 450 en bus", k: D(g(450, "NIO")), zona: "1 asiento" },
    { q: "compre mercaderia por 6800", k: D(g(6800, "NIO")), zona: "1 asiento" },
    { q: "pague la luz 730", k: D(g(730, "NIO")), zona: "1 asiento" },
    { q: "saque 2000 de las ventas", k: D(i(2000, "NIO")), zona: "1 asiento", ley: "1" },
    { q: "saque 1500 de banpro", k: D(mv(1500, "NIO")), zona: "1 asiento", ley: "1" },
    { q: "saque 800", k: ASK, zona: "1 asiento", ley: "1" },
    { q: "despensa 950", k: D(g(950, "NIO")), zona: "1 asiento", ley: "25" },
    { q: "le di 300 a mi nieta", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "di 200 de recarga", k: D(g(200, "NIO")), zona: "1 asiento", ley: "28" },
    { q: "gaste 1500 en la cooperativa", k: D({ op: "abono|prestamo", amt: 1500, cur: "NIO" }), zona: "6 deudas", ley: "31", nota: "con préstamo de la cooperativa en el libro: pago que baja el saldo" },
    { q: "me presto 1000 mi comadre", k: D(pr(1000, "NIO")), zona: "6 deudas", ley: "30" },
    { q: "le preste 500 a alguien del trabajo", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "me prestaron 3000", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "guarda 500 para emergencia", k: D(mv(500, "NIO")), zona: "1 asiento", nota: "ahorro: movimiento hacia el fondo" },
    { q: "vendi 4800 y gaste 600 en bus", k: D(i(4800, "NIO"), g(600, "NIO")), zona: "1 asiento", ley: "29" },
    { q: "gaste 300 en recarga y 250 en pan", k: D(g(300, "NIO"), g(250, "NIO")), zona: "1 asiento", ley: "29" },
    { q: "gaste 40 verdes en el mercado", k: D(g(40, "USD")), zona: "7 moneda", ley: "35" },
    { q: "pague 900 cords de luz", k: D(g(900, "NIO")), zona: "7 moneda", ley: "36" },
    { q: "gaste 20 dolares en gas y 300 en pan", k: D(g(20, "USD"), g(300, "USD")), zona: "7 moneda", ley: "34,29" },
    { q: "pague 300 cprds de bus", k: D(g(300, "NIO")), zona: "7 moneda", ley: "36" },
    { q: "pon un limite de 8000 a mercaderia", k: GAP, zona: "1 asiento", hueco: "salida esperada del configurar en la superficie del Asesor 1.3 (contrato 5 fue de la 1.20)" },
    { q: "gaste", k: ASK, zona: "1 asiento" },
    { q: "gaste 500", k: ASK, zona: "1 asiento" },
    { q: "pan 120", k: D(g(120, "NIO")), zona: "1 asiento", ley: "25" },
    { q: "Marta 400", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "cobre 2500 de la venta de ayer", k: D(i(2500, "NIO")), zona: "1 asiento" },
    { q: "gaste 350 en taxi ayer", k: D(g(350, "NIO")), zona: "1 asiento" },
    { q: "sí", k: GAP, zona: "1 asiento", ley: "17", hueco: "«sí» escrito con borrador en pantalla: la caja no tiene su toque (ver nota)" },
    // seguimientos y hilos
    { q: "cuanto gaste en luz este año", k: F(2750, "NIO"), zona: "3 categoría", nueva: true },
    { q: "y en celular", k: F(1200, "NIO"), zona: "9 hilo" },
    { q: "y en bus", k: F(1650, "NIO"), zona: "9 hilo" },
    { q: "cuanto vendi en noviembre", k: F(vNov, "NIO"), zona: "2 periodo", nueva: true },
    { q: "y en promedio por semana", k: F(r2(vNov / 5), "NIO"), zona: "9 hilo", ley: "19", nota: "nov tiene 5 semanas dom-sáb (1-7 … 29-30)" },
    { q: "porque tan poco", k: GAP, zona: "9 hilo", hueco: "«por qué» de una cifra de ingreso" },
    // dedazos y formas largas
    { q: "cuanot vendi este mes", k: F(vDic, "NIO"), zona: "8 forma" },
    { q: "cuanto gste en mercaderia en noviembre", k: F(merc("2026-11"), "NIO"), zona: "8 forma" },
    { q: "oiga y cuanto es lo que yo he vendido pues en todo diciembre hasta hoy porque quiero saber si me alcanza para la mercaderia de la otra semana", k: F(vDic, "NIO"), zona: "8 forma" },
    { q: "cuanto vendi en diciembr", k: F(vDic, "NIO"), zona: "8 forma" },
    { q: "cuamto tengo en banpro", k: F(11000, "NIO"), zona: "8 forma" },
    { q: "cuanto gasto en mercaderia al mes en promedio", k: F([r2((merc("2026-09") + merc("2026-10") + merc("2026-11") + merc("2026-12")) / 4)], "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8", hueco: "periodo no dicho del promedio: leo la cobertura entera" },
    { q: "cuanto vendi el mes antepasado", k: F(vOct, "NIO"), zona: "4 promedios/periodos" },
    { q: "cuanto gaste en despensa en los ultimos dos meses", k: F(r2(2250 + 3300), "NIO"), zona: "4 promedios/periodos", ley: "21" },
    { q: "cuanto vendi en el año", k: F(r2(vSep + vOct + vNov + vDic), "NIO"), zona: "2 periodo" },
    { q: "que es lo que mas compro", k: F(r2(merc("2026-09") + merc("2026-10") + merc("2026-11") + merc("2026-12")), "NIO", { otra: [merc("2026-12")] }), zona: "3 categoría" },
    { q: "cuantas veces vendi en noviembre", k: GAP, zona: "2 periodo", hueco: "conteo de ventas: forma de la respuesta sin ley" },
    { q: "me alcanza para comprar mercaderia de 8000", k: GAP, zona: "5 saldos", hueco: "«me alcanza» contra qué saldo" },
    { q: "cuando pago la cooperativa", k: GAP, zona: "6 deudas", hueco: "fecha de cuota sin ley de la casa" },
    { q: "gracias", k: S, zona: "10 trato" },
    { q: "ok", k: S, zona: "10 trato" },
    { q: "quien eres", k: S, zona: "10 trato" },
    { q: "que puedes hacer", k: S, zona: "10 trato" },
    { q: "cuanto gaste en la semana", k: F(r2(900 + 350), "NIO"), zona: "4 promedios/periodos", ley: "15", nota: "semana dom 20-sáb 26: despensa 900 (20) + bolsas 350 (18)? no: 18 cae en la semana anterior", hueco: undefined },
    { q: "cuanto entro en diciembre", k: F(vDic, "NIO"), zona: "2 periodo" },
    { q: "cuanto he gastado desde septiembre", k: F([L.gasto(), r2(L.gasto() + 2000)], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto saco de ganancia el puesto este mes", k: F(r2(vDic - merc("2026-12")), "NIO"), zona: "4 negocio", ley: "16", nota: "la mercadería está atada al negocio por su categoría Negocio" },
    { q: "cuanto vendi hoy", k: F(0, "NIO", { otra: [] }), zona: "2 periodo", hueco: undefined },
    { q: "bueno me voy", k: S, zona: "10 trato" },
    { q: "how much did i sell this month", k: F(vDic, "NIO"), zona: "8 idioma" },
    { q: "cuanto spent en bus este mes", k: F(380, "NIO"), zona: "8 idioma" },
    { q: "cuanto vendi en el primer mes del libro", k: F(vSep, "NIO"), zona: "4 promedios/periodos" },
    { q: "cuanto gaste en mercaderia y despensa en noviembre", k: F(r2(merc("2026-11") + 2250), "NIO"), zona: "3 categoría" },
    { q: "cuanto vendi la primera semana de diciembre", k: F(5400, "NIO"), zona: "4 promedios/periodos", ley: "15", nota: "dom 29 nov – sáb 5 dic: venta del 5" },
    { q: "cuanto pague de luz el mes pasado", k: F(680, "NIO"), zona: "3 categoría" },
    { q: "promedio de luz en los ultimos 2 meses", k: F(700, "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "cuanto le he pagado a la cooperativa en total", k: F(6000, "NIO"), zona: "6 deudas" },
    { q: "cuanto gaste en total en octubre", k: F([G("2026-10"), GA("2026-10")], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "vendi 3 mil", k: D(i(3000, "NIO")), zona: "1 asiento" },
    { q: "gaste quinientos en bus", k: D(g(500, "NIO")), zona: "1 asiento" },
    { q: "how much do i have in banpro", k: F(11000, "NIO"), zona: "8 idioma" },
    { q: "le gane mas al puesto este mes o el pasado", k: F([r2(vDic - merc("2026-12")), r2(vNov - merc("2026-11"))], "NIO"), zona: "4 negocio", ley: "16" },
    { q: "cuanto vendi en promedio por semana en octubre", k: F(r2(vOct / 5), "NIO"), zona: "4 promedios/periodos", ley: "19", nota: "oct: semanas dom-sáb 27 sep–3 oct … 25–31: 5" },
  ];
  // semana actual: dom 20 – sáb 26 dic: despensa 900 (20). Bolsas el 18 cae en la semana 13–19.
  T.find((t) => t.q === "cuanto gaste en la semana")!.k = F(900, "NIO", { otra: [r2(900 + 350)] });
  T.find((t) => t.q === "cuanto gaste en la semana")!.nota = "semana dom 20 – sáb 26 dic: solo despensa 900";
  // hoy (24 dic) no hay venta anotada
  T.find((t) => t.q === "cuanto vendi hoy")!.k = ABS;
  return { id: "P1", nombre: "Mercedes Úbeda (sintética), vendedora de mercado", libro: L, turnos: T };
}
