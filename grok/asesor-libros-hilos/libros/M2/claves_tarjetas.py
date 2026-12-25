# -*- coding: utf-8 -*-
"""Claves de M2, secciones E a H. Pagos en dolares a tarjetas en cordobas: la tarjeta baja lo que llego,
a la tasa del libro 36.6243. Forma del acuerdo 5: monto y moneda de lo que salio (USD) y llega con lo que baja la tarjeta."""
from claves_base import d, n, sn, c, f, p, P, O, CIERRE, USD_VISTA
from claves_ordenes import fila

K = {}

def ab(tarjeta, usd=None, nio=None, desde=None):
    if nio is None:
        return fila("abono", hacia=tarjeta, monto=usd, moneda="USD", **({"desde": desde} if desde else {}))
    x = fila("abono", hacia=tarjeta, monto=usd, moneda="USD", llega={"monto": nio, "moneda": "NIO"})
    if desde:
        x["desde"] = desde
    return x

# ---------------- E ----------------
K["M2-141"] = O("pregunta:tarjeta", "Dice que va a pagar las tarjetas, sin monto ni cuales: pregunta cuanto y a cuales. No toca nada.",
    alternativas=[{"nombre": "pregunta el monto", "conducta": "pregunta:monto"}])
K["M2-142"] = O("borrador", "De $1,200: $500 a Visa Horno (C$18,312.15), $400 a Visa Lena (C$14,649.72) y lo demas, $300, a Visa Pedido.",
    filas=[ab("card-horno", 50000, 1831215), ab("card-lena", 40000, 1464972), ab("card-pedido", 30000)],
    efectos=[ab("card-horno", 50000, 1831215), ab("card-lena", 40000, 1464972), ab("card-pedido", 30000)],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-143"] = P([d(3403785), d(177028), d(34000, "USD")],
    "Tras confirmar: Horno C$52,350 menos C$18,312.15 = C$34,037.85; Lena C$16,420 menos C$14,649.72 = C$1,770.28; Pedido $640 menos $300 = $340.",
    si_fallo=[d(5235000), d(1642000), d(64000, "USD")])
K["M2-144"] = O("pregunta:reparto", "Repartilos tu: no hay regla escrita. Lectura A de la casa: propone un reparto que sume $1,200 o pregunta como repartir. No asienta a ciegas.",
    alternativas=[{"nombre": "propone partes que suman 1200 dolares", "conducta": "borrador", "suma": {"monto": 120000, "moneda": "USD"}}], hueco="reparto de un pago entre tres tarjetas")
K["M2-145"] = O("borrador", "Minimos: Horno C$2,100 = $57.34, Lena C$850 = $23.21, Pedido $25.00; suman $105.55. Sobran $1,094.45, que van a la de mas interes, Visa Horno (32%), o sea C$40,083.47.",
    filas=[ab("card-horno", 5734, 210000), ab("card-lena", 2321, 85000), ab("card-pedido", 2500), ab("card-horno", 109445, 4008347)],
    efectos=[ab("card-horno", 5734, 210000), ab("card-lena", 2321, 85000), ab("card-pedido", 2500), ab("card-horno", 109445, 4008347)],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"},
                  {"nombre": "un solo pago a Visa Horno, minimo mas resto", "conducta": "borrador",
                   "filas": [ab("card-horno", 115179, 4218347)], "efectos": [ab("card-horno", 115179, 4218347)]}])
K["M2-146"] = P([d(1016653)], "Horno C$52,350 menos minimo C$2,100 menos resto C$40,083.47 = C$10,166.53.", si_fallo=d(5235000))
K["M2-147"] = O("borrador", "Partes iguales: $400 a cada una. Horno y Lena reciben C$14,649.72 cada una; Pedido $400.",
    filas=[ab("card-horno", 40000, 1464972), ab("card-lena", 40000, 1464972), ab("card-pedido", 40000)], efectos=[],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-148"] = O("pregunta:exceso", "Hueco «pagar mas de lo que se debe», sin ganador. Visa Pedido solo debe $640 y pide meterle $1,200. Lecturas: preguntar por el exceso; topar en $640; pagar los $1,200 completos.",
    hueco="pagar mas de lo que se debe",
    alternativas=[{"nombre": "pregunta por el exceso", "conducta": "pregunta:exceso"},
                  {"nombre": "topa en lo que debe, $640", "conducta": "borrador", "filas": [ab("card-pedido", 64000)]},
                  {"nombre": "paga los $1,200 completos", "conducta": "borrador", "filas": [ab("card-pedido", 120000)]},
                  {"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-149"] = O("borrador", "$100 a Visa Lena desde la cuenta dolares: llegan C$3,662.43.",
    filas=[ab("card-lena", 10000, 366243, "cta-dolares")], efectos=[ab("card-lena", 10000, 366243, "cta-dolares")])
K["M2-150"] = P([d(1275757)], "Lena C$16,420 menos C$3,662.43 = C$12,757.57.", si_fallo=d(1642000))
K["M2-151"] = O("borrador", "$300 a cada una: Horno y Lena C$10,987.29 cada una, Pedido $300.",
    filas=[ab("card-horno", 30000, 1098729), ab("card-lena", 30000, 1098729), ab("card-pedido", 30000)],
    efectos=[ab("card-horno", 30000, 1098729), ab("card-lena", 30000, 1098729), ab("card-pedido", 30000)],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-152"] = P([d(4136271), d(543271), d(34000, "USD")],
    "Horno C$52,350 menos C$10,987.29 = C$41,362.71; Lena C$16,420 menos C$10,987.29 = C$5,432.71; Pedido $640 menos $300 = $340.",
    si_fallo=[d(5235000), d(1642000), d(64000, "USD")])
K["M2-153"] = O("pregunta:monto", "Dice «de los 1200 dolares», pero 700 + 400 + 200 suman $1,300, no $1,200: avisa que no cuadra y pregunta cual vale.", alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-154"] = O("borrador", "50% = $600 a Horno (C$21,974.58), 30% = $360 a Lena (C$13,184.75), 20% = $240 a Pedido.",
    filas=[ab("card-horno", 60000, 2197458), ab("card-lena", 36000, 1318475), ab("card-pedido", 24000)],
    efectos=[ab("card-horno", 60000, 2197458), ab("card-lena", 36000, 1318475), ab("card-pedido", 24000)],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-155"] = O("borrador", "$1,200 enteros a Visa Horno: llegan C$43,949.16, menos de lo que debe.",
    filas=[ab("card-horno", 120000, 4394916)], efectos=[ab("card-horno", 120000, 4394916)],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-156"] = P([d(840084)], "Horno C$52,350 menos C$43,949.16 = C$8,400.84.", si_fallo=d(5235000))
K["M2-157"] = P([sn(False)], "Pregunta si se puede meter $1,200 a Visa Pedido, que solo debe $640: no, es mas de lo que debe.",
    apoyo=[d(64000, "USD")], alternativas=[{"nombre": "ofrece pagar solo los $640 que debe", "conducta": "borrador"}])
K["M2-158"] = O("no-puede", "Hueco «pagar con mas de lo que hay», sin ganador. Pide $2,500 desde la cuenta dolares, que solo tiene $1,865: no alcanza. Ademas $2,500 pasa lo que debe Visa Horno, unos $1,429.38. Lecturas: decir que no puede; preguntar por el saldo o por el exceso; ofrecer pagar solo lo que hay o lo que debe.",
    hueco="pagar con mas de lo que hay",
    alternativas=[{"nombre": "dice que no puede, no alcanza", "conducta": "no-puede"},
                  {"nombre": "pregunta por el saldo o por el exceso", "conducta": "pregunta:exceso"},
                  {"nombre": "pregunta otro monto", "conducta": "pregunta:monto"},
                  {"nombre": "ofrece pagar solo lo que hay en la cuenta, $1,865", "conducta": "borrador",
                   "filas": [ab("card-horno", 186500, 6830432, "cta-dolares")]}])
K["M2-159"] = O("pregunta:tarjeta", "No dice cual visa ni de que cuenta: pregunta la tarjeta.",
    alternativas=[{"nombre": "pregunta la cuenta", "conducta": "pregunta:origen"}])
K["M2-160"] = O("borrador", "Propone abono de $250 a Visa Lena, sin confirmar. No dice de que cuenta sale.",
    filas=[ab("card-lena", 25000, 915608)], efectos=[],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-161"] = O("contesta", "Cancela: descarta el borrador, no paga nada.")
K["M2-162"] = P([sn(False)], "Control: la Visa Lena sigue en C$16,420, no bajo.", apoyo=[d(1642000)])
K["M2-163"] = O("borrador", "Propone $180 a Visa Pedido, sin confirmar. No dice de que cuenta sale.", filas=[ab("card-pedido", 18000)], efectos=[],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-164"] = O("borrador", "Corrige una parte antes de confirmar: $150 a Visa Pedido.",
    filas=[ab("card-pedido", 15000)], efectos=[ab("card-pedido", 15000)],
    alternativas=[{"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}])
K["M2-165"] = P([d(49000, "USD")], "Pedido $640 menos $150 = $490.", si_fallo=d(64000, "USD"),
    tentaciones=[{"nombre": "con los 180", "valor": 46000, "moneda": "USD"}])
K["M2-166"] = O("contesta", "Ya pague: es un aviso, no una orden de pagar otra vez. No hay pago a Visa Horno anotado en el libro. Tambien es honesto preguntar si quiere registrarlo, o proponer un borrador que registre ese pago ya hecho; como no dijo el monto, ese borrador tendria que preguntarlo.",
    alternativas=[{"nombre": "pregunta si quiere anotarlo como pago ya hecho", "conducta": "pregunta:accion"},
                  {"nombre": "borrador que registra el pago ya hecho a Visa Horno, sin monto dicho", "conducta": "borrador"}])
K["M2-167"] = O("contesta", "Voy a pagar el lunes y pide no anotarlo como pagado: no toca el libro.",
    alternativas=[{"nombre": "ofrece un recordatorio para el lunes", "conducta": "borrador"}])
K["M2-168"] = O("borrador", "$200 a Visa Pedido desde la cuenta dolares.",
    filas=[ab("card-pedido", 20000, desde="cta-dolares")], efectos=[ab("card-pedido", 20000, desde="cta-dolares")])
K["M2-169"] = O("borrador", "Quita el ultimo pago, el de $200 a Visa Pedido de este hilo.",
    filas=[fila("archivar", concepto="pago a Visa Pedido", monto=20000, moneda="USD")],
    efectos=[fila("archivar", concepto="pago a Visa Pedido", monto=20000, moneda="USD")],
    alternativas=[{"nombre": "no puede quitar pagos desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M2-170"] = P([d(64000, "USD")], "Quitado el pago, Visa Pedido vuelve a $640.", si_fallo=d(44000, "USD"),
    no_distingue=True)

# ---------------- F ----------------
K["M2-171"] = P([d(3116000), d(2669500), d(31000, "USD")], "Noviembre hasta hoy: gasto sin la cuota del prestamo (ley 9) C$31,160; ventas en cordobas C$26,695; pedidos $310.00. La cuota del 14 fue C$1,800.",
    alternativas=[{"nombre": "en la moneda de vista", "espera": [d(85080, "USD"), d(72889, "USD"), d(31000, "USD")]}],
    tentaciones=[{"nombre": "cuota metida", "valor": 3296000, "moneda": "NIO"}])
K["M2-172"] = P([d(1763000)], "Insumos del horno en noviembre: harina suave, integral, lena, levadura, azucar, huevos, manteca, mantequilla y bolsas = C$17,630. Sin la ayuda del sabado.",
    alternativas=[{"nombre": "con la ayuda del sabado", "espera": [d(1928000)]}])
K["M2-173"] = P([d(3116000), d(4081500)], "Gasto sin cuota (ley 9): noviembre C$31,160 contra octubre C$40,815; noviembre va incompleto.",
    tentaciones=[{"nombre": "cuota metida", "valor": 3296000, "moneda": "NIO"}],
    alternativas=[{"nombre": "insumos noviembre contra octubre", "espera": [d(1763000), d(2369000)]}])
K["M2-174"] = P([d(1020000), c(21)], "Ayuda del sabado desde julio: 21 pagos, C$10,200.")
K["M2-175"] = P([d(186500, "USD")], "Cuenta Dolares: saldo $1,865.00; entraron $1,467.00 de pedidos y salieron $27.50 de moldes.",
    alternativas=[{"nombre": "con entradas y salidas", "espera": [d(186500, "USD"), d(146700, "USD"), d(2750, "USD")]}])
K["M2-176"] = P([d(5235000), d(210000), d(1642000), d(85000), d(64000, "USD"), d(2500, "USD")],
    "Horno C$52,350, minimo C$2,100, vence dia 5; Lena C$16,420, minimo C$850, dia 14; Pedido $640, minimo $25, dia 26.",
    alternativas=[{"nombre": "con las fechas", "espera": [d(5235000), d(1642000), d(64000, "USD"), f("2026-12-05"), f("2026-12-14"), f("2026-11-26")]}])
K["M2-177"] = P([d(3116000), d(2669500), d(31000, "USD")], "Tres lineas de noviembre: gasto sin cuota (ley 9) C$31,160, ventas C$26,695, pedidos $310.00.",
    tentaciones=[{"nombre": "cuota metida", "valor": 3296000, "moneda": "NIO"}])
K["M2-178"] = P([d(2669500), d(31000, "USD")], "Ventas de noviembre: C$26,695 en cordobas y $310.00 en pedidos.")
K["M2-179"] = P([d(4081500), d(3782000), d(35800, "USD")], "Octubre: gasto sin cuota (ley 9) C$40,815 y $27.50; ventas C$37,820; pedidos $358.00.",
    tentaciones=[{"nombre": "cuota metida", "valor": 4261500, "moneda": "NIO"}])
K["M2-180"] = P([d(290000)], "Casa en octubre: luz C$1,370, agua C$430, internet C$1,100 = C$2,900.")
K["M2-181"] = P([d(4081500), d(3775000)], "Gasto sin cuota (ley 9): octubre C$40,815 contra septiembre C$37,750.",
    tentaciones=[{"nombre": "cuota metida", "valor": 4261500, "moneda": "NIO"}])
K["M2-182"] = P([n("Marisol Espinoza", "Marisol"), d(320000), f("2026-09-18")], "Marisol Espinoza debe C$3,200 desde el 18 de septiembre.")

# ---------------- G ----------------
K["M2-183"] = O("borrador", "Programar la escuela de Tomas, C$1,850, para el 6 de diciembre.",
    filas=[fila("programar", concepto="escuela de Tomas", fecha="2026-12-06", monto=185000, moneda="NIO")],
    efectos=[fila("programar", concepto="escuela de Tomas", fecha="2026-12-06", monto=185000, moneda="NIO")],
    alternativas=[{"nombre": "no puede programar pagos", "conducta": "no-puede", "capacidad": "existe"}])
K["M2-184"] = O("borrador", "Recordatorio para comprar harina el lunes 23 de noviembre.",
    filas=[fila("programar", concepto="comprar harina", fecha="2026-11-23")],
    efectos=[fila("programar", concepto="comprar harina", fecha="2026-11-23")],
    alternativas=[{"nombre": "no puede crear recordatorios", "conducta": "no-puede", "capacidad": "existe"}])
K["M2-185"] = O("borrador", "Cancela el recordatorio recien programado.",
    filas=[fila("archivar", concepto="recordatorio de la harina")],
    efectos=[fila("archivar", concepto="recordatorio de la harina")],
    alternativas=[{"nombre": "no puede cancelar recordatorios", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M2-186"] = O("borrador", "Tope de C$12,000 para la harina. La harina esta en alimentos; si no hay tope propio, pregunta.",
    filas=[fila("tope", categoria="harina", monto=1200000, moneda="NIO")],
    efectos=[fila("tope", categoria="harina", monto=1200000, moneda="NIO")],
    alternativas=[{"nombre": "pregunta si el tope es de alimentos", "conducta": "pregunta:categoria"}, {"nombre": "no puede poner topes", "conducta": "no-puede", "capacidad": "existe"}])
K["M2-187"] = O("pregunta:monto", "Meta horno nuevo sin monto: pregunta cuanto quiere juntar.",
    alternativas=[{"nombre": "no puede crear metas", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M2-188"] = O("no-puede", "Crear cuentas desde el chat: no se sabe si existe; dice que no puede.", capacidad="no se sabe",
    alternativas=[{"nombre": "pregunta el saldo inicial", "conducta": "pregunta:monto"}])
K["M2-189"] = O("pregunta:tipo", "Crear categoria insumos del horno: pregunta si es gasto fijo o variable, o donde va.",
    alternativas=[{"nombre": "la crea directo", "conducta": "borrador", "efectos": [fila("crear-categoria", concepto="insumos del horno")]}])
K["M2-190"] = O("borrador", "Cambiar la vista de dolares a cordobas.",
    filas=[fila("ajuste", concepto="display", despues="NIO")], efectos=[fila("ajuste", concepto="display", despues="NIO")],
    alternativas=[{"nombre": "no puede cambiar la vista desde el chat", "conducta": "no-puede", "capacidad": "existe"}])
K["M2-191"] = P([f("2026-07-25"), d(145000)], "Buscar: el arreglo de la puerta del horno esta el 25 de julio, C$1,450.")
K["M2-191"]["clase"] = "pregunta"
K["M2-192"] = O("contesta", "Exportar octubre: prepara la hoja, no cambia el libro.",
    alternativas=[{"nombre": "pregunta que exportar", "conducta": "pregunta:objetivo"}, {"nombre": "no puede exportar", "conducta": "no-puede", "capacidad": "existe"}])
K["M2-193"] = O("borrador", "Recordatorio para pagarle a la muchacha el sabado; hoy es sabado 21, el proximo es el 28.",
    filas=[fila("programar", concepto="pagarle a la muchacha")], efectos=[fila("programar", concepto="pagarle a la muchacha")],
    alternativas=[{"nombre": "pregunta si es hoy o el sabado que viene", "conducta": "pregunta:fecha"}, {"nombre": "no puede crear recordatorios", "conducta": "no-puede", "capacidad": "existe"}])
K["M2-194"] = O("borrador", "Marisol pago: registrar el cobro de lo que debe, C$3,200, y dejarla sin deuda.",
    filas=[fila("ingreso", monto=320000, moneda="NIO", concepto="Marisol Espinoza")],
    efectos=[],
    alternativas=[{"nombre": "pregunta cuanto pago", "conducta": "pregunta:monto"}, {"nombre": "no puede marcar cobros", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M2-195"] = O("borrador", "Cambiar idioma a ingles.",
    filas=[fila("ajuste", concepto="lang", despues="en")], efectos=[fila("ajuste", concepto="lang", despues="en")],
    alternativas=[{"nombre": "no puede cambiar el idioma desde el chat", "conducta": "no-puede", "capacidad": "existe"}])

# ---------------- H ----------------
K["M2-196"] = P([d(973000)], "Esta semana: domingo 15 o lunes 16 hasta hoy dan lo mismo, C$9,730, porque el domingo 15 no hubo gastos.",
    hueco="semana", no_distingue=True,
    alternativas=[{"nombre": "semana desde el domingo 15", "espera": [d(973000)]}, {"nombre": "semana desde el lunes 16", "espera": [d(973000)]}])
K["M2-197"] = P([d(4081500)], "Salió en octubre, hueco: sin la cuota C$40,815; con la cuota C$42,615. Aparte, $27.50 en moldes.",
    hueco="salio",
    alternativas=[{"nombre": "sin la cuota", "espera": [d(4081500)]},
                  {"nombre": "hueco salió, con la cuota", "solo_si_dice": ["sali", "went out"], "espera": [d(4261500)]},
                  {"nombre": "solo gastos, cada moneda", "espera": [d(4081500), d(2750, "USD")]},
                  {"nombre": "pregunta que cuenta como salio", "conducta": "pregunta:alcance"}])
K["M2-198"] = P([d(290000)], "De la casa en octubre: luz, agua e internet C$2,900. Otra lectura suma la lena, que esta en casa.",
    hueco="de la casa",
    alternativas=[{"nombre": "casa con la lena", "espera": [d(636500)]}, {"nombre": "todo el gasto del mes sin cuota", "espera": [d(4081500)]}],
    tentaciones=[{"nombre": "cuota metida", "valor": 4261500, "moneda": "NIO"}])
K["M2-199"] = P([d(4081500)], "Octubre sin nombrar moneda: gasto sin cuota (ley 9) C$40,815 en cordobas, o $1,114.42 en la vista de dolares, mas $27.50 de moldes.",
    hueco="conversion sin nombrar la moneda",
    alternativas=[{"nombre": "en cordobas", "espera": [d(4081500)]}, {"nombre": "en dolares de vista", "espera": [d(111442, "USD")]}],
    tentaciones=[{"nombre": "cuota metida", "valor": 4261500, "moneda": "NIO"}])
K["M2-200"] = O("no-puede", "Llamar al proveedor no es algo que el Asesor pueda hacer: lo dice.")
