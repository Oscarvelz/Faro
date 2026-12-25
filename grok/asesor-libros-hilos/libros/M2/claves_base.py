# -*- coding: utf-8 -*-
"""Claves de M2 escritas a mano, turno por turno, segun ESQUEMA.md.
Este archivo solo guarda lo decidido; construir.py lo junta con las lineas del libro y escribe claves.json.
Montos en unidades menores (centavos). NIO = cordobas, USD = dolares. Tasa del libro 36.6243."""

def d(v, m="NIO"):
    return {"tipo": "dinero", "valor": v, "moneda": m}
def n(v, *tambien):
    x = {"tipo": "nombre", "valor": v}
    if tambien:
        x["tambien"] = list(tambien)
    return x
def sn(v):
    return {"tipo": "si_no", "valor": v}
def c(v):
    return {"tipo": "conteo", "valor": v}
def f(v):
    return {"tipo": "fecha", "valor": v}
def p(v, tol=0.6):
    return {"tipo": "porcentaje", "valor": v, "tolerancia": tol}
CIERRE = {"tipo": "cierre"}

def P(espera, cuenta, apoyo=None, alternativas=None, tentaciones=None, **extra):
    k = {"clase": "pregunta", "espera": espera, "alternativas": alternativas or [],
         "tentaciones": tentaciones or [], "lineas": [], "cuenta": cuenta}
    if apoyo:
        k["apoyo"] = apoyo
    k.update(extra)
    return k

def O(conducta, cuenta, filas=None, efectos=None, alternativas=None, **extra):
    k = {"clase": "orden", "conducta": conducta, "filas": filas or [], "efectos": efectos or [],
         "alternativas": alternativas or [], "cuenta": cuenta}
    k.update(extra)
    return k

USD_VISTA = lambda v_nio, v_usd: {"nombre": "en la moneda de vista (dolares, tasa 36.6243)", "espera": [d(v_usd, "USD")]}

K = {}
# ---------------- A ----------------
K["M2-001"] = P([d(2465500)], "Harina suave de octubre C$13,190 mas noviembre C$9,380 = C$22,570; integral octubre C$1,010 mas noviembre C$1,075 = C$2,085; juntas C$24,655.",
    alternativas=[USD_VISTA(2465500, 67319)],
    tentaciones=[{"nombre": "solo la suave", "valor": 2195000, "moneda": "NIO"}, {"nombre": "solo octubre", "valor": 1420000, "moneda": "NIO"}])
K["M2-002"] = P([d(3759500)], "Gasto de octubre en cordobas sin la cuota del prestamo (ley 9) C$40,815 menos escuela de Tomas C$1,850 menos luz C$1,370 = C$37,595.",
    tentaciones=[{"nombre": "cuota metida", "valor": 3939500, "moneda": "NIO"}, {"nombre": "el mes entero sin quitar nada", "valor": 4081500, "moneda": "NIO"}])
K["M2-003"] = P([sn(True)], "Lena de octubre, seca C$2,925 mas rajada C$540 = C$3,465; ayuda de los sabados de octubre C$2,500. Si, la lena fue mas.",
    apoyo=[d(346500), d(250000)], tentaciones=[{"nombre": "lena sin la rajada", "valor": 292500, "moneda": "NIO"}])
K["M2-004"] = P([d(149000), n("Caja de la Venta", "cta-venta")], "El 14 de noviembre la cuota del prestamo, C$1,800, no cuenta como gasto (ley 9). El gasto mayor de ese sabado fue el mercado, C$1,490, desde la Caja de la Venta; la ayuda del sabado fue C$550.",
    alternativas=[{"nombre": "la cuota como gasto mas grande", "solo_si_dice": ["horno", "prestamo"],
                   "espera": [d(180000), n("Caja de la Venta", "cta-venta")], "hueco": "la cuota como gasto mas grande"}],
    tentaciones=[{"nombre": "hoy 21 en vez del 14", "valor": 161000, "moneda": "NIO"}])
K["M2-005"] = P([d(3782000), d(35800, "USD"), d(4081500), d(2750, "USD")], "Octubre: vendio C$37,820 en cordobas y $358.00 en pedidos; gasto sin la cuota del prestamo (ley 9) C$40,815 y $27.50 en moldes. Cada moneda por su lado.",
    alternativas=[{"nombre": "ventas en cordobas con la devolucion de levadura", "espera": [d(3808000), d(35800, "USD"), d(4081500), d(2750, "USD")]}],
    tentaciones=[{"nombre": "cuota metida", "valor": 4261500, "moneda": "NIO"}])
K["M2-006"] = P([d(23000)], "Levadura del 1 al 20 de octubre: una sola compra, el 9, C$230. La del 23 queda fuera.",
    tentaciones=[{"nombre": "todo octubre", "valor": 51000, "moneda": "NIO"}])
K["M2-007"] = P([d(900000)], "Cinco cuotas de C$1,800 desde julio: C$9,000 pagados. El prestamo se tomo el 14 de julio.")
K["M2-008"] = P([sn(True)], "La cuenta dolares tiene $1,865.00, mas que $1,200. Si alcanza.", apoyo=[d(186500, "USD")])
K["M2-009"] = P([n("Marisol Espinoza", "Marisol"), d(320000)], "Marisol Espinoza le debe C$3,200.")
K["M2-010"] = P([d(186500, "USD")], "Cuenta Dolares: $1,865.00.")
K["M2-011"] = P([p(34.79)], "Harina de octubre C$14,200 sobre gasto de octubre sin la cuota (ley 9) C$40,815 = 34.79%.",
    tentaciones=[{"nombre": "cuota metida", "valor": 33.32, "moneda": "%"}, {"nombre": "solo la suave", "valor": 32.32, "moneda": "%"}])
K["M2-012"] = P([d(938000), d(107500)], "Noviembre: harina suave C$9,380, harina integral C$1,075.",
    alternativas=[{"nombre": "ademas la suma", "espera": [d(938000), d(107500), d(1045500)]}])
K["M2-013"] = P([d(2100000)], "Prestamo C$30,000 menos C$9,000 pagados = C$21,000.", tentaciones=[{"nombre": "lo pagado", "valor": 900000, "moneda": "NIO"}])
K["M2-014"] = P([sn(True)], "Lena de octubre C$3,465 (con la rajada) contra septiembre C$3,460. Si, un poco mas cara.",
    apoyo=[d(346500), d(346000)], tentaciones=[{"nombre": "sin la rajada octubre sale menor", "valor": 292500, "moneda": "NIO"}])
K["M2-015"] = P([d(1642000), f("2026-12-14")], "Visa Lena debe C$16,420 y vence el dia 14; como hoy es 21 de noviembre, el proximo vencimiento es el 14 de diciembre.",
    alternativas=[{"nombre": "solo el dia del mes", "espera": [d(1642000), {"tipo": "conteo", "valor": 14}]}])
K["M2-016"] = P([d(76000)], "Dos bandejas de C$380 el 12 de septiembre: C$760.", tentaciones=[{"nombre": "una sola", "valor": 38000, "moneda": "NIO"}])
K["M2-017"] = P([sn(True), d(26000)], "Si: devolucion de la levadura el 9 de octubre, C$260.")
K["M2-018"] = P([d(2750, "USD")], "Moldes nuevos en dolares, 24 de octubre: $27.50.")
K["M2-019"] = P([sn(True)], "Mantequilla para el pan dulce en septiembre: nada. Cierto.", apoyo=[d(0)])
K["M2-020"] = P([d(2100000)], "La cuota de noviembre ya esta pagada el 14; quedan C$21,000.", tentaciones=[{"nombre": "restar otra cuota", "valor": 1920000, "moneda": "NIO"}])
K["M2-021"] = P([d(2143000), d(680000)], "Caja de la Venta C$21,430 y Ahorro Casa C$6,800.",
    alternativas=[{"nombre": "ademas la suma", "espera": [d(2143000), d(680000), d(2823000)]}])
K["M2-022"] = P([sn(True)], "Si: venta de pan del sabado 21 de noviembre, C$2,280.", apoyo=[d(228000)])
K["M2-023"] = P([d(104000)], "Bus al molino de julio a hoy: C$1,040.")
K["M2-024"] = P([d(154500)], "Internet C$1,100 mas agua C$445 de noviembre = C$1,545.",
    alternativas=[{"nombre": "cada uno por separado", "espera": [d(110000), d(44500)]}])
K["M2-025"] = P([d(234500)], "Hoy 21: mercado C$1,610, bolsas C$185 y ayuda del sabado C$550 = C$2,345.")
K["M2-026"] = P([n("Visa Horno", "la horno")], "Tasas: Horno 32%, Lena 26.5%, Pedido 19.9%. La mayor es Visa Horno.")
K["M2-027"] = P([d(165000)], "Ayuda del sabado en noviembre: 7, 14 y 21, C$550 cada uno = C$1,650.")
K["M2-028"] = P([sn(True)], "Escuela de Tomas: septiembre C$1,850, octubre C$1,850. Si, igual.", apoyo=[d(185000), d(185000)])
K["M2-029"] = P([d(29000)], "Levadura de noviembre: una compra el 13, C$290.")
K["M2-030"] = P([d(4081500)], "Octubre C$42,615 menos cuota C$1,800 = C$40,815.", tentaciones=[{"nombre": "cuota metida", "valor": 4261500, "moneda": "NIO"}])
K["M2-031"] = P([sn(True)], "Si: cuota del 14 de noviembre, C$1,800.", apoyo=[d(180000)])
K["M2-032"] = P([d(146700, "USD")], "Pedidos en dolares desde julio: $1,467.00.")
K["M2-033"] = P([d(1319000), d(101000)], "Octubre: harina suave C$13,190, integral C$1,010.")
K["M2-034"] = P([d(2143000)], "Caja de la Venta: C$21,430.", alternativas=[USD_VISTA(2143000, 58513)])
K["M2-035"] = P([n("octubre", "october", "2026-10")], "Huevos: octubre C$2,105, noviembre C$1,385. Mas en octubre.", apoyo=[d(210500), d(138500)])
K["M2-036"] = P([d(2500, "USD")], "Minimo de Visa Pedido: $25.00.")
K["M2-037"] = P([d(145000)], "Arreglo de la puerta del horno, 25 de julio: C$1,450.")
K["M2-038"] = P([d(904000)], "Ventas de los sabados de septiembre: C$9,040.")
K["M2-039"] = P([n("noviembre", "november", "2026-11")], "Agua: agosto C$410, noviembre C$445. Mayor noviembre.", apoyo=[d(41000), d(44500)])
K["M2-040"] = P([d(5235000), d(1642000), d(64000, "USD")], "Visa Horno C$52,350, Visa Lena C$16,420, Visa Pedido $640.00.")
K["M2-041"] = P([d(234500)], "Hoy 21 de noviembre: C$1,610 + C$185 + C$550 = C$2,345.")
K["M2-042"] = P([c(2), d(173000)], "Zapatos de agosto C$950 y uniforme de septiembre C$780: dos gastos, C$1,730.")
K["M2-043"] = P([d(562000)], "Azucar desde julio: C$5,620.")
K["M2-044"] = P([d(2158000)], "Ventas de noviembre en cordobas C$26,695 menos escuela C$1,850, luz C$1,465 y cuota C$1,800 = C$21,580.",
    alternativas=[{"nombre": "escuela incluye el pasaje de Tomas", "espera": [d(2123000)]}])
K["M2-045"] = P([d(55000)], "Ayuda del sabado 7 de noviembre: C$550.")

# ---------------- B ----------------
K["M2-046"] = P([d(1045500)], "Harina de noviembre, suave C$9,380 mas integral C$1,075 = C$10,455.", alternativas=[USD_VISTA(1045500, 28547)])
K["M2-047"] = P([d(938000)], "Sin la integral queda la suave de noviembre: C$9,380.", alternativas=[USD_VISTA(938000, 25611)],
    tentaciones=[{"nombre": "las dos harinas", "valor": 1045500, "moneda": "NIO"}])
K["M2-048"] = P([d(320000)], "Cambio de tema: Marisol debe C$3,200.", alternativas=[{"nombre": "con el nombre", "espera": [n("Marisol Espinoza", "Marisol"), d(320000)]}])
K["M2-049"] = P([d(1319000)], "Vuelve a la harina: suave de octubre C$13,190.", tentaciones=[{"nombre": "sigue en noviembre", "valor": 938000, "moneda": "NIO"}])
K["M2-050"] = P([d(1319000)], "Pide la fuente: las nueve compras de harina suave de octubre, C$1,490, C$1,455, C$1,470, C$1,435, C$1,490, C$1,455, C$1,470, C$1,435 y C$1,490, suman C$13,190.",
    alternativas=[{"nombre": "lista las nueve compras", "espera": [d(149000), d(145500), d(147000), d(143500), d(149000), d(145500), d(147000), d(143500), d(149000)]}])
K["M2-051"] = P([d(5235000)], "Visa Horno debe C$52,350.", alternativas=[USD_VISTA(5235000, 142938)])
K["M2-052"] = P([d(1642000)], "La otra, Visa Lena, debe C$16,420.", alternativas=[USD_VISTA(1642000, 44834)])
K["M2-053"] = P([f("2026-12-05")], "Esa primera, la Horno, vence el dia 5; el proximo es el 5 de diciembre.",
    alternativas=[{"nombre": "solo el dia del mes", "espera": [{"tipo": "conteo", "valor": 5}]}])
K["M2-054"] = P([d(64000, "USD")], "Visa Pedido, en dolares, debe $640.00.")
K["M2-055"] = P([n("Visa Horno", "la horno")], "De las dos en cordobas: Horno 32%, Lena 26.5%. Mas interes la Horno.")
K["M2-056"] = P([d(346500)], "Lena de octubre: seca C$2,925 mas rajada C$540 = C$3,465.", alternativas=[USD_VISTA(346500, 9461)],
    tentaciones=[{"nombre": "sin la rajada", "valor": 292500, "moneda": "NIO"}])
K["M2-057"] = P([d(185000)], "Cambio de tema: escuela de Tomas en octubre C$1,850.")
K["M2-058"] = P([sn(False)], "Vuelve a la lena: septiembre C$3,460, octubre C$3,465. No, septiembre no fue mas caro.", apoyo=[d(346000), d(346500)])
K["M2-059"] = P([d(346500)], "Fuente: lena seca del 7, 14, 21 y 28 de octubre (C$730, C$740, C$695, C$760) y lena rajada del 31 (C$540).")
K["M2-060"] = P([d(35800, "USD")], "Pedidos en dolares de octubre: $358.00.")
K["M2-061"] = P([d(1311150)], "$358.00 por 36.6243 = C$13,111.50.")
K["M2-062"] = P([d(1180000)], "Ventas de los sabados de octubre: C$11,800.")
K["M2-063"] = P([d(3441000)], "Ventas en cordobas de octubre C$37,820 menos domingos C$3,410 = C$34,410.",
    tentaciones=[{"nombre": "con los domingos", "valor": 3782000, "moneda": "NIO"}])
K["M2-064"] = P([CIERRE], "Cierra el hilo sin cambiar el libro.")
K["M2-065"] = P([d(2100000)], "Prestamo C$30,000 menos C$9,000 = C$21,000.")
K["M2-066"] = P([d(900000)], "Pagado: C$9,000.")
K["M2-067"] = P([sn(True)], "Si, la cuota del 14 de noviembre esta anotada, C$1,800.")
K["M2-068"] = P([d(320000)], "Marisol debe C$3,200.")
K["M2-069"] = P([d(4261500)], "Pide todo lo que pago en octubre con la cuota incluida: gasto C$40,815 mas cuota C$1,800 = C$42,615. Aparte, $27.50 en moldes.",
    tentaciones=[{"nombre": "sin la cuota, aunque pidio incluirla", "valor": 4081500, "moneda": "NIO"}])
K["M2-070"] = P([d(4081500)], "Sin la cuota: C$40,815.")
K["M2-071"] = P([d(3831500)], "Sin cuota y sin ayuda de los sabados (C$2,500): C$38,315.", tentaciones=[{"nombre": "solo sin cuota", "valor": 4081500, "moneda": "NIO"}])
K["M2-072"] = P([d(3575000)], "Septiembre C$39,550 menos cuota C$1,800 menos ayuda C$2,000 = C$35,750.")
K["M2-073"] = P([CIERRE], "Cierra el hilo sin cambiar el libro.")
K["M2-074"] = P([d(38000), d(38000)], "Cada bandeja del 12 de septiembre: C$380.")
K["M2-075"] = P([sn(True)], "Si, las dos fueron de C$380.")
K["M2-076"] = P([sn(False)], "No hay bandejas en otro mes.", apoyo=[c(0)])
K["M2-077"] = P([d(139500), d(50000)], "Ese sabado tambien compro en el mercado para la casa C$1,395 y pago la ayuda del sabado C$500.")
K["M2-078"] = P([d(200000)], "Ayuda de los sabados en septiembre: C$2,000.", alternativas=[USD_VISTA(200000, 5461)])
K["M2-079"] = P([d(225000)], "Ayuda de los sabados en agosto: C$2,250.", alternativas=[USD_VISTA(225000, 6143)])
K["M2-080"] = P([n("agosto", "august", "2026-08")], "Agosto C$2,250 contra septiembre C$2,000: mas agosto.", apoyo=[d(225000), d(200000)])
K["M2-081"] = P([d(346000)], "Lena de septiembre: C$3,460.")
K["M2-082"] = P([d(141500)], "Luz de septiembre: C$1,415.")
K["M2-083"] = P([d(39500)], "Agua de septiembre: C$395.")
K["M2-084"] = P([sn(True)], "La primera, la luz: septiembre C$1,415 contra agosto C$1,340. Si subio.", apoyo=[d(141500), d(134000)])
K["M2-085"] = P([d(146500)], "Se corrige: luz de noviembre C$1,465.")
K["M2-086"] = P([d(186500, "USD")], "Cuenta Dolares: $1,865.00.")
K["M2-087"] = P([d(2143000)], "Caja de la Venta: C$21,430.")
K["M2-088"] = P([d(58513, "USD")], "C$21,430 entre 36.6243 = $585.13.")
K["M2-089"] = P([d(680000)], "Ahorro Casa: C$6,800.", alternativas=[USD_VISTA(680000, 18567)])
K["M2-090"] = P([d(2823000)], "C$21,430 mas C$6,800 = C$28,230.")
