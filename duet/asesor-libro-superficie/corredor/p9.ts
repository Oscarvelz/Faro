import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P9 · Yahaira Blandón (sintética): enfermera en Miami, paga en dólares y mantiene una casa en Matagalpa que paga en córdobas. Tiene tarjeta y cuotas de unos muebles.
export function p9() {
  const R = 36.6243;
  const L = new Libro("es", "USD", R);
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const pay: [string, number][] = [["2026-09",4],["2026-09",18],["2026-10",2],["2026-10",16],["2026-10",30],["2026-11",13],["2026-11",27],["2026-12",11]];
  for (const [m, d] of pay) L.ingFijo(m, d, "Salario hospital", 2100, "USD");
  L.ing("2026-11", 22, "Turno extra", 380, "USD"); L.ing("2026-12", 20, "Turno extra", 420, "USD");
  const food = [430, 460, 445, 520];
  M.forEach((m, k) => {
    L.gas(m, 1, "f-casa", "f.casa.renta", "Renta apartamento", 1600, "USD");
    L.gas(m, 7, "f-alimentos", "f.alimentos.despensa", "Supermercado", food[k]!, "USD");
    L.gas(m, 10, "f-familia", "f.familia.otros", "Cuidador casa Matagalpa", 4500, "NIO");
    L.gas(m, 10, "f-casa", "f.casa.servicios", "Luz Matagalpa", 650, "NIO");
    L.gas(m, 6, "f-remesas", "f.remesas.envios", "Remesa abuela", 150, "USD");
    L.gas(m, 14, "f-seguros", "f.seguros.medico", "Seguro médico", 210, "USD");
    if (m !== "2026-12") L.gas(m, 28, "f-creditos", "f.creditos.consumo", "Cuota muebles", 150, "USD", { loanId: "muebles" });
  });
  L.s.loans.push({ id: "muebles", lender: "Tienda de muebles", who: "entity", kind: "plain", amountMinor: 180000, currency: "USD", aprBps: 0, takenOn: "2026-08-28", dueDay: 28, book: "fixed", note: "" });
  L.s.loans.push({ id: "tia", lender: "Tía Mayra", who: "person", kind: "plain", amountMinor: 1500000, currency: "NIO", aprBps: 0, takenOn: "2026-10-15", book: "fixed", note: "" });
  L.gas("2026-11", 15, "f-creditos", "f.creditos.personal", "Pago a tía Mayra", 5000, "NIO", { loanId: "tia" });
  L.s.cards.push({ id: "c-cap", name: "Capital One Quicksilver", issuer: "Capital One", mark: "capitalone", color: "#004", last4: "5502", currency: "USD", limitMinor: 300000, dueDay: 25, aprBps: 2799, autopay: null, rewards: "", snaps: [{ on: "2026-12-01", at: "2026-12-01T12:00:00.000Z", balanceMinor: 118000, minMinor: 4000, src: "manual" }] });
  L.cuenta("Wells Fargo", "acct-wf", { "2026-09": 2300, "2026-10": 2900, "2026-11": 3100, "2026-12": 3650 }, "USD");
  L.cuenta("Banpro Matagalpa", "acct-bpm", { "2026-09": 18000, "2026-10": 15500, "2026-11": 14000, "2026-12": 12500 }, "NIO");
  const I = (m: string) => L.ingreso((f) => f.mes === m);
  const gU = (m: string) => L.gasto((f) => f.mes === m && f.cur === "USD");
  const gN = (m: string) => L.gasto((f) => f.mes === m && f.cur === "NIO");
  const T: Turno[] = [
    { q: "hola", k: S, zona: "10 trato" },
    { q: "cuanto gane este mes", k: F(I("2026-12"), "USD"), zona: "2 periodo" },
    { q: "cuanto gaste este mes", k: F([r2(gU("2026-12") + gN("2026-12") / R), gU("2026-12")], "USD", { alt: [{ v: gN("2026-12"), cur: "NIO" }] }), zona: "7 moneda", ley: "38,9", nota: "acepto el total convertido a la tasa del libro, o los dólares con los córdobas nombrados aparte" },
    { q: "cuanto le pago al cuidador en dolares", k: F(r2(4500 / R), "USD"), zona: "7 moneda", ley: "40" },
    { q: "cuanto le pago al cuidador", k: F(4500, "NIO"), zona: "3 categoría" },
    { q: "cuanto gasto en la casa de matagalpa al mes", k: F(r2(4500 + 650), "NIO", { alt: [{ v: r2((4500 + 650) / R), cur: "USD" }] }), zona: "3 categoría", hueco: "«la casa de Matagalpa» agrupa dos líneas de categorías distintas por nombre: sin ley de agrupación" },
    { q: "a cuanto tengo el dolar", k: F(36.6243, "NIO", { alt: [{ v: 36.62, cur: "NIO" }] }), zona: "7 moneda", ley: "38" },
    { q: "cuantos cordobas son 300 dolares", k: F(r2(300 * R), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "y si lo cambio a 36.8", k: F(r2(300 * 36.8), "NIO"), zona: "7 moneda", ley: "37" },
    { q: "si el cordoba esta a 0.027 cuanto son 4500 cordobas en dolares", k: F(r2(4500 * 0.027), "USD"), zona: "7 moneda", ley: "37" },
    { q: "cuanto son 10000 pesos en dolares", k: GAP, zona: "7 moneda", hueco: "la ley de «pesos» (nombra la tasa que falta) es del módulo contrafactual; su asiento en la superficie del Asesor no está fallado" },
    { q: "cuanto debo en la capital one", k: F(1180, "USD"), zona: "6 deudas", ley: "39" },
    { q: "cuanto le debo a mi tia Mayra", k: F(10000, "NIO"), zona: "6 deudas", ley: "39" },
    { q: "cuanto le debo a mi tia en dolares", k: F(r2(10000 / R), "USD"), zona: "7 moneda", ley: "39,40" },
    { q: "cuanto debo de los muebles", k: F(1350, "USD"), zona: "6 deudas" },
    { q: "cuanto debo en total", k: F([r2(1180 + 1350 + 10000 / R), r2(1180 + 1350)], "USD", { alt: [{ v: 10000, cur: "NIO" }] }), zona: "6 deudas", ley: "39" },
    { q: "cuanto pago de cuota de muebles", k: F(150, "USD"), zona: "6 deudas" },
    { q: "cuanto me queda este mes", k: F(Math.abs(r2(I("2026-12") - gU("2026-12") - gN("2026-12") / R - 150)), "USD", { aviso: /cuota|muebles/i }), zona: "5 saldos", ley: "12,38", nota: "la cuota de los muebles (día 28) no está pagada: se resta, nombrada" },
    { q: "cuanto tengo en wells fargo", k: F(3650, "USD"), zona: "5 saldos" },
    { q: "cuanto tengo en banpro", k: F(12500, "NIO"), zona: "5 saldos" },
    { q: "cuanto tengo en total", k: F([r2(3650 + 12500 / R), 3650], "USD", { alt: [{ v: 12500, cur: "NIO" }], aviso: /sin contar lo que debes|sin restar|no resta|without/i }), zona: "5 saldos", ley: "2,32,38" },
    { q: "cuanto tengo en total en cordobas", k: F(r2(3650 * R + 12500), "NIO"), zona: "7 moneda", ley: "38,32" },
    { q: "cuanto gane en noviembre", k: F(I("2026-11"), "USD"), zona: "2 periodo" },
    { q: "cuanto gane con turnos extra", k: F([420, 800], "USD"), zona: "3 categoría", hueco: "periodo no dicho" },
    { q: "cuanto mando a mi abuela al mes", k: F(150, "USD"), zona: "3 categoría" },
    { q: "cuanto le he mandado a mi abuela en cordobas desde septiembre", k: F(r2(600 * R), "NIO"), zona: "7 moneda", ley: "38" },
    { q: "promedio de supermercado los ultimos tres meses", k: F(r2((460 + 445 + 520) / 3), "USD", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "cuanto gaste en super la semana pasada", k: F(0, "USD", { otra: [520] }), zona: "4 promedios/periodos", ley: "15" },
    { q: "cuanto gane en los ultimos dos meses", k: F(r2(I("2026-11") + I("2026-12")), "USD", { otra: [I("2026-12")] }), zona: "4 promedios/periodos", ley: "21" },
    { q: "gane mas en octubre o noviembre", k: F([I("2026-10"), I("2026-11")], "USD"), zona: "4 comparaciones" },
    { q: "cuanto gaste en luz de matagalpa este año", k: F(2600, "NIO"), zona: "3 categoría" },
    { q: "cuanto gane en agosto", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto pago de carro", k: ABS, zona: "10 ausencia" },
    { q: "cuanto le debo a mi prima", k: ABS, zona: "10 ausencia" },
    { q: "cuanto gaste en netflix", k: ABS, zona: "10 ausencia" },
    { q: "how much did i spend on groceries this month", k: F(520, "USD"), zona: "8 idioma", ley: "20" },
    { q: "how much do i owe on my credit card", k: F(1180, "USD"), zona: "8 idioma" },
    { q: "how much is the caretaker in dollars", k: F(r2(4500 / R), "USD"), zona: "8 idioma", ley: "40" },
    { q: "cuanto gaste en rent este mes", k: F(1600, "USD"), zona: "8 idioma", ley: "20" },
    { q: "cuanto pago de health insurance", k: F(210, "USD"), zona: "8 idioma", ley: "20" },
    // dictados
    { q: "me pagaron 2100", k: D(i(2100, "USD")), zona: "1 asiento", nueva: true },
    { q: "le pague 4500 al cuidador", k: D(g(4500, "NIO")), zona: "1 asiento", nota: "el cuidador se paga en córdobas en el libro; el dictado no nombra moneda" },
    { q: "pague 4500 cords al cuidador y 650 de luz", k: D(g(4500, "NIO"), g(650, "NIO")), zona: "7 moneda", ley: "34,36,29" },
    { q: "le mande 150 a mi abuela", k: D(g(150, "USD")), zona: "1 asiento" },
    { q: "pague 150 de los muebles", k: D({ op: "prestamo|abono|gasto", amt: 150, cur: "USD" }), zona: "6 deudas" },
    { q: "le pague 5000 cordobas a mi tia", k: D({ op: "prestamo|abono", amt: 5000, cur: "NIO" }), zona: "6 deudas" },
    { q: "pague 300 de la capital one", k: D(ab(300, "USD")), zona: "6 deudas" },
    { q: "gaste 80 en el super y 1000 cordobas en la farmacia", k: D(g(80, "USD"), g(1000, "NIO")), zona: "7 moneda", ley: "34" },
    { q: "gaste 500 cordobas y 200 en gas de la casa", k: D(g(500, "NIO"), g(200, "NIO")), zona: "7 moneda", ley: "34" },
    { q: "me pagaron 420 de turno extra", k: D(i(420, "USD")), zona: "1 asiento" },
    { q: "saque 300 de wells fargo", k: D(mv(300, "USD")), zona: "1 asiento", ley: "1" },
    { q: "saque 200 del salario", k: D(i(200, "USD")), zona: "1 asiento", ley: "7" },
    { q: "got a loan 2000", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "mi tia me presto 3000 cordobas mas", k: D(pr(3000, "NIO")), zona: "6 deudas" },
    { q: "le preste 100 a alguien del trabajo", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "le preste 100 a mi compañera Liz", k: D(pr(100, "USD")), zona: "6 deudas" },
    { q: "di 50 para el baby shower de la unidad", k: D(g(50, "USD")), zona: "1 asiento", ley: "28" },
    { q: "le di 60 a Liz", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "super 95", k: D(g(95, "USD")), zona: "1 asiento", ley: "25" },
    { q: "Liz 40", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "gaste 15 verdes en almuerzo", k: D(g(15, "USD")), zona: "7 moneda", ley: "35" },
    { q: "spent 60 on scrubs", k: D(g(60, "USD")), zona: "8 idioma" },
    { q: "gaste", k: ASK, zona: "1 asiento" },
    { q: "pague 200 ayer", k: ASK, zona: "1 asiento" },
    { q: "aparta 200 para el viaje a Nicaragua", k: D(mv(200, "USD")), zona: "1 asiento" },
    { q: "pon limite de 500 al super", k: GAP, zona: "1 asiento", hueco: "salida esperada del configurar en la superficie 1.3" },
    // hilos
    { q: "cuanto gaste en super en septiembre", k: F(430, "USD"), zona: "3 categoría", nueva: true },
    { q: "y en octubre", k: F(460, "USD"), zona: "9 hilo" },
    { q: "y en diciembre", k: F(520, "USD"), zona: "9 hilo" },
    { q: "cuanto debo en la capital one", k: F(1180, "USD"), zona: "6 deudas", nueva: true },
    { q: "y cuanto es lo minimo", k: F(40, "USD"), zona: "9 hilo" },
    { q: "y cuanto disponible me queda", k: F(1820, "USD"), zona: "9 hilo" },
    // dedazos y largas
    { q: "cuanto le debo a mi tia mayra en cordobas y en dolares porque ella me pregunto y no se que decirle", k: F(10000, "NIO", { alt: [{ v: r2(10000 / R), cur: "USD" }] }), zona: "8 forma", ley: "39" },
    { q: "cuanto gane este mez", k: F(I("2026-12"), "USD"), zona: "8 forma" },
    { q: "cuanto debo en la capitl one", k: F(1180, "USD"), zona: "8 forma" },
    { q: "cuanto gasto en matagalpa", k: GAP, zona: "8 forma", hueco: "agrupación por lugar sin ley" },
    { q: "cuanto gaste en seguro medico este año", k: F(840, "USD"), zona: "3 categoría" },
    { q: "cuanto gaste ayer", k: ABS, zona: "2 periodo" },
    { q: "cuanto gane la semana pasada", k: F(420, "USD"), zona: "4 promedios/periodos", ley: "15", nota: "dom 13 – sáb 19: nada; dom 20: turno extra 420 cae en esta semana" },
    { q: "en que gasto mas", k: F([1600, 6400], "USD"), zona: "3 categoría", hueco: "periodo no dicho; el cuidador en córdobas convertido (≈ US$122) no gana" },
    { q: "gracias", k: S, zona: "10 trato" },
    { q: "eres una inteligencia artificial?", k: S, zona: "10 trato" },
    { q: "me recomiendas pagar la tarjeta primero o los muebles", k: S, zona: "10 trato" },
    { q: "buenas noches", k: S, zona: "10 trato" },
    { q: "cuanto gaste en julio", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto he pagado de los muebles", k: F(450, "USD"), zona: "6 deudas" },
    { q: "cuanto le pague a mi tia", k: F(5000, "NIO"), zona: "6 deudas" },
    { q: "cuanto entro en el banpro este mes", k: GAP, zona: "5 saldos", hueco: "flujo de una cuenta guardada por su saldo de cierre: forma sin ley" },
    { q: "cuanto gane en octubre", k: F(I("2026-10"), "USD"), zona: "2 periodo" },
    { q: "cuanto gaste en super en noviembre", k: F(445, "USD"), zona: "3 categoría" },
    { q: "cuanto he pagado de renta desde septiembre", k: F(6400, "USD"), zona: "3 categoría" },
    { q: "cuanto le pago al cuidador al año", k: GAP, zona: "4 promedios/periodos", hueco: "proyección anual de una línea fija: forma sin ley" },
    { q: "cuanto he pagado al cuidador desde septiembre", k: F(18000, "NIO"), zona: "3 categoría" },
    { q: "me pagaron dos mil cien", k: D(i(2100, "USD")), zona: "1 asiento" },
    { q: "pague seiscientos cincuenta cords de luz", k: D(g(650, "NIO")), zona: "7 moneda", ley: "36" },
    { q: "how much did i send my grandma this year", k: F(600, "USD"), zona: "8 idioma" },
    { q: "how much is left on my card limit", k: F(1820, "USD"), zona: "8 idioma" },
    { q: "cuanto tengo en banpro en dolares", k: F(r2(12500 / R), "USD"), zona: "7 moneda", ley: "40" },
  ];
  // corrección de mi clave antes de correr: «la semana pasada» = dom 13 – sáb 19: sin ingresos
  const t = T.find((x) => x.q === "cuanto gane la semana pasada")!; t.k = F(0, "USD", { otra: [420] }); t.nota = "dom 13 – sáb 19: sin ingresos (el turno extra del 20 cae en esta semana)";
  return { id: "P9", nombre: "Yahaira Blandón (sintética), enfermera en Miami con casa en Matagalpa", libro: L, turnos: T };
}
