#!/usr/bin/env python3
"""Mundo M1: la vida de una enfermera inventada. No arma textos de turnos."""
from __future__ import annotations

import json
from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = json.loads((ROOT / "arnes" / "libro-base.json").read_text(encoding="utf-8"))
HOY = "2026-11-18"


def linea(n, fecha, kind, concept, minor, moneda, cat="", sub="", **extra):
    row = {
        "id": f"m1-{n:04d}", "seriesId": f"m1-{n:04d}", "monthKey": fecha[:7], "kind": kind,
        "concept": concept, "amountMinor": minor, "currency": moneda, "active": True, "note": "",
        "categoryId": cat, "subId": sub, "recurring": False, "storeId": "", "providerId": "",
        "productCode": "", "productUrl": "", "cadence": "", "nextDue": "", "aprBps": 0,
        "balanceMinor": None, "balanceCurrency": moneda, "icon": "", "history": [], "bookedOn": fecha,
    }
    row.update(extra)
    return row


def tarjeta(id_, name, saldo, minimo, due, apr, last4):
    return {
        "id": id_, "name": name, "issuer": "Banco del Turno", "mark": "", "color": "#345",
        "art": "plain", "network": "visa", "last4": last4, "currency": "NIO",
        "limitMinor": 800000, "dueDay": due, "aprBps": apr, "autopay": False, "rewards": "",
        "snaps": [{"on": "2026-11-01", "at": "2026-11-01T12:00:00.000Z", "balanceMinor": saldo,
                   "minMinor": minimo, "limitMinor": 800000, "aprBps": apr, "src": "manual"}],
    }


def construir():
    libro = deepcopy(BASE)
    libro["settings"].update({
        "lang": "es", "display": "NIO", "rateE4": 366243, "rateSource": "BCN",
        "rateAsOf": HOY, "mode": "completo",
    })
    libro["updatedAt"] = f"{HOY}T12:00:00.000Z"
    libro["structure"]["catalog"] = [
        {"id": "cta-turno", "nameKey": "", "customName": "Caja Turno", "icon": "Wallet", "hidden": False, "order": 50, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-guardia", "nameKey": "", "customName": "Ahorro Guardia", "icon": "Wallet", "hidden": False, "order": 51, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-dolar", "nameKey": "", "customName": "Cuenta Dolar", "icon": "Wallet", "hidden": False, "order": 52, "kind": "acct", "urlTemplate": ""},
    ]
    for cat in libro["structure"]["categories"]:
        if cat["id"] == "f-alimentos":
            cat["capMinor"] = 900000
            cat["capCurrency"] = "NIO"
    libro["imports"] = {"sources": [
        {"id": "cta-turno", "bank": "Caja Turno", "kind": "checking", "rates": {}, "mine": True},
        {"id": "cta-guardia", "bank": "Ahorro Guardia", "kind": "savings", "rates": {}, "mine": True},
        {"id": "cta-dolar", "bank": "Cuenta Dolar", "kind": "checking", "rates": {}, "mine": True},
    ], "rules": [], "maps": {}}
    libro["accountSnaps"] = {
        "cta-turno": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 1245000, "currency": "NIO", "src": "manual"}],
        "cta-guardia": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 860000, "currency": "NIO", "src": "manual"}],
        "cta-dolar": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 245000, "currency": "USD", "src": "manual"}],
    }
    libro["cards"] = [
        tarjeta("card-turno", "Visa Turno", 3840000, 180000, 8, 2600, "6101"),
        tarjeta("card-guardia", "Visa Guardia", 2175000, 140000, 14, 3400, "6102"),
        tarjeta("card-noche", "Visa Noche", 938000, 80000, 22, 1900, "6103"),
    ]
    libro["cardsOff"] = ["chase", "wellsfargo", "paypal"]
    libro["loans"] = [{
        "id": "loan-guardia", "lender": "Prestamo Guardia", "who": "entity", "kind": "plain",
        "amountMinor": 1800000, "currency": "NIO", "aprBps": 0, "takenOn": "2026-06-10",
        "dueDay": 10, "book": "fixed", "note": "",
    }]
    libro["lent"] = [{
        "id": "lent-celia", "person": "Celia Rivas", "kind": "plain", "amountMinor": 250000,
        "currency": "NIO", "aprBps": 0, "startedOn": "2026-09-02", "dueOn": "2026-12-02", "note": "",
    }]
    libro["people"] = [{"id": "pe-celia", "name": "Celia Rivas", "birthday": "1988-04-12", "dates": [], "note": ""}]
    libro["remitPeople"] = []

    months = {}
    n = 0
    def add(fecha, kind, concept, minor, cat="", sub="", moneda="NIO", **extra):
        nonlocal n
        n += 1
        months.setdefault(fecha[:7], {"lines": []})
        months[fecha[:7]]["lines"].append(linea(n, fecha, kind, concept, minor, moneda, cat, sub, sourceId="cta-turno", **extra))

    # julio a noviembre, hasta el 18
    dia = date(2026, 7, 1)
    fin = date(2026, 11, 18)
    while dia <= fin:
        f = dia.isoformat()
        mes = dia.month
        # quincena
        if dia.day in (15, 30) or (dia.day == 28 and mes == 2):
            add(f, "income-fixed", "Quincena del hospital", 1850000, "", "")
        # renta, luz, agua, internet, escuela: un día fijo
        if dia.day == 2:
            add(f, "expense-fixed", "Renta del apartamento", 750000, "f-casa", "f.casa.renta")
        if dia.day == 6:
            add(f, "expense-fixed", "Luz del apartamento", 98000 + mes * 4300, "f-casa", "f.casa.servicios")
        if dia.day == 7:
            add(f, "expense-fixed", "Agua del apartamento", 21000 + mes * 1900, "f-casa", "f.casa.servicios")
        if dia.day == 9:
            add(f, "expense-fixed", "Internet de la casa", 95000, "f-casa", "f.casa.celular")
        if dia.day == 11:
            add(f, "expense-variable", "Escuela de la niña", 320000, "f-familia", "f.familia.colegiaturas")
        if dia.day == 10:
            add(f, "expense-variable", "Cuota Prestamo Guardia", 120000, "f-creditos", "", loanId="loan-guardia")
        if dia.day == 12:
            add(f, "expense-variable", "Apartado Guardia", 80000, "f-ahorro", "", fund="aparte")
        # supermercado los sábados
        if dia.weekday() == 5:
            add(f, "expense-variable", "Super La Colonia", 140000 + mes * 9000 + dia.day * 700, "f-alimentos", "f.alimentos.despensa")
        # pulpería martes
        if dia.weekday() == 1:
            add(f, "expense-variable", "Pulperia doña Chepita", 12000 + mes * 800 + dia.day * 150, "f-alimentos", "")
        # buses lunes a viernes
        if dia.weekday() < 5:
            add(f, "expense-variable", "Bus de la ruta 110", 2200 + mes * 150, "f-transporte", "f.transporte.publico")
        # gasolina un jueves sí y otro no
        if dia.weekday() == 3 and dia.day % 2 == 0:
            add(f, "expense-variable", "Gasolina Puma", 68000 + mes * 4100 + dia.day * 200, "f-transporte", "f.transporte.gasolina")
        # farmacia el 20, salvo octubre: mes sin farmacia
        if dia.day == 20 and mes != 10 and dia <= fin:
            add(f, "expense-variable", "Farmacia Saba", 28000 + mes * 2700, "v-personales", "v.personales.salud")
        # comida fuera los viernes
        if dia.weekday() == 4:
            add(f, "expense-variable", "Comida fuera Tip Top", 31000 + mes * 2300, "v-entretenimiento", "v.entretenimiento.restaurantes")
        # café de la guardia, para pasar de 250 movimientos
        if dia.weekday() == 2:
            add(f, "expense-variable", "Cafe de la guardia", 6000 + mes * 400, "v-hormiga", "v.hormiga.cafe")
        dia += timedelta(days=1)

    # hechos pedidos, con fecha dentro del rango
    add("2026-08-16", "expense-variable", "Ropa en el mercado oriental", 145000, "v-personales", "v.personales.ropa")
    add("2026-09-05", "expense-variable", "Regalo de cumpleaños", 90000, "v-hormiga", "")
    add("2026-09-05", "expense-variable", "Regalo de cumpleaños", 90000, "v-hormiga", "")  # mismo monto, mismo día
    add("2026-10-14", "income-variable", "Reembolso de la farmacia", 12000, "", "")
    add("2026-11-04", "expense-variable", "Envio a mi mama", 60000, "f-remesas", "f-remesas.envios")
    add("2026-11-08", "expense-variable", "Super La Colonia express", 64000, "f-alimentos", "")  # se parece a Super La Colonia
    add("2026-11-09", "expense-variable", "Audifonos en dolares", 4500, "v-hormiga", "", moneda="USD")
    add("2026-11-18", "expense-variable", "Farmacia del turno", 18000, "v-personales", "v.personales.salud")
    add("2026-07-22", "expense-variable", "Consulta dental", 70000, "v-personales", "v.personales.salud")
    add("2026-10-03", "expense-variable", "Jabon y pasta", 22000, "f-alimentos", "f.alimentos.higiene")
    add("2026-11-02", "expense-variable", "Corte de pelo", 25000, "v-personales", "v.personales.belleza")

    libro["months"] = months
    total = sum(len(b["lines"]) for b in months.values())
    if total < 250:
        raise SystemExit(f"M1 tiene solo {total} movimientos")
    mundo = {
        "id": "M1", "quien": "enfermera de turno", "hoy": HOY, "display": "NIO",
        "cuentas": [
            {"id": "cta-turno", "nombre": "Caja Turno", "moneda": "NIO", "saldo": 1245000},
            {"id": "cta-guardia", "nombre": "Ahorro Guardia", "moneda": "NIO", "saldo": 860000},
            {"id": "cta-dolar", "nombre": "Cuenta Dolar", "moneda": "USD", "saldo": 245000},
        ],
        "tarjetas": [
            {"id": "card-turno", "nombre": "Visa Turno", "saldo": 3840000, "minimo": 180000, "aprBps": 2600},
            {"id": "card-guardia", "nombre": "Visa Guardia", "saldo": 2175000, "minimo": 140000, "aprBps": 3400},
            {"id": "card-noche", "nombre": "Visa Noche", "saldo": 938000, "minimo": 80000, "aprBps": 1900},
        ],
        "movimientos": total,
    }
    return mundo, libro


def main():
    mundo, libro = construir()
    dest = ROOT / "libros" / "M1"
    dest.mkdir(parents=True, exist_ok=True)
    (dest / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1), encoding="utf-8")
    (dest / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "mundos").mkdir(exist_ok=True)
    (ROOT / "mundos" / "M1.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1), encoding="utf-8")
    print("movimientos", mundo["movimientos"])


if __name__ == "__main__":
    main()
