#!/usr/bin/env python3
"""Mundo M5: estilista inventada que renta una silla en un salon de Houston.
Solo arma el libro y mundo.json. No arma textos de turnos. Escribe solo en esta carpeta.
Las claves escritas a mano viven en claves_m5.py; si existe, se juntan en claves.json."""
from __future__ import annotations

import json
from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = json.loads(Path("/workspace/hilos/arnes/libro-base.json").read_text(encoding="utf-8"))
HOY = "2026-11-20"
TASA = 366243

CUENTAS = [
    {"id": "cta-checking", "nombre": "Chase Checking", "moneda": "USD", "saldo": 142650},
    {"id": "cta-savings", "nombre": "Savings Kids", "moneda": "USD", "saldo": 86000},
    {"id": "cta-cash", "nombre": "Cash Box", "moneda": "USD", "saldo": 41200},
    {"id": "cta-nica", "nombre": "Cuenta Nicaragua", "moneda": "NIO", "saldo": 530000},
]
TARJETAS = [
    # id, nombre, saldo, minimo, vence, apr, limite, last4
    ("card-capital", "Capital One", 248000, 7500, 8, 2899, 400000, "3318"),
    ("card-discover", "Discover", 96500, 3500, 17, 2499, 250000, "7741"),
    ("card-chase", "Chase Freedom", 31500, 2500, 23, 2199, 150000, "5062"),
]


def linea(n, fecha, kind, concept, minor, moneda, cat="", sub="", source="cta-checking", **extra):
    row = {
        "id": f"m5-{n:04d}", "seriesId": f"m5-{n:04d}", "monthKey": fecha[:7], "kind": kind,
        "concept": concept, "amountMinor": minor, "currency": moneda, "active": True, "note": "",
        "categoryId": cat, "subId": sub, "recurring": False, "storeId": "", "providerId": "",
        "productCode": "", "productUrl": "", "cadence": "", "nextDue": "", "aprBps": 0,
        "balanceMinor": None, "balanceCurrency": moneda, "icon": "", "history": [], "bookedOn": fecha,
        "sourceId": source,
    }
    row.update(extra)
    return row


def tarjeta(t):
    id_, name, saldo, minimo, due, apr, lim, last4 = t
    return {
        "id": id_, "name": name, "issuer": name.split()[0], "mark": "", "color": "#3b3b5c",
        "art": "plain", "network": "visa" if "Discover" not in name else "discover", "last4": last4, "currency": "USD",
        "limitMinor": lim, "dueDay": due, "aprBps": apr, "autopay": False, "rewards": "",
        "snaps": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": saldo,
                   "minMinor": minimo, "limitMinor": lim, "aprBps": apr, "src": "manual"}],
    }


M = (7, 8, 9, 10, 11)
# listas por mes, en centavos de dolar; se toman en orden
CASH = {7: [6200, 3800, 9500, 4500, 12000, 5400, 7100, 3300], 8: [8800, 4100, 13500, 5700, 6600, 3900, 10200, 7400],
        9: [4900, 7600, 3100, 11000, 5800, 8400, 4200, 9300], 10: [11500, 5200, 6800, 3700, 14000, 8100, 4600, 9900],
        11: [7300, 12800, 5100, 9200, 4000, 10600, 6400, 8700]}
CARD = {7: [14500, 8200, 21000, 6300, 11800, 9600, 17400, 5500], 8: [16200, 7400, 23500, 10100, 8800, 12900, 6700, 19300],
        9: [9800, 15600, 7100, 22400, 11200, 8300, 18700, 6000], 10: [20100, 9400, 13700, 7800, 25600, 10900, 6500, 17200],
        11: [12300, 18900, 8600, 21700, 7400, 15100, 10200, 16800]}
TIPS = {7: [1800, 3200, 900, 2500, 4100, 1400], 8: [2700, 1100, 3600, 2000, 800, 4400],
        9: [1500, 2900, 700, 3800, 2200, 1200], 10: [3300, 1600, 4700, 1000, 2600, 3900],
        11: [2100, 3500, 1300, 2800, 600, 4200]}
GROC = {7: [8640, 11275, 6890, 14320], 8: [12110, 9450, 13680, 7895, 10430],
        9: [9120, 12840, 7560, 11005], 10: [13470, 8890, 15120, 9875, 11640],
        11: [10260, 13915, 8740]}
GAS = {7: [3215, 3840, 2975], 8: [3560, 4125, 3390, 3780], 9: [3085, 3640, 3915],
       10: [3720, 3345, 4205, 3490], 11: [3860, 3410, 4055]}
PROD = {7: [11240, 8675], 8: [13490, 7920, 10560], 9: [9875, 14230], 10: [12060, 8890, 15340], 11: [11675, 9340]}
DAYCARE = {7: 62000, 8: 62000, 9: 66000, 10: 66000, 11: 66000}


def construir():
    libro = deepcopy(BASE)
    libro["settings"].update({"lang": "en", "display": "USD", "rateE4": TASA, "rateSource": "BCN",
                              "rateAsOf": HOY, "mode": "completo"})
    libro["updatedAt"] = f"{HOY}T12:00:00.000Z"
    libro["structure"]["catalog"] = [
        {"id": c["id"], "nameKey": "", "customName": c["nombre"], "icon": "Wallet", "hidden": False,
         "order": 50 + i, "kind": "acct", "urlTemplate": ""} for i, c in enumerate(CUENTAS)]
    libro["imports"] = {"sources": [
        {"id": c["id"], "bank": c["nombre"], "kind": "savings" if c["id"] == "cta-savings" else "checking",
         "rates": {}, "mine": True} for c in CUENTAS], "rules": [], "maps": {}}
    libro["accountSnaps"] = {c["id"]: [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": c["saldo"],
                                      "currency": c["moneda"], "src": "manual"}] for c in CUENTAS}
    libro["cards"] = [tarjeta(t) for t in TARJETAS]
    libro["cardsOff"] = ["chase", "wellsfargo", "paypal"]
    libro["loans"] = [{"id": "loan-ashley", "lender": "Ashley Furniture", "who": "entity", "kind": "plain",
                       "amountMinor": 144000, "currency": "USD", "aprBps": 0, "takenOn": "2026-07-18",
                       "dueDay": 18, "book": "fixed", "note": ""}]
    libro["lent"] = [{"id": "lent-keisha", "person": "Keisha Brown", "kind": "plain", "amountMinor": 14500,
                      "currency": "USD", "aprBps": 0, "startedOn": "2026-10-10", "dueOn": "2026-12-10", "note": ""}]
    libro["people"] = [{"id": "pe-keisha", "name": "Keisha Brown", "birthday": "", "dates": [], "note": ""}]
    libro["remitPeople"] = []

    filas = []

    def add(fecha, kind, concepto, minor, cat="", sub="", moneda="USD", source="cta-checking", orden=5, **extra):
        filas.append((fecha, orden, kind, concepto, minor, moneda, cat, sub, source, extra))

    idx = {}

    def toma(tabla, clave, mes):
        v = tabla[mes]
        i = idx.get(clave, 0)
        idx[clave] = i + 1
        return v[i % len(v)]

    dia = date(2026, 7, 1)
    fin = date(2026, 11, 20)
    while dia <= fin:
        f = dia.isoformat()
        m = dia.month
        wd = dia.weekday()
        # ingresos del salon: martes a sabado trabaja
        if wd in (1, 2, 3, 4, 5):
            add(f, "income-variable", "Cash clients", toma(CASH, "cash", m), source="cta-cash", orden=0)
            add(f, "income-variable", "Card clients", toma(CARD, "card", m), orden=0)
            if dia.day % 2 == 0 or wd == 5:
                add(f, "income-variable", "Tips", toma(TIPS, "tips", m), source="cta-cash", orden=0)
        # renta de la silla los lunes
        if wd == 0:
            add(f, "expense-fixed", "Chair rent at the salon", 15000, "v-personales", "v.personales.otros", orden=1)
        if dia.day == 1:
            add(f, "expense-fixed", "Apartment rent", 115000, "f-casa", "f.casa.renta", orden=1)
        if dia.day == 3:
            add(f, "expense-variable", "Daycare for the girls", DAYCARE[m], "f-familia", "f.familia.otros", orden=1)
        if dia.day == 12:
            add(f, "expense-fixed", "Phone bill", 8500 if m < 10 else 9200, "f-casa", "f.casa.celular", orden=1)
        if dia.day == 18:
            add(f, "expense-variable", "Ashley Furniture installment", 12000, "f-creditos", "", orden=1, loanId="loan-ashley")
        if dia.day == 15:
            add(f, "expense-variable", "Remittance to mom in Chinandega", 15000 if m in (7, 8) else 20000, "f-remesas", "f.remesas.envios", orden=1)
        if dia.day == 28 and m != 11:
            add(f, "expense-variable", "Remittance to mom in Chinandega", 10000 if m != 9 else 12500, "f-remesas", "f.remesas.envios", orden=1)
        # ofrenda domingo, salvo septiembre
        if wd == 6 and m != 9:
            add(f, "expense-variable", "Church offering", 2000 if m != 11 else 2500, "v-personales", "v.personales.otros", orden=2)
        if wd == 6:
            add(f, "expense-variable", "Groceries HEB", toma(GROC, "groc", m), "f-alimentos", "f.alimentos.despensa")
        if wd == 2:
            add(f, "expense-variable", "Gas station", toma(GAS, "gas", m), "f-transporte", "f.transporte.gasolina")
        if wd == 3 and dia.day % 2 == 1:
            add(f, "expense-variable", "Salon products Sally Beauty", toma(PROD, "prod", m), "v-personales", "v.personales.belleza")
        dia += timedelta(days=1)

    # hechos pedidos
    add("2026-08-14", "expense-variable", "School shoes for the girls", 4350, "v-personales", "v.personales.ropa")
    add("2026-08-14", "expense-variable", "School shoes for the girls", 4350, "v-personales", "v.personales.ropa")
    add("2026-09-22", "income-variable", "Refund from Sally Beauty", 2840)
    add("2026-10-06", "expense-variable", "Hair dryer from Amazon", 6499, "v-personales", "v.personales.belleza")
    add("2026-07-19", "expense-variable", "Car repair oil and brakes", 28640, "v-transporte", "v.transporte.mantenimiento")
    add("2026-11-15", "expense-variable", "Birthday cake for my daughter", 3890, "v-entretenimiento", "v.entretenimiento.fiestas")
    add("2026-10-10", "expense-variable", "Salon supplies", 5230, "v-personales", "v.personales.belleza")
    add("2026-11-20", "expense-variable", "Coffee and lunch", 1465, "v-entretenimiento", "v.entretenimiento.restaurantes")
    add("2026-09-05", "expense-variable", "Medicine for the girls", 2275, "v-personales", "v.personales.salud")

    filas.sort(key=lambda r: (r[0], r[1]))
    months = {}
    for n, (f, _, kind, con, minor, mon, cat, sub, src, extra) in enumerate(filas, 1):
        months.setdefault(f[:7], {"lines": []})["lines"].append(
            linea(n, f, kind, con, minor, mon, cat, sub, src, **extra))
    libro["months"] = months
    total = sum(len(b["lines"]) for b in months.values())
    mundo = {
        "id": "M5", "quien": "estilista que renta una silla en un salon de Houston",
        "oficio": "estilista",
        "retrato": "Mujer inventada, estilista, renta una silla en un salon de Houston. Madre sola de dos ninas. Manda dinero a su mama en Chinandega. Cobra por dia en efectivo y con tarjeta, mas propinas, muy disparejo. Paga la renta de la silla cada semana, productos, renta del apartamento, daycare, super, gasolina, telefono, ofrenda de la iglesia y remesas. Tres tarjetas en dolares, una compra a plazos en Ashley, checking, savings, caja de efectivo y una cuenta pequena en cordobas en Nicaragua. Una clienta, Keisha Brown, le debe.",
        "hoy": HOY, "display": "USD", "tasa": {"rateE4": TASA, "cordobasPorDolar": TASA / 10000},
        "cuentas": CUENTAS,
        "tarjetas": [{"id": t[0], "nombre": t[1], "moneda": "USD", "saldo": t[2], "minimo": t[3],
                      "venceDia": t[4], "aprBps": t[5], "limite": t[6]} for t in TARJETAS],
        "prestamo": {"id": "loan-ashley", "nombre": "Ashley Furniture", "monto": 144000, "moneda": "USD", "cuota": 12000},
        "leDebe": {"id": "lent-keisha", "persona": "Keisha Brown", "monto": 14500, "moneda": "USD"},
        "movimientos": total,
    }
    return mundo, libro


def escribir_claves():
    import sys
    sys.path.insert(0, str(HERE))
    import claves_m5
    claves = claves_m5.K
    turnos = json.loads((HERE / "turnos.fuente.json").read_text(encoding="utf-8"))
    ids = [t["id"] for t in turnos]
    faltan = [i for i in ids if i not in claves]
    sobran = [k for k in claves if k not in ids]
    if faltan or sobran:
        raise SystemExit(f"faltan {faltan} sobran {sobran}")
    (HERE / "claves.json").write_text(json.dumps({i: claves[i] for i in ids}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("claves", len(ids))


def main():
    mundo, libro = construir()
    (HERE / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1), encoding="utf-8")
    (HERE / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1), encoding="utf-8")
    print("movimientos", mundo["movimientos"])
    if (HERE / "turnos.fuente.json").exists() and (HERE / "claves_m5.py").exists():
        escribir_claves()


if __name__ == "__main__":
    main()
