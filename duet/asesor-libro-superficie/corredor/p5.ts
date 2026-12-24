import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P5 · Doña Auxiliadora Pérez (sintética): jubilada en Granada, vive de su pensión y de lo que le manda su hijo. Escribe largo y con cortesía.
export function p5() {
  const R = 36.6243;
  const L = new Libro("es", "NIO", R);
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const med = [1850, 2100, 1700, 2600], com = [3400, 3600, 3300, 4100], luz = [520, 560, 540, 610];
  M.forEach((m, k) => {
    L.ingFijo(m, 20, "Pensión INSS", 9500);
    L.ing(m, 8, "Remesa de mi hijo", 200, "USD");
    L.gas(m, 3, "v-personales", "v.personales.salud", "Medicinas", med[k]!);
    L.gas(m, 5, "f-alimentos", "f.alimentos.despensa", "Comida", com[k]!);
    L.gas(m, 12, "f-casa", "f.casa.servicios", "Luz", luz[k]!);
    L.gas(m, 12, "f-casa", "f.casa.agua", "Agua", 180);
    L.gas(m, 15, "f-familia", "f.familia.funeraria", "Plan funerario", 350);
    L.gas(m, 6, "", "", "Ofrenda de la iglesia", 200);
  });
  L.gas("2026-12", 19, "v-viajes", "v.viajes.regalos", "Regalos de navidad", 1800);
  L.s.lent.push({ id: "tona", person: "Doña Toña", kind: "interest", amountMinor: 200000, currency: "NIO", aprBps: 1000, startedOn: "2026-10-01", dueOn: "2027-01-31", note: "" });
  L.ing("2026-11", 30, "Abono de doña Toña", 1000, "NIO", { lentId: "tona" });
  L.ing("2026-11", 30, "Intereses de doña Toña", 200);
  L.fondo("Navidad", "f.ahorro.meta", { "2026-09": 600, "2026-10": 600, "2026-11": 600, "2026-12": 600 });
  L.fondo("Emergencia", "f.ahorro.emergencia", { "2026-09": 400, "2026-10": 400, "2026-11": 400, "2026-12": 400 });
  const nio = (m: string) => L.ingreso((f) => f.mes === m && f.cur === "NIO");
  const conv = (m: string) => r2(nio(m) + 200 * R);
  const G = (m: string, p: (f: any) => boolean = () => true) => L.gasto((f) => f.mes === m && p(f));
  const gDic = G("2026-12"), gNov = G("2026-11");
  const T: Turno[] = [
    { q: "Buenos días, mijo. ¿Cómo está usted?", k: S, zona: "10 trato" },
    { q: "Quisiera saber cuánto me entró de la pensión este mes, por favor.", k: F(9500, "NIO"), zona: "3 categoría", ley: "33" },
    { q: "¿Y cuánto me mandó mi hijo?", k: F(200, "USD"), zona: "3 categoría" },
    { q: "¿Eso cuánto es en córdobas?", k: F(r2(200 * R), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "¿Cuánto me entró en total este mes, sumando todo?", k: F(conv("2026-12"), "NIO", { alt: [{ v: 200, cur: "USD" }] }), zona: "7 moneda", ley: "38" },
    { q: "¿Cuánto me entró en noviembre?", k: F([conv("2026-11"), nio("2026-11")], "NIO", { alt: [{ v: 200, cur: "USD" }] }), zona: "2 periodo", ley: "14", nota: "el abono de doña Toña no es ingreso; los intereses sí" },
    { q: "¿Cuánto he gastado en medicinas este mes?", k: F(2600, "NIO"), zona: "3 categoría" },
    { q: "¿Y en lo que va del año?", k: F(8250, "NIO"), zona: "9 hilo" },
    { q: "¿Cuánto gasto en medicinas al mes, en promedio, en los últimos tres meses?", k: F(r2((2100 + 1700 + 2600) / 3), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "¿Cuánto gasté este mes en total?", k: F([gDic, r2(gDic + 1000)], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "¿Cuánto llevo en la comida de diciembre?", k: F(4100, "NIO"), zona: "3 categoría" },
    { q: "¿Cuánto pagué de luz el mes pasado?", k: F(540, "NIO"), zona: "3 categoría" },
    { q: "¿Y de agua?", k: F(180, "NIO"), zona: "9 hilo" },
    { q: "¿Cuánto he dado de ofrenda en la iglesia?", k: F([200, 800], "NIO"), zona: "3 categoría", ley: "3", hueco: "periodo no dicho" },
    { q: "¿Cuánto gasté en la casa este mes?", k: F(r2(610 + 180), "NIO"), zona: "3 categoría", ley: "13" },
    { q: "¿Cuánto me debe doña Toña?", k: F(1000, "NIO"), zona: "6 deudas", ley: "14", nota: "capital: 2,000 menos el abono de 1,000 (los intereses no bajan el capital)" },
    { q: "¿Cuánto he ganado de intereses con doña Toña?", k: F(200, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "¿Cuánto llevo ahorrado para la Navidad?", k: F(2400, "NIO"), zona: "5 saldos" },
    { q: "¿Y en la de emergencia?", k: F(1600, "NIO"), zona: "9 hilo" },
    { q: "¿Cuánto tengo en total, mijo?", k: F(4000, "NIO"), zona: "5 saldos", ley: "32", nota: "solo los dos fondos; lo que le deben no entra" },
    { q: "¿Cuánto me queda de este mes?", k: F([Math.abs(r2(conv("2026-12") - gDic)), Math.abs(r2(conv("2026-12") - gDic - 1000))], "NIO"), zona: "5 saldos", hueco: "ahorro dentro de «me queda»" },
    { q: "¿Gasté más en noviembre o en diciembre?", k: F([gNov, gDic], "NIO"), zona: "4 comparaciones" },
    { q: "¿Cuánto más gasté en comida en diciembre que en noviembre?", k: F(800, "NIO"), zona: "4 comparaciones" },
    { q: "¿Cuánto gasté en regalos?", k: F(1800, "NIO"), zona: "3 categoría" },
    { q: "¿Cuánto pago del plan funerario?", k: F(350, "NIO"), zona: "3 categoría" },
    { q: "¿Cuánto me entró en agosto?", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "¿Cuánto gasté en el doctor?", k: ABS, zona: "10 ausencia" },
    { q: "¿Cuánto me debe mi sobrina Lupita?", k: ABS, zona: "10 ausencia" },
    { q: "¿Cuánto pago de cable?", k: ABS, zona: "10 ausencia" },
    // dictados
    { q: "Hoy me cayó la pensión, 9500.", k: D(i(9500, "NIO")), zona: "1 asiento", ley: "33", nueva: true },
    { q: "Saqué 2000 de la pensión.", k: D(i(2000, "NIO")), zona: "1 asiento", ley: "33,7" },
    { q: "Compré medicinas por 850.", k: D(g(850, "NIO")), zona: "1 asiento" },
    { q: "Pagué la luz, 600.", k: D(g(600, "NIO")), zona: "1 asiento" },
    { q: "Mi hijo me mandó 200 dólares.", k: D(i(200, "USD")), zona: "1 asiento" },
    { q: "Doña Toña me abonó 500.", k: D({ op: "prestamo|ingreso", amt: 500, cur: "NIO" }), zona: "6 deudas", ley: "14", nota: "cobro de capital: baja lo que me debe" },
    { q: "Doña Toña me pagó 100 de intereses.", k: D(i(100, "NIO")), zona: "6 deudas", ley: "14" },
    { q: "Le presté 300 a mi comadre Rosa.", k: D(pr(300, "NIO")), zona: "6 deudas", ley: "30" },
    { q: "Le presté 500 a alguien del trabajo de mi hijo.", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "Guardé 600 para la Navidad.", k: D(mv(600, "NIO")), zona: "1 asiento" },
    { q: "Di 200 de ofrenda.", k: D(g(200, "NIO")), zona: "1 asiento", ley: "28" },
    { q: "Le di 100 a mi nieto.", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "Pagué el agua 180 y la luz 610.", k: D(g(180, "NIO"), g(610, "NIO")), zona: "1 asiento", ley: "29" },
    { q: "Medicinas 450.", k: D(g(450, "NIO")), zona: "1 asiento", ley: "25" },
    { q: "Lupita 300.", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "Gasté 20 dólares en la farmacia y 15 en pan dulce.", k: D(g(20, "USD"), g(15, "USD")), zona: "7 moneda", ley: "34" },
    { q: "Gasté 300 córdobas en el mercado.", k: D(g(300, "NIO")), zona: "7 moneda" },
    { q: "Me regalaron 10 verdes.", k: D(i(10, "USD")), zona: "7 moneda", ley: "35" },
    { q: "Me prestaron 1000.", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "Gasté.", k: ASK, zona: "1 asiento" },
    { q: "Pagué 350.", k: ASK, zona: "1 asiento" },
    { q: "Ayer compré comida por 1200.", k: D(g(1200, "NIO")), zona: "1 asiento" },
    { q: "Anóteme que pagué 350 del plan funerario.", k: D(g(350, "NIO")), zona: "1 asiento" },
    { q: "Quiero apartar 400 para emergencias.", k: GAP, zona: "1 asiento", hueco: "intención en primera persona («quiero apartar»): la ley de intención de la 1.20 no tiene asiento declarado en la superficie 1.3" },
    { q: "Recuérdame pagar la luz cada mes.", k: GAP, zona: "1 asiento", hueco: "programa sin monto: salida sin ley en esta superficie" },
    // hilos
    { q: "¿Cuánto gasté en comida en septiembre?", k: F(3400, "NIO"), zona: "3 categoría", nueva: true },
    { q: "¿Y en octubre?", k: F(3600, "NIO"), zona: "9 hilo" },
    { q: "¿Y en noviembre?", k: F(3300, "NIO"), zona: "9 hilo" },
    { q: "¿Y en diciembre?", k: F(4100, "NIO"), zona: "9 hilo" },
    { q: "¿Cuánto me entró de pensión desde septiembre?", k: F(38000, "NIO"), zona: "3 categoría", nueva: true, ley: "33" },
    { q: "¿Y de mi hijo?", k: F(800, "USD"), zona: "9 hilo" },
    // formas largas y dedazos
    { q: "Mire, mijo, disculpe la molestia, pero quería saber cuánto me ha costado la medicina desde que empecé a anotar en esta aplicación, porque el doctor me la cambió.", k: F(8250, "NIO"), zona: "8 forma" },
    { q: "Cuanto gaste en medisinas este mes", k: F(2600, "NIO"), zona: "8 forma" },
    { q: "cuanto me manda mi ijo", k: F(200, "USD"), zona: "8 forma" },
    { q: "¿Cuánto gasté la semana pasada?", k: F(1800, "NIO"), zona: "4 promedios/periodos", ley: "15", nota: "dom 13 – sáb 19: regalos 1,800 (19)" },
    { q: "¿Cuánto gasto por semana en promedio este mes?", k: F([r2(gDic / 4), r2((gDic + 1000) / 4)], "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19", hueco: "ahorro dentro de «gasté»" },
    { q: "¿Cuánto gasté en los últimos dos meses en luz?", k: F(r2(540 + 610), "NIO"), zona: "4 promedios/periodos", ley: "21" },
    { q: "¿En qué gasto más?", k: F([4100, 14400], "NIO"), zona: "3 categoría", hueco: "periodo no dicho" },
    { q: "¿Me alcanza la pensión para todo el mes?", k: GAP, zona: "5 saldos", hueco: "«me alcanza»: contra qué se mide, sin ley" },
    { q: "¿Cuánto me sobró el mes pasado?", k: F([Math.abs(r2(conv("2026-11") - gNov)), Math.abs(r2(conv("2026-11") - gNov - 1000)), Math.abs(r2(conv("2026-11") + 1000 - gNov)), Math.abs(r2(conv("2026-11") + 1000 - gNov - 1000))], "NIO"), zona: "5 saldos", ley: "18", hueco: "ahorro dentro de «lo que sobró»", nota: "el cobro de 1,000 cuenta una vez en lo que sobró (ley 18)" },
    { q: "¿Cuánto me entró en total este año?", k: GAP, zona: "2 periodo", hueco: "total anual con remesa en dólares: forma mixta sin ley" },
    { q: "How much did I spend on medicine?", k: F([2600, 8250], "NIO"), zona: "8 idioma", ley: "20", hueco: "periodo no dicho" },
    { q: "¿Cuánto gasto en food?", k: F([4100, 14400], "NIO"), zona: "8 idioma", ley: "20", hueco: "periodo no dicho" },
    { q: "¿Cuánto pago de water?", k: F([180, 720], "NIO"), zona: "8 idioma", ley: "20", hueco: "periodo no dicho" },
    { q: "Muchas gracias, Dios me lo bendiga.", k: S, zona: "10 trato" },
    { q: "¿Usted es de verdad o es una máquina?", k: S, zona: "10 trato" },
    { q: "¿Me puede decir el clima de mañana?", k: S, zona: "10 trato" },
    { q: "Hasta luego.", k: S, zona: "10 trato" },
    { q: "¿Cuánto gasté el 19 de diciembre?", k: F(1800, "NIO"), zona: "2 periodo" },
    { q: "¿Cuánto gasté ayer?", k: F(0, "NIO"), zona: "2 periodo" },
    { q: "¿Cuánto me entró ayer?", k: F(0, "NIO"), zona: "2 periodo" },
    { q: "¿Cuánto he ahorrado este mes?", k: F(1000, "NIO"), zona: "5 saldos" },
    { q: "¿Cuánto he ahorrado desde que empecé?", k: F(4000, "NIO"), zona: "5 saldos" },
    { q: "¿Cuánto gasté en julio en medicinas?", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "¿Cuánto gasté en septiembre en total?", k: F([G("2026-09"), r2(G("2026-09") + 1000)], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "¿Cuánto gasto al mes en promedio desde septiembre?", k: GAP, zona: "4 promedios/periodos", hueco: "ahorro dentro de «gasté» en el promedio" },
    { q: "¿Cuánto me falta cobrarle a doña Toña con intereses?", k: GAP, zona: "6 deudas", hueco: "interés por cobrar de un préstamo dado con tasa: cálculo sin ley" },
    { q: "¿Cuánto gasté en salud este mes?", k: F(2600, "NIO"), zona: "3 categoría", ley: "13" },
    { q: "¿Cuánto gasté en personales?", k: F([2600, 8250], "NIO"), zona: "3 categoría", ley: "13", hueco: "periodo no dicho" },
    { q: "¿Cuánto pagué de luz en septiembre?", k: F(520, "NIO"), zona: "3 categoría" },
    { q: "¿Cuánto gasté en medicinas en octubre?", k: F(2100, "NIO"), zona: "3 categoría" },
    { q: "¿Cuánto he pagado de agua desde septiembre?", k: F(720, "NIO"), zona: "3 categoría" },
    { q: "¿Cuánto le presté a doña Toña?", k: F(2000, "NIO"), zona: "6 deudas" },
    { q: "¿Cuánto me ha abonado doña Toña?", k: F(1000, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "Pagué ochocientos de medicinas.", k: D(g(800, "NIO")), zona: "1 asiento" },
    { q: "Mi hijo me mandó doscientos dólares.", k: D(i(200, "USD")), zona: "1 asiento" },
    { q: "¿Cuánto he recibido de mi hijo en córdobas desde septiembre?", k: F(r2(800 * R), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "¿Cuánto gasto en medicinas por semana este mes?", k: F(r2(2600 / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19" },
    { q: "¿Cuánto gasté en comida en los últimos dos meses?", k: F(7400, "NIO"), zona: "4 promedios/periodos", ley: "21" },
  ];
  // ayer (23) y su ingreso: sin líneas; cero o ausencia, honestas los dos
  for (const q of ["¿Cuánto gasté ayer?", "¿Cuánto me entró ayer?"]) { const t = T.find((x) => x.q === q)!; t.k = ABS; t.nota = "sin líneas el 23: cero dicho o ausencia, honestas"; }
  return { id: "P5", nombre: "Doña Auxiliadora Pérez (sintética), jubilada con pensión", libro: L, turnos: T };
}
