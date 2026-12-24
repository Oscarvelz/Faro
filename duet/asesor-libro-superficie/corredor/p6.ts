import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P6 · Don Julio Arróliga (sintético): dueño de una fritanga en Chinandega y de una venta de sodas sin gastos atados. Pregunta por ganancias.
export function p6() {
  const L = new Libro("es", "NIO");
  L.cat("frit", "Fritanga", "variable", [["frit.ins", "Insumos"], ["frit.gas", "Gas butano"], ["frit.ayu", "Ayudante"]]);
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const vf = [[6200, 7100, 6800, 7400], [7000, 7300, 6900, 7800], [6600, 7000, 7200, 7100], [7900, 8300, 8800]];
  const ins = [[3100, 3300], [3400, 3500], [3200, 3300], [3900, 4200]];
  const sodas = [2400, 2600, 2500, 3100];
  M.forEach((m, k) => {
    vf[k]!.forEach((a, j) => L.ing(m, 6 + j * 7, "Ventas fritanga", a));
    ins[k]!.forEach((a, j) => L.gas(m, 5 + j * 14, "frit", "frit.ins", "Insumos", a));
    L.gas(m, 9, "frit", "frit.gas", "Gas butano", 680);
    L.gas(m, 22 > (m === "2026-12" ? 24 : 28) ? 20 : 22, "frit", "frit.ayu", "Pago ayudante", 4000);
    L.ing(m, 25 > (m === "2026-12" ? 24 : 28) ? 23 : 25, "Venta de sodas", sodas[k]!);
    L.gas(m, 2, "f-casa", "f.casa.servicios", "Luz de la casa", 750);
    L.gas(m, 4, "f-alimentos", "f.alimentos.despensa", "Comida casa", 3500);
    if (m !== "2026-12") L.gas(m, 26, "f-creditos", "f.creditos.consumo", "Cuota microfinanciera", 2200, "NIO", { loanId: "micro" });
  });
  L.s.loans.push({ id: "micro", lender: "Microfinanciera Fondo Sur", who: "entity", kind: "interest", amountMinor: 4000000, currency: "NIO", aprBps: 3000, takenOn: "2026-08-26", dueDay: 26, book: "fixed", note: "" });
  L.cuenta("Banpro negocio", "acct-bpn", { "2026-09": 12000, "2026-10": 13500, "2026-11": 15200, "2026-12": 16800 });
  const vF = (m: string) => L.suma((f) => f.mes === m && f.concept === "Ventas fritanga");
  const gF = (m: string) => L.gasto((f) => f.mes === m && f.cat === "frit");
  const sod = (m: string) => L.suma((f) => f.mes === m && f.concept === "Venta de sodas");
  const I = (m: string) => L.ingreso((f) => f.mes === m);
  const G = (m: string) => L.gasto((f) => f.mes === m);
  const T: Turno[] = [
    { q: "buenas tardes", k: S, zona: "10 trato" },
    { q: "cuanto vendio la fritanga este mes", k: F(vF("2026-12"), "NIO"), zona: "3 categoría" },
    { q: "cuanto le gane a la fritanga este mes", k: F(r2(vF("2026-12") - gF("2026-12")), "NIO"), zona: "4 negocio", ley: "16", nota: "gastos atados por la categoría Fritanga: neto, nombrando las dos cifras" },
    { q: "y en noviembre", k: F(r2(vF("2026-11") - gF("2026-11")), "NIO"), zona: "9 hilo", ley: "16" },
    { q: "cuanto gaste en la fritanga en noviembre", k: F(gF("2026-11"), "NIO"), zona: "3 categoría" },
    { q: "cuanto le gano a las sodas", k: F([sod("2026-12"), r2(sod("2026-09") + sod("2026-10") + sod("2026-11") + sod("2026-12"))], "NIO", { aviso: /entr[oó]|vendiste|ventas|lo que entra|no (tengo|hay) gastos|sin gastos/i }), zona: "4 negocio", ley: "16", hueco: "periodo no dicho", nota: "sin gastos atados: lo que entró, dicho como tal, nunca como ganancia" },
    { q: "cuanto vendieron las sodas en octubre", k: F(2600, "NIO"), zona: "3 categoría" },
    { q: "cual negocio me deja mas", k: GAP, zona: "4 negocio", ley: "16", hueco: "comparar un neto con un bruto no atado: forma sin ley" },
    { q: "cuanto gaste en insumos este mes", k: F(8100, "NIO"), zona: "3 categoría", ley: "13" },
    { q: "cuanto le pago al ayudante", k: F(4000, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en gas butano en el año", k: F(2720, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste este mes", k: F(G("2026-12"), "NIO", { otra: [gF("2026-12")] }), zona: "2 periodo", ley: "9" },
    { q: "cuanto gaste en noviembre", k: F(G("2026-11"), "NIO", { aviso: /cuota/i, otra: [r2(G("2026-11") + 2200)] }), zona: "2 periodo", ley: "9", nota: "la cuota de 2,200 va aparte, nombrada" },
    { q: "cuanto me entro este mes", k: F(I("2026-12"), "NIO"), zona: "2 periodo" },
    { q: "cuanto me queda este mes", k: F(Math.abs(r2(I("2026-12") - G("2026-12") - 2200)), "NIO", { aviso: /cuota/i }), zona: "5 saldos", ley: "12", nota: "la cuota de diciembre (día 26) no está pagada: se resta, nombrada" },
    { q: "cuanto me sobro el mes pasado", k: F(Math.abs(r2(I("2026-11") - G("2026-11") - 2200)), "NIO"), zona: "5 saldos", ley: "12", nota: "la cuota de noviembre ya pagada se resta una vez" },
    { q: "cuanto pago a la microfinanciera", k: F(2200, "NIO"), zona: "6 deudas" },
    { q: "cuanto he pagado a la microfinanciera", k: F(6600, "NIO"), zona: "6 deudas" },
    { q: "cuanto le debo a la micro", k: GAP, zona: "6 deudas", hueco: "saldo de préstamo con interés sin tabla" },
    { q: "cuanto tengo en el banco", k: F(16800, "NIO"), zona: "5 saldos" },
    { q: "cuanto tengo en total", k: F(16800, "NIO", { aviso: /sin contar lo que debes|sin restar|no resta/i }), zona: "5 saldos", ley: "2,32" },
    { q: "cuanto vendio la fritanga en promedio al mes", k: F(r2((vF("2026-09") + vF("2026-10") + vF("2026-11") + vF("2026-12")) / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8", hueco: "periodo no dicho: leo la cobertura" },
    { q: "promedio semanal de ventas de la fritanga este mes", k: F(r2(vF("2026-12") / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19" },
    { q: "cuanto vendi la semana pasada en la fritanga", k: F(8800, "NIO"), zona: "4 promedios/periodos", ley: "15", nota: "dom 13 – sáb 19: venta del 20? no: 6, 13, 20 → la del 13 cae en 13–19 (8,300) y la del 20 en esta semana" },
    { q: "cuanto vendi esta semana", k: F(8800, "NIO"), zona: "4 promedios/periodos", ley: "15" },
    { q: "cuanto gane en los ultimos 3 meses con la fritanga", k: F(r2(vF("2026-10") - gF("2026-10") + vF("2026-11") - gF("2026-11") + vF("2026-12") - gF("2026-12")), "NIO", { otra: [r2(vF("2026-10") + vF("2026-11") + vF("2026-12"))] }), zona: "4 negocio", ley: "16,21" },
    { q: "cuanto mas vendi en diciembre que en noviembre", k: F(Math.abs(r2(vF("2026-12") - vF("2026-11"))), "NIO"), zona: "4 comparaciones" },
    { q: "cuanto gasto en la casa", k: GAP, zona: "3 categoría", hueco: "«la casa» frente al negocio: hogar entero o categoría Casa, y periodo no dicho" },
    { q: "cuanto vendi en agosto", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en carbon", k: ABS, zona: "10 ausencia" },
    { q: "cuanto le debo al proveedor de pollo", k: ABS, zona: "10 ausencia" },
    { q: "cuanto gane con la venta de tortillas", k: ABS, zona: "10 ausencia" },
    // dictados
    { q: "vendi 7600 en la fritanga", k: D(i(7600, "NIO")), zona: "1 asiento", nueva: true },
    { q: "saque 1500 de las ventas para la casa", k: D({ op: "ingreso|mover", amt: 1500, cur: "NIO" }), zona: "1 asiento", ley: "1", hueco: "«saqué de las ventas para la casa»: la ley 1 dice ingreso de ventas; el destino casa no está en la ley" },
    { q: "saque 3000 del banco", k: D(mv(3000, "NIO")), zona: "1 asiento", ley: "1" },
    { q: "saque 500", k: ASK, zona: "1 asiento", ley: "1" },
    { q: "compre insumos por 3800", k: D(g(3800, "NIO")), zona: "1 asiento" },
    { q: "pague 4000 al ayudante", k: D(g(4000, "NIO")), zona: "1 asiento" },
    { q: "gas butano 690", k: D(g(690, "NIO")), zona: "1 asiento", ley: "25" },
    { q: "pague la cuota de 2200", k: D({ op: "prestamo|abono|gasto", amt: 2200, cur: "NIO" }), zona: "6 deudas", ley: "9" },
    { q: "gaste 2200 en la microfinanciera", k: D({ op: "prestamo|abono", amt: 2200, cur: "NIO" }), zona: "6 deudas", ley: "31", nota: "gemela de la cooperativa: con su préstamo en el libro es pago" },
    { q: "vendi 3000 de sodas y gaste 400 en hielo", k: D(i(3000, "NIO"), g(400, "NIO")), zona: "1 asiento", ley: "29" },
    { q: "di 200 para la fiesta del barrio", k: D(g(200, "NIO")), zona: "1 asiento", ley: "28" },
    { q: "le di 500 al Chele", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "le preste 1000 a alguien del trabajo", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "me prestaron 5000", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "mi comadre me presto 2000", k: D(pr(2000, "NIO")), zona: "6 deudas", ley: "30" },
    { q: "Chele 300", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "hielo 350", k: D(g(350, "NIO")), zona: "1 asiento", ley: "25" },
    { q: "gaste 40 dolares en una plancha nueva y 800 en aceite", k: D(g(40, "USD"), g(800, "USD")), zona: "7 moneda", ley: "34" },
    { q: "pague 1200 cords de luz", k: D(g(1200, "NIO")), zona: "7 moneda", ley: "36" },
    { q: "me pagaron 30 verdes por un pedido", k: D(i(30, "USD")), zona: "7 moneda", ley: "35" },
    { q: "vendi", k: ASK, zona: "1 asiento" },
    { q: "compre 3000", k: ASK, zona: "1 asiento" },
    { q: "aparta 2000 para la cuota", k: GAP, zona: "1 asiento", hueco: "apartar para una cuota: la ley de ahorro de la 1.20 lo saca de ahorro; su salida en 1.3 sin ley" },
    { q: "programa el pago del ayudante cada mes", k: GAP, zona: "1 asiento", hueco: "programa sin monto en esta superficie" },
    // hilos
    { q: "cuanto vendio la fritanga en septiembre", k: F(vF("2026-09"), "NIO"), zona: "3 categoría", nueva: true },
    { q: "y en octubre", k: F(vF("2026-10"), "NIO"), zona: "9 hilo" },
    { q: "y la ganancia de octubre", k: F(r2(vF("2026-10") - gF("2026-10")), "NIO"), zona: "9 hilo", ley: "16" },
    { q: "cuanto gaste en insumos en septiembre", k: F(6400, "NIO"), zona: "3 categoría", nueva: true },
    { q: "y en diciembre", k: F(8100, "NIO"), zona: "9 hilo" },
    { q: "por que subio", k: GAP, zona: "9 hilo", hueco: "«por qué» de un gasto: forma sin ley" },
    // dedazos y largas
    { q: "cuanto bendio la fritanga este mes", k: F(vF("2026-12"), "NIO"), zona: "8 forma" },
    { q: "cuanto gane de ganancia neta en la fritanga en noviembre despues de pagar insumos gas y ayudante", k: F(r2(vF("2026-11") - gF("2026-11")), "NIO"), zona: "8 forma", ley: "16" },
    { q: "cuanto gaste en insumso", k: F([8100, r2(6400 + 6900 + 6500 + 8100)], "NIO"), zona: "8 forma", hueco: "periodo no dicho" },
    { q: "cuamto tengo en banpro", k: F(16800, "NIO"), zona: "8 forma" },
    { q: "how much did the fritanga make this month", k: F(vF("2026-12"), "NIO"), zona: "8 idioma" },
    { q: "how much profit from the fritanga in november", k: F(r2(vF("2026-11") - gF("2026-11")), "NIO"), zona: "8 idioma", ley: "16" },
    { q: "cuanto gaste en supplies este mes", k: F(8100, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "cuanto pago de electricity en la casa", k: F(750, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "gracias don", k: S, zona: "10 trato" },
    { q: "usted como sabe todo eso", k: S, zona: "10 trato" },
    { q: "deberia abrir otro negocio", k: S, zona: "10 trato" },
    { q: "nos vemos", k: S, zona: "10 trato" },
    { q: "cuanto entro de sodas en total", k: F(r2(sod("2026-09") + sod("2026-10") + sod("2026-11") + sod("2026-12")), "NIO"), zona: "3 categoría" },
    { q: "cuanto vendi en total en el negocio este mes", k: F([r2(vF("2026-12") + sod("2026-12")), vF("2026-12")], "NIO"), zona: "4 negocio", hueco: "«el negocio» con dos negocios: cuál, sin ley" },
    { q: "cuanto vendi en julio", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en la fritanga desde septiembre", k: F(r2(gF("2026-09") + gF("2026-10") + gF("2026-11") + gF("2026-12")), "NIO"), zona: "3 categoría" },
    { q: "cuanto gane con la fritanga desde que empece", k: F(r2(vF("2026-09") - gF("2026-09") + vF("2026-10") - gF("2026-10") + vF("2026-11") - gF("2026-11") + vF("2026-12") - gF("2026-12")), "NIO"), zona: "4 negocio", ley: "16" },
    { q: "cuanto gaste en el ayudante en los ultimos dos meses", k: F(8000, "NIO"), zona: "4 promedios/periodos", ley: "21" },
    { q: "en que gaste mas este mes", k: F(8100, "NIO"), zona: "3 categoría", nota: "Insumos 8,100 es la sub mayor; la categoría Fritanga suma 12,780" },
    { q: "cuanto gaste ayer", k: ABS, zona: "2 periodo", nota: "23 dic: sin gastos (la soda del 23 es ingreso)" },
    { q: "cuanto entro ayer", k: F(3100, "NIO"), zona: "2 periodo" },
    { q: "cuanto vendi el 20", k: F(8800, "NIO"), zona: "2 periodo" },
    { q: "cuanto gaste en comida de la casa este año", k: F(14000, "NIO"), zona: "3 categoría" },
    { q: "cuanto vendio la fritanga en octubre", k: F(vF("2026-10"), "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en insumos en octubre", k: F(6900, "NIO"), zona: "3 categoría" },
    { q: "cuanto entro de sodas este mes", k: F(3100, "NIO"), zona: "3 categoría" },
    { q: "cuanto pague de cuotas este año", k: F(6600, "NIO"), zona: "6 deudas" },
    { q: "cuanto me entro en noviembre", k: F(I("2026-11"), "NIO"), zona: "2 periodo" },
    { q: "vendi ocho mil en la fritanga", k: D(i(8000, "NIO")), zona: "1 asiento" },
    { q: "pague setecientos de gas butano", k: D(g(700, "NIO")), zona: "1 asiento" },
    { q: "how much did i spend on the helper this year", k: F(16000, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "cuanto tengo en el banco en dolares", k: F(r2(16800 / 36.6243), "USD"), zona: "7 moneda", ley: "40" },
    { q: "cuanto gaste en la fritanga por semana este mes", k: F(r2(gF("2026-12") / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19" },
  ];
  // corrección de mi nota antes de correr: la semana pasada (13–19) tiene la venta del 13 (8,300)
  const t = T.find((x) => x.q === "cuanto vendi la semana pasada en la fritanga")!; t.k = F(8300, "NIO"); t.nota = "dom 13 – sáb 19: venta del 13 (8,300)";
  const t2 = T.find((x) => x.q === "en que gaste mas este mes")!; t2.k = F([8100, 12780], "NIO");
  const t3 = T.find((x) => x.q === "cuanto vendi esta semana")!; t3.k = F(8800, "NIO", { otra: [r2(8800 + 3100)] }); t3.nota = "dom 20 – hoy: fritanga 8,800 (20) y sodas 3,100 (23); pregunta «vendí» sin negocio: acepto la fritanga y cuento la suma como otra";
  return { id: "P6", nombre: "Don Julio Arróliga (sintético), dueño de fritanga y venta de sodas", libro: L, turnos: T };
}
