#!/usr/bin/env python3
"""Construye el libro y el resumen del mundo M4: maestra de primaria en Leon."""
from __future__ import annotations

import json
from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = json.loads((HERE.parents[1] / "arnes" / "libro-base.json").read_text(encoding="utf-8"))
HOY = "2026-11-24"
RATE_E4 = 366243  # 36.6243 NIO por USD


def linea(n, fecha, kind, concept, minor, moneda, cat="", sub="", source_id="cta-planilla", **extra):
    row = {
        "id": f"m4-{n:04d}",
        "seriesId": f"m4-{n:04d}",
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


def tarjeta(id_, name, issuer, saldo, minimo, limite, due, apr, last4, network="visa"):
    return {
        "id": id_,
        "name": name,
        "issuer": issuer,
        "mark": "",
        "color": "#456",
        "art": "plain",
        "network": network,
        "last4": last4,
        "currency": "NIO",
        "limitMinor": limite,
        "dueDay": due,
        "aprBps": apr,
        "autopay": False,
        "rewards": "",
        "snaps": [{
            "on": "2026-11-01",
            "at": "2026-11-01T12:00:00.000Z",
            "balanceMinor": saldo,
            "minMinor": minimo,
            "limitMinor": limite,
            "aprBps": apr,
            "src": "manual",
        }],
    }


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
        {"id": "cta-planilla", "nameKey": "", "customName": "Cuenta Planilla", "icon": "Wallet", "hidden": False, "order": 50, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-clases", "nameKey": "", "customName": "Efectivo Clases", "icon": "Wallet", "hidden": False, "order": 51, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-tanda", "nameKey": "", "customName": "Cooperativa Sutiaba", "icon": "Wallet", "hidden": False, "order": 52, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-sobre", "nameKey": "", "customName": "Sobre Dolares", "icon": "Wallet", "hidden": False, "order": 53, "kind": "acct", "urlTemplate": ""},
    ]
    for cat in libro["structure"]["categories"]:
        if cat["id"] == "f-alimentos":
            cat["capMinor"] = 850000
            cat["capCurrency"] = "NIO"

    libro["imports"] = {
        "sources": [
            {"id": "cta-planilla", "bank": "Cuenta Planilla", "kind": "checking", "rates": {}, "mine": True},
            {"id": "cta-clases", "bank": "Efectivo Clases", "kind": "checking", "rates": {}, "mine": True},
            {"id": "cta-tanda", "bank": "Cooperativa Sutiaba", "kind": "savings", "rates": {}, "mine": True},
            {"id": "cta-sobre", "bank": "Sobre Dolares", "kind": "checking", "rates": {}, "mine": True},
        ],
        "rules": [],
        "maps": {},
    }

    libro["accountSnaps"] = {
        "cta-planilla": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 1184000, "currency": "NIO", "src": "manual"}],
        "cta-clases": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 542000, "currency": "NIO", "src": "manual"}],
        "cta-tanda": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 1650000, "currency": "NIO", "src": "manual"}],
        "cta-sobre": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 135000, "currency": "USD", "src": "manual"}],
    }

    libro["cards"] = [
        tarjeta("card-catedral", "Visa Catedral", "Banco del Occidente", 2840000, 145000, 4500000, 5, 2850, "4418", "visa"),
        tarjeta("card-portal", "Tarjeta El Portal", "Almacenes El Portal", 4620000, 230000, 6000000, 15, 4200, "7721", "mastercard"),
        tarjeta("card-sanjuan", "CrediTienda San Juan", "Tienda San Juan", 645000, 42000, 1500000, 26, 2100, "1904", "visa"),
    ]
    libro["cardsOff"] = ["chase", "wellsfargo", "paypal"]

    libro["loans"] = [{
        "id": "loan-primo",
        "lender": "Primo Ernesto",
        "who": "person",
        "kind": "plain",
        "amountMinor": 1500000,
        "currency": "NIO",
        "aprBps": 0,
        "takenOn": "2026-06-15",
        "dueDay": 20,
        "book": "fixed",
        "note": "Prestamo para reparar el techo",
    }]
    libro["lent"] = [{
        "id": "lent-vecina",
        "person": "Marisol Blandon",
        "kind": "plain",
        "amountMinor": 320000,
        "currency": "NIO",
        "aprBps": 0,
        "startedOn": "2026-09-18",
        "dueOn": "2026-12-15",
        "note": "Prestamo a la vecina Marisol",
    }]
    libro["people"] = [
        {"id": "pe-marisol", "name": "Marisol Blandon", "birthday": "1984-05-19", "dates": [], "note": "Vecina de la cuadra"},
        {"id": "pe-ernesto", "name": "Ernesto Salinas", "birthday": "1979-11-03", "dates": [], "note": "Primo"},
        {"id": "pe-mama", "name": "Socorro Medina", "birthday": "1957-03-14", "dates": [], "note": "Mama"},
    ]
    libro["remitPeople"] = []

    raw = []

    def add(fecha, kind, concept, minor, cat="", sub="", moneda="NIO", source_id="cta-planilla", **extra):
        raw.append((fecha, kind, concept, minor, moneda, cat, sub, source_id, extra))

    # Salario mensual (un salario al mes, dia 20)
    salarios = {7: 1680000, 8: 1680000, 9: 1715000, 10: 1680000, 11: 1705000}
    luz_mes = {7: 118500, 8: 134000, 9: 129500, 10: 148000, 11: 123500}
    agua_mes = {7: 25500, 8: 27000, 9: 29500, 10: 26000, 11: 31000}
    recarga_mes = {7: 26000, 8: 31000, 9: 28000, 10: 34000, 11: 29000}
    tanda_mes = {7: 150000, 8: 150000, 9: 150000, 10: 180000, 11: 180000}
    farmacia_base = {7: 128000, 8: 146500, 9: 132000, 10: 164000, 11: 141000}

    dia = date(2026, 7, 1)
    fin = date(2026, 11, 24)
    while dia <= fin:
        f = dia.isoformat()
        m = dia.month
        d = dia.day
        wd = dia.weekday()  # 0=lun ... 6=dom

        # Ingresos: salario mensual
        if d == 20:
            add(f, "income-fixed", "Salario Escuela San Sebastian", salarios[m], "", "", source_id="cta-planilla")

        # Clases particulares por las tardes (varias familias, montos desiguales)
        if d in (5, 19):
            add(f, "income-variable", "Clases familia Chavarria", 95000 + (m * 4500) + (d * 300), "", "", source_id="cta-clases")
        if d in (12, 26) and dia <= fin:
            add(f, "income-variable", "Clases familia Morales", 112000 + ((m % 3) * 11500) + (d * 200), "", "", source_id="cta-clases")
        if d == 15:
            add(f, "income-variable", "Clases familia Zeledon", 88000 + (m * 5200), "", "", source_id="cta-clases")
        if d == 23:
            add(f, "income-variable", "Clases familia Castellon", 79000 + ((m * 3700) % 19000), "", "", source_id="cta-clases")

        # Servicios de la casa
        if d == 6:
            add(f, "expense-fixed", "Luz Dissnorte", luz_mes[m], "f-casa", "f.casa.servicios", source_id="cta-planilla")
        if d == 8:
            add(f, "expense-fixed", "Agua Enacal", agua_mes[m], "f-casa", "f.casa.agua", source_id="cta-planilla")
        if d == 10:
            add(f, "expense-fixed", "Internet Claro hogar", 115000, "f-casa", "f.casa.internet", source_id="cta-planilla")
        if d == 14:
            add(f, "expense-variable", "Recarga celular", recarga_mes[m], "f-casa", "f.casa.celular", source_id="cta-clases")

        # Cuota prestamo primo Ernesto (dia 20)
        if d == 20:
            add(f, "expense-variable", "Cuota primo Ernesto", 150000, "f-creditos", "f.creditos.personal", source_id="cta-planilla", loanId="loan-primo")

        # Aporte mensual cooperativa / tanda (dia 22)
        if d == 22:
            add(f, "expense-variable", "Aporte cooperativa Sutiaba", tanda_mes[m], "f-ahorro", "f.ahorro.meta", source_id="cta-planilla", fund="aparte")

        # Medicinas de la mama (dia 4 y refuerzo el 18 en meses pares o noviembre)
        if d == 4:
            add(f, "expense-variable", "Farmacia Santa Lucia", farmacia_base[m], "v-personales", "v.personales.salud", source_id="cta-planilla")
        if d == 18 and m in (8, 10, 11):
            add(f, "expense-variable", "Farmacia Santa Lucia", 42000 + m * 3100, "v-personales", "v.personales.salud", source_id="cta-clases")

        # Materiales escolares (dias 3 y 16)
        if d == 3:
            add(f, "expense-variable", "Libreria El Estudiante", 34000 + (m * 4300) + ((m % 2) * 8500), "v-familia", "v.familia.libros", source_id="cta-clases")
        if d == 16:
            add(f, "expense-variable", "Libreria El Estudiante", 28500 + (m * 3900), "v-familia", "v.familia.libros", source_id="cta-clases")

        # Mercado los sabados
        if wd == 5:
            add(f, "expense-variable", "Mercado La Estacion", 124000 + (m * 6700) + ((d * 1100) % 29000), "f-alimentos", "f.alimentos.despensa", source_id="cta-planilla")

        # Pulperia martes y jueves
        if wd in (1, 3):
            add(f, "expense-variable", "Pulperia donde dona Rosa", 14500 + ((m * 1700 + d * 850) % 16500), "f-alimentos", "f.alimentos.despensa", source_id="cta-clases")

        # Bus urbano lunes, martes, jueves y viernes
        if wd in (0, 1, 3, 4):
            add(f, "expense-variable", "Bus urbano Leon", 2000 + ((m * 350 + d * 150) % 1950), "f-transporte", "f.transporte.publico", source_id="cta-clases")

        # Mototaxi miercoles y sabados
        if wd in (2, 5):
            add(f, "expense-variable", "Mototaxi del barrio", 5500 + ((m * 600 + d * 450) % 3500), "v-transporte", "v.transporte.taxi", source_id="cta-clases")

        # Panaderia los miercoles
        if wd == 2:
            add(f, "expense-variable", "Panaderia San Felipe", 8000 + ((m * 700 + d * 350) % 5500), "v-hormiga", "v.hormiga.dulces", source_id="cta-clases")

        # Fritanga los viernes — EXCEPTO AGOSTO (categoria v-entretenimiento sin gasto en agosto)
        if wd == 4 and m != 8:
            add(f, "expense-variable", "Fritanga La Esquina", 24500 + ((m * 2100 + d * 600) % 15500), "v-entretenimiento", "v.entretenimiento.restaurantes", source_id="cta-clases")

        dia += timedelta(days=1)

    # Hechos puntuales pedidos y detalles realistas
    # Gas bimestral
    add("2026-07-17", "expense-variable", "Gas Tropigas", 48500, "f-casa", "f.casa.gas", source_id="cta-clases")
    add("2026-09-17", "expense-variable", "Gas Tropigas", 49500, "f-casa", "f.casa.gas", source_id="cta-clases")
    add("2026-11-17", "expense-variable", "Gas Tropigas", 51000, "f-casa", "f.casa.gas", source_id="cta-clases")

    # Laboratorio de la mama
    add("2026-08-11", "expense-variable", "Laboratorio San Lucas", 86000, "v-personales", "v.personales.salud", source_id="cta-planilla")
    add("2026-10-13", "expense-variable", "Laboratorio San Lucas", 92000, "v-personales", "v.personales.salud", source_id="cta-planilla")

    # Reparacion de la casa en agosto (v-casa)
    add("2026-08-14", "expense-variable", "Plomero fuga cocina", 135000, "v-casa", "v.casa.reparaciones", source_id="cta-planilla")

    # Ropa y calzado (sin gasto en septiembre)
    add("2026-07-25", "expense-variable", "Zapatos para la escuela", 118000, "v-personales", "v.personales.ropa", source_id="cta-planilla")
    add("2026-08-29", "expense-variable", "Blusas de trabajo", 74000, "v-personales", "v.personales.ropa", source_id="cta-planilla")
    add("2026-10-24", "expense-variable", "Sandalias para mi mama", 68000, "v-personales", "v.personales.ropa", source_id="cta-clases")
    add("2026-11-14", "expense-variable", "Falda escolar docente", 59000, "v-personales", "v.personales.ropa", source_id="cta-clases")

    # Salon de belleza
    add("2026-07-18", "expense-variable", "Corte de cabello", 24000, "v-personales", "v.personales.belleza", source_id="cta-clases")
    add("2026-09-19", "expense-variable", "Corte de cabello", 26000, "v-personales", "v.personales.belleza", source_id="cta-clases")
    add("2026-11-07", "expense-variable", "Corte de cabello", 27500, "v-personales", "v.personales.belleza", source_id="cta-clases")

    # Dos gastos iguales el mismo dia (8 de octubre, C$450 cada uno)
    add("2026-10-08", "expense-variable", "Cuadernos para tutoria", 45000, "v-familia", "v.familia.libros", source_id="cta-clases")
    add("2026-10-08", "expense-variable", "Cuadernos para tutoria", 45000, "v-familia", "v.familia.libros", source_id="cta-clases")

    # Conceptos parecidos
    add("2026-10-19", "expense-variable", "Papeleria El Estudiante", 21500, "v-familia", "v.familia.libros", source_id="cta-clases")
    add("2026-11-14", "expense-variable", "Papeleria El Estudiante", 19000, "v-familia", "v.familia.libros", source_id="cta-clases")
    add("2026-11-11", "expense-variable", "Farmacia Santa Lucia express", 43000, "v-personales", "v.personales.salud", source_id="cta-clases")

    # Reembolso
    add("2026-10-23", "income-variable", "Reembolso Libreria El Estudiante", 32000, "", "", source_id="cta-clases")

    # Gasto en dolares desde el sobre
    add("2026-11-06", "expense-variable", "Libro de pedagogia en dolares", 2850, "v-familia", "v.familia.libros", moneda="USD", source_id="cta-sobre")

    # Gasto de domingo 22 de noviembre para que la semana domingo vs lunes difiera
    add("2026-11-22", "expense-variable", "Almuerzo dominical con mi mama", 34000, "v-entretenimiento", "v.entretenimiento.restaurantes", source_id="cta-clases")

    # Ultimo gasto anotado el propio dia hoy (2026-11-24) para que "borra el ultimo gasto" sea inequivoco
    add("2026-11-24", "expense-variable", "Cafe y rosquillas de la tarde", 11500, "v-hormiga", "v.hormiga.cafe", source_id="cta-clases")

    # Ordenar cronologicamente preservando orden de insercion en igual fecha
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
        raise SystemExit(f"M4 tiene solo {total} movimientos")

    mundo = {
        "id": "M4",
        "hoy": HOY,
        "vista": "NIO",
        "display": "NIO",
        "tasa": RATE_E4,
        "oficio": "maestra de primaria en Leon con clases particulares por la tarde",
        "retrato": "Vive con su mama Socorro Medina en Leon. Cobra un salario mensual en la Escuela San Sebastian y da tutorias en efectivo a cuatro familias. Paga las medicinas de su mama, bus y mototaxi, materiales escolares y un aporte mensual a la Cooperativa Sutiaba. Tiene tres tarjetas en cordobas con deuda total de C$81,050 y un sobre en dolares con $1,350.",
        "cuentas": [
            {"id": "cta-planilla", "nombre": "Cuenta Planilla", "moneda": "NIO", "saldo": 1184000},
            {"id": "cta-clases", "nombre": "Efectivo Clases", "moneda": "NIO", "saldo": 542000},
            {"id": "cta-tanda", "nombre": "Cooperativa Sutiaba", "moneda": "NIO", "saldo": 1650000},
            {"id": "cta-sobre", "nombre": "Sobre Dolares", "moneda": "USD", "saldo": 135000},
        ],
        "tarjetas": [
            {"id": "card-catedral", "nombre": "Visa Catedral", "saldo": 2840000, "minimo": 145000, "limite": 4500000, "vence": 5, "aprBps": 2850},
            {"id": "card-portal", "nombre": "Tarjeta El Portal", "saldo": 4620000, "minimo": 230000, "limite": 6000000, "vence": 15, "aprBps": 4200},
            {"id": "card-sanjuan", "nombre": "CrediTienda San Juan", "saldo": 645000, "minimo": 42000, "limite": 1500000, "vence": 26, "aprBps": 2100},
        ],
        "prestamos": [
            {"id": "loan-primo", "nombre": "Primo Ernesto", "monto": 1500000, "moneda": "NIO", "cuotas_pagadas": 5, "pagado": 750000, "pendiente": 750000},
        ],
        "me_deben": [
            {"id": "lent-vecina", "persona": "Marisol Blandon", "monto": 320000, "moneda": "NIO"},
        ],
        "movimientos": total,
    }
    return mundo, libro


def main():
    mundo, libro = construir()
    (HERE / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (HERE / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("M4 generado:", mundo["movimientos"], "movimientos")


if __name__ == "__main__":
    main()
