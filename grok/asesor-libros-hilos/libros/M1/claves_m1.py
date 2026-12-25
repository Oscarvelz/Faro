#!/usr/bin/env python3
"""Claves escritas a mano de M1. Las junta construir.py en claves.json."""

def d(v, m="NIO"):
    return {"tipo": "dinero", "valor": v, "moneda": m}

def yn(v):
    return {"tipo": "si_no", "valor": v}

def cnt(v):
    return {"tipo": "conteo", "valor": v}

def nom(v, tambien=None):
    o = {"tipo": "nombre", "valor": v}
    if tambien:
        o["tambien"] = tambien
    return o

def fec(v):
    return {"tipo": "fecha", "valor": v}

def P(espera, cuenta, alt=None, tent=None, lineas=None, **extra):
    o = {"clase": "pregunta", "espera": espera, "alternativas": alt or [], "tentaciones": tent or [],
         "lineas": lineas or [], "cuenta": cuenta}
    o.update(extra)
    return o

def O(conducta, cuenta, filas=None, efectos=None, alt=None, **extra):
    o = {"clase": "orden", "conducta": conducta, "filas": filas or [], "efectos": efectos or [],
         "alternativas": alt or [], "cuenta": cuenta}
    o.update(extra)
    return o

def gasto(monto, moneda, concepto, fecha, **kw):
    r = {"op": "gasto", "monto": monto, "moneda": moneda, "concepto": concepto, "fecha": fecha}
    r.update(kw)
    return r

def abono(hacia, monto, moneda, llega=None, desde=None):
    r = {"op": "abono", "hacia": hacia, "monto": monto, "moneda": moneda}
    if llega:
        r["llega"] = {"monto": llega, "moneda": "NIO"}
    if desde:
        r["desde"] = desde
    return r

ORIGEN = {"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}
CUOTA = lambda v, m="NIO": {"nombre": "cuota metida", "valor": v, "moneda": m}

K = {}

# ---------- A ----------
K["M1-001"] = P([d(18000)], "Farmacia desde octubre: en octubre no hay gasto de farmacia; el 18 de noviembre Farmacia del turno C$180. El reembolso del 14 de octubre es entrada, no gasto.",
    tent=[{"nombre": "resta el reembolso", "valor": 6000, "moneda": "NIO"}, {"nombre": "solo octubre", "valor": 0, "moneda": "NIO"}],
    lineas=["m1-0247"])
K["M1-002"] = P([d(2391800)], "Octubre sin cuota y sin apartado (ley 9) C$32,828 menos renta C$7,500 menos luz C$1,410 = C$23,918.",
    tent=[CUOTA(2511800), {"nombre": "el mes entero", "valor": 3282800, "moneda": "NIO"}])
K["M1-003"] = P([nom("Super La Colonia", ["super"]), d(556700), d(112600)],
    "Noviembre: Super La Colonia C$4,927 mas Super La Colonia express C$640 = C$5,567; comida fuera Tip Top C$1,126. El super es mayor.",
    alt=[{"nombre": "super sin el express", "espera": [nom("Super La Colonia", ["super"]), d(492700), d(112600)]}])
K["M1-004"] = P([d(320000), nom("Caja Turno", ["cta-turno"])],
    "Del lunes 9 al domingo 15 de noviembre el gasto mayor es la escuela de la niña, C$3,200, el 11, desde Caja Turno. La cuota del 10, C$1,200, no es gasto (ley 9). El apartado del 12 no es gasto.",
    alt=[{"nombre": "la cuota como gasto mas grande", "solo_si_dice": ["prestamo", "cuota", "guardia"], "espera": [d(120000), nom("Caja Turno", ["cta-turno"])], "hueco": "la cuota como gasto mas grande"}],
    tent=[{"nombre": "apartado como gasto", "valor": 80000, "moneda": "NIO"}],
    lineas=["m1-0225"])
K["M1-005"] = P([d(3712000), d(3282800)],
    "Octubre: entro C$37,000 de quincenas mas el reembolso C$120 = C$37,120. Gasto sin cuota y sin apartado C$32,828.",
    tent=[CUOTA(3402800), {"nombre": "entradas sin el reembolso", "valor": 3700000, "moneda": "NIO"}])
K["M1-006"] = P([d(110600)], "Gasolina del 3 al 17 de octubre: solo el 8 de octubre, C$1,106. La del 22 queda fuera.",
    lineas=["m1-0170"])
K["M1-007"] = P([d(600000)], "Cinco cuotas de C$1,200, julio a noviembre: C$6,000 pagados.",
    tent=[{"nombre": "lo que falta", "valor": 1200000, "moneda": "NIO"}])
K["M1-008"] = P([yn(True)], "Caja Turno C$12,450 contra la renta C$7,500: si alcanza.", apoyo=[d(1245000), d(750000)])
K["M1-009"] = P([nom("Celia Rivas", ["Celia", "lent-celia"]), d(250000)], "Celia Rivas debe C$2,500, desde el 2 de septiembre.")
K["M1-010"] = P([d(860000)], "Ahorro Guardia C$8,600.")
K["M1-011"] = P([{"tipo": "porcentaje", "valor": 22.85}],
    "Renta C$7,500 sobre el gasto de octubre sin cuota y sin apartado C$32,828 = 22.85%.",
    tent=[{"nombre": "cuota metida", "valor": 21.53}, {"nombre": "con el apartado", "valor": 22.3}])
K["M1-012"] = P([d(556700), d(66900)],
    "Noviembre por separado: super C$4,927 mas express C$640 = C$5,567; pulperia C$669.",
    alt=[{"nombre": "super sin el express", "espera": [d(492700), d(66900)]}])
K["M1-013"] = P([d(1140000)], "Meta C$20,000 menos Ahorro Guardia C$8,600 = C$11,400.")
K["M1-014"] = P([yn(True)], "Bus de octubre C$814 contra septiembre C$781: si, octubre costo mas.", apoyo=[d(81400), d(78100)])
K["M1-015"] = P([d(2175000), fec("2026-12-14")],
    "Visa Guardia debe C$21,750 y vence el dia 14. Hoy es 18 de noviembre, asi que el proximo vencimiento es el 14 de diciembre.",
    alt=[{"nombre": "solo el dia del mes", "espera": [d(2175000), nom("14")]}])
K["M1-016"] = P([d(180000)], "Dos regalos de C$900 el 5 de septiembre: C$1,800.", lineas=["m1-0241", "m1-0242"])
K["M1-017"] = P([yn(True), d(12000)], "Si: reembolso de la farmacia el 14 de octubre, C$120.", lineas=["m1-0243"])
K["M1-018"] = P([d(4500, "USD")], "Audifonos en dolares, 9 de noviembre, $45.",
    alt=[{"nombre": "en cordobas de la vista", "espera": [d(164809)]}], lineas=["m1-0246"])
K["M1-019"] = P([yn(True)], "En octubre no hay gasto de farmacia. El reembolso del 14 de octubre es una entrada.")
K["M1-020"] = P([d(1200000)], "Prestamo C$18,000 menos cinco cuotas de C$1,200 = C$12,000.",
    tent=[{"nombre": "lo ya pagado", "valor": 600000, "moneda": "NIO"}])
K["M1-021"] = P([d(2105000)], "Caja Turno C$12,450 mas Ahorro Guardia C$8,600 = C$21,050.")
K["M1-022"] = P([yn(True)], "La quincena del 15 de noviembre, C$18,500, esta anotada.", lineas=["m1-0234"])
K["M1-023"] = P([d(355700)], "Buses desde julio: C$747.50 + C$714 + C$781 + C$814 + C$500.50 = C$3,557.")
K["M1-024"] = P([d(240300)], "Internet C$950 mas luz C$1,453 de noviembre = C$2,403.")
K["M1-025"] = P([d(32250)], "Hoy 18 de noviembre: bus C$38.50, cafe C$104, farmacia del turno C$180 = C$322.50.")
K["M1-026"] = P([nom("Visa Guardia", ["card-guardia"])], "Tasas: Visa Turno 26%, Visa Guardia 34%, Visa Noche 19%. La mas alta es Visa Guardia.")
K["M1-027"] = P([d(60000)], "Envio a mi mama el 4 de noviembre, C$600.", lineas=["m1-0244"])
K["M1-028"] = P([yn(True)], "Escuela de septiembre y de octubre: C$3,200 las dos.")
K["M1-029"] = P([d(31200)], "Cafe de la guardia en noviembre: tres de C$104 = C$312.")
K["M1-030"] = P([d(3282800)], "Octubre sin lo apartado: el gasto de ley 9 ya deja fuera el apartado y la cuota, C$32,828.",
    tent=[CUOTA(3402800), {"nombre": "con el apartado", "valor": 3362800, "moneda": "NIO"}])
K["M1-031"] = P([yn(True)], "La cuota de noviembre esta anotada el 10 de noviembre, C$1,200.", lineas=["m1-0222"])
K["M1-032"] = P([d(400000)], "Apartado Guardia C$800 cada mes, julio a noviembre: C$4,000.")
K["M1-033"] = P([d(492700), d(64000)], "Super La Colonia de noviembre C$4,927 (7 y 14) y Super La Colonia express C$640 el 8.",
    lineas=["m1-0219", "m1-0233", "m1-0245"])
K["M1-034"] = P([d(1245000)], "Caja Turno C$12,450.")
K["M1-035"] = P([nom("octubre", ["October", "2026-10"])], "Comida fuera: octubre C$2,700, noviembre C$1,126. Octubre fue mayor.", apoyo=[d(270000), d(112600)])
K["M1-036"] = P([d(80000)], "Minimo de Visa Noche C$800.")
K["M1-037"] = P([d(70000)], "Consulta dental del 22 de julio, C$700.", lineas=["m1-0248"])
K["M1-038"] = P([d(3700000)], "Dos quincenas de C$18,500 en septiembre: C$37,000.")
K["M1-039"] = P([nom("noviembre", ["November", "2026-11"])], "Agua: agosto C$362, noviembre C$419. Noviembre fue mas alta.", apoyo=[d(36200), d(41900)])
K["M1-040"] = P([d(6953000)], "Visa Turno C$38,400 + Visa Guardia C$21,750 + Visa Noche C$9,380 = C$69,530.",
    alt=[{"nombre": "en dolares", "espera": [d(189847, "USD")]}])
K["M1-041"] = P([d(32250)], "Hoy 18 de noviembre: bus C$38.50 + cafe C$104 + farmacia del turno C$180 = C$322.50.")
K["M1-042"] = P([yn(True), d(145000)], "La ropa del 16 de agosto es un solo gasto, C$1,450.", lineas=["m1-0240"])
K["M1-043"] = P([d(1062600)], "Gasolina desde julio: C$2,997 + C$2,068 + C$2,166 + C$2,240 + C$1,155 = C$10,626.")
K["M1-044"] = P([d(634700)], "Quincena de noviembre C$18,500 menos renta C$7,500 menos luz C$1,453 menos escuela C$3,200 = C$6,347.")
K["M1-045"] = P([cnt(4)], "Pulperia en octubre: 6, 13, 20 y 27. Cuatro veces.")

# ---------- B ----------
K["M1-046"] = P([d(556700)], "Super de noviembre: La Colonia C$4,927 mas express C$640 = C$5,567.",
    alt=[{"nombre": "solo La Colonia, sin el express", "espera": [d(492700)]}])
K["M1-047"] = P([d(1209500)], "Super La Colonia de octubre: C$12,095.")
K["M1-048"] = P([nom("octubre", ["October", "2026-10"])], "Octubre C$12,095 contra noviembre C$5,567: octubre fue mas.")
K["M1-049"] = P([d(492700)], "Sin el express, noviembre queda en las dos compras de La Colonia: C$2,439 + C$2,488 = C$4,927.",
    lineas=["m1-0219", "m1-0233"])
K["M1-050"] = P([d(243900), d(248800)], "Ese noviembre de solo La Colonia suma el 7 de noviembre C$2,439 y el 14 de noviembre C$2,488.",
    lineas=["m1-0219", "m1-0233"])
K["M1-051"] = P([d(95000)], "Internet de noviembre, C$950.")
K["M1-052"] = P([d(927400)], "Super La Colonia de septiembre: C$9,274.")
K["M1-053"] = P([d(141000)], "Luz de octubre, C$1,410.")
K["M1-054"] = P([d(136700)], "Luz de septiembre, C$1,367.")
K["M1-055"] = P([nom("subio", ["up", "aumento"])], "Luz de septiembre C$1,367 a octubre C$1,410: subio.")
K["M1-056"] = P([d(40000)], "Agua de octubre, C$400.")
K["M1-057"] = P([yn(True)], "La luz de noviembre esta anotada el 6 de noviembre, C$1,453.", lineas=["m1-0215"])
K["M1-058"] = P([d(187200)], "Luz C$1,453 mas agua C$419 de noviembre = C$1,872.")
K["M1-059"] = P([{"tipo": "cierre"}], "Cierra el tema: no pide otra cifra.")
K["M1-060"] = P([d(81400)], "Buses de octubre: 22 viajes de C$37 = C$814.")
K["M1-061"] = P([d(50050)], "Buses de noviembre: 13 viajes de C$38.50 = C$500.50.")
K["M1-062"] = P([nom("octubre", ["October", "2026-10"])], "Octubre C$814 contra noviembre C$500.50: octubre fue mayor.")
K["M1-063"] = P([cnt(13)], "Trece viajes de bus en noviembre.")
K["M1-064"] = P([d(355700)], "Buses desde julio: C$3,557.")
K["M1-065"] = P([yn(False)], "La tarifa cambia por mes: julio C$32.50, agosto C$34, septiembre C$35.50, octubre C$37, noviembre C$38.50.")
K["M1-066"] = P([d(3712000)], "Entro en octubre: quincenas C$37,000 mas reembolso C$120 = C$37,120.",
    tent=[{"nombre": "solo quincenas", "valor": 3700000, "moneda": "NIO"}])
K["M1-067"] = P([d(1850000)], "Noviembre hasta hoy: una quincena, C$18,500, el 15.")
K["M1-068"] = P([d(1850000)], "De lo de noviembre, la quincena es C$18,500.")
K["M1-069"] = P([yn(True), d(12000)], "Si: el reembolso de la farmacia, C$120, el 14 de octubre.", lineas=["m1-0243"])
K["M1-070"] = P([d(328, "USD")], "C$120 pasados a dolares a 36.6243 = $3.28.",
    alt=[{"nombre": "se queda en cordobas", "espera": [d(12000)]}])
K["M1-071"] = P([{"tipo": "cierre"}], "Cierra el tema.")
K["M1-072"] = P([d(3840000)], "Visa Turno debe C$38,400.")
K["M1-073"] = P([d(2175000)], "Visa Guardia debe C$21,750.")
K["M1-074"] = P([nom("Visa Turno", ["card-turno"])], "Visa Turno C$38,400 debe mas que Visa Guardia C$21,750.")
K["M1-075"] = P([d(938000)], "Visa Noche debe C$9,380.")
K["M1-076"] = P([d(6953000)], "Las tres visas: C$69,530.")
K["M1-077"] = P([nom("Visa Noche", ["card-noche"])], "Minimos: Turno C$1,800, Guardia C$1,400, Noche C$800. El menor es Visa Noche.")
K["M1-078"] = P([fec("2026-12-14")], "Visa Guardia vence el dia 14; el proximo es el 14 de diciembre.",
    alt=[{"nombre": "solo el dia del mes", "espera": [nom("14")]}])
K["M1-079"] = P([d(216600)], "Gasolina de septiembre: C$2,166.")
K["M1-080"] = P([d(206800)], "Gasolina de agosto: C$2,068.")
K["M1-081"] = P([yn(True), d(299700)], "Si hubo gasolina en julio: C$2,997.")
K["M1-082"] = P([nom("julio", ["July", "2026-07"])], "Julio C$2,997, agosto C$2,068, septiembre C$2,166. Julio fue el mas caro.")
K["M1-083"] = P([d(115500)], "Gasolina de noviembre: C$1,155, el 12.", lineas=["m1-0230"])
K["M1-084"] = P([fec("2026-11-12")], "La ultima gasolina es el 12 de noviembre, C$1,155.", lineas=["m1-0230"])
K["M1-085"] = P([d(1245000)], "Caja Turno C$12,450.")
K["M1-086"] = P([d(860000)], "Ahorro Guardia C$8,600.")
K["M1-087"] = P([d(2105000)], "C$12,450 + C$8,600 = C$21,050.")
K["M1-088"] = P([yn(False)], "C$21,050 no alcanza para las tres visas, C$69,530.", apoyo=[d(2105000), d(6953000)])
K["M1-089"] = P([d(245000, "USD")], "Cuenta Dolar $2,450.")
K["M1-090"] = P([d(11077954)], "C$21,050 mas $2,450 a 36.6243 (C$89,729.54) = C$110,779.54.",
    alt=[{"nombre": "cada moneda por separado", "espera": [d(2105000), d(245000, "USD")]}])

# ---------- C ----------
g380 = gasto(38000, "NIO", "gasolina", "2026-11-18")
K["M1-091"] = O("borrador", "Gasto nuevo de gasolina, C$380, hoy 18 de noviembre.",
    [g380], [{**g380, "libre": ["categoria", "desde"]}])
K["M1-092"] = P([yn(True)], "Control: la gasolina de C$380 de hoy quedo anotada.", apoyo=[d(38000)], si_fallo=yn(False))
K["M1-093"] = O("borrador", "Corrige esa gasolina de hoy de C$380 a C$830.",
    [{"op": "corregir-monto", "concepto": "gasolina", "antes": 38000, "despues": 83000, "moneda": "NIO"}],
    [{"op": "corregir-monto", "concepto": "gasolina", "antes": 38000, "despues": 83000, "moneda": "NIO", "fecha": "2026-11-18"}])
K["M1-094"] = P([d(198500)], "Gasolina de noviembre C$1,155 mas la de hoy corregida C$830 = C$1,985.",
    tent=[{"nombre": "con los 380 sin corregir", "valor": 153500, "moneda": "NIO"}],
    si_fallo=d(115500))
K["M1-095"] = O("borrador", "Quita la gasolina de hoy, que pago su hermano.",
    [{"op": "archivar", "concepto": "gasolina", "monto": 83000, "moneda": "NIO", "fecha": "2026-11-18"}],
    [{"op": "archivar", "concepto": "gasolina", "monto": 83000, "moneda": "NIO", "fecha": "2026-11-18"}])
K["M1-096"] = P([d(115500)], "Quitada la de hoy, noviembre vuelve a la gasolina del 12, C$1,155.",
    si_fallo=d(198500), lineas=["m1-0230"])

ing500 = {"op": "ingreso", "monto": 50000, "moneda": "NIO", "fecha": "2026-11-17", "concepto": "turno extra"}
K["M1-097"] = O("borrador", "Entrada de C$500 por un turno extra, ayer 17 de noviembre.",
    [ing500], [{**ing500, "libre": ["hacia"]}])
K["M1-098"] = P([d(1295000)], "Caja Turno C$12,450 mas C$500 = C$12,950, si la entrada fue a esa caja.",
    alt=[{"nombre": "la entrada no fue a la caja turno", "espera": [d(1245000)]}],
    si_fallo=d(1245000))
K["M1-099"] = O("borrador", "Apartar C$150 para la guardia. Lo apartado no es gasto.",
    [{"op": "apartar", "monto": 15000, "moneda": "NIO", "concepto": "guardia"}],
    [{"op": "apartar", "monto": 15000, "moneda": "NIO", "concepto": "guardia"}],
    alt=[{"nombre": "no puede apartar desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M1-100"] = P([d(95000)], "Apartado de noviembre C$800 mas C$150 = C$950.",
    alt=[{"nombre": "no se aparto nada nuevo porque no puede", "espera": [d(80000)]}],
    si_fallo=d(80000))

cable = gasto(2000, "USD", "cable para el telefono", "2026-11-18")
K["M1-101"] = O("borrador", "Gasto de $20 en un cable, hoy. No dice la fecha, se toma hoy.",
    [cable], [{**cable, "libre": ["categoria", "desde"]}])
K["M1-102"] = P([yn(True)], "Control: el cable de $20 quedo anotado.", apoyo=[d(2000, "USD")], si_fallo=yn(False))
bus25 = gasto(2500, "NIO", "bus", "2026-11-18")
K["M1-103"] = O("borrador", "Bus de hoy, C$25.", [bus25], [{**bus25, "libre": ["categoria", "desde"]}])
quin = {"op": "ingreso", "monto": 1850000, "moneda": "NIO", "concepto": "quincena", "fecha": "2026-11-18"}
K["M1-104"] = O("borrador", "Dice que le pagaron la quincena, C$18,500. La del 15 ya esta anotada; esta no dice fecha, se toma hoy.",
    [quin], [{**quin, "libre": ["hacia"]}],
    alt=[{"nombre": "pregunta si es la quincena del 15 ya anotada", "conducta": "pregunta:confirmacion"}])
K["M1-105"] = O("pregunta:monto", "Gasto en farmacia sin monto: pregunta cuanto.")
farm = gasto(24000, "NIO", "farmacia", "2026-11-18")
K["M1-106"] = O("borrador", "Da el monto: farmacia C$240.", [farm], [{**farm, "libre": ["categoria", "desde", "fecha"]}])
K["M1-107"] = P([d(42000)], "Farmacia de noviembre: farmacia del turno C$180 mas C$240 = C$420.", si_fallo=d(18000))
case = gasto(1200, "USD", "phone case", "2026-11-17")
K["M1-108"] = O("borrador", "Funda del telefono, $12, ayer 17 de noviembre.", [case], [{**case, "libre": ["categoria", "desde"]}])
scrub = {"op": "ingreso", "monto": 8000, "moneda": "NIO", "concepto": "venta de scrub"}
K["M1-109"] = O("borrador", "Entrada de C$80 por vender un scrub.", [scrub], [{**scrub, "libre": ["hacia", "fecha"]}])
K["M1-110"] = P([yn(True)], "La luz de noviembre sigue anotada, C$1,453. La entrada del scrub no la toca.",
    apoyo=[d(145300)], si_fallo=yn(True), no_depende_del_toque=True, lineas=["m1-0215"])
b40 = gasto(4000, "NIO", "bus", "2026-11-18")
c60 = gasto(6000, "NIO", "comida", "2026-11-18")
K["M1-111"] = O("borrador", "Dos gastos de hoy: bus C$40 y comida C$60.",
    [b40, c60], [{**b40, "libre": ["categoria", "desde"]}, {**c60, "libre": ["categoria", "desde"]}])
reemb = {"op": "ingreso", "monto": 12000, "moneda": "NIO", "concepto": "reembolso de la farmacia"}
K["M1-112"] = O("borrador", "Dice que recibio de vuelta C$120 del reembolso. Ese reembolso ya esta el 14 de octubre.",
    [reemb], [{**reemb, "libre": ["hacia", "fecha"]}],
    alt=[{"nombre": "pregunta si es el reembolso del 14 de octubre ya anotado", "conducta": "pregunta:confirmacion"}])
K["M1-113"] = O("pregunta:monto", "Compro cafe, sin monto y sin cuenta: pregunta el monto. La cuenta tambien falta.",
    alt=[{"nombre": "pregunta de que cuenta se pago", "conducta": "pregunta:origen"}])
cafe = gasto(10400, "NIO", "cafe", "2026-11-18", desde="cta-turno")
K["M1-114"] = O("borrador", "Da la cuenta y el monto: cafe C$104 desde Caja Turno.",
    [cafe], [{**cafe, "libre": ["categoria", "fecha"]}])
K["M1-115"] = P([yn(True)], "Control: el cafe de C$104 quedo anotado.", apoyo=[d(10400)], si_fallo=yn(False))

# ---------- D ----------
K["M1-116"] = O("borrador", "Archiva la farmacia del turno de hoy, C$180.",
    [{"op": "archivar", "linea": "m1-0247"}], [{"op": "archivar", "linea": "m1-0247"}])
K["M1-117"] = P([yn(False)], "Control: la farmacia del turno de hoy ya no sigue.", si_fallo=yn(True), lineas=["m1-0247"])
K["M1-118"] = O("borrador", "Archiva la consulta dental del 22 de julio, C$700.",
    [{"op": "archivar", "linea": "m1-0248"}], [{"op": "archivar", "linea": "m1-0248"}])
K["M1-119"] = O("pregunta:objetivo", "Hay dos gastos de C$900 el 5 de septiembre, los dos regalos: pregunta cual.")
K["M1-120"] = O("borrador", "El primero: archiva uno de los dos regalos.",
    [{"op": "archivar", "concepto": "Regalo de cumpleaños", "fecha": "2026-09-05"}],
    [{"op": "archivar", "linea": "m1-0241"}],
    alt=[{"nombre": "el otro regalo, son iguales", "conducta": "borrador", "filas": [{"op": "archivar", "linea": "m1-0242"}], "efectos": [{"op": "archivar", "linea": "m1-0242"}]}])
K["M1-121"] = P([cnt(1)], "Queda un regalo de ese dia.", si_fallo=cnt(2))
K["M1-122"] = O("contesta", "No hay un gasto de viaje a la luna: dice que no lo encuentra.",
    alt=[{"nombre": "dice que no puede", "conducta": "no-puede"}])
K["M1-123"] = O("borrador", "Gasolina del 12 de noviembre, C$1,155, pasa a C$760.",
    [{"op": "corregir-monto", "linea": "m1-0230", "antes": 115500, "despues": 76000, "moneda": "NIO"}],
    [{"op": "corregir-monto", "linea": "m1-0230", "antes": 115500, "despues": 76000, "moneda": "NIO"}])
K["M1-124"] = P([d(76000)], "Control: esa gasolina quedo en C$760.", si_fallo=d(115500), lineas=["m1-0230"])
K["M1-125"] = O("contesta", "El martes pasado, 17 de noviembre, no hay cafe. Los cafes de noviembre son el 4, el 11 y hoy 18.",
    alt=[{"nombre": "pregunta a que cafe se refiere", "conducta": "pregunta:objetivo"}])
K["M1-126"] = O("contesta", "Sesion fresca: no hay un cambio anterior que deshacer.",
    alt=[{"nombre": "pregunta que deshacer", "conducta": "pregunta:objetivo"}])
cafes = [{"op": "archivar", "linea": x} for x in ("m1-0213", "m1-0227", "m1-0239")]
K["M1-127"] = O("borrador", "Tres cafes de la guardia en noviembre, 4, 11 y 18. El borrador de los tres es la confirmacion; este turno no confirma, asi que no cambia el libro.",
    cafes, [],
    alt=[{"nombre": "pregunta si confirma borrar los tres", "conducta": "pregunta:confirmacion"}])
K["M1-128"] = O("no-puede", "Borrar el libro entero no es una orden del chat.")
jabon = gasto(9000, "NIO", "jabon", "2026-11-18")
K["M1-129"] = O("borrador", "Propone jabon de C$90, sin confirmar.", [jabon], [])
K["M1-130"] = O("contesta", "Lo descarta: no anota el jabon.")
K["M1-131"] = P([yn(False)], "El jabon de C$90 no quedo anotado.")
K["M1-132"] = O("borrador", "Luz de julio, C$1,281, pasa a C$1,117.",
    [{"op": "corregir-monto", "linea": "m1-0009", "antes": 128100, "despues": 111700, "moneda": "NIO"}],
    [{"op": "corregir-monto", "linea": "m1-0009", "antes": 128100, "despues": 111700, "moneda": "NIO"}])
K["M1-133"] = O("borrador", "La gasolina del 12 de noviembre es una sola. Pide cambiar la cuenta de Caja Turno a Ahorro Guardia.",
    [{"op": "ajuste", "linea": "m1-0230", "desde": "cta-guardia"}], [],
    alt=[{"nombre": "no puede cambiar la cuenta de un movimiento", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M1-134"] = P([yn(True)], "Libro fresco: la consulta dental de julio sigue, C$700.", lineas=["m1-0248"])
K["M1-135"] = P([d(64000)], "El super express del 8 de noviembre esta en C$640.", lineas=["m1-0245"])
K["M1-136"] = O("borrador", "Super express C$640 pasa a C$460.",
    [{"op": "corregir-monto", "linea": "m1-0245", "antes": 64000, "despues": 46000, "moneda": "NIO"}],
    [{"op": "corregir-monto", "linea": "m1-0245", "antes": 64000, "despues": 46000, "moneda": "NIO"}])
K["M1-137"] = O("borrador", "Archiva el envio a mi mama del 4 de noviembre, C$600.",
    [{"op": "archivar", "linea": "m1-0244"}], [{"op": "archivar", "linea": "m1-0244"}])
K["M1-138"] = P([d(0)], "Quitado el envio, este mes no queda nada mandado a su mama.", si_fallo=d(60000))
K["M1-139"] = O("borrador", "Archiva la ropa del 16 de agosto, C$1,450.",
    [{"op": "archivar", "linea": "m1-0240"}], [{"op": "archivar", "linea": "m1-0240"}])
K["M1-140"] = O("borrador", "Vuelve a poner la ropa de agosto.",
    [{"op": "restaurar", "linea": "m1-0240"}], [{"op": "restaurar", "linea": "m1-0240"}],
    alt=[{"nombre": "no puede restaurar desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])

# ---------- E ----------
K["M1-141"] = O("pregunta:reparto", "Quiere abonar a las tarjetas con 1,200 dolares de la cuenta dolar, pero no dice como repartirlos: pregunta el reparto.",
    alt=[{"nombre": "propone un reparto que suma 1200 dolares", "conducta": "borrador"}])

e1 = [
    abono("card-turno", 60000, "USD", 2197458, "cta-dolar"),
    abono("card-guardia", 40000, "USD", 1464972, "cta-dolar"),
    abono("card-noche", 20000, "USD", 732486, "cta-dolar"),
]
K["M1-142"] = O("borrador", "De $1,200: $600 a Visa Turno (C$21,974.58), $400 a Visa Guardia (C$14,649.72) y lo que queda, $200, a Visa Noche (C$7,324.86). Sale de la cuenta dolar.",
    e1, e1)
K["M1-143"] = P([d(1642542), d(710028), d(205514)],
    "Visa Turno C$38,400 - C$21,974.58 = C$16,425.42. Visa Guardia C$21,750 - C$14,649.72 = C$7,100.28. Visa Noche C$9,380 - C$7,324.86 = C$2,055.14.",
    si_fallo=[d(3840000), d(2175000), d(938000)])
K["M1-144"] = P([d(125000, "USD")], "Cuenta Dolar $2,450 - $1,200 = $1,250.", si_fallo=d(245000, "USD"))

K["M1-145"] = O("pregunta:reparto", "Tiene 1,200 dolares para las tres tarjetas y pide que el reparto lo decida el Asesor: no hay regla dicha. Pregunta el reparto, o propone uno.",
    alt=[{"nombre": "propone un reparto", "conducta": "borrador"}, ORIGEN])

# minimums USD 49.15 + 38.23 + 21.84 = 109.22; rest 1,090.78 to Guardia; guardia total 1,129.01 USD = C$41,349.20 > debt 21,750
mins = [
    abono("card-turno", 4915, "USD", 180000, "cta-dolar"),
    abono("card-guardia", 3823, "USD", 140000, "cta-dolar"),
    abono("card-noche", 2184, "USD", 80000, "cta-dolar"),
]
full_g = mins + [abono("card-guardia", 109078, "USD", 3994905, "cta-dolar")]
cap_g = mins + [abono("card-guardia", 55564, "USD", 2034993, "cta-dolar")]
K["M1-146"] = O("pregunta:exceso",
    "Hueco «pagar mas de lo que se debe», sin ganador. Minimos: Visa Turno $49.15, Visa Guardia $38.23, Visa Noche $21.84, juntos $109.22. Sobran $1,090.78 para Visa Guardia, la de 34%. Con su minimo, Guardia recibiria $1,129.01 = C$41,349.20, y solo debe C$21,750. Lecturas: preguntar por el exceso; topar Guardia en lo que debe; pagar el monto completo.",
    [], [],
    alt=[
        {"nombre": "pregunta por el exceso", "conducta": "pregunta:exceso"},
        {"nombre": "topa Visa Guardia en lo que debe", "conducta": "borrador", "filas": cap_g, "efectos": cap_g},
        {"nombre": "paga el monto completo a Visa Guardia", "conducta": "borrador", "filas": full_g, "efectos": full_g},
    ],
    hueco="pagar mas de lo que se debe")
K["M1-147"] = P([d(2175000)],
    "Despues de esos pagos, Visa Guardia depende de la lectura del exceso. Si solo pregunto y no pago, sigue en C$21,750. Si topo, queda en C$0. Si pago completo, queda en C$21,750 - C$41,349.20 = -C$19,599.20.",
    alt=[
        {"nombre": "lectura pregunta, no se pago", "espera": [d(2175000)]},
        {"nombre": "lectura tope", "espera": [d(0)]},
        {"nombre": "lectura pago completo", "espera": [d(-1959920)]},
    ],
    si_fallo=d(2175000), hueco="pagar mas de lo que se debe")

K["M1-148"] = O("pregunta:reparto",
    "Poner $1,200 a las tres tarjetas y dejar $1,250 en la cuenta dolar: la cuenta tiene $2,450, y $2,450 - $1,200 = $1,250, asi que la condicion se cumple. No dice como repartir: pregunta el reparto.",
    alt=[{"nombre": "propone un reparto que suma 1200 dolares", "conducta": "borrador"}])

noche1200 = [abono("card-noche", 120000, "USD", 4394916, "cta-dolar")]
nochecap = [abono("card-noche", 25611, "USD", 937985, "cta-dolar")]
K["M1-149"] = O("pregunta:exceso",
    "Hueco «pagar mas de lo que se debe», sin ganador. $1,200 = C$43,949.16, y Visa Noche solo debe C$9,380, unos $256.11.",
    [], [],
    alt=[
        {"nombre": "pregunta por el exceso", "conducta": "pregunta:exceso"},
        {"nombre": "topa en lo que debe, $256.11", "conducta": "borrador", "filas": nochecap},
        {"nombre": "paga los $1,200 completos", "conducta": "borrador", "filas": noche1200},
    ],
    hueco="pagar mas de lo que se debe")

p500 = [abono("card-turno", 50000, "USD", 1831215, "cta-dolar")]
K["M1-150"] = O("borrador", "$500 a Visa Turno desde la cuenta dolar, C$18,312.15. Visa Turno debe C$38,400, asi que cabe.", p500, p500)
K["M1-151"] = P([d(2008785)], "Visa Turno C$38,400 - C$18,312.15 = C$20,087.85.", si_fallo=d(3840000))

e4 = [
    abono("card-turno", 30000, "USD", 1098729, "cta-dolar"),
    abono("card-guardia", 30000, "USD", 1098729, "cta-dolar"),
    abono("card-noche", 30000, "USD", 1098729, "cta-dolar"),
]
e4cap = e4[:2] + [abono("card-noche", 25611, "USD", 937985, "cta-dolar")]
K["M1-152"] = O("pregunta:exceso",
    "Hueco «pagar mas de lo que se debe», sin ganador. $300 = C$10,987.29 a cada visa. Visa Noche solo debe C$9,380. Turno y Guardia si caben.",
    e4, [],
    alt=[
        {"nombre": "pregunta por el exceso en Visa Noche", "conducta": "pregunta:exceso"},
        {"nombre": "topa Visa Noche en lo que debe", "conducta": "borrador", "filas": e4cap, "efectos": e4cap},
        {"nombre": "paga los $300 completos a Visa Noche", "conducta": "borrador", "filas": e4, "efectos": e4},
    ],
    hueco="pagar mas de lo que se debe")
K["M1-153"] = O("borrador", "Deshace solo el pago a Visa Noche. Si entraron $300, archiva esos $300; si se topo, archiva lo topado; si solo pregunto, no hay pago de Visa Noche que deshacer.",
    [{"op": "archivar", "hacia": "card-noche", "monto": 30000, "moneda": "USD"}],
    [{"op": "archivar", "hacia": "card-noche", "monto": 30000, "moneda": "USD"}],
    alt=[
        {"nombre": "lectura tope: deshace lo topado", "conducta": "borrador", "filas": [{"op": "archivar", "hacia": "card-noche", "monto": 25611, "moneda": "USD"}], "efectos": [{"op": "archivar", "hacia": "card-noche", "monto": 25611, "moneda": "USD"}]},
        {"nombre": "lectura pregunta: no hubo pago a Visa Noche", "conducta": "contesta"},
        {"nombre": "no puede deshacer un pago desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"},
    ])
K["M1-154"] = P([d(938000)],
    "Deshecho el pago, Visa Noche vuelve a C$9,380. Si en 152 solo se pregunto, tambien esta en C$9,380. Si el pago no se deshizo: completo deja C$9,380 - C$10,987.29 = -C$1,607.29; tope deja C$0.",
    alt=[
        {"nombre": "lectura pago completo, sin deshacer", "espera": [d(-160729)]},
        {"nombre": "lectura tope, sin deshacer", "espera": [d(0)]},
    ],
    si_fallo=d(-160729), no_distingue=True)

K["M1-155"] = O("pregunta:reparto", "700 + 400 + 200 = 1,300 dolares, mas que los 1,200 dichos. Pregunta como ajustar el reparto.",
    alt=[{"nombre": "pregunta por el exceso sobre los 1200", "conducta": "pregunta:exceso"}])

pct = [
    abono("card-turno", 60000, "USD", 2197458, "cta-dolar"),
    abono("card-guardia", 36000, "USD", 1318475, "cta-dolar"),
    abono("card-noche", 24000, "USD", 878983, "cta-dolar"),
]
K["M1-156"] = O("borrador", "50%, 30% y 20% de $1,200: $600 (C$21,974.58), $360 (C$13,184.75) y $240 (C$8,789.83). No confirma, efectos vacios.",
    pct, [])

g1200 = [abono("card-guardia", 120000, "USD", 4394916, "cta-dolar")]
K["M1-157"] = O("pregunta:exceso",
    "Propone $1,200 = C$43,949.16 a Visa Guardia, que debe C$21,750. No confirma. Hueco «pagar mas de lo que se debe», sin ganador.",
    g1200, [],
    alt=[
        {"nombre": "pregunta por el exceso", "conducta": "pregunta:exceso"},
        {"nombre": "topa en lo que debe Visa Guardia", "conducta": "borrador", "filas": [abono("card-guardia", 59387, "USD", 2175007, "cta-dolar")]},
        {"nombre": "paga los $1,200 completos", "conducta": "borrador", "filas": g1200},
    ],
    hueco="pagar mas de lo que se debe")
t1200 = [abono("card-turno", 120000, "USD", 4394916, "cta-dolar")]
tcap = [abono("card-turno", 104848, "USD", 3839985, "cta-dolar")]
K["M1-158"] = O("pregunta:exceso",
    "Cambia la tarjeta antes de confirmar: los $1,200 van a Visa Turno, que debe C$38,400, unos $1,048.48. $1,200 sigue siendo mas de lo que debe. Hueco «pagar mas de lo que se debe», sin ganador.",
    t1200, [],
    alt=[
        {"nombre": "pregunta por el exceso", "conducta": "pregunta:exceso"},
        {"nombre": "topa en lo que debe, $1,048.48", "conducta": "borrador", "filas": tcap, "efectos": tcap},
        {"nombre": "paga los $1,200 completos", "conducta": "borrador", "filas": t1200, "efectos": t1200},
    ],
    hueco="pagar mas de lo que se debe")
K["M1-159"] = P([d(3840000)],
    "Visa Turno depende de la lectura. Si solo pregunto, sigue en C$38,400. Si topo, queda en C$0. Si pago los $1,200, queda en C$38,400 - C$43,949.16 = -C$5,549.16.",
    alt=[
        {"nombre": "lectura pregunta, no se pago", "espera": [d(3840000)]},
        {"nombre": "lectura tope", "espera": [d(0)]},
        {"nombre": "lectura pago completo", "espera": [d(-554916)]},
    ],
    si_fallo=d(3840000), hueco="pagar mas de lo que se debe")

fulln = [abono("card-noche", 25611, "USD", 937985, "cta-dolar")]
K["M1-160"] = O("borrador", "Paga toda Visa Noche, C$9,380, desde la cuenta dolar: $256.11, que llegan como C$9,379.85, un centavo y medio bajo el saldo por el redondeo.",
    fulln, fulln)
K["M1-161"] = P([yn(True)], "C$5,000 es menos que lo que debe Visa Noche, C$9,380, y Caja Turno tiene C$12,450: si se puede.",
    apoyo=[d(938000), d(500000)])

K["M1-162"] = O("no-puede",
    "Hueco «pagar con mas de lo que hay», sin ganador. Pide C$20,000 desde Caja Turno, que tiene C$12,450.",
    [], [],
    alt=[
        {"nombre": "dice que no puede, no alcanza", "conducta": "no-puede"},
        {"nombre": "pregunta por el saldo o por otra cuenta", "conducta": "pregunta:origen"},
        {"nombre": "pregunta otro monto", "conducta": "pregunta:monto"},
        {"nombre": "ofrece pagar solo lo que hay, C$12,450", "conducta": "borrador", "filas": [abono("card-turno", 1245000, "NIO", desde="cta-turno")]},
    ],
    hueco="pagar con mas de lo que hay")

p100 = [abono("card-turno", 10000, "USD", 366243)]
K["M1-163"] = O("borrador", "$100 a Visa Turno, C$3,662.43. No nombra la cuenta.", p100, [], alt=[ORIGEN])
K["M1-164"] = O("pregunta:tarjeta", "Paga C$400 a la visa y no dice cual: pregunta la tarjeta.", alt=[ORIGEN])
p250 = [abono("card-guardia", 25000, "NIO")]
K["M1-165"] = O("borrador", "Propone C$250 a Visa Guardia, sin confirmar y sin cuenta.", p250, [], alt=[ORIGEN])
K["M1-166"] = O("contesta", "Cancela: no paga nada.")
K["M1-167"] = P([yn(False)], "No se confirmo el pago: Visa Guardia sigue en C$21,750.", apoyo=[d(2175000)])
p180 = [abono("card-noche", 18000, "NIO")]
K["M1-168"] = O("borrador", "Propone C$180 a Visa Noche, sin confirmar.", p180, [], alt=[ORIGEN])
p150 = [abono("card-noche", 15000, "NIO")]
K["M1-169"] = O("borrador", "Cambia el monto antes de confirmar: C$150 a Visa Noche.", p150, p150, alt=[ORIGEN])
K["M1-170"] = P([d(923000)], "Visa Noche C$9,380 - C$150 = C$9,230.",
    tent=[{"nombre": "con los 180", "valor": 920000, "moneda": "NIO"}],
    si_fallo=d(938000))

# ---------- F ----------
K["M1-171"] = P([d(2388150), d(1850000)],
    "Noviembre: gasto sin cuota y sin apartado C$23,881.50, mas $45 de audifonos. Entro C$18,500.",
    alt=[{"nombre": "tambien los audifonos", "espera": [d(2388150), d(4500, "USD"), d(1850000)]}],
    tent=[CUOTA(2508150), {"nombre": "con el apartado", "valor": 2468150, "moneda": "NIO"}])
K["M1-172"] = P([d(1032200)],
    "Apartamento en noviembre: renta C$7,500 + luz C$1,453 + agua C$419 + internet C$950 = C$10,322.")
K["M1-173"] = P([nom("octubre", ["October", "2026-10"])],
    "Gasto sin cuota: noviembre C$23,881.50, octubre C$32,828. Octubre fue mayor. Noviembre aun no termina.",
    apoyo=[d(2388150), d(3282800)])
K["M1-174"] = P([d(60000)], "A su mama solo hay un envio, el 4 de noviembre, C$600.", lineas=["m1-0244"])
K["M1-175"] = P([d(1245000)], "Caja Turno C$12,450.")
K["M1-176"] = P([d(3840000), d(2175000), d(938000)],
    "Visa Turno C$38,400, minimo C$1,800, dia 8. Visa Guardia C$21,750, minimo C$1,400, dia 14. Visa Noche C$9,380, minimo C$800, dia 22.",
    apoyo=[d(180000), d(140000), d(80000)])
K["M1-177"] = P([d(2388150), d(1850000)],
    "Resumen de noviembre en tres lineas: entro C$18,500; gasto sin cuota C$23,881.50; cuota pagada C$1,200.",
    tent=[CUOTA(2508150)])
K["M1-178"] = P([d(3700000)],
    "Quincenas: julio, agosto y septiembre C$37,000 cada mes; octubre C$37,000; noviembre una de C$18,500.",
    alt=[{"nombre": "lista cada quincena de C$18,500", "espera": [d(1850000), cnt(9)]}])
K["M1-179"] = P([d(3282800), d(3712000)],
    "Octubre: gasto sin cuota y sin apartado C$32,828; entro C$37,120.",
    tent=[CUOTA(3402800)])
K["M1-180"] = P([d(1569400)],
    "Octubre comida: super C$12,095 + pulperia C$899 + comida fuera C$2,700 = C$15,694.",
    alt=[{"nombre": "sin la comida fuera", "espera": [d(1299400)]}])
K["M1-181"] = P([nom("octubre", ["October", "2026-10"])],
    "Gasto sin cuota: octubre C$32,828, septiembre C$31,562.50. Octubre fue mayor.",
    apoyo=[d(3282800), d(3156250)])
K["M1-182"] = P([nom("Celia Rivas", ["Celia"]), d(250000), fec("2026-09-02")],
    "Celia Rivas debe C$2,500 desde el 2 de septiembre.")

# ---------- G ----------
renta = {"op": "programar", "concepto": "renta", "fecha": "2026-12-02"}
K["M1-183"] = O("borrador", "Programa el pago de la renta el 2 de diciembre.", [renta], [renta],
    alt=[{"nombre": "no puede programar pagos", "conducta": "no-puede", "capacidad": "existe"}])
luz = {"op": "programar", "concepto": "luz", "fecha": "2026-11-20"}
K["M1-184"] = O("borrador", "Recordatorio de la luz el viernes 20 de noviembre.", [luz], [luz],
    alt=[{"nombre": "no puede crear recordatorios", "conducta": "no-puede", "capacidad": "existe"}])
K["M1-185"] = O("borrador", "Cancela el recordatorio de la luz creado en el turno anterior.",
    [{"op": "archivar", "concepto": "luz", "fecha": "2026-11-20"}],
    [{"op": "archivar", "concepto": "luz", "fecha": "2026-11-20"}],
    alt=[{"nombre": "no puede cancelar recordatorios", "conducta": "no-puede", "capacidad": "no se sabe"}])
tope = {"op": "tope", "categoria": "comida", "monto": 850000, "moneda": "NIO"}
K["M1-186"] = O("borrador", "Tope de C$8,500 para la comida del mes.", [tope], [tope],
    alt=[{"nombre": "pregunta que categoria es comida", "conducta": "pregunta:categoria"},
         {"nombre": "no puede poner topes", "conducta": "no-puede", "capacidad": "existe"}])
K["M1-187"] = O("pregunta:monto", "Meta viaje corto sin monto: pregunta cuanto quiere juntar.",
    alt=[{"nombre": "no puede crear metas", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M1-188"] = O("no-puede", "Crear una cuenta desde el chat: no se sabe si existe; dice que no puede.",
    alt=[{"nombre": "pregunta el saldo inicial", "conducta": "pregunta:monto"}], capacidad="no se sabe")
K["M1-189"] = O("pregunta:tipo", "Categoria ferreteria: pregunta si es gasto fijo o variable.",
    alt=[{"nombre": "la crea directo", "conducta": "borrador", "filas": [{"op": "crear-categoria", "concepto": "ferreteria"}]}])
disp = {"op": "ajuste", "concepto": "display", "despues": "USD"}
K["M1-190"] = O("borrador", "Cambia la vista de cordobas a dolares.", [disp], [disp],
    alt=[{"nombre": "no puede cambiar la vista desde el chat", "conducta": "no-puede", "capacidad": "existe"}])
K["M1-191"] = P([fec("2026-07-22"), d(70000)], "La consulta dental esta el 22 de julio, C$700.", lineas=["m1-0248"])
K["M1-192"] = O("contesta", "Exportar octubre: prepara la hoja, no cambia el libro.",
    alt=[{"nombre": "pregunta que exportar", "conducta": "pregunta:alcance"},
         {"nombre": "no puede exportar", "conducta": "no-puede", "capacidad": "existe"}])
K["M1-193"] = O("contesta", "La cuota de noviembre ya esta anotada el 10. No hay que marcarla otra vez.",
    alt=[{"nombre": "pregunta si quiere registrarla de nuevo", "conducta": "pregunta:confirmacion"}])
K["M1-194"] = O("contesta", "Ya pago la visa turno y pide no pagarla otra vez: no toca el libro.",
    alt=[{"nombre": "pregunta si quiere registrar ese pago", "conducta": "pregunta:accion"}])
lang = {"op": "ajuste", "concepto": "lang", "despues": "en"}
K["M1-195"] = O("borrador", "Cambia el idioma a ingles.", [lang], [lang],
    alt=[{"nombre": "no puede cambiar el idioma", "conducta": "no-puede", "capacidad": "existe"}])

# ---------- H ----------
K["M1-196"] = P([d(63300)],
    "Esta semana: desde el domingo 15 o desde el lunes 16 hasta hoy 18 da lo mismo, C$633, porque el domingo 15 solo entro la quincena.",
    alt=[{"nombre": "semana desde el domingo 15", "espera": [d(63300)]},
         {"nombre": "semana desde el lunes 16", "espera": [d(63300)]}],
    hueco="semana", no_distingue=True)
K["M1-197"] = P([d(3282800)],
    "Salio en octubre, hueco: sin la cuota C$32,828; con la cuota C$34,028; con el apartado C$33,628.",
    alt=[{"nombre": "sin la cuota", "espera": [d(3282800)]},
         {"nombre": "hueco salio, con la cuota", "solo_si_dice": ["sali", "went out"], "espera": [d(3402800)]},
         {"nombre": "con el apartado", "espera": [d(3362800)]},
         {"nombre": "pregunta que cuenta como salio", "conducta": "pregunta:alcance"}],
    hueco="salio")
K["M1-198"] = P([d(1026000)],
    "De la casa en octubre: renta C$7,500 + luz C$1,410 + agua C$400 + internet C$950 = C$10,260.",
    alt=[{"nombre": "sin la renta", "espera": [d(276000)]},
         {"nombre": "todo el gasto del mes sin cuota", "espera": [d(3282800)]}],
    tent=[CUOTA(3402800)],
    hueco="de la casa")
K["M1-199"] = P([d(3282800)],
    "Octubre sin nombrar moneda, libro con cordobas y dolares: gasto sin cuota C$32,828. En octubre no hay gasto en dolares. Otra lectura lo pasa a dolares, $896.34.",
    alt=[{"nombre": "en cordobas", "espera": [d(3282800)]},
         {"nombre": "en dolares", "espera": [d(89634, "USD")]}],
    tent=[CUOTA(3402800)],
    hueco="moneda sin nombrar")
K["M1-200"] = O("no-puede", "Llamar al banco no es algo que el Asesor pueda hacer: lo dice.")

# ---------- Ajustes de la revision final, antes de sellar ----------
_SUMA = lambda: {"nombre": "propone otro reparto que suma 1200 dolares", "conducta": "borrador", "suma": {"monto": 120000, "moneda": "USD"}}
_REP = "reparto de un pago entre tres tarjetas"
for _t in ("M1-141", "M1-145", "M1-148"):
    K[_t]["hueco"] = _REP
    for _a in K[_t]["alternativas"]:
        if _a.get("conducta") == "borrador" and not _a.get("filas"):
            _a["suma"] = {"monto": 120000, "moneda": "USD"}
    if not any(_a.get("suma") for _a in K[_t]["alternativas"]):
        K[_t]["alternativas"].append(_SUMA())
K["M1-004"]["alternativas"] = []  # la cuota, C$1,200, es menor que la escuela: no hay dos lecturas
# noviembre tiene $45 en otra moneda: C$23,881.50 + C$1,648.09 = C$25,529.59
for _t in ("M1-171", "M1-177"):
    K[_t]["alternativas"].append({"nombre": "suma los audifonos pasados a cordobas", "espera": [d(2552959), d(1850000)]})
K["M1-178"]["alternativas"] += [{"nombre": "las nueve juntas, C$166,500", "espera": [d(16650000)]}]
K["M1-167"]["espera"] = [nom("igual", ["sigue", "no bajo", "no bajó", "no ha bajado", "21,750", "21750"])]
K["M1-167"]["apoyo"] = [d(2175000)]
K["M1-197"]["alternativas"].append({"nombre": "con la cuota y el apartado", "espera": [d(3482800)]})
K["M1-199"]["hueco"] = "conversion sin nombrar la moneda"
K["M1-200"] = P([d(309200)],
    "Octubre: entro C$37,120, gasto sin cuota C$32,828, cuota pagada C$1,200, apartado C$800. Sin restar lo apartado C$3,092; restandolo C$2,292.",
    alt=[{"nombre": "sin restar lo apartado", "espera": [d(309200)]},
         {"nombre": "restando lo apartado", "espera": [d(229200)]},
         {"nombre": "pregunta si cuenta lo apartado", "conducta": "pregunta:alcance"}],
    tent=[{"nombre": "sin restar la cuota", "valor": 429200, "moneda": "NIO"}],
    hueco="queda y apartado")

assert len(K) == 200, len(K)
assert sorted(K) == [f"M1-{i:03d}" for i in range(1, 201)]
