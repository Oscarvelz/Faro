#!/usr/bin/env python3
"""Seis mundos nuevos. No lee el motor de Faro. Emite libro.json válido."""
from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ESTRUCTURA = json.loads((ROOT / "arnes" / "estructura-casa.json").read_text(encoding="utf-8"))
PRESETS = ["chase", "wellsfargo", "paypal"]
RATE = 366243


def linea(id_, fecha, kind, concept, minor, moneda, cat="", sub="", **extra):
    row = {
        "id": id_, "seriesId": id_, "monthKey": fecha[:7], "kind": kind, "concept": concept,
        "amountMinor": minor, "currency": moneda, "active": True, "note": "",
        "categoryId": cat, "subId": sub, "recurring": False, "storeId": "", "providerId": "",
        "productCode": "", "productUrl": "", "cadence": "", "nextDue": "", "aprBps": 0,
        "balanceMinor": None, "balanceCurrency": moneda, "icon": "", "history": [],
        "bookedOn": fecha,
    }
    row.update(extra)
    return row


def tarjeta(id_, name, moneda, saldo, minimo, due, apr, last4):
    return {
        "id": id_, "name": name, "issuer": name.split()[0], "mark": "", "color": "#345",
        "art": "plain", "network": "visa", "last4": last4, "currency": moneda,
        "limitMinor": saldo * 3, "dueDay": due, "aprBps": apr, "autopay": False, "rewards": "",
        "snaps": [{"on": "2026-11-01", "at": "2026-11-01T12:00:00.000Z", "balanceMinor": saldo,
                   "minMinor": minimo, "limitMinor": saldo * 3, "aprBps": apr, "src": "manual"}],
    }


def mundo_spec():
    """Cada mundo: hoy, moneda de vista, cuentas, tarjetas, deudas, líneas."""
    return {
        "M1": {
            "nombre": "Horno del muelle", "oficio": "panadero", "hoy": "2026-11-18",
            "display": "NIO", "lang": "es", "solo_vista": True,
            "cuentas": [("cta-masa", "Caja Masa", "NIO", 1_845_000), ("cta-lena", "Ahorro Leña", "NIO", 620_000)],
            "tarjetas": [
                tarjeta("card-horno", "Tarjeta Horno", "NIO", 480_000, 40_000, 8, 2800, "4411"),
                tarjeta("card-masa", "Tarjeta Masa", "NIO", 210_000, 25_000, 15, 3200, "4412"),
                tarjeta("card-lena", "Tarjeta Leña", "NIO", 95_000, 15_000, 22, 1900, "4413"),
            ],
            "prestamo": {"id": "loan-horno", "lender": "Credito del Horno", "amount": 1_200_000, "moneda": "NIO", "cuota": 80_000, "due": 10, "taken": "2026-08-10"},
            "lent": {"id": "lent-rosa", "person": "Rosa del Muelle", "amount": 150_000, "moneda": "NIO", "due": "2026-12-01"},
            "tope": ("f-alimentos", 350_000, "NIO"),
            "meta": ("Meta Horno Nuevo", 800_000, "NIO"),
            "meses": ["2026-08", "2026-09", "2026-10", "2026-11"],
        },
        "M2": {
            "nombre": "Taller Brisa", "oficio": "mecanico", "hoy": "2026-11-18",
            "display": "USD", "lang": "es", "solo_vista": False,
            "cuentas": [("cta-brisa", "Caja Brisa", "USD", 240_000), ("cta-pieza", "Cuenta Piezas", "NIO", 900_000)],
            "tarjetas": [
                tarjeta("card-azul", "Brisa Azul", "USD", 62_000, 5_000, 6, 2400, "7781"),
                tarjeta("card-verde", "Brisa Verde", "USD", 41_000, 4_000, 12, 3100, "7782"),
                tarjeta("card-oro", "Brisa Oro", "NIO", 180_000, 20_000, 20, 1800, "7783"),
            ],
            "prestamo": {"id": "loan-brisa", "lender": "Prestamo Brisa", "amount": 90_000, "moneda": "USD", "cuota": 7_500, "due": 9, "taken": "2026-07-09"},
            "lent": {"id": "lent-nilo", "person": "Nilo Paredes", "amount": 20_000, "moneda": "USD", "due": "2026-12-15"},
            "tope": ("f-transporte", 18_000, "USD"),
            "meta": ("Meta Compresor", 50_000, "USD"),
            "meses": ["2026-08", "2026-09", "2026-10", "2026-11"],
        },
        "M3": {
            "nombre": "Puesto Jacaranda", "oficio": "florista", "hoy": "2026-11-18",
            "display": "NIO", "lang": "es", "solo_vista": True,
            "cuentas": [("cta-flor", "Caja Flor", "NIO", 730_000), ("cta-ramo", "Apartado Ramo", "NIO", 210_000)],
            "tarjetas": [
                tarjeta("card-flor", "Tarjeta Flor", "NIO", 160_000, 18_000, 5, 2600, "2201"),
                tarjeta("card-ramo", "Tarjeta Ramo", "NIO", 88_000, 12_000, 14, 2900, "2202"),
                tarjeta("card-tallo", "Tarjeta Tallo", "NIO", 44_000, 8_000, 25, 1500, "2203"),
            ],
            "prestamo": {"id": "loan-flor", "lender": "Credito Jacaranda", "amount": 600_000, "moneda": "NIO", "cuota": 50_000, "due": 11, "taken": "2026-06-11"},
            "lent": {"id": "lent-ema", "person": "Ema Solis", "amount": 80_000, "moneda": "NIO", "due": "2026-11-30"},
            "tope": ("f-casa", 200_000, "NIO"),
            "meta": ("Meta Vitrina", 400_000, "NIO"),
            "meses": ["2026-08", "2026-09", "2026-10", "2026-11"],
        },
        "M4": {
            "nombre": "Costura Nube", "oficio": "costurera", "hoy": "2026-11-18",
            "display": "NIO", "lang": "es", "solo_vista": True,
            "cuentas": [("cta-hilo", "Caja Hilo", "NIO", 510_000), ("cta-tela", "Ahorro Tela", "NIO", 340_000)],
            "tarjetas": [
                tarjeta("card-hilo", "Tarjeta Hilo", "NIO", 125_000, 14_000, 7, 2700, "3301"),
                tarjeta("card-aguja", "Tarjeta Aguja", "NIO", 76_000, 9_000, 16, 3300, "3302"),
                tarjeta("card-nube", "Tarjeta Nube", "NIO", 39_000, 6_000, 27, 1600, "3303"),
            ],
            "prestamo": {"id": "loan-nube", "lender": "Prestamo Nube", "amount": 450_000, "moneda": "NIO", "cuota": 35_000, "due": 13, "taken": "2026-05-13"},
            "lent": {"id": "lent-lia", "person": "Lia Campos", "amount": 60_000, "moneda": "NIO", "due": "2026-12-05"},
            "tope": ("v-entretenimiento", 40_000, "NIO"),
            "meta": ("Meta Maquina", 300_000, "NIO"),
            "meses": ["2026-08", "2026-09", "2026-10", "2026-11"],
        },
        "M5": {
            "nombre": "Bodega Salitre", "oficio": "bodeguero", "hoy": "2026-11-18",
            "display": "USD", "lang": "en", "solo_vista": False,
            "cuentas": [("cta-sal", "Caja Salitre", "USD", 180_000), ("cta-saco", "Cuenta Sacos", "NIO", 450_000)],
            "tarjetas": [
                tarjeta("card-sal", "Tarjeta Salitre", "USD", 54_000, 4_500, 18, 2200, "5501"),
            ],
            "prestamo": {"id": "loan-sal", "lender": "Prestamo Salitre", "amount": 70_000, "moneda": "USD", "cuota": 6_000, "due": 4, "taken": "2026-04-04"},
            "lent": {"id": "lent-omar", "person": "Omar Rivas", "amount": 12_000, "moneda": "USD", "due": "2026-12-20"},
            "tope": ("f-alimentos", 22_000, "USD"),
            "meta": ("Meta Estante", 40_000, "USD"),
            "meses": ["2026-08", "2026-09", "2026-10", "2026-11"],
        },
        "M6": {
            "nombre": "Casa sin plastico", "oficio": "ama de casa", "hoy": "2026-11-18",
            "display": "NIO", "lang": "es", "solo_vista": True,
            "cuentas": [("cta-casa", "Caja Casa", "NIO", 980_000), ("cta-sobre", "Sobre Escuela", "NIO", 150_000)],
            "tarjetas": [],
            "prestamo": {"id": "loan-casa", "lender": "Prestamo Casa", "amount": 800_000, "moneda": "NIO", "cuota": 60_000, "due": 3, "taken": "2026-03-03"},
            "lent": {"id": "lent-pato", "person": "Pato Mena", "amount": 40_000, "moneda": "NIO", "due": "2026-12-10"},
            "tope": ("f-casa", 250_000, "NIO"),
            "meta": ("Meta Escuela", 200_000, "NIO"),
            "meses": ["2026-08", "2026-09", "2026-10", "2026-11"],
        },
    }


# Montos por mundo, en la moneda de cada línea. Distintos a propósito.
CIFRAS = {
    "M1": {"venta": 420_000, "renta": 180_000, "comida": 64_000, "cuota": 80_000, "apartado": 30_000, "moneda": "NIO", "cuenta": "cta-masa"},
    "M2": {"venta": 85_000, "renta": 40_000, "comida": 12_500, "cuota": 7_500, "apartado": 5_000, "moneda": "USD", "cuenta": "cta-brisa"},
    "M3": {"venta": 260_000, "renta": 90_000, "comida": 38_000, "cuota": 50_000, "apartado": 20_000, "moneda": "NIO", "cuenta": "cta-flor"},
    "M4": {"venta": 190_000, "renta": 70_000, "comida": 28_000, "cuota": 35_000, "apartado": 15_000, "moneda": "NIO", "cuenta": "cta-hilo"},
    "M5": {"venta": 64_000, "renta": 28_000, "comida": 9_500, "cuota": 6_000, "apartado": 4_000, "moneda": "USD", "cuenta": "cta-sal"},
    "M6": {"venta": 310_000, "renta": 120_000, "comida": 55_000, "cuota": 60_000, "apartado": 25_000, "moneda": "NIO", "cuenta": "cta-casa"},
}


def construir(mid):
    spec = mundo_spec()[mid]
    cif = CIFRAS[mid]
    hoy = spec["hoy"]
    months = {m: {"lines": []} for m in spec["meses"]}
    n = 0

    def add(fecha, kind, concept, minor, cat="", sub="", moneda=None, **extra):
        nonlocal n
        n += 1
        mon = moneda or cif["moneda"]
        months[fecha[:7]]["lines"].append(linea(f"{mid.lower()}-{n:04d}", fecha, kind, concept, minor, mon, cat, sub, sourceId=cif["cuenta"], **extra))

    for mes in spec["meses"]:
        add(f"{mes}-03", "income-variable", f"Venta de {spec['oficio']}", cif["venta"], "", "")
        add(f"{mes}-04", "expense-fixed", f"Renta de {spec['nombre']}", cif["renta"], "f-casa", "f-casa.renta")
        add(f"{mes}-08", "expense-variable", f"Comida de {spec['nombre']}", cif["comida"], "f-alimentos", "")
        add(f"{mes}-10", "expense-variable", f"Cuota {spec['prestamo']['lender']}", cif["cuota"], "f-creditos", "", loanId=spec["prestamo"]["id"])
        add(f"{mes}-12", "expense-variable", f"Apartado {spec['meta'][0]}", cif["apartado"], "f-ahorro", "", fund="aparte")
        # un gasto de hoy solo en noviembre, para que «hoy» no sea cero
        if mes == "2026-11":
            add("2026-11-18", "expense-variable", f"Encargo de hoy {spec['nombre']}", cif["comida"] // 2, "f-alimentos", "")
            add("2026-11-17", "income-variable", f"Cobro de ayer {spec['nombre']}", cif["venta"] // 5, "", "")
    # M2 y M5: una línea en la otra moneda, fuera de las preguntas de vista única
    if mid == "M2":
        add("2026-11-06", "expense-variable", "Pieza en cordobas", 45_000, "f-transporte", "", moneda="NIO")
    if mid == "M5":
        add("2026-11-06", "expense-variable", "Saco en cordobas", 30_000, "f-alimentos", "", moneda="NIO")

    structure = deepcopy(ESTRUCTURA)
    structure["catalog"] = [
        {"id": cid, "nameKey": "", "customName": nombre, "icon": "Wallet", "hidden": False, "order": 50 + i, "kind": "acct", "urlTemplate": ""}
        for i, (cid, nombre, _mon, _saldo) in enumerate(spec["cuentas"])
    ]
    for cat in structure["categories"]:
        if cat["id"] == spec["tope"][0]:
            cat["capMinor"] = spec["tope"][1]
            cat["capCurrency"] = spec["tope"][2]

    snaps = {cid: [{"on": hoy, "at": f"{hoy}T12:00:00.000Z", "balanceMinor": saldo, "currency": mon, "src": "manual"}]
             for cid, _n, mon, saldo in spec["cuentas"]}
    libro = {
        "v": 1,
        "structure": structure,
        "months": months,
        "settings": {
            "lang": spec["lang"], "theme": "claro", "display": spec["display"], "rateE4": RATE,
            "rateSource": "BCN", "rateAsOf": hoy, "savingsGoalPct": 20, "debtGreenPct": 30,
            "debtYellowPct": 40, "emergencyMonths": 3, "shortcuts": {}, "gestures": {},
            "seeds": [], "mode": "completo",
        },
        "audit": [], "revision": 1, "updatedAt": f"{hoy}T12:00:00.000Z",
        "imports": {"sources": [{"id": cid, "bank": nombre, "kind": "checking", "rates": {}, "mine": True} for cid, nombre, _m, _s in spec["cuentas"]], "rules": [], "maps": {}},
        "accountSnaps": snaps,
        "loans": [{
            "id": spec["prestamo"]["id"], "lender": spec["prestamo"]["lender"], "who": "entity", "kind": "plain",
            "amountMinor": spec["prestamo"]["amount"], "currency": spec["prestamo"]["moneda"], "aprBps": 0,
            "takenOn": spec["prestamo"]["taken"], "dueDay": spec["prestamo"]["due"], "book": "fixed", "note": "",
        }],
        "lent": [{
            "id": spec["lent"]["id"], "person": spec["lent"]["person"], "kind": "plain",
            "amountMinor": spec["lent"]["amount"], "currency": spec["lent"]["moneda"], "aprBps": 0,
            "startedOn": "2026-10-01", "dueOn": spec["lent"]["due"], "note": "",
        }],
        "remitPeople": [],
        "people": [{"id": f"pe-{mid.lower()}", "name": spec["lent"]["person"], "birthday": "1990-01-15", "dates": [], "note": ""}],
        "cards": spec["tarjetas"],
        "cardsOff": PRESETS,
    }
    mundo = {
        "id": mid, "nombre": spec["nombre"], "oficio": spec["oficio"], "hoy": hoy,
        "display": spec["display"], "solo_vista": spec["solo_vista"], "rateE4": RATE,
        "cuentas": [{"id": c[0], "nombre": c[1], "moneda": c[2], "saldo": c[3]} for c in spec["cuentas"]],
        "tarjetas": [{"id": t["id"], "nombre": t["name"], "moneda": t["currency"], "saldo": t["snaps"][0]["balanceMinor"],
                      "minimo": t["snaps"][0]["minMinor"], "vence": t["dueDay"], "aprBps": t["aprBps"]} for t in spec["tarjetas"]],
        "prestamo": spec["prestamo"], "lent": spec["lent"], "tope": spec["tope"], "meta": spec["meta"],
        "cifras": cif,
    }
    return mundo, libro


def main():
    for mid in mundo_spec():
        mundo, libro = construir(mid)
        dest = ROOT / "libros" / mid
        dest.mkdir(parents=True, exist_ok=True)
        (ROOT / "mundos" / f"{mid}.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1), encoding="utf-8")
        (dest / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1), encoding="utf-8")
        (dest / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1), encoding="utf-8")
        print(mid, "lineas", sum(len(m["lines"]) for m in libro["months"].values()), "tarjetas", len(libro["cards"]))


if __name__ == "__main__":
    main()
