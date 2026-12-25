#!/usr/bin/env python3
"""Mundos M2-M6. Cada uno tiene su oficio, montos y monedas. No arma textos."""
from __future__ import annotations
import json
from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = json.loads((ROOT / "arnes" / "libro-base.json").read_text(encoding="utf-8"))
HOY = "2026-11-18"

SPECS = {
    "M2": {"display": "USD", "lang": "es", "cuentas": [("cta-masa", "Caja Masa", "USD", 310000), ("cta-peso", "Caja Peso", "NIO", 540000)],
           "cards": [("card-masa", "Visa Masa", "USD", 180000, 15000, 3100), ("card-lena", "Visa Lena", "USD", 92000, 8000, 2200), ("card-horno", "Visa Horno", "NIO", 640000, 50000, 1800)],
           "pago": ("Quincena del horno", 92000, "USD"), "renta": ("Renta del local", 48000, "USD")},
    "M3": {"display": "NIO", "lang": "es", "cuentas": [("cta-ruta", "Caja Ruta", "NIO", 2100000)],
           "cards": [("card-ruta", "Visa Ruta", "NIO", 1560000, 90000, 2900), ("card-diesel", "Visa Diesel", "NIO", 870000, 60000, 2500), ("card-llanta", "Visa Llanta", "NIO", 410000, 30000, 1700)],
           "pago": ("Pago de carreras", 640000, "NIO"), "renta": ("Renta del cuarto", 420000, "NIO")},
    "M4": {"display": "NIO", "lang": "es", "cuentas": [("cta-aula", "Caja Aula", "NIO", 1680000), ("cta-libro", "Ahorro Libro", "NIO", 430000)],
           "cards": [("card-aula", "Visa Aula", "NIO", 990000, 70000, 2700), ("card-tiza", "Visa Tiza", "NIO", 520000, 40000, 2100), ("card-patio", "Visa Patio", "NIO", 275000, 25000, 1600)],
           "pago": ("Sueldo de maestra", 1450000, "NIO"), "renta": ("Renta de la casa", 680000, "NIO")},
    "M5": {"display": "USD", "lang": "en", "cuentas": [("cta-shop", "Shop Cash", "USD", 275000), ("cta-cord", "Caja Cordoba", "NIO", 380000)],
           "cards": [("card-shop", "Shop Visa", "USD", 134000, 12000, 2400)],
           "pago": ("Shop sales", 188000, "USD"), "renta": ("Shop rent", 62000, "USD")},
    "M6": {"display": "NIO", "lang": "es", "cuentas": [("cta-casa", "Caja Casa", "NIO", 1920000), ("cta-sobre", "Sobre Escuela", "NIO", 260000)],
           "cards": [],
           "pago": ("Sueldo de la casa", 1620000, "NIO"), "renta": ("Renta", 710000, "NIO")},
}


def linea(mid, n, fecha, kind, concept, minor, moneda, cat="", sub="", **extra):
    row = {"id": f"{mid.lower()}-{n:04d}", "seriesId": f"{mid.lower()}-{n:04d}", "monthKey": fecha[:7], "kind": kind,
           "concept": concept, "amountMinor": minor, "currency": moneda, "active": True, "note": "", "categoryId": cat, "subId": sub,
           "recurring": False, "storeId": "", "providerId": "", "productCode": "", "productUrl": "", "cadence": "", "nextDue": "",
           "aprBps": 0, "balanceMinor": None, "balanceCurrency": moneda, "icon": "", "history": [], "bookedOn": fecha}
    row.update(extra)
    return row


def mes_extra(mid):
    return {"M2": 3, "M3": 11, "M4": 17, "M5": 5, "M6": 23}[mid]


def construir(mid):
    sp = SPECS[mid]
    libro = deepcopy(BASE)
    libro["settings"].update({"lang": sp["lang"], "display": sp["display"], "rateE4": 366243, "rateAsOf": HOY, "mode": "completo"})
    libro["updatedAt"] = HOY + "T12:00:00.000Z"
    libro["structure"]["catalog"] = [{"id": c[0], "nameKey": "", "customName": c[1], "icon": "Wallet", "hidden": False, "order": 50+i, "kind": "acct", "urlTemplate": ""} for i, c in enumerate(sp["cuentas"])]
    libro["imports"] = {"sources": [{"id": c[0], "bank": c[1], "kind": "checking", "rates": {}, "mine": True} for c in sp["cuentas"]], "rules": [], "maps": {}}
    libro["accountSnaps"] = {c[0]: [{"on": HOY, "at": HOY+"T12:00:00.000Z", "balanceMinor": c[3], "currency": c[2], "src": "manual"}] for c in sp["cuentas"]}
    libro["cards"] = [{"id": c[0], "name": c[1], "issuer": "Banco", "mark": "", "color": "#333", "art": "plain", "network": "visa", "last4": "1000",
                       "currency": c[2], "limitMinor": c[3]*2, "dueDay": 10, "aprBps": c[5], "autopay": False, "rewards": "",
                       "snaps": [{"on": "2026-11-01", "at": "2026-11-01T12:00:00.000Z", "balanceMinor": c[3], "minMinor": c[4], "aprBps": c[5], "src": "manual"}]} for c in sp["cards"]]
    libro["cardsOff"] = ["chase", "wellsfargo", "paypal"]
    libro["loans"] = []
    libro["lent"] = []
    libro["people"] = []
    libro["remitPeople"] = []
    months = {}
    n = 0
    cuenta = sp["cuentas"][0][0]
    def add(fecha, kind, concept, minor, moneda, cat="", sub=""):
        nonlocal n
        n += 1
        months.setdefault(fecha[:7], {"lines": []})
        months[fecha[:7]]["lines"].append(linea(mid, n, fecha, kind, concept, minor, moneda, cat, sub, sourceId=cuenta))
    dia = date(2026, 7, 1)
    fin = date(2026, 11, 18)
    mon = sp["pago"][2]
    while dia <= fin:
        f = dia.isoformat(); mes = dia.month
        if dia.day in (15, 30):
            add(f, "income-fixed", sp["pago"][0], sp["pago"][1] + mes * 100, mon)
        if dia.day == 3:
            add(f, "expense-fixed", sp["renta"][0], sp["renta"][1], sp["renta"][2], "f-casa", "f.casa.renta")
        if dia.day == 8:
            add(f, "expense-variable", "Luz", 4000 + mes * 370, mon, "f-casa", "f.casa.servicios")
        if dia.weekday() == 5:
            add(f, "expense-variable", "Mercado", 8000 + mes * 410 + dia.day * 30, mon, "f-alimentos", "f.alimentos.despensa")
        if dia.weekday() < 5:
            add(f, "expense-variable", "Pasaje", 150 + mes * 12, mon, "f-transporte", "f.transporte.publico")
        if dia.weekday() == 2:
            add(f, "expense-variable", "Cafe", 200 + mes * 15, mon, "v-hormiga", "v.hormiga.cafe")
        if dia.weekday() == 4:
            add(f, "expense-variable", "Comida fuera", 900 + mes * 40, mon, "v-entretenimiento", "v.entretenimiento.restaurantes")
        if dia.day == 19 and mes != 10:
            add(f, "expense-variable", "Farmacia", 700 + mes * 55, mon, "v-personales", "v.personales.salud")
        if dia.weekday() == 0:
            add(f, "expense-variable", "Pulperia", 300 + mes * 20, mon, "f-alimentos", "")
        if dia.weekday() == 3:
            add(f, "expense-variable", "Bus extra", 180 + mes * 8, mon, "f-transporte", "f.transporte.publico")
        if dia.weekday() == 6:
            add(f, "expense-variable", "Pan del domingo", 220 + mes * 11, mon, "f-alimentos", "")
        dia += timedelta(days=1)
    add("2026-10-09", "expense-variable", "Compra en la otra moneda", 2500, "NIO" if mon == "USD" else "USD", "v-hormiga", "")
    add("2026-09-04", "expense-variable", "Regalo", 3000, mon, "v-hormiga", "")
    add("2026-09-04", "expense-variable", "Regalo", 3000, mon, "v-hormiga", "")
    add("2026-11-18", "expense-variable", "Farmacia de hoy", 1800 + SPECS[mid]["pago"][1] % 7, mon, "v-personales", "v.personales.salud")
    add("2026-08-21", "expense-variable", "Corte de pelo", 900 + mes_extra(mid), mon, "v-personales", "v.personales.belleza")
    add("2026-10-02", "income-variable", "Reembolso", 400 + mes_extra(mid), mon)
    libro["months"] = months
    total = sum(len(b["lines"]) for b in months.values())
    if total < 250:
        raise SystemExit(f"{mid} tiene {total}")
    mundo = {"id": mid, "hoy": HOY, "display": sp["display"], "movimientos": total,
             "cuentas": [{"id": c[0], "nombre": c[1], "moneda": c[2], "saldo": c[3]} for c in sp["cuentas"]],
             "tarjetas": [{"id": c[0], "nombre": c[1], "moneda": c[2], "saldo": c[3]} for c in sp["cards"]]}
    return mundo, libro


def main():
    for mid in SPECS:
        mundo, libro = construir(mid)
        dest = ROOT / "libros" / mid
        dest.mkdir(parents=True, exist_ok=True)
        (dest / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1), encoding="utf-8")
        (dest / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1), encoding="utf-8")
        print(mid, mundo["movimientos"])

if __name__ == "__main__":
    main()
