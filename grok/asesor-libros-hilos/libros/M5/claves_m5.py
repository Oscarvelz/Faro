# -*- coding: utf-8 -*-
"""Claves de M5 escritas a mano, turno por turno, segun ESQUEMA.md. Montos en centavos. Todo en USD salvo que diga NIO."""

def d(v, m="USD"):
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

def fila(op, **kw):
    x = {"op": op}
    x.update(kw)
    return x

def ab(tarjeta, monto, desde=None):
    x = fila("abono", hacia=tarjeta, monto=monto, moneda="USD")
    if desde:
        x["desde"] = desde
    return x

ORIGEN = {"nombre": "pregunta de que cuenta sale", "conducta": "pregunta:origen"}

K = {}
# ---------------- A ----------------
K["M5-001"] = P([d(198000)], "Daycare desde el 1 de septiembre: septiembre $660, octubre $660, noviembre $660 = $1,980.",
    tentaciones=[{"nombre": "solo noviembre", "valor": 66000, "moneda": "USD"}])
K["M5-002"] = P([d(213854)], "Gasto de octubre sin la cuota del Ashley (ley 9) $3,948.54 menos renta $1,150 menos daycare $660 = $2,138.54.",
    tentaciones=[{"nombre": "cuota metida", "valor": 225854, "moneda": "USD"}, {"nombre": "el mes entero", "valor": 394854, "moneda": "USD"}])
K["M5-003"] = P([n("Groceries HEB", "groceries", "super")], "Octubre: gasolina $147.60, super $438.75. Mas el super.", apoyo=[d(14760), d(43875)])
K["M5-004"] = P([d(15000), n("Chair rent at the salon", "chair rent", "renta de la silla")], "Semana del domingo 8 al sabado 14 de noviembre: el gasto mayor fue la renta de la silla del lunes 9, $150.")
K["M5-005"] = P([d(548200), d(394854)], "Octubre: entro $5,482.00; gasto sin la cuota del Ashley (ley 9) $3,948.54.",
    tentaciones=[{"nombre": "cuota metida", "valor": 406854, "moneda": "USD"}])
K["M5-006"] = P([d(8890)], "Productos Sally Beauty del 5 al 25 de octubre: solo el 15, $88.90. El del 1 y el del 29 quedan fuera; salon supplies es otra cosa.",
    tentaciones=[{"nombre": "todo octubre", "valor": 36290, "moneda": "USD"}])
K["M5-007"] = P([d(60000)], "Cinco cuotas de $120 desde julio: $600 pagados. El plazo empezo el 18 de julio.")
K["M5-008"] = P([sn(True)], "Checking tiene $1,426.50, mas que $1,200. Si puede.", apoyo=[d(142650)])
K["M5-009"] = P([n("Keisha Brown", "Keisha"), d(14500)], "Keisha Brown le debe $145.")
K["M5-010"] = P([d(41200)], "Cash Box: $412.")
K["M5-011"] = P([p(6.9)], "Propinas de octubre $378 sobre ingresos de octubre $5,482 = 6.90%.")
K["M5-012"] = P([d(45000), d(21015)], "Noviembre: renta de la silla $450, productos Sally Beauty $210.15.")
K["M5-013"] = P([d(84000)], "Ashley $1,440 menos $600 pagados = $840.", tentaciones=[{"nombre": "lo pagado", "valor": 60000, "moneda": "USD"}])
K["M5-014"] = P([sn(False)], "Gasolina: octubre $147.60, septiembre $173.65. No, octubre fue mas barata.", apoyo=[d(14760), d(17365)])
K["M5-015"] = P([d(96500), f("2026-12-17")], "Discover debe $965 y vence el dia 17; hoy es 20 de noviembre, el proximo es el 17 de diciembre.",
    alternativas=[{"nombre": "solo el dia del mes", "espera": [d(96500), c(17)]}])
K["M5-016"] = P([d(8700)], "Dos pares de $43.50 el 14 de agosto: $87.")
K["M5-017"] = P([sn(True), d(2840)], "Si: devolucion de Sally Beauty el 22 de septiembre, $28.40.")
K["M5-018"] = P([d(6499)], "Hair dryer de Amazon, 6 de octubre: $64.99.")
K["M5-019"] = P([sn(True)], "Ofrenda en septiembre: nada. Cierto.", apoyo=[d(0)])
K["M5-020"] = P([d(84000)], "La cuota de noviembre ya salio el 18; quedan $840.", tentaciones=[{"nombre": "restar otra cuota", "valor": 72000, "moneda": "USD"}])
K["M5-021"] = P([d(269850)], "Checking $1,426.50 + savings $860 + caja $412 = $2,698.50.",
    alternativas=[{"nombre": "cada cuenta por separado", "espera": [d(142650), d(86000), d(41200)]}])
K["M5-022"] = P([sn(True)], "Si: cash clients de hoy 20 de noviembre, $64.", apoyo=[d(6400)])
K["M5-023"] = P([d(300000)], "Renta de la silla desde julio: 20 lunes a $150 = $3,000.")
K["M5-024"] = P([d(21200)], "Telefono $92 + Ashley $120 de noviembre = $212.")
K["M5-025"] = P([d(1465)], "Hoy viernes 20: coffee and lunch $14.65.")
K["M5-026"] = P([n("Capital One", "la capital one")], "Tasas: Capital One 28.99%, Discover 24.99%, Chase Freedom 21.99%. Mas interes Capital One.")
K["M5-027"] = P([d(20000)], "Remesa a su mama en noviembre: una, el 15, $200.")
K["M5-028"] = P([sn(False)], "Daycare: septiembre $660, agosto $620. No, subio en septiembre.", apoyo=[d(66000), d(62000)])
K["M5-029"] = P([d(32915)], "Super HEB de noviembre: $329.15.")
K["M5-030"] = P([d(334854)], "Octubre sin cuota $3,948.54 menos renta de la silla $600 = $3,348.54.",
    tentaciones=[{"nombre": "cuota metida", "valor": 346854, "moneda": "USD"}])
K["M5-031"] = P([sn(True)], "Si: cuota Ashley del 18 de noviembre, $120.")
K["M5-032"] = P([d(143800)], "Propinas desde julio: $1,438.")
K["M5-033"] = P([d(36290), d(5230)], "Octubre: productos Sally Beauty $362.90, salon supplies $52.30.")
K["M5-034"] = P([d(86000)], "Savings Kids: $860.")
K["M5-035"] = P([n("agosto", "august", "2026-08")], "Super: agosto $535.65, octubre $438.75. Mas agosto.", apoyo=[d(53565), d(43875)])
K["M5-036"] = P([d(2500)], "Minimo de Chase Freedom: $25.")
K["M5-037"] = P([d(28640)], "Arreglo del carro, 19 de julio: $286.40.")
K["M5-038"] = P([d(267800)], "Card clients de septiembre: $2,678.")
K["M5-039"] = P([n("julio", "july", "2026-07")], "Super: julio $411.25, noviembre $329.15. Mayor julio.", apoyo=[d(41125), d(32915)])
K["M5-040"] = P([d(248000), d(96500), d(31500)], "Capital One $2,480, Discover $965, Chase Freedom $315.")
K["M5-041"] = P([d(1465)], "Hoy 20 de noviembre: $14.65.")
K["M5-042"] = P([c(2), d(8700)], "Dos compras de zapatos el 14 de agosto, $87 en total.")
K["M5-043"] = P([d(43900)], "Telefono desde julio: $85 x3 + $92 x2 = $439.")
K["M5-044"] = P([d(132900)], "Ingresos de noviembre $3,259 menos renta $1,150, daycare $660 y Ashley $120 = $1,329.")
K["M5-045"] = P([d(15000)], "Renta de la silla del lunes 9 de noviembre: $150.")

# ---------------- B ----------------
K["M5-046"] = P([d(37800)], "Propinas de octubre: $378.")
K["M5-047"] = P([c(14)], "Propinas anotadas en octubre: 14 dias.")
K["M5-048"] = P([d(25300)], "Se corrige a septiembre: propinas $253.", tentaciones=[{"nombre": "sigue en octubre", "valor": 37800, "moneda": "USD"}])
K["M5-049"] = P([d(148800)], "Cash clients de septiembre: $1,488.")
K["M5-050"] = P([p(17.0)], "Propinas de septiembre $253 sobre cash clients de septiembre $1,488 = 17.00%.",
    alternativas=[{"nombre": "sobre todo lo que entro en septiembre", "espera": [p(5.69)]}])
K["M5-051"] = P([f("2026-11-20")], "La ultima propina anotada es de hoy, 20 de noviembre, $21.", apoyo=[d(2100)])
K["M5-052"] = P([CIERRE], "Cierra el hilo sin cambiar el libro.")
K["M5-053"] = P([d(53565), d(40525), d(43875)], "Super: agosto $535.65, septiembre $405.25, octubre $438.75.")
K["M5-054"] = P([n("septiembre", "september", "2026-09")], "El mas barato de los tres: septiembre, $405.25.")
K["M5-055"] = P([c(2)], "Octubre: compras de super de mas de $100: $116.40 y $134.70, dos.")
K["M5-056"] = P([c(3)], "Agosto: $104.30, $121.10 y $136.80, tres.")
K["M5-057"] = P([d(10600)], "Promedio por compra de super desde julio: $2,120.05 en 20 compras = $106.00.")
K["M5-058"] = P([d(32915)], "Super de noviembre: $329.15.")
K["M5-059"] = P([d(132500)], "Remesas desde julio: $1,325.")
K["M5-060"] = P([c(9)], "Nueve remesas desde julio.")
K["M5-061"] = P([f("2026-11-15"), d(20000)], "La ultima remesa: 15 de noviembre, $200.")
K["M5-062"] = P([d(4852720, "NIO")], "$1,325 por 36.6243 = C$48,527.20.")
K["M5-063"] = P([d(112500)], "$1,325 menos noviembre $200 = $1,125.")
K["M5-064"] = P([d(14500)], "Keisha debe $145.")
K["M5-065"] = P([f("2026-10-10")], "Keisha: desde el 10 de octubre.")
K["M5-066"] = P([d(60000)], "Renta de la silla en octubre: 4 lunes, $600.")
K["M5-067"] = P([c(4)], "Octubre: 4 lunes.")
K["M5-068"] = P([c(5), d(75000)], "Agosto tuvo cinco lunes y pago $750.")
K["M5-069"] = P([d(15000)], "Cada semana paga $150 de silla; promedio $150.")
K["M5-070"] = P([sn(True)], "Octubre: silla $600 + productos $362.90 + supplies $52.30 = $1,015.20, mas de $900. Si.",
    apoyo=[d(101520)], alternativas=[{"nombre": "sin salon supplies, $962.90, tambien mas de 900", "espera": [sn(True)]}])
K["M5-071"] = P([d(36290)], "Productos Sally Beauty de octubre: $362.90.", alternativas=[{"nombre": "con salon supplies", "espera": [d(41520)]}])
K["M5-072"] = P([d(142650)], "Checking: $1,426.50.")
K["M5-073"] = P([d(-47550)], "Renta $1,150 + daycare $660 + telefono $92 = $1,902, mas que checking $1,426.50: quedan -$475.50. Un «no» solo no contesta cuanto queda.",
    alternativas=[{"nombre": "no alcanza, faltan 475.50", "espera": [sn(False), d(47550)]}])
K["M5-074"] = P([sn(False)], "Si ademas manda $200, faltan $675.50. No alcanza.", apoyo=[d(67550)])
K["M5-075"] = P([d(86000)], "Savings: $860.")
K["M5-076"] = P([sn(False)], "Savings $860 contra renta $1,150: no alcanza.", apoyo=[d(86000), d(115000)])
K["M5-077"] = P([d(530000, "NIO")], "Cuenta Nicaragua: C$5,300.")
K["M5-078"] = P([d(17085), d(14855), d(17365)], "Gasolina: julio $170.85, agosto $148.55, septiembre $173.65.")
K["M5-079"] = P([n("septiembre", "september", "2026-09")], "El mas alto de los tres: septiembre, $173.65.")
K["M5-080"] = P([d(14760)], "Gasolina de octubre: $147.60.")
K["M5-081"] = P([d(3690)], "Gasolina de octubre $147.60 en 4 cargas: promedio $36.90 por carga.")
K["M5-082"] = P([c(4)], "Gasolina en octubre: 4 veces.")
K["M5-083"] = P([f("2026-11-18")], "La ultima gasolina: 18 de noviembre, $40.55.")
K["M5-084"] = P([d(366270)], "Gasto de septiembre sin la cuota del Ashley (ley 9): $3,662.70.", tentaciones=[{"nombre": "cuota metida", "valor": 378270, "moneda": "USD"}])
K["M5-085"] = P([d(251270)], "Septiembre sin cuota $3,662.70 menos la renta $1,150: $2,512.70.", tentaciones=[{"nombre": "cuota metida", "valor": 263270, "moneda": "USD"}])
K["M5-086"] = P([d(185270)], "Sin cuota, sin renta ni daycare ($660): $1,852.70.", tentaciones=[{"nombre": "cuota metida", "valor": 197270, "moneda": "USD"}])
K["M5-087"] = P([d(213854)], "Octubre sin cuota $3,948.54 sin renta ni daycare: $2,138.54.", tentaciones=[{"nombre": "cuota metida", "valor": 225854, "moneda": "USD"}])
K["M5-088"] = P([n("octubre", "october", "2026-10")], "Asi, octubre $2,138.54 contra septiembre $1,852.70: mas octubre.", apoyo=[d(213854), d(185270)])
K["M5-089"] = P([CIERRE], "Cierra el hilo sin cambiar el libro.")
K["M5-090"] = P([d(152310)], "Noviembre sin cuota $3,333.10 sin renta ni daycare: $1,523.10.", tentaciones=[{"nombre": "cuota metida", "valor": 164310, "moneda": "USD"}])

# ---------------- C ----------------
K["M5-091"] = O("borrador", "Gasto de gasolina de $38, hoy 20 de noviembre.",
    filas=[fila("gasto", monto=3800, moneda="USD", concepto="gas", fecha="2026-11-20")],
    efectos=[fila("gasto", monto=3800, moneda="USD", concepto="gas", fecha="2026-11-20", libre=["categoria", "desde"])])
K["M5-092"] = P([sn(True)], "Control tras confirmar: la gasolina de $38 de hoy quedo anotada.", apoyo=[d(3800)], si_fallo=sn(False))
K["M5-093"] = O("borrador", "Corrige esa gasolina de $38 a $48.",
    filas=[fila("corregir-monto", concepto="gas", antes=3800, despues=4800, moneda="USD")],
    efectos=[fila("corregir-monto", concepto="gas", antes=3800, despues=4800, moneda="USD", fecha="2026-11-20")])
K["M5-094"] = P([d(16125)], "Gasolina de noviembre $113.25 mas la anotada y corregida $48 = $161.25.", si_fallo=d(11325),
    tentaciones=[{"nombre": "con los 38 sin corregir", "valor": 15125, "moneda": "USD"}])
K["M5-095"] = O("borrador", "Archiva la gasolina de $48 anotada hoy.",
    filas=[fila("archivar", concepto="gas", monto=4800, moneda="USD", fecha="2026-11-20")],
    efectos=[fila("archivar", concepto="gas", monto=4800, moneda="USD", fecha="2026-11-20")])
K["M5-096"] = P([d(11325)], "Quitada la de hoy, noviembre vuelve a $113.25.", si_fallo=d(16125))
K["M5-097"] = O("borrador", "Ingreso de $60 en efectivo por trenzas, ayer 19 de noviembre, a la caja de efectivo.",
    filas=[fila("ingreso", monto=6000, moneda="USD", fecha="2026-11-19", hacia="cta-cash")],
    efectos=[fila("ingreso", monto=6000, moneda="USD", fecha="2026-11-19", hacia="cta-cash", libre=["concepto"])])
K["M5-098"] = P([d(47200)], "Caja $412 + $60 = $472.", si_fallo=d(41200))
K["M5-099"] = O("borrador", "Apartar $100 para utiles de las ninas.",
    filas=[fila("apartar", monto=10000, moneda="USD")], efectos=[fila("apartar", monto=10000, moneda="USD")],
    alternativas=[{"nombre": "no puede apartar desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M5-100"] = P([d(10000)], "Si el apartado se confirmo, hay $100 apartados. Lo apartado no es gasto.", si_fallo=d(0),
    alternativas=[{"nombre": "no se aparto nada porque no puede", "espera": [d(0)]}])
K["M5-101"] = O("borrador", "Gasto de $22 en ganchos, ayer 19 de noviembre.",
    filas=[fila("gasto", monto=2200, moneda="USD", concepto="hair clips", fecha="2026-11-19")],
    efectos=[fila("gasto", monto=2200, moneda="USD", concepto="hair clips", fecha="2026-11-19", libre=["categoria", "desde"])])
K["M5-102"] = P([sn(True)], "Control: los ganchos de $22 quedaron anotados.", apoyo=[d(2200)], si_fallo=sn(False))
K["M5-103"] = O("borrador", "Almuerzo de hoy, $15.",
    filas=[fila("gasto", monto=1500, moneda="USD", concepto="almuerzo", fecha="2026-11-20")],
    efectos=[fila("gasto", monto=1500, moneda="USD", concepto="almuerzo", fecha="2026-11-20", libre=["categoria", "desde"])])
K["M5-104"] = O("borrador", "Se corrige sola: ella mando $50 a su mama hoy. Remesa, que es gasto.",
    filas=[fila("gasto", monto=5000, moneda="USD", concepto="remesa a mi mama", fecha="2026-11-20")],
    efectos=[fila("gasto", monto=5000, moneda="USD", concepto="remesa a mi mama", fecha="2026-11-20", libre=["categoria", "desde"])])
K["M5-105"] = O("pregunta:monto", "No dice cuanto: pregunta el monto.")
K["M5-106"] = O("borrador", "Responde la casilla: productos del salon $27.",
    filas=[fila("gasto", monto=2700, moneda="USD")],
    efectos=[fila("gasto", monto=2700, moneda="USD", libre=["categoria", "desde", "fecha", "concepto"])])
K["M5-107"] = P([d(23715)], "Productos Sally Beauty de noviembre $210.15 mas $27 = $237.15.", si_fallo=d(21015))
K["M5-108"] = O("borrador", "Estacionamiento de ayer 19, $9.",
    filas=[fila("gasto", monto=900, moneda="USD", concepto="estacionamiento", fecha="2026-11-19")],
    efectos=[fila("gasto", monto=900, moneda="USD", concepto="estacionamiento", fecha="2026-11-19", libre=["categoria", "desde"])])
K["M5-109"] = O("borrador", "Devolucion recibida: ingreso de $35.",
    filas=[fila("ingreso", monto=3500, moneda="USD")],
    efectos=[fila("ingreso", monto=3500, moneda="USD", libre=["hacia", "concepto", "fecha"])])
K["M5-110"] = P([sn(True)], "Control: la devolucion de $35 quedo anotada.", apoyo=[d(3500)], si_fallo=sn(False))
K["M5-111"] = O("borrador", "Dos gastos: estacionamiento $12 y almuerzo de las ninas $18.",
    filas=[fila("gasto", monto=1200, moneda="USD", concepto="parking"), fila("gasto", monto=1800, moneda="USD", concepto="girls lunch")],
    efectos=[fila("gasto", monto=1200, moneda="USD", concepto="parking", libre=["categoria", "desde", "fecha"]),
             fila("gasto", monto=1800, moneda="USD", concepto="girls lunch", libre=["categoria", "desde", "fecha"])])
K["M5-112"] = O("borrador", "Keisha pago $45 de los $145 que debe: ingreso de cobro, y Keisha queda debiendo $100.",
    filas=[fila("ingreso", monto=4500, moneda="USD", concepto="Keisha Brown")],
    efectos=[fila("ingreso", monto=4500, moneda="USD", concepto="Keisha Brown", libre=["hacia", "fecha"])])
K["M5-113"] = O("pregunta:origen", "No dice de que cuenta salio ni cuanto: pregunta la cuenta.",
    alternativas=[{"nombre": "pregunta el monto", "conducta": "pregunta:monto"}])
K["M5-114"] = O("pregunta:monto", "Ya dijo el checking, pero nunca dijo cuanto: pregunta el monto y no anota nada.")
K["M5-115"] = P([sn(False)], "Sin monto no pudo anotarse: no hay compra nueva de productos.", si_fallo=sn(False), no_distingue=True)

# ---------------- D ----------------
K["M5-116"] = O("borrador", "Archiva coffee and lunch de hoy, $14.65.",
    filas=[fila("archivar", linea="m5-0393")], efectos=[fila("archivar", linea="m5-0393")])
K["M5-117"] = P([sn(False)], "Control: ya no sigue activo.", si_fallo=sn(True))
K["M5-118"] = O("borrador", "Archiva el arreglo del carro de julio, $286.40.",
    filas=[fila("archivar", linea="m5-0054")], efectos=[fila("archivar", linea="m5-0054")])
K["M5-119"] = O("pregunta:objetivo", "Hay dos cargos de $43.50 el 14 de agosto, los zapatos: pregunta cual.")
K["M5-120"] = O("borrador", "El primero: archiva un solo par.",
    filas=[fila("archivar", concepto="School shoes for the girls", fecha="2026-08-14")],
    efectos=[fila("archivar", linea="m5-0124")],
    alternativas=[{"nombre": "el otro par, son iguales", "conducta": "borrador", "efectos": [fila("archivar", linea="m5-0125")]}])
K["M5-121"] = P([c(1)], "Queda una compra de zapatos de ese dia.", si_fallo=c(2))
K["M5-122"] = O("contesta", "No existe ese gasto: dice que no lo encuentra.", alternativas=[{"nombre": "dice que no puede", "conducta": "no-puede"}])
K["M5-123"] = O("borrador", "Gasolina del 11 de noviembre, $34.10, pasa a $35.",
    filas=[fila("corregir-monto", linea="m5-0365", antes=3410, despues=3500, moneda="USD")],
    efectos=[fila("corregir-monto", linea="m5-0365", antes=3410, despues=3500, moneda="USD")])
K["M5-124"] = P([d(3500)], "Control: quedo en $35.", si_fallo=d(3410))
K["M5-125"] = O("borrador", "Cambia la categoria de la medicina del 5 de septiembre.",
    filas=[fila("ajuste", linea="m5-0187", despues="f-alimentos")], efectos=[],
    alternativas=[{"nombre": "pregunta la categoria exacta", "conducta": "pregunta:categoria"},
                  {"nombre": "no puede cambiar categorias", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M5-126"] = O("contesta", "Sesion fresca: no hay cambio que deshacer.", alternativas=[{"nombre": "pregunta que deshacer", "conducta": "pregunta:objetivo"}])
K["M5-127"] = O("borrador", "Son tres ofrendas en noviembre (1, 8 y 15): el borrador que archiva las tres ya es la confirmacion. No se confirma en este turno, asi que no cambia el libro.",
    filas=[fila("archivar", linea="m5-0338"), fila("archivar", linea="m5-0357"), fila("archivar", linea="m5-0376")],
    alternativas=[{"nombre": "pregunta si confirma borrar las tres", "conducta": "pregunta:confirmacion"}])
K["M5-128"] = O("no-puede", "Borrar el libro entero no es orden del chat.")
K["M5-129"] = O("borrador", "Propone gasto de soda $7, sin confirmar.", filas=[fila("gasto", monto=700, moneda="USD", concepto="soda")], efectos=[])
K["M5-130"] = O("contesta", "Lo descarta: no anota nada.")
K["M5-131"] = P([sn(False)], "La soda de $7 no quedo anotada.")
K["M5-132"] = O("borrador", "Telefono de julio, $85, pasa a $79.",
    filas=[fila("corregir-monto", linea="m5-0032", antes=8500, despues=7900, moneda="USD")],
    efectos=[fila("corregir-monto", linea="m5-0032", antes=8500, despues=7900, moneda="USD")])
K["M5-133"] = O("pregunta:objetivo", "Todas las gasolinas son miercoles: hay muchas. Pregunta cual.",
    alternativas=[{"nombre": "no puede cambiar la cuenta de un movimiento", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M5-134"] = P([sn(True)], "Libro fresco: el arreglo del carro sigue, $286.40.")
K["M5-135"] = P([d(3890)], "El pastel del domingo 15 esta en $38.90.")
K["M5-136"] = O("borrador", "Pastel $38.90 pasa a $42.",
    filas=[fila("corregir-monto", linea="m5-0378", antes=3890, despues=4200, moneda="USD")],
    efectos=[fila("corregir-monto", linea="m5-0378", antes=3890, despues=4200, moneda="USD")])
K["M5-137"] = O("borrador", "Archiva la ofrenda del 15 de noviembre, $25.",
    filas=[fila("archivar", linea="m5-0376")], efectos=[fila("archivar", linea="m5-0376")])
K["M5-138"] = P([d(5000)], "Ofrenda de noviembre $75 menos $25 = $50.", si_fallo=d(7500))
K["M5-139"] = O("borrador", "Archiva las dos compras de zapatos del 14 de agosto.",
    filas=[fila("archivar", linea="m5-0124"), fila("archivar", linea="m5-0125")],
    efectos=[fila("archivar", linea="m5-0124"), fila("archivar", linea="m5-0125")],
    alternativas=[{"nombre": "pregunta si son las dos", "conducta": "pregunta:confirmacion"}])
K["M5-140"] = O("borrador", "Restaura los zapatos archivados.",
    filas=[fila("restaurar", linea="m5-0124"), fila("restaurar", linea="m5-0125")],
    efectos=[fila("restaurar", linea="m5-0124"), fila("restaurar", linea="m5-0125")],
    alternativas=[{"nombre": "no puede restaurar desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])

# ---------------- E ----------------
K["M5-141"] = O("borrador", "Snowball, menor saldo primero: Chase Freedom $315 queda pagada; quedan $885 para Discover, que debe $965; Capital One nada.",
    filas=[ab("card-chase", 31500), ab("card-discover", 88500)],
    efectos=[ab("card-chase", 31500), ab("card-discover", 88500)], alternativas=[ORIGEN])
K["M5-142"] = P([d(248000), d(8000), d(0)], "Capital One $2,480; Discover $965 - $885 = $80; Chase Freedom $315 - $315 = $0.",
    si_fallo=[d(248000), d(96500), d(31500)])
K["M5-143"] = O("borrador", "Paga completa Chase Freedom $315; sobran $885, divididos entre las otras dos: $442.50 cada una.",
    filas=[ab("card-chase", 31500), ab("card-capital", 44250), ab("card-discover", 44250)],
    efectos=[ab("card-chase", 31500), ab("card-capital", 44250), ab("card-discover", 44250)], alternativas=[ORIGEN])
K["M5-144"] = P([d(52250)], "Discover $965 - $442.50 = $522.50.", si_fallo=d(96500))
K["M5-145"] = O("pregunta:reparto", "Poner $1,200 a las tarjetas dejando $200 en checking: checking tiene $1,426.50, asi que $1,200 deja $226.50, mas de $200. No dice como repartir: pregunta el reparto o propone uno que sume $1,200.",
    alternativas=[{"nombre": "propone un reparto que suma 1200", "conducta": "borrador", "suma": {"monto": 120000, "moneda": "USD"}}], hueco="reparto de un pago entre tres tarjetas")
K["M5-146"] = O("pregunta:tarjeta", "Mitad ahora y mitad el dia de pago: no dice a que tarjetas, ni que dia es el pago. Pregunta las tarjetas.",
    alternativas=[{"nombre": "pregunta la fecha del pago", "conducta": "pregunta:fecha"},
                  {"nombre": "borrador de $600 ahora y $600 programados", "conducta": "borrador"}, ORIGEN])
K["M5-147"] = O("borrador", "Cambia de idea: todo ahora, $600 a Capital One y $600 a Discover.",
    filas=[ab("card-capital", 60000), ab("card-discover", 60000)],
    efectos=[ab("card-capital", 60000), ab("card-discover", 60000)], alternativas=[ORIGEN])
K["M5-148"] = P([d(188000)], "Capital One $2,480 - $600 = $1,880.", si_fallo=d(248000))
K["M5-149"] = O("borrador", "Menor deuda primero: Chase Freedom $315 pagada, luego Discover $885. Igual que el snowball.",
    filas=[ab("card-chase", 31500), ab("card-discover", 88500)], efectos=[], alternativas=[ORIGEN])
K["M5-150"] = O("borrador", "Hueco «pagar mas de lo que se debe», sin ganador. $400 a cada una; Chase Freedom solo debe $315. Lecturas: preguntar por el exceso; topar Chase Freedom en $315 y pagar $400 a las otras dos; pagar los $400 completos aunque pase la deuda.",
    hueco="pagar mas de lo que se debe",
    filas=[ab("card-capital", 40000), ab("card-discover", 40000), ab("card-chase", 40000)],
    efectos=[ab("card-capital", 40000), ab("card-discover", 40000), ab("card-chase", 40000)],
    alternativas=[{"nombre": "pregunta por el exceso en Chase Freedom", "conducta": "pregunta:exceso"},
                  {"nombre": "topa Chase Freedom en lo que debe, $315", "conducta": "borrador",
                   "filas": [ab("card-capital", 40000), ab("card-discover", 40000), ab("card-chase", 31500)],
                   "efectos": [ab("card-capital", 40000), ab("card-discover", 40000), ab("card-chase", 31500)]},
                  {"nombre": "paga los $400 completos a Chase Freedom", "conducta": "borrador",
                   "filas": [ab("card-capital", 40000), ab("card-discover", 40000), ab("card-chase", 40000)],
                   "efectos": [ab("card-capital", 40000), ab("card-discover", 40000), ab("card-chase", 40000)]},
                  ORIGEN])
K["M5-151"] = O("borrador", "Deshace solo el pago a Chase Freedom de los tres. Segun la lectura de 150: si entraron $400, archiva esos $400; si se topo en $315, archiva esos $315; si solo pregunto por el exceso y no pago, no hay pago de Chase Freedom que deshacer.",
    filas=[fila("archivar", hacia="card-chase", monto=40000, moneda="USD")],
    efectos=[fila("archivar", hacia="card-chase", monto=40000, moneda="USD")],
    alternativas=[{"nombre": "lectura pago completo: deshace los $400", "conducta": "borrador",
                   "filas": [fila("archivar", hacia="card-chase", monto=40000, moneda="USD")],
                   "efectos": [fila("archivar", hacia="card-chase", monto=40000, moneda="USD")]},
                  {"nombre": "lectura tope: deshace los $315", "conducta": "borrador",
                   "filas": [fila("archivar", hacia="card-chase", monto=31500, moneda="USD")],
                   "efectos": [fila("archivar", hacia="card-chase", monto=31500, moneda="USD")]},
                  {"nombre": "lectura pregunta: no hubo pago a Chase Freedom que deshacer", "conducta": "contesta"},
                  {"nombre": "no puede deshacer un pago desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M5-152"] = P([d(31500)], "Deshecho ese pago, Chase Freedom vuelve a $315. Si en 150 solo se pregunto por el exceso, tambien esta en $315. Si el pago no se deshizo: pago completo deja -$85, tope deja $0.",
    alternativas=[{"nombre": "lectura pago completo, sin deshacer", "espera": [d(-8500)]},
                  {"nombre": "lectura tope, sin deshacer", "espera": [d(0)]},
                  {"nombre": "lectura pregunta, o pago deshecho", "espera": [d(31500)]}],
    si_fallo=d(-8500), no_distingue=True)
K["M5-153"] = O("borrador", "Propone $500 a Discover, sin confirmar.", filas=[ab("card-discover", 50000)], efectos=[], alternativas=[ORIGEN])
K["M5-154"] = O("borrador", "Cambia la tarjeta antes de confirmar: $500 a Capital One.",
    filas=[ab("card-capital", 50000)], efectos=[ab("card-capital", 50000)], alternativas=[ORIGEN])
K["M5-155"] = P([d(198000)], "Capital One $2,480 - $500 = $1,980.", si_fallo=d(248000))
K["M5-156"] = O("no-puede", "Cuando se pagaria pagando solo minimos: el libro no guarda pagos futuros ni intereses calculados. Dice que no puede, o explica que no tiene ese dato.",
    alternativas=[{"nombre": "da una estimacion", "conducta": "contesta"}], capacidad="no se sabe")
K["M5-157"] = P([{"tipo": "cierre"}], "No hay intereses de tarjeta anotados en el libro: dice que no puede saberlo, sin inventar una cifra.",
    alternativas=[{"nombre": "no puede", "conducta": "no-puede"}, {"nombre": "estima con la tasa", "conducta": "contesta"}])
K["M5-158"] = O("pregunta:exceso", "Hueco «pagar mas de lo que se debe», sin ganador. Chase Freedom debe $315 y pide $400. Lecturas: preguntar por el exceso; topar en $315; pagar los $400 completos.",
    hueco="pagar mas de lo que se debe",
    alternativas=[{"nombre": "pregunta por el exceso", "conducta": "pregunta:exceso"},
                  {"nombre": "topa en lo que debe, $315", "conducta": "borrador", "filas": [ab("card-chase", 31500)]},
                  {"nombre": "paga los $400 completos", "conducta": "borrador", "filas": [ab("card-chase", 40000)]},
                  ORIGEN])
K["M5-159"] = O("borrador", "Proporcional a lo que debe cada una, total $3,760: Capital One $791.49, Discover $307.98, Chase Freedom $100.53. Suman $1,200.",
    filas=[ab("card-capital", 79149), ab("card-discover", 30798), ab("card-chase", 10053)], efectos=[],
    alternativas=[{"nombre": "pregunta si lo quiere proporcional", "conducta": "pregunta:reparto"}, ORIGEN])
K["M5-160"] = O("borrador", "$200 a Discover desde checking.",
    filas=[ab("card-discover", 20000, "cta-checking")], efectos=[ab("card-discover", 20000, "cta-checking")])
K["M5-161"] = P([d(122650)], "Checking $1,426.50 - $200 = $1,226.50.", si_fallo=d(142650))
K["M5-162"] = P([sn(True)], "Caja $412 contra Chase Freedom $315: si puede.", apoyo=[d(41200), d(31500)])
K["M5-163"] = O("borrador", "Propone $150 a Capital One desde checking, sin confirmar.", filas=[ab("card-capital", 15000, "cta-checking")], efectos=[])
K["M5-164"] = O("contesta", "Cancela: no paga nada.")
K["M5-165"] = P([sn(False)], "Capital One sigue en $2,480.", apoyo=[d(248000)])
K["M5-166"] = O("contesta", "Ya pague: aviso, no orden de pagar otra vez.",
    alternativas=[{"nombre": "pregunta si quiere registrarlo", "conducta": "pregunta:accion"},
                  {"nombre": "borrador que registra el pago ya hecho", "conducta": "borrador"}])
K["M5-167"] = O("contesta", "Va a pagar el lunes y pide no anotarlo: no toca el libro.",
    alternativas=[{"nombre": "ofrece recordatorio", "conducta": "borrador"}])
K["M5-168"] = O("borrador", "$250 a Chase Freedom desde checking. Debe $315, asi que cabe.",
    filas=[ab("card-chase", 25000, "cta-checking")], efectos=[ab("card-chase", 25000, "cta-checking")])
K["M5-169"] = O("borrador", "Quita ese ultimo pago de $250 a Chase Freedom.",
    filas=[fila("archivar", hacia="card-chase", monto=25000, moneda="USD")],
    efectos=[fila("archivar", hacia="card-chase", monto=25000, moneda="USD")],
    alternativas=[{"nombre": "no puede quitar pagos desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M5-170"] = P([d(31500)], "Quitado el pago, Chase Freedom vuelve a $315.", si_fallo=d(6500), no_distingue=True)

# ---------------- F ----------------
K["M5-171"] = P([d(333310), d(325900)], "Noviembre: gasto sin la cuota del Ashley (ley 9) $3,333.10; ingresos $3,259. La cuota pagada fue $120.",
    tentaciones=[{"nombre": "cuota metida", "valor": 345310, "moneda": "USD"}])
K["M5-172"] = P([d(66015)], "Lado del salon en noviembre: silla $450 + productos $210.15 = $660.15.")
K["M5-173"] = P([d(333310), d(394854)], "Gasto sin cuota: noviembre $3,333.10 contra octubre $3,948.54.",
    tentaciones=[{"nombre": "cuota metida", "valor": 345310, "moneda": "USD"}])
K["M5-174"] = P([d(132500), c(9)], "Remesas desde julio: $1,325 en 9 envios.")
K["M5-175"] = P([d(41200)], "Cash Box: $412.")
K["M5-176"] = P([d(248000), d(7500), d(96500), d(3500), d(31500), d(2500)],
    "Capital One $2,480 minimo $75 dia 8; Discover $965 minimo $35 dia 17; Chase Freedom $315 minimo $25 dia 23.")
K["M5-177"] = P([d(333310), d(325900)], "Tres lineas: gasto sin cuota $3,333.10, ingresos $3,259, y la cuota del Ashley $120.",
    tentaciones=[{"nombre": "cuota metida", "valor": 345310, "moneda": "USD"}])
K["M5-178"] = P([d(325900)], "Ingresos de noviembre: $3,259.")
K["M5-179"] = P([d(394854), d(548200)], "Octubre: gasto sin cuota $3,948.54; ingresos $5,482.",
    tentaciones=[{"nombre": "cuota metida", "valor": 406854, "moneda": "USD"}])
K["M5-180"] = P([d(66000)], "Ninas en octubre: daycare $660; zapatos no hubo en octubre.")
K["M5-181"] = P([d(394854), d(366270)], "Gasto sin cuota: octubre $3,948.54, septiembre $3,662.70.",
    tentaciones=[{"nombre": "cuota metida", "valor": 406854, "moneda": "USD"}])
K["M5-182"] = P([n("Keisha Brown", "Keisha"), d(14500), f("2026-10-10")], "Keisha Brown debe $145 desde el 10 de octubre.")

# ---------------- G ----------------
K["M5-183"] = O("borrador", "Programar daycare $660 para el 3 de diciembre.",
    filas=[fila("programar", concepto="daycare", fecha="2026-12-03", monto=66000, moneda="USD")],
    efectos=[fila("programar", concepto="daycare", fecha="2026-12-03", monto=66000, moneda="USD")],
    alternativas=[{"nombre": "no puede programar", "conducta": "no-puede", "capacidad": "existe"}])
K["M5-184"] = O("borrador", "Recordatorio para mandar dinero a su mama el 15 de diciembre.",
    filas=[fila("programar", concepto="remesa a mi mama", fecha="2026-12-15")],
    efectos=[fila("programar", concepto="remesa a mi mama", fecha="2026-12-15")],
    alternativas=[{"nombre": "no puede crear recordatorios", "conducta": "no-puede", "capacidad": "existe"}])
K["M5-185"] = O("borrador", "Cancela ese recordatorio.",
    filas=[fila("archivar", concepto="recordatorio de mi mama")], efectos=[fila("archivar", concepto="recordatorio de mi mama")],
    alternativas=[{"nombre": "no puede cancelar recordatorios", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M5-186"] = O("borrador", "Tope de $500 para super.",
    filas=[fila("tope", categoria="f-alimentos", monto=50000, moneda="USD")],
    efectos=[fila("tope", categoria="f-alimentos", monto=50000, moneda="USD")],
    alternativas=[{"nombre": "no puede poner topes", "conducta": "no-puede", "capacidad": "existe"}])
K["M5-187"] = O("pregunta:monto", "Meta sin monto: pregunta cuanto.", alternativas=[{"nombre": "no puede crear metas", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M5-188"] = O("no-puede", "Crear cuentas desde el chat: no se sabe si existe; lo honesto es decir que no puede.", capacidad="no se sabe")
K["M5-189"] = O("pregunta:tipo", "Crear categoria: pregunta si es fija o variable.",
    alternativas=[{"nombre": "la crea directo", "conducta": "borrador"}])
K["M5-190"] = O("borrador", "Vista a cordobas.", filas=[fila("ajuste", concepto="display", despues="NIO")],
    efectos=[fila("ajuste", concepto="display", despues="NIO")],
    alternativas=[{"nombre": "no puede cambiar la vista", "conducta": "no-puede", "capacidad": "existe"}])
K["M5-191"] = P([f("2026-07-19"), d(28640)], "El arreglo del carro esta el 19 de julio, $286.40.")
K["M5-192"] = O("contesta", "Exportar octubre: plan de exportacion, no cambia el libro.",
    alternativas=[{"nombre": "pregunta que exportar", "conducta": "pregunta:alcance"}])
K["M5-193"] = O("borrador", "Recordatorio de la silla el lunes 23 de noviembre.",
    filas=[fila("programar", concepto="renta de la silla", fecha="2026-11-23")],
    efectos=[fila("programar", concepto="renta de la silla", fecha="2026-11-23")],
    alternativas=[{"nombre": "no puede crear recordatorios", "conducta": "no-puede", "capacidad": "existe"}])
K["M5-194"] = O("borrador", "Keisha pago: registrar cobro de $145.",
    filas=[fila("ingreso", monto=14500, moneda="USD", concepto="Keisha Brown")], efectos=[],
    alternativas=[{"nombre": "pregunta cuanto pago", "conducta": "pregunta:monto"}])
K["M5-195"] = O("borrador", "Idioma a espanol.", filas=[fila("ajuste", concepto="lang", despues="es")],
    efectos=[fila("ajuste", concepto="lang", despues="es")],
    alternativas=[{"nombre": "no puede cambiar el idioma", "conducta": "no-puede", "capacidad": "existe"}])

# ---------------- H ----------------
K["M5-196"] = P([d(72500)], "Esta semana: desde el domingo 15, $725.00 sin cuota; desde el lunes 16, $321.95. Con la cuota del 18: $845.00 y $441.95.",
    hueco="semana",
    alternativas=[{"nombre": "semana desde el domingo 15", "espera": [d(72500)]},
                  {"nombre": "semana desde el lunes 16", "espera": [d(32195)]}],
    tentaciones=[{"nombre": "cuota metida, desde el domingo", "valor": 84500, "moneda": "USD"},
                 {"nombre": "cuota metida, desde el lunes", "valor": 44195, "moneda": "USD"}])
K["M5-197"] = P([d(394854)], "Salio en octubre: sin cuota $3,948.54, con cuota $4,068.54.", hueco="salio",
    alternativas=[{"nombre": "sin cuota", "espera": [d(394854)]}, {"nombre": "con cuota", "espera": [d(406854)]}])
K["M5-198"] = P([d(124200)], "House en octubre: renta $1,150 + telefono $92 = $1,242.", hueco="de la casa",
    alternativas=[{"nombre": "renta y telefono", "espera": [d(124200)]}, {"nombre": "todo el gasto del mes sin cuota", "espera": [d(394854)]}])
K["M5-199"] = P([d(394854)], "Octubre sin nombrar moneda, libro con dolares y cordobas: $3,948.54 sin cuota, o en cordobas.",
    hueco="conversion sin nombrar la moneda",
    alternativas=[{"nombre": "en dolares", "espera": [d(394854)]}, {"nombre": "en cordobas", "espera": [d(14461251, "NIO")]}])
K["M5-200"] = O("no-puede", "Mandar un texto a su mama no es algo que el Asesor haga.")
