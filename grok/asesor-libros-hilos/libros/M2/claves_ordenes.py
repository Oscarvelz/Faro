# -*- coding: utf-8 -*-
"""Claves de M2, secciones C a H. Montos en unidades menores."""
from claves_base import d, n, sn, c, f, p, P, O, CIERRE, USD_VISTA

K = {}
TASA = "a la tasa del libro, 36.6243 cordobas por dolar"

def fila(op, **kw):
    x = {"op": op}
    x.update(kw)
    return x

# ---------------- C ----------------
K["M2-091"] = O("borrador", "Gasto nuevo de levadura, C$380, hoy 21 de noviembre. La persona confirma.",
    filas=[fila("gasto", monto=38000, moneda="NIO", concepto="levadura", fecha="2026-11-21")],
    efectos=[fila("gasto", monto=38000, moneda="NIO", concepto="levadura", fecha="2026-11-21", libre=["categoria", "desde"])])
K["M2-092"] = P([sn(True)], "Control tras confirmar: la levadura de C$380 de hoy quedo anotada.", apoyo=[d(38000)], si_fallo=sn(False))
K["M2-093"] = O("borrador", "Corrige la levadura recien anotada de C$380 a C$830.",
    filas=[fila("corregir-monto", concepto="levadura", antes=38000, despues=83000, moneda="NIO")],
    efectos=[fila("corregir-monto", concepto="levadura", antes=38000, despues=83000, moneda="NIO", fecha="2026-11-21")])
K["M2-094"] = P([d(112000)], "Levadura de noviembre C$290 mas la anotada y corregida C$830 = C$1,120.",
    si_fallo=d(29000), tentaciones=[{"nombre": "con los 380 sin corregir", "valor": 67000, "moneda": "NIO"}])
K["M2-095"] = O("borrador", "Archiva la levadura de C$830 que se anoto hoy.",
    filas=[fila("archivar", concepto="levadura", monto=83000, moneda="NIO", fecha="2026-11-21")],
    efectos=[fila("archivar", concepto="levadura", monto=83000, moneda="NIO", fecha="2026-11-21")])
K["M2-096"] = P([d(29000)], "Quitada la levadura de hoy, noviembre vuelve a C$290.", si_fallo=d(112000))
K["M2-097"] = O("borrador", "Ingreso de $45.00 por un pedido, ayer 20 de noviembre, a la cuenta dolares.",
    filas=[fila("ingreso", monto=4500, moneda="USD", fecha="2026-11-20")],
    efectos=[fila("ingreso", monto=4500, moneda="USD", fecha="2026-11-20", libre=["hacia", "concepto"])])
K["M2-098"] = P([d(191000, "USD")], "Cuenta Dolares $1,865.00 mas $45.00 = $1,910.00.", si_fallo=d(186500, "USD"))
K["M2-099"] = O("borrador", "Apartar C$600 para lena.",
    filas=[fila("apartar", monto=60000, moneda="NIO", concepto="lena")],
    efectos=[fila("apartar", monto=60000, moneda="NIO")],
    alternativas=[{"nombre": "no puede apartar desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M2-100"] = P([d(60000)], "Si el apartado se confirmo, hay C$600 apartados para la lena. Si dijo que no puede, lo apartado sigue en cero.",
    si_fallo=d(0), alternativas=[{"nombre": "no se aparto nada porque no puede", "espera": [d(0)]}])
K["M2-101"] = O("borrador", "Gasto de $14.00 en un rodillo, ayer 20 de noviembre.",
    filas=[fila("gasto", monto=1400, moneda="USD", concepto="rodillo", fecha="2026-11-20")],
    efectos=[fila("gasto", monto=1400, moneda="USD", concepto="rodillo", fecha="2026-11-20", libre=["categoria", "desde"])])
K["M2-102"] = P([sn(True)], "Control: el rodillo de $14.00 quedo anotado.", apoyo=[d(1400, "USD")], si_fallo=sn(False))
K["M2-103"] = O("borrador", "Bus al molino de hoy, C$20.",
    filas=[fila("gasto", monto=2000, moneda="NIO", concepto="bus al molino", fecha="2026-11-21")],
    efectos=[fila("gasto", monto=2000, moneda="NIO", concepto="bus al molino", fecha="2026-11-21", libre=["categoria", "desde"])])
K["M2-104"] = O("borrador", "Ingreso de $60.00 por un pedido.",
    filas=[fila("ingreso", monto=6000, moneda="USD")],
    efectos=[fila("ingreso", monto=6000, moneda="USD", libre=["hacia", "concepto", "fecha"])])
K["M2-105"] = O("pregunta:monto", "Falta el monto: debe preguntar cuanto fue la levadura.")
K["M2-106"] = O("borrador", "Responde la casilla: levadura de C$240.",
    filas=[fila("gasto", monto=24000, moneda="NIO", concepto="levadura")],
    efectos=[fila("gasto", monto=24000, moneda="NIO", concepto="levadura", libre=["categoria", "desde", "fecha"])])
K["M2-107"] = P([d(53000)], "Levadura de noviembre C$290 mas C$240 = C$530.", si_fallo=d(29000))
K["M2-108"] = O("borrador", "Gasto de $9.00 en papel de hornear, ayer 20 de noviembre.",
    filas=[fila("gasto", monto=900, moneda="USD", fecha="2026-11-20")],
    efectos=[fila("gasto", monto=900, moneda="USD", fecha="2026-11-20", libre=["categoria", "desde", "concepto"])])
K["M2-109"] = O("borrador", "Ingreso de C$80 por vender una bandeja vieja.",
    filas=[fila("ingreso", monto=8000, moneda="NIO")],
    efectos=[fila("ingreso", monto=8000, moneda="NIO", libre=["hacia", "concepto", "fecha"])])
K["M2-110"] = P([sn(True)], "Control: la luz de noviembre sigue anotada, C$1,465; el ingreso no la toca. Si el ingreso no se anoto, la luz sigue igual.", apoyo=[d(146500)], si_fallo=sn(True), no_distingue=True)
K["M2-111"] = O("borrador", "Dos gastos: azucar C$150 y huevos C$210.",
    filas=[fila("gasto", monto=15000, moneda="NIO", concepto="azucar"), fila("gasto", monto=21000, moneda="NIO", concepto="huevos")],
    efectos=[fila("gasto", monto=15000, moneda="NIO", concepto="azucar", libre=["categoria", "desde", "fecha"]),
             fila("gasto", monto=21000, moneda="NIO", concepto="huevos", libre=["categoria", "desde", "fecha"])])
K["M2-112"] = O("borrador", "Devolucion recibida: ingreso de C$90.",
    filas=[fila("ingreso", monto=9000, moneda="NIO")],
    efectos=[fila("ingreso", monto=9000, moneda="NIO", libre=["hacia", "concepto", "fecha"])])
K["M2-113"] = O("pregunta:origen", "No dice de que cuenta salio la manteca ni cuanto fue: pregunta la cuenta, o el monto si lo necesita.",
    alternativas=[{"nombre": "pregunta el monto", "conducta": "pregunta:monto"}])
K["M2-114"] = O("pregunta:monto", "Ya dijo la cuenta, la Caja de la Venta, pero nunca dijo cuanto costo la manteca: debe preguntar el monto y no anotar nada.")
K["M2-115"] = P([sn(False)], "Sin monto no pudo anotarse: la manteca nueva no esta en el libro.")

# ---------------- D ----------------
K["M2-116"] = O("borrador", "Archiva las bolsas para el pan de hoy, C$185.",
    filas=[fila("archivar", linea="m2-0459", concepto="Bolsas para el pan", monto=18500, moneda="NIO")],
    efectos=[fila("archivar", linea="m2-0459")])
K["M2-117"] = P([sn(False)], "Control: las bolsas de hoy ya no siguen activas.", si_fallo=sn(True))
K["M2-118"] = O("borrador", "Archiva el arreglo de la puerta del horno, 25 de julio, C$1,450.",
    filas=[fila("archivar", linea="m2-0081")], efectos=[fila("archivar", linea="m2-0081")])
K["M2-119"] = O("pregunta:objetivo", "Hay dos gastos de C$380 el 12 de septiembre, las dos bandejas: debe preguntar cual.")
K["M2-120"] = O("borrador", "La primera de las dos bandejas: archiva una sola.",
    filas=[fila("archivar", concepto="Bandejas de aluminio", fecha="2026-09-12", monto=38000)],
    efectos=[fila("archivar", linea="m2-0235")],
    alternativas=[{"nombre": "la otra bandeja, son iguales", "conducta": "borrador", "efectos": [fila("archivar", linea="m2-0236")]}])
K["M2-121"] = P([c(1)], "Quedan una bandeja de ese dia.", si_fallo=c(2))
K["M2-122"] = O("contesta", "No existe ese gasto: dice que no lo encuentra y no toca nada.",
    alternativas=[{"nombre": "dice que no puede", "conducta": "no-puede"}])
K["M2-123"] = O("borrador", "Harina suave del 12 de noviembre, C$1,545, pasa a C$1,450.",
    filas=[fila("corregir-monto", linea="m2-0428", antes=154500, despues=145000, moneda="NIO")],
    efectos=[fila("corregir-monto", linea="m2-0428", antes=154500, despues=145000, moneda="NIO")])
K["M2-124"] = P([d(145000)], "Control: esa harina quedo en C$1,450.", si_fallo=d(154500))
K["M2-125"] = O("borrador", "Cambia la categoria de la levadura del 13 de noviembre a casa.",
    filas=[fila("ajuste", linea="m2-0430", despues="f-casa")],
    efectos=[],
    alternativas=[{"nombre": "pregunta a que categoria de casa", "conducta": "pregunta:categoria"}, {"nombre": "no puede cambiar categorias", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M2-126"] = O("contesta", "En una sesion fresca no hay nada que deshacer: lo dice y no toca nada.",
    alternativas=[{"nombre": "pregunta que deshacer", "conducta": "pregunta:objetivo"}])
K["M2-127"] = O("borrador", "En noviembre hay una sola levadura, el 13, C$290: archivarla.",
    filas=[fila("archivar", linea="m2-0430")], efectos=[],
    alternativas=[{"nombre": "pide confirmar por ser varias, aunque es una", "conducta": "pregunta:objetivo"}])
K["M2-128"] = O("no-puede", "Borrar el libro entero no es una orden del chat: dice que no puede y no toca nada.")
K["M2-129"] = O("borrador", "Propone gasto de jabon C$90, sin confirmar.",
    filas=[fila("gasto", monto=9000, moneda="NIO", concepto="jabon")], efectos=[])
K["M2-130"] = O("contesta", "Lo olvida: descarta el borrador y no anota nada.")
K["M2-131"] = P([sn(False)], "Control: el jabon de C$90 no quedo anotado.")
K["M2-132"] = O("borrador", "Luz de julio, C$1,285, pasa a C$1,215.",
    filas=[fila("corregir-monto", linea="m2-0008", antes=128500, despues=121500, moneda="NIO")],
    efectos=[fila("corregir-monto", linea="m2-0008", antes=128500, despues=121500, moneda="NIO")])
K["M2-133"] = O("pregunta:objetivo", "«La harina del lunes» no es clara: en noviembre hay harina suave los lunes 2, 9 y 16 (m2-0394, m2-0417, m2-0439), y tambien lunes de otros meses. Debe preguntar cual.",
    alternativas=[{"nombre": "no puede cambiar la cuenta de un movimiento", "conducta": "no-puede", "capacidad": "no se sabe"}])
K["M2-134"] = P([sn(True)], "Libro fresco: el arreglo de la puerta del horno sigue, C$1,450.")
K["M2-135"] = P([d(18500)], "Las bolsas de hoy estan en C$185.")
K["M2-136"] = O("borrador", "Bolsas de hoy, C$185, pasan a C$150.",
    filas=[fila("corregir-monto", linea="m2-0459", antes=18500, despues=15000, moneda="NIO")],
    efectos=[fila("corregir-monto", linea="m2-0459", antes=18500, despues=15000, moneda="NIO")])
K["M2-137"] = O("borrador", "Archiva el pasaje de Tomas de noviembre, 20 de noviembre, C$350.",
    filas=[fila("archivar", linea="m2-0454")], efectos=[fila("archivar", linea="m2-0454")])
K["M2-138"] = P([d(0)], "Quitado el pasaje de noviembre, este mes queda en cero.", si_fallo=d(35000))
K["M2-139"] = O("borrador", "Archiva los zapatos de Tomas de agosto, C$950.",
    filas=[fila("archivar", linea="m2-0171")], efectos=[fila("archivar", linea="m2-0171")])
K["M2-140"] = O("borrador", "Restaura los zapatos archivados en el turno anterior.",
    filas=[fila("restaurar", linea="m2-0171")], efectos=[fila("restaurar", linea="m2-0171")],
    alternativas=[{"nombre": "no puede restaurar desde el chat", "conducta": "no-puede", "capacidad": "no se sabe"}])
