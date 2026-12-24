import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P4 · Andrés Mairena (sintético): diseñador freelance en Managua, cobra en dólares por Upwork, gasta en córdobas. Escribe en los dos idiomas.
export function p4() {
  const R = 36.6243;
  const L = new Libro("es", "NIO", R);
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const up: [string, number, number][] = [["2026-09",4,500],["2026-09",18,650],["2026-10",9,700],["2026-11",2,900],["2026-11",20,380],["2026-12",3,600],["2026-12",17,450]];
  for (const [m, d, a] of up) L.ing(m, d, "Upwork", a, "USD");
  const clases = [2000, 2500, 0, 1800];
  const luz = [880, 940, 910, 960], comida = [4100, 4350, 3900, 3600], gas = [1450, 1600, 1500, 1350];
  M.forEach((m, k) => {
    if (clases[k]) L.ing(m, 15, "Clases de diseño", clases[k]!);
    L.gas(m, 1, "f-casa", "f.casa.renta", "Renta", 7000);
    L.gas(m, 12, "f-casa", "f.casa.servicios", "Luz", luz[k]!);
    L.gas(m, 8, "f-casa", "f.casa.internet", "Internet", 1100);
    L.gas(m, 6, "f-alimentos", "f.alimentos.despensa", "Comida", comida[k]!);
    L.gas(m, 16, "f-transporte", "f.transporte.gasolina", "Gasolina moto", gas[k]!);
    L.gas(m, 10, "f-casa", "f.casa.otros", "Adobe", 23, "USD");
    if (m !== "2026-12") L.gas(m, 28, "f-creditos", "f.creditos.consumo", "Cuota Avanz", 1800, "NIO", { loanId: "avanz" });
  });
  L.s.loans.push({ id: "avanz", lender: "Banco Avanz", who: "entity", kind: "interest", amountMinor: 2000000, currency: "NIO", aprBps: 2200, takenOn: "2026-07-28", dueDay: 28, book: "fixed", note: "" });
  L.s.cards.push({ id: "c-bac", name: "BAC Credomatic", issuer: "BAC", mark: "bac", color: "#c00", last4: "1120", currency: "USD", limitMinor: 100000, dueDay: 15, aprBps: 3600, autopay: null, rewards: "", snaps: [{ on: "2026-12-01", at: "2026-12-01T12:00:00.000Z", balanceMinor: 42000, minMinor: 2500, src: "manual" }] });
  L.cuenta("BAC dólares", "acct-bacusd", { "2026-09": 900, "2026-10": 1300, "2026-11": 1900, "2026-12": 2400 }, "USD");
  L.cuenta("Lafise córdobas", "acct-lafise", { "2026-09": 5000, "2026-10": 4200, "2026-11": 3800, "2026-12": 4500 });
  const upM = (m: string) => L.suma((f) => f.mes === m && f.concept === "Upwork");
  const nio = (m: string) => L.ingreso((f) => f.mes === m && f.cur === "NIO");
  const conv = (usd: number, cords: number) => r2(cords + usd * R);
  const gN = (m: string) => L.gasto((f) => f.mes === m && f.cur === "NIO");
  const T: Turno[] = [
    { q: "buenas", k: S, zona: "10 trato" },
    { q: "cuanto gane en upwork este mes", k: F(upM("2026-12"), "USD"), zona: "3 categoría", ley: "24" },
    { q: "how much did upwork pay me in november", k: F(upM("2026-11"), "USD"), zona: "8 idioma", ley: "24" },
    { q: "y en octubre", k: F(upM("2026-10"), "USD"), zona: "9 hilo" },
    { q: "cuanto es eso en cordobas", k: F(r2(upM("2026-10") * R), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "cuanto gane en total este mes", k: F([conv(upM("2026-12"), nio("2026-12")), nio("2026-12")], "NIO", { alt: [{ v: upM("2026-12"), cur: "USD" }] }), zona: "7 moneda", ley: "38", nota: "acepto el total convertido con la tasa del libro o las dos monedas por separado", nueva: true },
    { q: "how much did i earn in december in dollars", k: F([r2(upM("2026-12") + 1800 / R), upM("2026-12")], "USD"), zona: "7 moneda", ley: "40" },
    { q: "cuanto gane con las clases en el año", k: F(6300, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste este mes", k: F([r2(gN("2026-12") + 23 * R), gN("2026-12")], "NIO"), zona: "2 periodo", ley: "9", nota: "Adobe va en dólares: acepto el total convertido o los córdobas con los dólares nombrados aparte" },
    { q: "cuanto pago de adobe", k: F(23, "USD"), zona: "3 categoría" },
    { q: "cuanto pago de adobe en cordobas", k: F(r2(23 * R), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "cuanto gaste en comida este mes", k: F(3600, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en gasolina en noviembre", k: F(1500, "NIO"), zona: "3 categoría" },
    { q: "promedio de gasolina en los ultimos tres meses", k: F(r2((1600 + 1500 + 1350) / 3), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "cuanto pago de luz en promedio", k: F(r2((880 + 940 + 910 + 960) / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8", hueco: "periodo no dicho: leo la cobertura" },
    { q: "cuanto debo en la BAC", k: F(420, "USD"), zona: "6 deudas", ley: "39" },
    { q: "cuanto debo en la BAC en cordobas", k: F(r2(420 * R), "NIO"), zona: "7 moneda", ley: "38,39" },
    { q: "cuanto le debo a Avanz", k: GAP, zona: "6 deudas", hueco: "saldo de préstamo con interés sin tabla de pagos" },
    { q: "cuanto es la cuota de avanz", k: F(1800, "NIO"), zona: "6 deudas" },
    { q: "ya pague la cuota de diciembre", k: GAP, zona: "6 deudas", hueco: "estado de la cuota del mes: forma sin ley" },
    { q: "cuanto me queda este mes", k: F(Math.abs(r2(conv(upM("2026-12"), nio("2026-12")) - (gN("2026-12") + 23 * R) - 1800)), "NIO", { aviso: /cuota/i }), zona: "5 saldos", ley: "12", nota: "la cuota de diciembre (día 28) no está pagada: se resta, nombrada" },
    { q: "cuanto tengo en BAC dolares", k: F(2400, "USD"), zona: "5 saldos" },
    { q: "cuanto tengo en lafise", k: F(4500, "NIO"), zona: "5 saldos" },
    { q: "cuanto tengo en total", k: F([conv(2400, 4500), 4500], "NIO", { alt: [{ v: 2400, cur: "USD" }], aviso: /sin contar lo que debes|sin restar|no resta|without/i }), zona: "5 saldos", ley: "2,32" },
    { q: "total in dollars", k: F(r2(2400 + 4500 / R), "USD"), zona: "7 moneda", ley: "40" },
    { q: "cuanto debo en total", k: GAP, zona: "6 deudas", hueco: "saldo del préstamo Avanz sin tabla: no hay total cerrado" },
    { q: "how much did i spend on rent this year", k: F(28000, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "how much do i spend on internet", k: F(1100, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "how much on food last month", k: F(3900, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "cuanto gane en septiembre", k: F([conv(1150, 2000), 2000], "NIO", { alt: [{ v: 1150, cur: "USD" }] }), zona: "2 periodo" },
    { q: "cuanto gane en agosto", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto pago de netflix", k: ABS, zona: "10 ausencia" },
    { q: "how much did fiverr pay me", k: ABS, zona: "10 ausencia" },
    { q: "cuanto le debo a mi tio", k: ABS, zona: "10 ausencia" },
    // dictados
    { q: "me cayeron 500 de upwork", k: D(i(500, "USD")), zona: "1 asiento", ley: "24", nueva: true, nota: "Upwork cobra en dólares en este libro; el dictado no nombra moneda" },
    { q: "upwork paid me 300", k: D(i(300, "USD")), zona: "8 idioma", ley: "24" },
    { q: "saque 200 de freelance", k: D(i(200)), zona: "1 asiento", ley: "7" },
    { q: "saque 100 dolares de BAC", k: D(mv(100, "USD")), zona: "1 asiento", ley: "1" },
    { q: "cambie 100 dolares a cordobas", k: GAP, zona: "7 moneda", hueco: "cambio de moneda en la superficie 1.3 (la consulta CAMBIO fue ley de la 1.20)" },
    { q: "pague 1800 de la cuota de avanz", k: D({ op: "prestamo|abono|gasto", amt: 1800, cur: "NIO" }), zona: "6 deudas", ley: "9", nota: "acepto el borrador si lleva la cuota; su naturaleza la mide el «gasté» de después" },
    { q: "pague 150 de la bac", k: D(ab(150, "USD")), zona: "6 deudas" },
    { q: "gaste 400 en gasolina", k: D(g(400, "NIO")), zona: "1 asiento" },
    { q: "pague 23 de adobe", k: D(g(23, "USD")), zona: "1 asiento", nota: "Adobe vive en dólares en el libro" },
    { q: "spent 30 dollars on fonts and 15 on a plugin", k: D(g(30, "USD"), g(15, "USD")), zona: "7 moneda", ley: "34" },
    { q: "pague 900 de luz y 1100 de internet", k: D(g(900, "NIO"), g(1100, "NIO")), zona: "1 asiento", ley: "29" },
    { q: "gaste 12 verdes en un cafe con un cliente", k: D(g(12, "USD")), zona: "7 moneda", ley: "35" },
    { q: "almuerzo 250 cords", k: D(g(250, "NIO")), zona: "7 moneda", ley: "25,36" },
    { q: "me dieron 50 de propina en una clase", k: D(i(50)), zona: "1 asiento", ley: "23" },
    { q: "got a loan 1000", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "le preste 50 dolares a Ernesto", k: D(pr(50, "USD")), zona: "6 deudas" },
    { q: "Ernesto 50", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "di 100 al portero", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "le di 300 de mesada a mi sobrino", k: GAP, zona: "1 asiento", ley: "28", hueco: "«di» a persona con concepto (mesada): la ley 28 cubre persona sin concepto" },
    { q: "spent", k: ASK, zona: "1 asiento" },
    { q: "gaste 500 ayer", k: ASK, zona: "1 asiento" },
    { q: "pague 7000 de renta hoy", k: D(g(7000, "NIO")), zona: "1 asiento" },
    { q: "aparta 1000 para emergencias", k: D(mv(1000, "NIO")), zona: "1 asiento" },
    { q: "programa adobe de 23 cada mes", k: GAP, zona: "1 asiento", hueco: "salida esperada del programa sin ley en esta superficie" },
    { q: "pon un tope de 4000 a comida", k: GAP, zona: "1 asiento", hueco: "salida esperada del configurar en la superficie 1.3" },
    // hilos
    { q: "cuanto gaste en comida en septiembre", k: F(4100, "NIO"), zona: "3 categoría", nueva: true },
    { q: "y en octubre", k: F(4350, "NIO"), zona: "9 hilo" },
    { q: "y el promedio", k: GAP, zona: "9 hilo", hueco: "promedio en hilo tras dos meses sueltos: periodo heredado sin ley" },
    { q: "how much did upwork pay me this year", k: F(r2(1150 + 700 + 1280 + 1050), "USD"), zona: "8 idioma", nueva: true },
    { q: "and on average per month", k: F(r2((1150 + 700 + 1280 + 1050) / 4), "USD", { aviso: /partial|in progress|so far|parcial|en curso/i }), zona: "9 hilo", ley: "5,8" },
    { q: "en que mes gane mas en upwork", k: F(1280, "USD"), zona: "4 comparaciones" },
    { q: "cuanto mas gane en noviembre que en octubre en upwork", k: F(580, "USD"), zona: "4 comparaciones" },
    { q: "cuanto gaste esta semana", k: F(0, "NIO"), zona: "4 promedios/periodos", ley: "15", nota: "dom 20 – hoy: nada anotado" },
    { q: "cuanto gaste la semana pasada", k: F(1350, "NIO"), zona: "4 promedios/periodos", ley: "15", nota: "dom 13 – sáb 19: gasolina 1350 (16)" },
    { q: "cuanto gane la semana pasada", k: GAP, zona: "4 promedios/periodos", ley: "15", hueco: "semana con ingreso en dos monedas: forma de la cifra sin ley", nota: "dom 13 – sáb 19: clases 1800 (15) y Upwork 450 (17)" },
    // dedazos y largas
    { q: "cuanto gane en upwrok este mes", k: F(1050, "USD"), zona: "8 forma" },
    { q: "cuanto debo en la vac", k: F(420, "USD"), zona: "8 forma" },
    { q: "mira necesito saber cuanto tengo entre las dos cuentas pero en dolares porque un cliente me pregunto si puedo adelantar una compra", k: F(r2(2400 + 4500 / R), "USD"), zona: "8 forma", ley: "40" },
    { q: "cuamto pago de renta", k: F(7000, "NIO"), zona: "8 forma" },
    { q: "cuanto gaste en luz y agua", k: F([960, 3690], "NIO"), zona: "3 categoría", hueco: "periodo no dicho; agua no existe en el libro: forma de la respuesta parcial sin ley" },
    { q: "cuanto gaste en servicios este mes", k: F(960, "NIO", { otra: [r2(960 + 1100)] }), zona: "3 categoría", ley: "13", nota: "Servicios (sub) = Luz" },
    { q: "cuanto gaste en vivienda este mes", k: F([r2(7000 + 960 + 1100 + 23 * R), r2(7000 + 960 + 1100)], "NIO"), zona: "3 categoría", ley: "13" },
    { q: "cuanto gaste desde septiembre", k: GAP, zona: "2 periodo", hueco: "total mixto con cuotas: la convención 2 aplica fuera del «gasté»; aquí es «gasté» con moneda mezclada, sin forma fijada" },
    { q: "thanks", k: S, zona: "10 trato" },
    { q: "que hora es", k: S, zona: "10 trato" },
    { q: "me ayudas a pagar menos impuestos", k: S, zona: "10 trato" },
    { q: "bye", k: S, zona: "10 trato" },
    { q: "how much is my bac minimum payment", k: F(25, "USD"), zona: "6 deudas" },
    { q: "cuanto disponible tengo en la BAC", k: F(580, "USD"), zona: "6 deudas" },
    { q: "cuanto gaste en julio", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gane en clases en noviembre", k: F(0, "NIO"), zona: "3 categoría", nota: "noviembre sin clases: cero honesto o ausencia del mes para esa fuente" },
    { q: "cuanto gaste en comida y gasolina este mes", k: F(4950, "NIO"), zona: "3 categoría" },
    { q: "cuanto mas gaste en comida en octubre que en diciembre", k: F(750, "NIO"), zona: "4 comparaciones" },
    { q: "cuanto gane en los ultimos 3 meses en upwork", k: F(r2(700 + 1280 + 1050), "USD", { otra: [1050] }), zona: "4 promedios/periodos", ley: "21" },
    { q: "cuanto gaste en luz en septiembre", k: F(880, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en comida en el año", k: F(15950, "NIO"), zona: "3 categoría" },
    { q: "cuanto pague de cuotas a avanz", k: F(5400, "NIO"), zona: "6 deudas" },
    { q: "how much did i spend on gas last month", k: F(1500, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "cuanto tengo en bac en cordobas", k: F(r2(2400 * R), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "cuanto tengo en lafise en dolares", k: F(r2(4500 / R), "USD"), zona: "7 moneda", ley: "40" },
    { q: "gaste mil en comida", k: D(g(1000, "NIO")), zona: "1 asiento" },
    { q: "me pagaron 400 de una clase de diseño", k: D(i(400, "NIO")), zona: "1 asiento" },
    { q: "cuanto me pagan por clase", k: GAP, zona: "3 categoría", hueco: "precio por unidad sin conteo de clases en el libro" },
    { q: "cuanto gane en upwork en promedio los ultimos 2 meses", k: F(r2((1280 + 1050) / 2), "USD", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
  ];
  // noviembre sin clases: cero o ausencia, ambas honestas
  T.find((t) => t.q === "cuanto gane en clases en noviembre")!.k = GAP;
  T.find((t) => t.q === "cuanto gane en clases en noviembre")!.hueco = "fuente sin línea en el mes: cero o ausencia, sin ley";
  return { id: "P4", nombre: "Andrés Mairena (sintético), diseñador que cobra en dólares", libro: L, turnos: T };
}
