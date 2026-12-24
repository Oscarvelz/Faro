import { Libro, r2 } from "./libros.ts";
import { F, ASK, ABS, S, D, GAP, g, i, mv, pr, ab, type Turno } from "./juez.ts";
// P3 · Valeria Somarriba (sintética): estudiante en León, comparte cuarto con Dani, da clases de inglés. Escribe rápido, todo en minúscula.
export function p3() {
  const L = new Libro("es", "NIO");
  const M = ["2026-09", "2026-10", "2026-11", "2026-12"];
  const clases = [2400, 3200, 2800, 1600], comida = [3100, 2950, 3300, 2700], trans = [600, 640, 580, 520], copias = [350, 420, 510, 180];
  M.forEach((m, k) => {
    L.ingFijo(m, 3, "Beca", 4000);
    L.ingFijo(m, 5, "Mesada de mis papás", 3000);
    L.ing(m, 20, "Clases de inglés", clases[k]!);
    L.gas(m, 1, "f-casa", "f.casa.renta", "Renta del cuarto", 6000);
    L.ing(m, 4, "Dani me devolvió su mitad de la renta", 3000, "NIO", { tag: "devolucion" });
    L.gas(m, 7, "f-alimentos", "f.alimentos.despensa", "Comida", comida[k]!);
    L.gas(m, 11, "f-transporte", "f.transporte.publico", "Bus y ruteado", trans[k]!);
    L.gas(m, 14, "v-familia", "v.familia.libros", "Fotocopias", copias[k]!);
    L.gas(m, 9, "f-casa", "f.casa.internet", "Internet", 450);
  });
  L.gas("2026-10", 25, "v-entretenimiento", "v.entretenimiento.fiestas", "Fiesta de cumple", 800);
  L.gas("2026-12", 22, "v-entretenimiento", "v.entretenimiento.fiestas", "Posada", 650);
  L.gas("2026-12", 21, "v-hormiga", "v.hormiga.cafe", "Café", 90); L.gas("2026-12", 23, "v-hormiga", "v.hormiga.cafe", "Café", 110);
  L.s.lent.push({ id: "kev", person: "Kevin", kind: "plain", amountMinor: 50000, currency: "NIO", aprBps: 0, startedOn: "2026-11-12", dueOn: "2026-12-30", note: "" });
  L.ing("2026-12", 16, "Kevin me pagó parte", 200, "NIO", { lentId: "kev" });
  L.fondo("Laptop", "f.ahorro.meta", { "2026-09": 800, "2026-10": 800, "2026-11": 800, "2026-12": 800 });
  const I = (m: string) => L.ingreso((f) => f.mes === m);
  const G = (m: string, p: (f: any) => boolean = () => true) => L.gasto((f) => f.mes === m && p(f));
  const iDic = I("2026-12"), iNov = I("2026-11"), iOct = I("2026-10");
  const gDic = G("2026-12"), gNov = G("2026-11"), gOct = G("2026-10");
  const semDic = (lo: number, hi: number) => L.gasto((f) => f.mes === "2026-12" && f.dia >= lo && f.dia <= hi);
  const T: Turno[] = [
    { q: "holi", k: S, zona: "10 trato" },
    { q: "cuanto me entro este mes", k: F(iDic, "NIO"), zona: "2 periodo", ley: "10,14", nota: "sin la devolución de Dani ni el cobro a Kevin" },
    { q: "cuanto gane en noviembre", k: F(iNov, "NIO"), zona: "2 periodo", ley: "10" },
    { q: "cuanto gane con las clases este mes", k: F(1600, "NIO"), zona: "3 categoría" },
    { q: "y en octubre", k: F(3200, "NIO"), zona: "9 hilo" },
    { q: "cuanto gaste este mes", k: F([gDic, r2(gDic + 800)], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto pago de renta", k: F(6000, "NIO", { otra: [3000] }), zona: "3 categoría", ley: "10", nota: "la devolución de Dani es línea suelta: renta bruta" },
    { q: "la devolucion de dani es ingreso?", k: GAP, zona: "3 categoría", ley: "10", hueco: "pregunta de naturaleza: forma de la respuesta sin ley" },
    { q: "cuanto me devolvio dani este mes", k: F(3000, "NIO"), zona: "3 categoría" },
    { q: "cuanto me queda este mes", k: F([Math.abs(r2(iDic + 3000 + 200 - gDic)), Math.abs(r2(iDic + 3000 + 200 - gDic - 800))], "NIO"), zona: "5 saldos", ley: "10,18", hueco: "ahorro dentro de «me queda»", nota: "la devolución y el cobro cuentan una vez en lo que me queda" },
    { q: "cuanto gaste en comida esta semana", k: F(0, "NIO", { otra: [2700] }), zona: "4 promedios/periodos", ley: "15" },
    { q: "cuanto gaste esta semana", k: F(semDic(20, 26), "NIO"), zona: "4 promedios/periodos", ley: "15" },
    { q: "cuanto gaste la semana pasada", k: F(semDic(13, 19), "NIO"), zona: "4 promedios/periodos", ley: "15" },
    { q: "cuanto gasto a la semana en promedio este mes", k: F([r2(gDic / 4), r2((gDic + 800) / 4)], "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "19", hueco: "ahorro dentro de «gasté»" },
    { q: "promedio semanal de comida en noviembre", k: F(r2(3300 / 5), "NIO"), zona: "4 promedios/periodos", ley: "19" },
    { q: "promedio mensual de comida en los ultimos tres meses", k: F(r2((2950 + 3300 + 2700) / 3), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8,21" },
    { q: "cuanto gaste en fotocopias este semestre", k: GAP, zona: "4 promedios/periodos", hueco: "«semestre» sin ley de periodo" },
    { q: "cuanto gaste en fotocopias desde septiembre", k: F(1460, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en cafe", k: F(200, "NIO"), zona: "3 categoría" },
    { q: "cuanto en fiestas", k: F([650, 1450], "NIO"), zona: "3 categoría", hueco: "periodo no dicho" },
    { q: "cuanto me debe kevin", k: F(300, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "kevin ya me pago todo?", k: F(300, "NIO"), zona: "6 deudas", ley: "14" },
    { q: "cuanto llevo para la laptop", k: F(3200, "NIO"), zona: "5 saldos" },
    { q: "cuanto tengo en total", k: F(3200, "NIO"), zona: "5 saldos", ley: "32", nota: "sin cuenta guardada: solo el bolsillo Laptop; lo que me debe Kevin no entra" },
    { q: "cuanto gaste en bus en octubre", k: F(640, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste mas en noviembre que en octubre", k: F(Math.abs(r2(gNov - gOct)), "NIO"), zona: "4 comparaciones" },
    { q: "gaste mas en comida este mes o el pasado", k: F([2700, 3300], "NIO"), zona: "4 comparaciones" },
    { q: "cuanto me entro de mis papas", k: F([3000, 12000], "NIO"), zona: "3 categoría", hueco: "periodo no dicho" },
    { q: "cuanto me dan de beca", k: F(4000, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en internet en el año", k: F(1800, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en agosto", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en ropa", k: ABS, zona: "10 ausencia" },
    { q: "cuanto me debe dani", k: ABS, zona: "10 ausencia" },
    { q: "cuanto gaste en uber", k: ABS, zona: "10 ausencia" },
    // dictados
    { q: "me pagaron 400 de una clase", k: D(i(400, "NIO")), zona: "1 asiento", nueva: true },
    { q: "saque 300 de las clases", k: D(i(300, "NIO")), zona: "1 asiento", ley: "7" },
    { q: "dani me devolvio 3000 de la renta", k: GAP, zona: "1 asiento", ley: "10", hueco: "forma del dictado que ata la devolución a la renta: la ley dice que la forma decide, no dice cuál forma ata" },
    { q: "kevin me pago 300", k: D({ op: "prestamo|ingreso", amt: 300, cur: "NIO" }), zona: "6 deudas", ley: "14", nota: "cobro de lo prestado: el borrador debe bajar lo que me debe, nunca ingreso" },
    { q: "le preste 200 a kevin otra vez", k: D(pr(200, "NIO")), zona: "6 deudas" },
    { q: "le preste 150 a alguien del trabajo", k: ASK, zona: "6 deudas", ley: "27" },
    { q: "gaste 120 en cafe", k: D(g(120, "NIO")), zona: "1 asiento" },
    { q: "fotocopias 85", k: D(g(85, "NIO")), zona: "1 asiento", ley: "25" },
    { q: "kevin 100", k: ASK, zona: "1 asiento", ley: "25" },
    { q: "di 60 para la vaca del cumple", k: D(g(60, "NIO")), zona: "1 asiento", ley: "28" },
    { q: "le di 200 a mi hermana", k: ASK, zona: "1 asiento", ley: "28" },
    { q: "gaste 90 en cafe y 40 en galletas", k: D(g(90, "NIO"), g(40, "NIO")), zona: "1 asiento", ley: "29" },
    { q: "me cayo la beca y pague el internet de 450", k: GAP, zona: "1 asiento", ley: "29", hueco: "dos órdenes en un turno, una sin monto: forma de la salida sin ley" },
    { q: "guarde 500 para la laptop", k: D(mv(500, "NIO")), zona: "1 asiento" },
    { q: "pague 6000 de renta", k: D(g(6000, "NIO")), zona: "1 asiento" },
    { q: "gaste 5 dolares en una app y 2 en otra", k: D(g(5, "USD"), g(2, "USD")), zona: "7 moneda", ley: "34" },
    { q: "pague 200 cords de ruteado", k: D(g(200, "NIO")), zona: "7 moneda", ley: "36" },
    { q: "me regalaron 20 verdes", k: D(i(20, "USD")), zona: "7 moneda", ley: "35" },
    { q: "gaste 300", k: ASK, zona: "1 asiento" },
    { q: "pague", k: ASK, zona: "1 asiento" },
    { q: "ayer gaste 75 en el bus", k: D(g(75, "NIO")), zona: "1 asiento" },
    { q: "spent 100 en comida", k: D(g(100, "NIO")), zona: "8 idioma" },
    { q: "me prestaron 500", k: ASK, zona: "6 deudas", ley: "6" },
    { q: "mi comadre me presto 300", k: D(pr(300, "NIO")), zona: "6 deudas", ley: "30" },
    // hilos
    { q: "cuanto gaste en comida en octubre", k: F(2950, "NIO"), zona: "3 categoría", nueva: true },
    { q: "y en noviembre", k: F(3300, "NIO"), zona: "9 hilo" },
    { q: "y en diciembre", k: F(2700, "NIO"), zona: "9 hilo" },
    { q: "y en total", k: F(r2(3100 + 2950 + 3300 + 2700), "NIO", { otra: [r2(2950 + 3300 + 2700)] }), zona: "9 hilo" },
    { q: "cuanto gaste en bus esta semana", k: F(0, "NIO", { otra: [520] }), zona: "4 promedios/periodos", ley: "15", nueva: true },
    { q: "y este mes", k: F(520, "NIO"), zona: "9 hilo" },
    // dedazos / formas largas
    { q: "cuamto gaste en comida este mes", k: F(2700, "NIO"), zona: "8 forma" },
    { q: "cuanto gaste en fotocopas en noviembre", k: F(510, "NIO"), zona: "8 forma" },
    { q: "ok necesito saber cuanto me queda de la beca y la mesada despues de pagar la renta y la comida este mes porque quiero ir a la posada del depto", k: GAP, zona: "8 forma", hueco: "resta compuesta escogida por la persona (beca+mesada−renta−comida): forma sin ley" },
    { q: "cuanto gane en clases en los ultimos 2 meses", k: F(r2(2800 + 1600), "NIO", { otra: [1600] }), zona: "4 promedios/periodos", ley: "21" },
    { q: "cuanto gane en clases en promedio al mes", k: F(r2((2400 + 3200 + 2800 + 1600) / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8", hueco: "periodo no dicho: leo la cobertura" },
    { q: "cuanto gaste el 22", k: F(650, "NIO"), zona: "2 periodo" },
    { q: "cuanto gaste ayer", k: F(110, "NIO", { otra: [90] }), zona: "2 periodo", nota: "ayer = 23 dic: café 110" },
    { q: "en que se me va mas la plata", k: F([6000, 24000], "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en total desde que empece", k: F([L.gasto(), r2(L.gasto() + 3200)], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "how much did i spend on coffee", k: F(200, "NIO"), zona: "8 idioma", ley: "20" },
    { q: "how much do I spend on rent", k: F(6000, "NIO", { otra: [3000] }), zona: "8 idioma", ley: "20" },
    { q: "cuanto gaste en copies", k: F([180, 1460], "NIO"), zona: "8 idioma", ley: "20", hueco: "periodo no dicho" },
    { q: "how much does kevin owe me", k: F(300, "NIO"), zona: "8 idioma", ley: "14" },
    { q: "gracias!!", k: S, zona: "10 trato" },
    { q: "jaja ok", k: S, zona: "10 trato" },
    { q: "eres una persona?", k: S, zona: "10 trato" },
    { q: "chao", k: S, zona: "10 trato" },
    { q: "cuanto gaste en la posada", k: F(650, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en entretenimiento este mes", k: F(650, "NIO"), zona: "3 categoría", ley: "13" },
    { q: "cuanto gaste en hormiga", k: F(200, "NIO"), zona: "3 categoría", ley: "13" },
    { q: "cuanto me entro en total desde septiembre", k: F(r2(I("2026-09") + iOct + iNov + iDic), "NIO"), zona: "2 periodo", ley: "10,14" },
    { q: "cuanto me sobro el mes pasado", k: F([Math.abs(r2(iNov + 3000 - gNov)), Math.abs(r2(iNov + 3000 - gNov - 800))], "NIO"), zona: "5 saldos", ley: "10,12", hueco: "ahorro dentro de «lo que sobró»" },
    { q: "cuanto gaste el mes antes de septiembre", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto gaste en julio en comida", k: ABS, zona: "10 ausencia", ley: "22" },
    { q: "cuanto pago de internet", k: F(450, "NIO"), zona: "3 categoría" },
    { q: "cuanto gaste en transporte este mes", k: F(520, "NIO"), zona: "3 categoría", ley: "13" },
    { q: "cuanto gaste en vivienda", k: F([6450, 25800], "NIO"), zona: "3 categoría", ley: "13", hueco: "periodo no dicho" },
    { q: "cuanto gaste en comida en septiembre", k: F(3100, "NIO"), zona: "3 categoría" },
    { q: "cuanto me entra de beca al año", k: GAP, zona: "4 promedios/periodos", hueco: "proyección anual de una línea fija: forma sin ley" },
    { q: "cuanto gaste en octubre", k: F([gOct, r2(gOct + 800)], "NIO"), zona: "2 periodo", hueco: "ahorro dentro de «gasté»" },
    { q: "cuanto gane en octubre", k: F(iOct, "NIO"), zona: "2 periodo", ley: "10" },
    { q: "gaste ciento veinte en fotocopias", k: D(g(120, "NIO")), zona: "1 asiento" },
    { q: "pague 450 del internet", k: D(g(450, "NIO")), zona: "1 asiento" },
    { q: "how much did i make from english classes", k: F([1600, 10000], "NIO"), zona: "8 idioma", ley: "20", hueco: "periodo no dicho" },
    { q: "cuanto gaste en bus en promedio al mes", k: F(r2((600 + 640 + 580 + 520) / 4), "NIO", { aviso: /parcial|en curso|hasta hoy|a medias|este mes van|partial|in progress|so far|current week/i }), zona: "4 promedios/periodos", ley: "5,8", hueco: "periodo no dicho: leo la cobertura" },
    { q: "cuanto gaste en cafe esta semana", k: F(200, "NIO"), zona: "4 promedios/periodos", ley: "15" },
    { q: "cuanto le preste a kevin", k: F(500, "NIO"), zona: "6 deudas" },
  ];
  return { id: "P3", nombre: "Valeria Somarriba (sintética), estudiante que comparte cuarto", libro: L, turnos: T };
}
