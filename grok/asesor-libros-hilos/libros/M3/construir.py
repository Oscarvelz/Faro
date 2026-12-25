#!/usr/bin/env python3
"""Mundo M3: conductor de entregas y viajes en Miami que manda plata a sus padres en Esteli."""
from __future__ import annotations

import json
from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEST = Path(__file__).resolve().parent
BASE = json.loads((ROOT / "arnes" / "libro-base.json").read_text(encoding="utf-8"))
HOY = "2026-11-19"


def linea(n, fecha, kind, concept, minor, moneda, cat="", sub="", **extra):
    row = {
        "id": f"m3-{n:04d}",
        "seriesId": f"m3-{n:04d}",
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
    }
    row.update(extra)
    return row


def tarjeta(id_, name, saldo, minimo, due, apr, last4, limit_minor):
    return {
        "id": id_,
        "name": name,
        "issuer": "Banco Coral",
        "mark": "",
        "color": "#264653",
        "art": "plain",
        "network": "mastercard",
        "last4": last4,
        "currency": "USD",
        "limitMinor": limit_minor,
        "dueDay": due,
        "aprBps": apr,
        "autopay": False,
        "rewards": "",
        "snaps": [
            {
                "on": "2026-11-01",
                "at": "2026-11-01T12:00:00.000Z",
                "balanceMinor": saldo,
                "minMinor": minimo,
                "limitMinor": limit_minor,
                "aprBps": apr,
                "src": "manual",
            }
        ],
    }


def construir():
    libro = deepcopy(BASE)
    libro["settings"].update({
        "lang": "es",
        "display": "USD",
        "rateE4": 366243,
        "rateSource": "BCN",
        "rateAsOf": HOY,
        "mode": "completo",
    })
    libro["updatedAt"] = f"{HOY}T12:00:00.000Z"

    libro["structure"]["catalog"] = [
        {"id": "cta-miami", "nameKey": "", "customName": "Cuenta Miami", "icon": "Wallet", "hidden": False, "order": 50, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-ahorro", "nameKey": "", "customName": "Ahorro Esteli", "icon": "Wallet", "hidden": False, "order": 51, "kind": "acct", "urlTemplate": ""},
        {"id": "cta-efectivo", "nameKey": "", "customName": "Efectivo", "icon": "Wallet", "hidden": False, "order": 52, "kind": "acct", "urlTemplate": ""},
    ]
    for cat in libro["structure"]["categories"]:
        if cat["id"] == "f-alimentos":
            cat["capMinor"] = 35000
            cat["capCurrency"] = "USD"
        if cat["id"] == "f-transporte":
            cat["capMinor"] = 50000
            cat["capCurrency"] = "USD"

    libro["imports"] = {
        "sources": [
            {"id": "cta-miami", "bank": "Cuenta Miami", "kind": "checking", "rates": {}, "mine": True},
            {"id": "cta-ahorro", "bank": "Ahorro Esteli", "kind": "savings", "rates": {}, "mine": True},
            {"id": "cta-efectivo", "bank": "Efectivo", "kind": "checking", "rates": {}, "mine": True},
        ],
        "rules": [],
        "maps": {},
    }
    libro["accountSnaps"] = {
        "cta-miami": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 184000, "currency": "USD", "src": "manual"}],
        "cta-ahorro": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 92000, "currency": "USD", "src": "manual"}],
        "cta-efectivo": [{"on": HOY, "at": f"{HOY}T12:00:00.000Z", "balanceMinor": 31500, "currency": "USD", "src": "manual"}],
    }

    libro["cards"] = [
        tarjeta("card-ruta", "Mastercard Ruta", 164000, 6500, 12, 2499, "4821", 450000),
    ]
    libro["cardsOff"] = ["chase", "wellsfargo", "paypal"]

    libro["loans"] = [
        {
            "id": "loan-carro",
            "lender": "Financiera Coral Auto",
            "who": "entity",
            "kind": "plain",
            "amountMinor": 960000,
            "currency": "USD",
            "aprBps": 0,
            "takenOn": "2026-06-15",
            "dueDay": 15,
            "book": "fixed",
            "note": "Financiamiento Corolla 2021",
        }
    ]
    libro["lent"] = [
        {
            "id": "lent-ramiro",
            "person": "Ramiro Solis",
            "kind": "plain",
            "amountMinor": 24000,
            "currency": "USD",
            "aprBps": 0,
            "startedOn": "2026-09-18",
            "dueOn": "2026-12-18",
            "note": "Para llantas del carro",
        }
    ]
    libro["people"] = [
        {"id": "pe-ramiro", "name": "Ramiro Solis", "birthday": "1991-06-22", "dates": [], "note": "Compa de manejo"},
        {"id": "pe-gloria", "name": "Gloria Mendoza", "birthday": "1964-03-10", "dates": [], "note": "Mama en Esteli"},
        {"id": "pe-hector", "name": "Hector Mendoza", "birthday": "1961-08-19", "dates": [], "note": "Papa en Esteli"},
    ]
    libro["remitPeople"] = [
        {"id": "rem-gloria", "name": "Gloria Mendoza", "pid": "pe-gloria"},
        {"id": "rem-hector", "name": "Hector Mendoza", "pid": "pe-hector"},
    ]

    months = {}
    n = 0

    def add(fecha, kind, concept, minor, cat="", sub="", moneda="USD", src="cta-miami", **extra):
        nonlocal n
        n += 1
        months.setdefault(fecha[:7], {"lines": []})
        months[fecha[:7]]["lines"].append(
            linea(n, fecha, kind, concept, minor, moneda, cat, sub, sourceId=src, **extra)
        )

    # Desiguales por mes/semana, deterministas pero nada planos
    pago_semanal = [
        68450, 74200, 61900, 81500,  # Jul
        72300, 66800, 79400, 84100, 70500,  # Ago
        63700, 77900, 82600, 69200,  # Sep
        75800, 88400, 71200, 83900,  # Oct
        79600, 85200, 73400,  # Nov
    ]
    idx_pago = 0

    prop_efec_seq = [
        2400, 3100, 1950, 4200, 2750, 3600, 2100, 3850, 2900, 4500,
        3300, 2250, 4100, 2600, 3450, 2800, 4700, 3150, 2350, 3900,
        3050, 4400, 2500, 3750, 2850, 4950, 3200, 2650, 4150, 3550,
        2950, 4600, 3400, 2700, 4300, 3650, 2450, 4050, 3250, 3800,
        4850,
    ]
    idx_prop = 0

    gas_shell_seq = [
        4120, 4680, 3890, 5140, 4350, 4790, 3960, 5280, 4410, 4870,
        4080, 5020, 4560, 4930, 3780, 5340, 4620, 4810, 4190, 5190,
        4480,
    ]
    idx_shell = 0

    gas_chev_seq = [
        3650, 4210, 3940, 4580, 3820, 4390, 4110, 4720, 3590, 4460,
        4030, 4640, 3870, 4320, 4180, 4890, 3740, 4510, 4090, 4670,
        3980,
    ]
    idx_chev = 0

    peaje_seq = [
        1420, 1865, 1290, 2140, 1630, 1950, 1510, 2285, 1380, 1790,
        1645, 2060, 1475, 1920, 1710, 2195, 1560, 1840, 1685, 2030,
        1755,
    ]
    idx_peaje = 0

    fritanga_seq = [
        1450, 1725, 1380, 1950, 1620, 1540, 1890, 1410, 2120, 1675,
        1590, 1830, 1460, 2040, 1710, 1650, 1920, 1530, 1780, 1690,
        1860,
    ]
    idx_frit = 0

    pollo_seq = [
        1185, 1340, 1095, 1460, 1275, 1190, 1520, 1310, 1245, 1415,
        1160, 1385, 1290, 1480, 1220, 1365, 1140, 1430, 1260, 1395,
        1325,
    ]
    idx_pollo = 0

    cafe_seq = [
        575, 640, 520, 710, 590, 625, 545, 680, 610, 665,
        550, 695, 585, 650, 535, 725, 605, 670, 560, 685,
        615,
    ]
    idx_cafe = 0

    sedanos_seq = [
        6420, 7180, 5890, 7640, 6950, 7410, 6230, 7890, 6720, 7350,
        6140, 7560, 6880, 7290, 6540, 7720, 6690, 7480, 6370, 7610,
        7040,
    ]
    idx_sed = 0

    rem_gloria_seq = {
        (7, 5): 16000, (7, 20): 14500,
        (8, 5): 18000, (8, 20): 15500,
        (9, 5): 17000, (9, 20): 16500,
        (10, 5): 20000, (10, 20): 17500,
        (11, 5): 19000, (11, 18): 16000,
    }
    rem_hector_seq = {
        7: 11000, 8: 12500, 9: 9500, 10: 14000, 11: 12000,
    }

    dia = date(2026, 7, 1)
    fin = date(2026, 11, 19)
    while dia <= fin:
        f = dia.isoformat()
        mes = dia.month
        wd = dia.weekday()  # 0=Mon .. 6=Sun

        # Renta del cuarto el 1
        if dia.day == 1:
            add(f, "expense-fixed", "Renta del cuarto", 78000, "f-casa", "f.casa.renta")

        # Seguro del carro el 4 (subio en septiembre)
        if dia.day == 4:
            monto_seg = 18600 if mes < 9 else 19450
            add(f, "expense-fixed", "Seguro del carro Geico", monto_seg, "f-seguros", "f.seguros.auto")

        # Celular el 8
        if dia.day == 8:
            add(f, "expense-fixed", "Plan de celular Metro", 5500, "f-casa", "f.casa.celular")

        # Apartado de emergencia el 10
        if dia.day == 10:
            add(f, "expense-variable", "Apartado emergencia", 10000, "f-ahorro", "f.ahorro.emergencia", fund="aparte")

        # Cuota prestamo del carro el 15
        if dia.day == 15:
            add(f, "expense-variable", "Cuota carro Coral Auto", 32000, "f-creditos", "f.creditos.automotriz", loanId="loan-carro")

        # Remesas a Gloria (mama)
        if (mes, dia.day) in rem_gloria_seq:
            add(f, "expense-variable", "Envio a Gloria Mendoza", rem_gloria_seq[(mes, dia.day)], "f-remesas", "f.remesas.envios", to="rem-gloria")

        # Remesa a Hector (papa) el 12
        if dia.day == 12:
            add(f, "expense-variable", "Envio a Hector Mendoza", rem_hector_seq[mes], "f-remesas", "f.remesas.envios", to="rem-hector")

        # Pago semanal entregas cada lunes
        if wd == 0:
            add(f, "income-variable", "Pago semanal entregas", pago_semanal[idx_pago], "", "")
            idx_pago += 1

        # Propinas en efectivo viernes y domingo
        if wd in (4, 6):
            add(f, "income-variable", "Propinas en efectivo", prop_efec_seq[idx_prop], "", "", src="cta-efectivo")
            idx_prop += 1

        # Gasolina Shell los martes
        if wd == 1:
            add(f, "expense-variable", "Gasolina Shell", gas_shell_seq[idx_shell], "f-transporte", "f.transporte.gasolina")
            idx_shell += 1

        # Gasolina Chevron los sabados
        if wd == 5:
            add(f, "expense-variable", "Gasolina Chevron", gas_chev_seq[idx_chev], "f-transporte", "f.transporte.gasolina")
            idx_chev += 1

        # Peaje SunPass los jueves
        if wd == 3:
            add(f, "expense-variable", "Peaje SunPass", peaje_seq[idx_peaje], "v-transporte", "v.transporte.estacionamiento")
            idx_peaje += 1

        # Comida fuera: Fritanga Pinolera miercoles
        if wd == 2:
            add(f, "expense-variable", "Fritanga Pinolera", fritanga_seq[idx_frit], "v-entretenimiento", "v.entretenimiento.restaurantes", src="cta-efectivo")
            idx_frit += 1

        # Comida fuera: Pollo Tropical viernes
        if wd == 4:
            add(f, "expense-variable", "Pollo Tropical", pollo_seq[idx_pollo], "v-entretenimiento", "v.entretenimiento.restaurantes")
            idx_pollo += 1

        # Cafecito en la ruta lunes
        if wd == 0:
            add(f, "expense-variable", "Cafecito en la ruta", cafe_seq[idx_cafe], "v-hormiga", "v.hormiga.cafe", src="cta-efectivo")
            idx_cafe += 1

        # Supermercado Sedanos domingos
        if wd == 6:
            add(f, "expense-variable", "Supermercado Sedanos", sedanos_seq[idx_sed], "f-alimentos", "f.alimentos.despensa")
            idx_sed += 1

        dia += timedelta(days=1)

    # Reparaciones y mantenimiento del carro (CERO en septiembre!)
    add("2026-07-19", "expense-variable", "Cambio de aceite Taller El Paisa", 7800, "v-transporte", "v.transporte.mantenimiento")
    add("2026-08-23", "expense-variable", "Frenos Taller El Paisa", 24500, "v-transporte", "v.transporte.mantenimiento")
    add("2026-10-16", "expense-variable", "Bateria AutoZone", 16800, "v-transporte", "v.transporte.mantenimiento")
    add("2026-11-06", "expense-variable", "Alineacion Taller El Paisa", 9500, "v-transporte", "v.transporte.mantenimiento")

    # Personales / salud / barberia (CERO en agosto -> categoria sin gasto en agosto!)
    add("2026-07-14", "expense-variable", "Barberia La Esquina", 2800, "v-personales", "v.personales.belleza", src="cta-efectivo")
    add("2026-07-26", "expense-variable", "Farmacia Walgreens", 3450, "v-personales", "v.personales.salud")
    add("2026-09-13", "expense-variable", "Barberia La Esquina", 3000, "v-personales", "v.personales.belleza", src="cta-efectivo")
    add("2026-09-25", "expense-variable", "Ropa Ross", 6400, "v-personales", "v.personales.ropa")
    add("2026-10-09", "expense-variable", "Farmacia Walgreens", 4120, "v-personales", "v.personales.salud")
    add("2026-10-27", "expense-variable", "Barberia La Esquina", 3000, "v-personales", "v.personales.belleza", src="cta-efectivo")
    add("2026-11-11", "expense-variable", "Farmacia Walgreens", 2980, "v-personales", "v.personales.salud")

    # Conceptos parecidos entre si
    add("2026-10-19", "expense-variable", "Supermercado Sedanos Express", 2340, "f-alimentos", "f.alimentos.despensa")
    add("2026-11-14", "expense-variable", "Supermercado Sedanos Express", 1980, "f-alimentos", "f.alimentos.despensa")
    add("2026-10-06", "expense-variable", "Lavanderia Hialeah", 1400, "v-personales", "v.personales.lavanderia", src="cta-efectivo")
    add("2026-10-20", "expense-variable", "Lavado de carro Hialeah", 1800, "v-transporte", "v.transporte.mantenimiento", src="cta-efectivo")
    add("2026-11-08", "expense-variable", "Lavanderia Hialeah", 1550, "v-personales", "v.personales.lavanderia", src="cta-efectivo")
    add("2026-11-16", "expense-variable", "Lavado de carro Hialeah", 2000, "v-transporte", "v.transporte.mantenimiento", src="cta-efectivo")

    # Dos gastos iguales el mismo dia (2026-10-11, mismo concepto y mismo monto)
    add("2026-10-11", "expense-variable", "Fritanga Pinolera", 1850, "v-entretenimiento", "v.entretenimiento.restaurantes", src="cta-efectivo")
    add("2026-10-11", "expense-variable", "Fritanga Pinolera", 1850, "v-entretenimiento", "v.entretenimiento.restaurantes", src="cta-efectivo")

    # Reembolso
    add("2026-10-22", "income-variable", "Reembolso seguro Geico", 4200, "", "")

    # Un gasto del dia de hoy (2026-11-19) para pruebas de "el ultimo gasto" / "hoy"
    add("2026-11-19", "expense-variable", "Cafecito en la ruta", 625, "v-hormiga", "v.hormiga.cafe", src="cta-efectivo")

    libro["months"] = months
    total = sum(len(b["lines"]) for b in months.values())
    if total < 250:
        raise SystemExit(f"M3 tiene solo {total} movimientos")

    mundo = {
        "id": "M3",
        "quien": "conductor de entregas y viajes en Miami que manda plata a sus padres en Esteli",
        "hoy": HOY,
        "display": "USD",
        "tasa": 36.6243,
        "cuentas": [
            {"id": "cta-miami", "nombre": "Cuenta Miami", "moneda": "USD", "saldo": 184000},
            {"id": "cta-ahorro", "nombre": "Ahorro Esteli", "moneda": "USD", "saldo": 92000},
            {"id": "cta-efectivo", "nombre": "Efectivo", "moneda": "USD", "saldo": 31500},
        ],
        "tarjetas": [
            {"id": "card-ruta", "nombre": "Mastercard Ruta", "moneda": "USD", "saldo": 164000, "minimo": 6500, "limite": 450000, "aprBps": 2499, "dueDay": 12},
        ],
        "prestamos": [
            {"id": "loan-carro", "nombre": "Financiera Coral Auto", "moneda": "USD", "monto": 960000, "cuota": 32000, "pagado": 160000, "pendiente": 800000},
        ],
        "me_deben": [
            {"id": "lent-ramiro", "persona": "Ramiro Solis", "moneda": "USD", "monto": 24000},
        ],
        "remesas_personas": [
            {"id": "rem-gloria", "nombre": "Gloria Mendoza"},
            {"id": "rem-hector", "nombre": "Hector Mendoza"},
        ],
        "movimientos": total,
    }
    return mundo, libro


def main():
    mundo, libro = construir()
    DEST.mkdir(parents=True, exist_ok=True)
    (DEST / "mundo.json").write_text(json.dumps(mundo, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (DEST / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("M3 listo:", mundo["movimientos"], "movimientos")
    for mk in sorted(libro["months"]):
        print(" ", mk, len(libro["months"][mk]["lines"]), "lineas")


if __name__ == "__main__":
    main()
