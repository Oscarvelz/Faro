#!/usr/bin/env python3
"""Mundo M2: una panadera inventada que hornea y vende pan desde su casa en Masaya.
Solo arma el libro y mundo.json. No arma textos de turnos. Escribe solo en esta carpeta."""
from __future__ import annotations

import json
from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = json.loads(Path("/workspace/hilos/arnes/libro-base.json").read_text(encoding="utf-8"))
HOY = "2026-11-21"
TASA = 366243  # rateE4: 36.6243 cordobas por dolar

CUENTAS = [
    {"id": "cta-dolares", "nombre": "Cuenta Dolares", "moneda": "USD", "saldo": 186500},
    {"id": "cta-venta", "nombre": "Caja de la Venta", "moneda": "NIO", "saldo": 2143000},
    {"id": "cta-casa", "nombre": "Ahorro Casa", "moneda": "NIO", "saldo": 680000},
]
TARJETAS = [
    # id, nombre, moneda, saldo, minimo, vence, apr, limite, last4
    ("card-horno", "Visa Horno", "NIO", 5235000, 210000, 5, 3200, 9000000, "4417"),
    ("card-lena", "Visa Lena", "NIO", 1642000, 85000, 14, 2650, 4000000, "8830"),
    ("card-pedido", "Visa Pedido", "USD", 64000, 2500, 26, 1990, 150000, "2095"),
]


def linea(n, fecha, kind, concept, minor, moneda, cat="", sub="", source="cta-venta", **extra):
    row = {
        "id": f"m2-{n:04d}", "seriesId": f"m2-{n:04d}", "monthKey": fecha[:7], "kind": kind,
        "concept": concept, "amountMinor": minor, "currency": moneda, "active": True, "note": "",
        "categoryId": cat, "subId": sub, "recurring": False, "storeId": "", "providerId": "",
        "productCode": "", "productUrl": "", "cadence": "", "nextDue": "", "aprBps": 0,
        "balanceMinor": None, "balanceCurrency": moneda, "icon": "", "history": [], "bookedOn": fecha,
        "sourceId": source,
    }
    row.update(extra)
    return row


def tarjeta(t):
    id_, name, mon, saldo, minimo, due, apr, lim, last4 = t
    return {
        "id": id_, "name": name, "issuer": "Banco de Masaya", "mark": "", "color": "#7a4b2a",
        "art": "plain", "network": "visa", "last4": last4, "currency": mon,
        "limitMinor": lim, "dueDay": due, "aprBps": apr, "autopay": False, "rewards": "",
        "snaps": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": saldo,
                   "minMinor": minimo, "limitMinor": lim, "aprBps": apr, "src": "manual"}],
    }


# Montos por mes (julio..noviembre), en unidades menores de cordobas salvo que se diga.
HARINA = {7: [138500, 142000, 136500, 145000, 141000], 8: [146000, 149500, 144000, 151000],
          9: [152500, 148000, 155000, 150500, 153000], 10: [147000, 143500, 149000, 145500],
          11: [156000, 158500, 154500]}
HARINA_INT = {7: 96500, 8: 99000, 9: 104500, 10: 101000, 11: 107500}
LENA = {7: [62000, 58500, 65000, 60000, 63500], 8: [66000, 61500, 68000, 64000, 62500],
        9: [70500, 67000, 72500, 69000], 10: [74000, 69500, 76000, 71500, 73000],
        11: [78500, 75000, 80000]}
AYUDA = {7: 45000, 8: 45000, 9: 50000, 10: 50000, 11: 55000}
LEVADURA = {7: [18500, 21000, 17000, 22500], 8: [23000, 19500, 24000, 20500, 21500],
            9: [25000, 22000, 26500, 23500], 10: [24500, 27000, 23000, 28000, 25500],
            11: [29000, 26000, 30500]}
AZUCAR = {7: [54000, 58500], 8: [61000, 56500, 63000], 9: [64500, 60000], 10: [67000, 62500, 69000],
          11: [71500, 68000]}
HUEVOS = {7: [32000, 35500, 33500, 37000], 8: [38500, 34000, 40000, 36500],
          9: [41000, 37500, 42500, 39000, 40500], 10: [43500, 40000, 45000, 42000],
          11: [46500, 44000, 48000]}
MANTECA = {7: [47500, 51000], 8: [53000, 49500], 9: [55500, 58000], 10: [54000, 60500], 11: [62500]}
MANTEQUILLA = {7: 88000, 8: 91500, 9: 94000, 10: 97000, 11: 101500}  # septiembre no: sin mantequilla
PULPERIA = {7: [27500, 31000, 24000, 33500], 8: [35000, 29000, 36500, 30500, 32500],
            9: [38000, 33500, 40000, 35500], 10: [41500, 37000, 43500, 39000, 40500],
            11: [45000, 42000, 46500]}
MERCADO_CASA = {7: [112000, 124500, 108000, 131000], 8: [128500, 117000, 136000, 121500],
               9: [139500, 126000, 144000, 132500, 129000], 10: [147000, 135500, 152000, 141000],
               11: [156500, 149000, 161000]}
BUS = {7: 1500, 8: 1500, 9: 1500, 10: 2000, 11: 2000}
VENTA_DIA = {7: [84500, 91000, 78000, 96500, 88500, 102000], 8: [92000, 99500, 86500, 104000, 95000, 109500],
             9: [101000, 108500, 94500, 113000, 103500, 118000], 10: [97500, 105000, 91000, 110500, 100000, 115000],
             11: [106000, 114500, 99500, 119000, 109000, 124000]}
VENTA_SAB = {7: [186000, 203500, 174500, 212000], 8: [198500, 221000, 189000, 230500, 207000],
            9: [215000, 238500, 204500, 246000], 10: [226500, 249000, 213000, 257500, 234000],
            11: [241000, 263500, 228000]}
VENTA_DOM = {7: [64000, 71500, 58500, 76000], 8: [69000, 77500, 63000, 81000, 72500],
            9: [74500, 83000, 68000, 86500], 10: [79000, 87500, 72500, 91000, 83500],
            11: [84000, 92500, 77500]}
PEDIDO_USD = {7: [3500, 4800, 2500], 8: [5500, 4000, 6200, 3000], 9: [7500, 5000, 4200],
              10: [6000, 8500, 3800, 5200], 11: [9000, 6500]}
LUZ = {7: 128500, 8: 134000, 9: 141500, 10: 137000, 11: 146500}
AGUA = {7: 38500, 8: 41000, 9: 39500, 10: 43000, 11: 44500}
FARMACIA = {7: 46500, 8: 52000, 10: 58500, 11: 49000}  # septiembre sin farmacia

FIJOS = [  # dia, kind, concepto, monto por mes, cat, sub, extra
    (3, "expense-fixed", "Luz de la casa", LUZ, "f-casa", "f.casa.servicios", {}),
    (5, "expense-fixed", "Agua de la casa", AGUA, "f-casa", "f.casa.agua", {}),
    (6, "expense-variable", "Escuela de Tomas", {m: 185000 for m in (7, 8, 9, 10, 11)}, "f-familia", "f.familia.colegiaturas", {}),
    (8, "expense-fixed", "Internet de la casa", {m: 110000 for m in (7, 8, 9, 10, 11)}, "f-casa", "f.casa.internet", {}),
    (14, "expense-variable", "Cuota Prestamo Horno", {m: 180000 for m in (7, 8, 9, 10, 11)}, "f-creditos", "", {"loanId": "loan-horno"}),
]


def construir():
    libro = deepcopy(BASE)
    libro["settings"].update({"lang": "es", "display": "USD", "rateE4": TASA, "rateSource": "BCN",
                              "rateAsOf": HOY, "mode": "completo"})
    libro["updatedAt"] = f"{HOY}T12:00:00.000Z"
    libro["structure"]["catalog"] = [
        {"id": c["id"], "nameKey": "", "customName": c["nombre"], "icon": "Wallet", "hidden": False,
         "order": 50 + i, "kind": "acct", "urlTemplate": ""} for i, c in enumerate(CUENTAS)]
    libro["imports"] = {"sources": [
        {"id": c["id"], "bank": c["nombre"], "kind": "savings" if c["id"] == "cta-casa" else "checking",
         "rates": {}, "mine": True} for c in CUENTAS], "rules": [], "maps": {}}
    libro["accountSnaps"] = {c["id"]: [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": c["saldo"],
                                      "currency": c["moneda"], "src": "manual"}] for c in CUENTAS}
    libro["cards"] = [tarjeta(t) for t in TARJETAS]
    libro["cardsOff"] = ["chase", "wellsfargo", "paypal"]
    libro["loans"] = [{"id": "loan-horno", "lender": "Prestamo Horno", "who": "entity", "kind": "plain",
                       "amountMinor": 3000000, "currency": "NIO", "aprBps": 0, "takenOn": "2026-07-14",
                       "dueDay": 14, "book": "fixed", "note": ""}]
    libro["lent"] = [{"id": "lent-marisol", "person": "Marisol Espinoza", "kind": "plain", "amountMinor": 320000,
                      "currency": "NIO", "aprBps": 0, "startedOn": "2026-09-18", "dueOn": "2026-12-18", "note": ""}]
    libro["people"] = [{"id": "pe-marisol", "name": "Marisol Espinoza", "birthday": "", "dates": [], "note": ""}]
    libro["remitPeople"] = []

    filas = []  # (fecha, orden, kind, concepto, minor, moneda, cat, sub, source, extra)

    def add(fecha, kind, concepto, minor, cat="", sub="", moneda="NIO", source="cta-venta", orden=5, **extra):
        filas.append((fecha, orden, kind, concepto, minor, moneda, cat, sub, source, extra))

    idx = {k: 0 for k in ["harina", "lena", "lev", "azu", "hue", "man", "pul", "mc", "vd", "vs", "vdom", "ped"]}

    def toma(tabla, clave, mes):
        v = tabla[mes]
        if isinstance(v, list):
            x = v[idx[clave] % len(v)]
            idx[clave] += 1
            return x
        return v

    dia = date(2026, 7, 1)
    fin = date(2026, 11, 21)
    while dia <= fin:
        f = dia.isoformat()
        m = dia.month
        wd = dia.weekday()
        for d, kind, con, tabla, cat, sub, extra in FIJOS:
            if dia.day == d:
                add(f, kind, con, tabla[m], cat, sub, orden=1, **extra)
        if dia.day == 19 and m in FARMACIA:
            add(f, "expense-variable", "Farmacia San Sebastian", FARMACIA[m], "v-personales", "v.personales.salud", orden=2)
        if dia.day == 17 and m != 9:
            add(f, "expense-variable", "Mantequilla para el pan dulce", MANTEQUILLA[m], "f-alimentos", "f.alimentos.despensa", orden=2)
        if dia.day == 20:
            add(f, "expense-variable", "Pasaje de Tomas a la escuela", 24000 + m * 1000, "f-transporte", "f.transporte.publico", orden=2)
        # ventas
        if wd == 5:
            add(f, "income-variable", "Venta de pan del sabado", toma(VENTA_SAB, "vs", m), orden=0)
            add(f, "expense-variable", "Ayuda del sabado", AYUDA[m], "v-personales", "v.personales.otros", orden=6)
        elif wd == 6:
            add(f, "income-variable", "Venta de pan del domingo", toma(VENTA_DOM, "vdom", m), orden=0)
        else:
            add(f, "income-variable", "Venta de pan del dia", toma(VENTA_DIA, "vd", m), orden=0)
        if wd in (1, 3) and dia.day % 3 != 0:
            add(f, "income-variable", "Pedido de pan en dolares", toma(PEDIDO_USD, "ped", m), moneda="USD",
                source="cta-dolares", orden=0)
        # insumos
        if wd in (0, 3):
            add(f, "expense-variable", "Harina suave del molino", toma(HARINA, "harina", m), "f-alimentos", "f.alimentos.despensa")
        if wd == 2:
            add(f, "expense-variable", "Lena seca para el horno", toma(LENA, "lena", m), "f-casa", "f.casa.gas")
        if wd == 4 and dia.day % 2 == 1:
            add(f, "expense-variable", "Levadura", toma(LEVADURA, "lev", m), "f-alimentos", "f.alimentos.despensa")
        if wd == 1 and dia.day % 2 == 0:
            add(f, "expense-variable", "Azucar", toma(AZUCAR, "azu", m), "f-alimentos", "f.alimentos.despensa")
        if wd == 4:
            add(f, "expense-variable", "Cartones de huevos", toma(HUEVOS, "hue", m), "f-alimentos", "f.alimentos.despensa")
        if wd == 2 and dia.day % 2 == 0:
            add(f, "expense-variable", "Manteca vegetal", toma(MANTECA, "man", m), "f-alimentos", "f.alimentos.despensa")
        if wd == 1:
            add(f, "expense-variable", "Pulperia La Bendicion", toma(PULPERIA, "pul", m), "f-alimentos", "f.alimentos.despensa")
        if wd == 5:
            add(f, "expense-variable", "Mercado de Masaya para la casa", toma(MERCADO_CASA, "mc", m), "f-alimentos", "f.alimentos.despensa")
        if wd in (0, 2, 4):
            add(f, "expense-variable", "Bus al molino", BUS[m], "f-transporte", "f.transporte.publico")
        dia += timedelta(days=1)

    # hechos pedidos
    add("2026-08-11", "expense-variable", "Harina integral", HARINA_INT[8], "f-alimentos", "f.alimentos.despensa")
    add("2026-09-15", "expense-variable", "Harina integral", HARINA_INT[9], "f-alimentos", "f.alimentos.despensa")
    add("2026-10-13", "expense-variable", "Harina integral", HARINA_INT[10], "f-alimentos", "f.alimentos.despensa")
    add("2026-07-21", "expense-variable", "Harina integral", HARINA_INT[7], "f-alimentos", "f.alimentos.despensa")
    add("2026-11-10", "expense-variable", "Harina integral", HARINA_INT[11], "f-alimentos", "f.alimentos.despensa")
    add("2026-09-12", "expense-variable", "Bandejas de aluminio", 38000, "v-casa", "v.casa.mantenimiento")
    add("2026-09-12", "expense-variable", "Bandejas de aluminio", 38000, "v-casa", "v.casa.mantenimiento")
    add("2026-10-09", "income-variable", "Devolucion de la levadura", 26000, "")
    add("2026-08-22", "expense-variable", "Zapatos de Tomas para la escuela", 95000, "v-personales", "v.personales.ropa")
    add("2026-10-24", "expense-variable", "Moldes nuevos en dolares", 2750, "v-casa", "v.casa.mantenimiento",
        moneda="USD", source="cta-dolares")
    add("2026-07-25", "expense-variable", "Arreglo de la puerta del horno", 145000, "v-casa", "v.casa.reparaciones")
    add("2026-11-21", "expense-variable", "Bolsas para el pan", 18500, "f-alimentos", "")
    add("2026-09-26", "expense-variable", "Uniforme de Tomas", 78000, "v-personales", "v.personales.ropa")
    add("2026-10-31", "expense-variable", "Lena rajada para el horno", 54000, "f-casa", "f.casa.gas")

    filas.sort(key=lambda r: (r[0], r[1]))
    months = {}
    for n, (f, _, kind, con, minor, mon, cat, sub, src, extra) in enumerate(filas, 1):
        months.setdefault(f[:7], {"lines": []})["lines"].append(
            linea(n, f, kind, con, minor, mon, cat, sub, src, **extra))
    libro["months"] = months
    total = sum(len(b["lines"]) for b in months.values())
    mundo = {
        "id": "M2", "quien": "panadera que hornea y vende pan desde su casa en Masaya",
        "oficio": "panadera en casa",
        "retrato": "Mujer inventada que hornea y vende pan desde su casa en Masaya. Cobra las ventas del barrio en cordobas y algunos pedidos en dolares. Compra harina, levadura, azucar, huevos, manteca y mantequilla, y lena para el horno; los sabados le paga a una muchacha que la ayuda. Su hijo Tomas esta en la escuela. Tiene tres visas: Horno y Lena en cordobas, Pedido en dolares. Debe un prestamo del horno y Marisol Espinoza le debe a ella.",
        "hoy": HOY, "display": "USD", "tasa": {"rateE4": TASA, "cordobasPorDolar": TASA / 10000},
        "cuentas": CUENTAS,
        "tarjetas": [{"id": t[0], "nombre": t[1], "moneda": t[2], "saldo": t[3], "minimo": t[4],
                      "venceDia": t[5], "aprBps": t[6], "limite": t[7]} for t in TARJETAS],
        "prestamo": {"id": "loan-horno", "nombre": "Prestamo Horno", "monto": 3000000, "moneda": "NIO", "cuota": 180000},
        "leDebe": {"id": "lent-marisol", "persona": "Marisol Espinoza", "monto": 320000, "moneda": "NIO"},
        "movimientos": total,
    }
    return mundo, libro


def main():
    mundo, libro = construir()
    (HERE / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1), encoding="utf-8")
    (HERE / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1), encoding="utf-8")
    print("movimientos", mundo["movimientos"])
    if (HERE / "turnos.fuente.json").exists():
        escribir_claves()



def escribir_claves():
    import sys
    sys.path.insert(0, str(HERE))
    import claves_base
    import claves_ordenes
    import claves_tarjetas
    claves = {}
    for parte in (claves_base.K, claves_ordenes.K, claves_tarjetas.K):
        for k, v in parte.items():
            if k in claves:
                raise SystemExit(f"clave repetida {k}")
            claves[k] = v
    turnos = json.loads((HERE / "turnos.fuente.json").read_text(encoding="utf-8"))
    ids = [t["id"] for t in turnos]
    faltan = [i for i in ids if i not in claves]
    sobran = [k for k in claves if k not in ids]
    if faltan or sobran:
        raise SystemExit(f"faltan {faltan} sobran {sobran}")
    orden = {i: claves[i] for i in ids}
    (HERE / "claves.json").write_text(json.dumps(orden, ensure_ascii=False, indent=1), encoding="utf-8")
    print("claves", len(orden))


if __name__ == "__main__":
    main()
