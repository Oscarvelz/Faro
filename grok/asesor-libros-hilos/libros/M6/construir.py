#!/usr/bin/env python3
"""Construye el libro y el resumen del mundo M6: trabajador de finca cafetalera cerca de Matagalpa."""
from __future__ import annotations

import json
from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = json.loads((HERE.parents[1] / "arnes" / "libro-base.json").read_text(encoding="utf-8"))
HOY = "2026-11-22"
RATE_E4 = 366243  # 36.6243 NIO por USD


def linea(n, fecha, kind, concept, minor, moneda, cat="", sub="", source_id="cta-efectivo", **extra):
    row = {
        "id": f"m6-{n:04d}",
        "seriesId": f"m6-{n:04d}",
        "monthKey": fecha[:7],
        "kind": kind,
        "concept": concept,
        "amountMinor": minor,
        "currency": moneda,
        "active": True,
        "note": "",
        "categoryId": cat,
        "subId": sub,
        "recurring": False,
        "storeId": "",
        "providerId": "",
        "productCode": "",
        "productUrl": "",
        "cadence": "",
        "nextDue": "",
        "aprBps": 0,
        "balanceMinor": None,
        "balanceCurrency": moneda,
        "icon": "",
        "history": [],
        "bookedOn": fecha,
        "sourceId": source_id,
    }
    row.update(extra)
    return row


def construir():
    libro = deepcopy(BASE)
    libro["settings"].update({
        "lang": "es",
        "display": "NIO",
        "rateE4": RATE_E4,
        "rateSource": "BCN",
        "rateAsOf": HOY,
        "mode": "completo",
    })
    libro["updatedAt"] = f"{HOY}T12:00:00.000Z"

    libro["structure"]["catalog"] = [
        {"id": "cta-banco", "nameKey": "", "customName": "Banco Matagalpa", "icon": "Wallet", "hidden": False, "order": 50, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-efectivo", "nameKey": "", "customName": "Efectivo Bolsillo", "icon": "Wallet", "hidden": False, "order": 51, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-ahorro", "nameKey": "", "customName": "Ahorro Finca", "icon": "Wallet", "hidden": False, "order": 52, "kind": "acct", "urlTemplate": ""},
    ]
    for cat in libro["structure"]["categories"]:
        if cat["id"] == "f-alimentos":
            cat["capMinor"] = 600000
            cat["capCurrency"] = "NIO"

    libro["imports"] = {
        "sources": [
            {"id": "cta-banco", "bank": "Banco Matagalpa", "kind": "checking", "rates": {}, "mine": True},
            {"id": "cta-efectivo", "bank": "Efectivo Bolsillo", "kind": "checking", "rates": {}, "mine": True},
            {"id": "cta-ahorro", "bank": "Ahorro Finca", "kind": "savings", "rates": {}, "mine": True},
        ],
        "rules": [],
        "maps": {},
    }

    libro["accountSnaps"] = {
        "cta-banco": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 945000, "currency": "NIO", "src": "manual"}],
        "cta-efectivo": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 318000, "currency": "NIO", "src": "manual"}],
        "cta-ahorro": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 485000, "currency": "NIO", "src": "manual"}],
    }

    # SIN TARJETAS: nunca ha tenido tarjeta
    libro["cards"] = []
    libro["cardsOff"] = ["chase", "wellsfargo", "paypal"]

    libro["loans"] = [
        {
            "id": "loan-moto",
            "lender": "MotoCentro Matagalpa",
            "who": "entity",
            "kind": "plain",
            "amountMinor": 4800000,
            "currency": "NIO",
            "aprBps": 1800,
            "takenOn": "2026-06-15",
            "dueDay": 15,
            "book": "fixed",
            "note": "Moto 150cc comprada al credito en tienda",
        },
        {
            "id": "loan-amigo",
            "lender": "Danilo Mairena",
            "who": "person",
            "kind": "plain",
            "amountMinor": 650000,
            "currency": "NIO",
            "aprBps": 0,
            "takenOn": "2026-08-20",
            "dueDay": 28,
            "book": "fixed",
            "note": "Dinero prestado por mi amigo Danilo para herramientas",
        },
    ]
    libro["lent"] = [
        {
            "id": "lent-carlos",
            "person": "Carlos Zeledon",
            "kind": "plain",
            "amountMinor": 220000,
            "currency": "NIO",
            "aprBps": 0,
            "startedOn": "2026-10-04",
            "dueOn": "2026-12-05",
            "note": "Debe reparacion de pantalla Samsung",
        },
        {
            "id": "lent-wendy",
            "person": "Wendy Arauz",
            "kind": "plain",
            "amountMinor": 140000,
            "currency": "NIO",
            "aprBps": 0,
            "startedOn": "2026-10-19",
            "dueOn": "2026-12-10",
            "note": "Prestamo personal corto",
        },
    ]
    libro["people"] = [
        {"id": "pe-danilo", "name": "Danilo Mairena", "birthday": "1998-06-11", "dates": [], "note": "Amigo del pueblo"},
        {"id": "pe-carlos", "name": "Carlos Zeledon", "birthday": "1996-02-23", "dates": [], "note": "Cliente de reparacion"},
        {"id": "pe-wendy", "name": "Wendy Arauz", "birthday": "1999-09-08", "dates": [], "note": "Conocida de la finca"},
        {"id": "pe-tia", "name": "Carmen Morales", "birthday": "1968-07-17", "dates": [], "note": "Tia donde alquilo cuarto"},
    ]
    libro["remitPeople"] = []

    raw = []

    def add(fecha, kind, concept, minor, cat="", sub="", moneda="NIO", source_id="cta-efectivo", **extra):
        raw.append((fecha, kind, concept, minor, moneda, cat, sub, source_id, extra))

    cuarto_mes = {7: 220000, 8: 220000, 9: 220000, 10: 240000, 11: 240000}
    ahorro_mes = {7: 80000, 8: 80000, 9: 80000, 10: 120000, 11: 120000}

    dia = date(2026, 7, 1)
    fin = date(2026, 11, 22)
    while dia <= fin:
        f = dia.isoformat()
        m = dia.month
        d = dia.day
        wd = dia.weekday()  # 0=lun ... 6=dom

        # Pago semanal en la finca (sabados): salta fuerte en cosecha desde octubre
        if wd == 5:
            if m >= 10:
                pago = 425000 + ((m * 9500 + d * 1800) % 58000)
            else:
                pago = 265000 + ((m * 6200 + d * 1100) % 27000)
            add(f, "income-fixed", "Pago semanal Finca El Mirador", pago, "", "", source_id="cta-banco")

        # Reparacion de celulares los domingos
        if wd == 6:
            rep = 52000 + ((m * 8300 + d * 2100) % 79000)
            add(f, "income-variable", "Reparacion celulares fin de semana", rep, "", "", source_id="cta-efectivo")

        # Cuarto donde la tia Carmen (dia 1)
        if d == 1:
            add(f, "expense-fixed", "Cuarto donde tia Carmen", cuarto_mes[m], "f-casa", "f.casa.renta", source_id="cta-banco")

        # Cuota moto MotoCentro (dia 15)
        if d == 15:
            add(f, "expense-variable", "Cuota moto MotoCentro", 320000, "f-creditos", "f.creditos.automotriz", source_id="cta-banco", loanId="loan-moto")

        # Apartado mensual a Ahorro Finca (dia 20)
        if d == 20:
            add(f, "expense-variable", "Apartado Ahorro Finca", ahorro_mes[m], "f-ahorro", "f.ahorro.emergencia", source_id="cta-banco", fund="aparte")

        # Recargas Tigo (dias 10 y 25)
        if d in (10, 25) and dia <= fin:
            add(f, "expense-variable", "Recarga Tigo", 13000 + ((m * 1100 + d * 250) % 7500), "f-casa", "f.casa.celular", source_id="cta-efectivo")

        # Repuestos de celulares en cordobas (dias 6 y 19)
        if d == 6:
            add(f, "expense-variable", "Repuestos Celulares El Norte", 44000 + (m * 5400) + ((m % 2) * 9000), "v-personales", "v.personales.otros", source_id="cta-efectivo")
        if d == 19:
            add(f, "expense-variable", "Repuestos Celulares El Norte", 38000 + (m * 4800), "v-personales", "v.personales.otros", source_id="cta-banco")

        # Comedor Dona Luisa (martes y jueves)
        if wd in (1, 3):
            add(f, "expense-variable", "Comedor Dona Luisa", 10000 + ((m * 700 + d * 250) % 4500), "f-alimentos", "f.alimentos.despensa", source_id="cta-efectivo")

        # Mercado Guanuca (sabados)
        if wd == 5:
            add(f, "expense-variable", "Mercado Guanuca", 58000 + (m * 3900) + ((d * 800) % 19000), "f-alimentos", "f.alimentos.despensa", source_id="cta-efectivo")

        # Pulperia El Cafetal (lunes y miercoles)
        if wd in (0, 2):
            add(f, "expense-variable", "Pulperia El Cafetal", 9500 + ((m * 950 + d * 400) % 11500), "f-alimentos", "f.alimentos.despensa", source_id="cta-efectivo")

        # Bus a Matagalpa (lunes, miercoles y viernes)
        if wd in (0, 2, 4):
            add(f, "expense-variable", "Bus a Matagalpa", 3500 + ((m * 400 + d * 200) % 2400), "f-transporte", "f.transporte.publico", source_id="cta-efectivo")

        # Gasolina moto Uno (viernes)
        if wd == 4:
            add(f, "expense-variable", "Gasolina moto Uno", 20500 + (m * 1400) + ((d * 350) % 6500), "f-transporte", "f.transporte.gasolina", source_id="cta-efectivo")

        # Entretenimiento: Billar y refrescos (sabados pares) EXCEPTO SEPTIEMBRE (categoria vacia en septiembre)
        if wd == 5 and d % 2 == 0 and m != 9:
            add(f, "expense-variable", "Billar y refrescos", 18500 + ((m * 1700 + d * 300) % 9500), "v-entretenimiento", "v.entretenimiento.eventos", source_id="cta-efectivo")

        dia += timedelta(days=1)

    # Abonos parciales al amigo Danilo Mairena
    add("2026-09-28", "expense-variable", "Abono a Danilo Mairena", 150000, "f-creditos", "f.creditos.personal", source_id="cta-banco", loanId="loan-amigo")
    add("2026-10-28", "expense-variable", "Abono a Danilo Mairena", 100000, "f-creditos", "f.creditos.personal", source_id="cta-efectivo", loanId="loan-amigo")

    # Pantallas y piezas en dolares (desde Banco Matagalpa)
    add("2026-08-18", "expense-variable", "Pantallas pedidas en dolares", 2400, "v-personales", "v.personales.otros", moneda="USD", source_id="cta-banco")
    add("2026-10-07", "expense-variable", "Pantallas pedidas en dolares", 3250, "v-personales", "v.personales.otros", moneda="USD", source_id="cta-banco")
    add("2026-11-11", "expense-variable", "Baterias y flex en dolares", 1900, "v-personales", "v.personales.otros", moneda="USD", source_id="cta-banco")

    # Botas y ropa de campo
    add("2026-07-12", "expense-variable", "Botas de hule finca", 89000, "v-personales", "v.personales.ropa", source_id="cta-efectivo")
    add("2026-08-22", "expense-variable", "Camisas de campo", 54000, "v-personales", "v.personales.ropa", source_id="cta-efectivo")
    add("2026-10-03", "expense-variable", "Botas de hule finca", 96000, "v-personales", "v.personales.ropa", source_id="cta-efectivo")
    add("2026-11-08", "expense-variable", "Camisas de campo", 62000, "v-personales", "v.personales.ropa", source_id="cta-efectivo")

    # Conceptos parecidos
    add("2026-10-14", "expense-variable", "Repuestos El Norte taller", 52000, "v-personales", "v.personales.otros", source_id="cta-efectivo")
    add("2026-11-09", "expense-variable", "Repuestos El Norte taller", 49000, "v-personales", "v.personales.otros", source_id="cta-efectivo")
    add("2026-11-05", "expense-variable", "Comedor Luisa expres", 16500, "f-alimentos", "f.alimentos.despensa", source_id="cta-efectivo")
    add("2026-11-19", "expense-variable", "Comedor Luisa expres", 18000, "f-alimentos", "f.alimentos.despensa", source_id="cta-efectivo")

    # Dos gastos iguales el mismo dia (16 de octubre, C$380 cada uno)
    add("2026-10-16", "expense-variable", "Vidrio templado lote", 38000, "v-personales", "v.personales.otros", source_id="cta-efectivo")
    add("2026-10-16", "expense-variable", "Vidrio templado lote", 38000, "v-personales", "v.personales.otros", source_id="cta-efectivo")

    # Reembolso de repuesto danado
    add("2026-10-27", "income-variable", "Reembolso Repuestos El Norte", 41000, "", "", source_id="cta-efectivo")

    # Mantenimiento moto
    add("2026-08-29", "expense-variable", "Cambio de aceite moto", 42000, "v-transporte", "v.transporte.mantenimiento", source_id="cta-efectivo")
    add("2026-11-14", "expense-variable", "Cambio de aceite moto", 45000, "v-transporte", "v.transporte.mantenimiento", source_id="cta-efectivo")

    # Gastos del domingo 2026-11-22 (hoy) para diferenciar semana domingo vs lunes y ultimo gasto claro
    add("2026-11-22", "expense-variable", "Almuerzo domingo centro", 24500, "v-entretenimiento", "v.entretenimiento.restaurantes", source_id="cta-efectivo")
    add("2026-11-22", "expense-variable", "Cafe y nacatamal domingo", 13500, "v-hormiga", "v.hormiga.cafe", source_id="cta-efectivo")

    raw_sorted = sorted(enumerate(raw), key=lambda pair: (pair[1][0], pair[0]))

    months = {}
    for n, (_, item) in enumerate(raw_sorted, start=1):
        fecha, kind, concept, minor, moneda, cat, sub, source_id, extra = item
        months.setdefault(fecha[:7], {"lines": []})
        months[fecha[:7]]["lines"].append(
            linea(n, fecha, kind, concept, minor, moneda, cat, sub, source_id=source_id, **extra)
        )

    libro["months"] = months
    total = sum(len(b["lines"]) for b in months.values())
    if total < 250:
        raise SystemExit(f"M6 tiene solo {total} movimientos")

    mundo = {
        "id": "M6",
        "hoy": HOY,
        "vista": "NIO",
        "display": "NIO",
        "tasa": RATE_E4,
        "oficio": "trabajador de finca cafetalera cerca de Matagalpa y reparador de celulares los fines de semana",
        "retrato": "Joven que trabaja en Finca El Mirador cerca de Matagalpa con pago semanal que sube fuerte en cosecha desde octubre, y repara celulares los domingos. Alquila cuarto donde su tia Carmen, paga moto al credito en MotoCentro Matagalpa, le debe a su amigo Danilo Mairena y le deben Carlos Zeledon (por reparacion) y Wendy Arauz. Nunca ha tenido tarjetas.",
        "cuentas": [
            {"id": "cta-banco", "nombre": "Banco Matagalpa", "moneda": "NIO", "saldo": 945000},
            {"id": "cta-efectivo", "nombre": "Efectivo Bolsillo", "moneda": "NIO", "saldo": 318000},
            {"id": "cta-ahorro", "nombre": "Ahorro Finca", "moneda": "NIO", "saldo": 485000},
        ],
        "tarjetas": [],
        "prestamos": [
            {"id": "loan-moto", "nombre": "MotoCentro Matagalpa", "monto": 4800000, "moneda": "NIO", "cuotas_pagadas": 5, "pagado": 1600000, "pendiente": 3200000},
            {"id": "loan-amigo", "nombre": "Danilo Mairena", "monto": 650000, "moneda": "NIO", "cuotas_pagadas": 2, "pagado": 250000, "pendiente": 400000},
        ],
        "me_deben": [
            {"id": "lent-carlos", "persona": "Carlos Zeledon", "monto": 220000, "moneda": "NIO", "motivo": "reparacion de pantalla"},
            {"id": "lent-wendy", "persona": "Wendy Arauz", "monto": 140000, "moneda": "NIO", "motivo": "prestamo corto"},
        ],
        "movimientos": total,
    }
    return mundo, libro


def main():
    mundo, libro = construir()
    (HERE / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (HERE / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("M6 generado:", mundo["movimientos"], "movimientos")


if __name__ == "__main__":
    main()
