#!/usr/bin/env python3
"""Mundos inventados y constructor de LedgerState. No importa el motor de Faro."""
from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RATE_E4 = 366243  # BCN publicado en money.ts de 1.3.1058; se declara, no se lee en la corrida.

# Estructura mínima compatible con createInitial/defaultStructure (ids de fábrica).
def estructura():
    def cat(cid, group, role, name, order, subs):
        return {
            "id": cid,
            "nameKey": "",
            "customName": name,
            "icon": "Home",
            "hidden": False,
            "order": order,
            "group": group,
            "role": role,
            "subs": [
                {
                    "id": f"{cid}.{s}",
                    "nameKey": "",
                    "customName": s,
                    "icon": "Dot",
                    "hidden": False,
                    "order": i,
                }
                for i, s in enumerate(subs)
            ],
        }

    return {
        "base": "completa",
        "categories": [
            cat("f-casa", "fixed", "housing", "Casa", 0, ["renta", "servicios", "agua", "internet"]),
            cat("f-transporte", "fixed", "transport", "Transporte", 1, ["gasolina", "publico"]),
            cat("f-ahorro", "fixed", "savings", "Ahorro", 2, ["meta", "retiro", "emergencia"]),
            cat("f-remesas", "fixed", "remittance", "Remesas", 3, ["envios"]),
            cat("f-creditos", "fixed", "debt", "Creditos", 4, ["tarjetas", "personal"]),
            cat("f-alimentos", "fixed", "food", "Alimentos", 5, ["despensa"]),
            cat("v-entretenimiento", "variable", "leisure", "Ocio", 6, ["restaurantes"]),
            cat("v-hormiga", "variable", "petty", "Hormiga", 7, ["cafe"]),
            cat("v-personales", "variable", "personal", "Personales", 8, ["salud", "ropa"]),
            cat("v-remesas", "variable", "remittance", "Remesas sueltas", 9, ["envios"]),
        ],
        "purchases": [
            {"id": "p-otros", "nameKey": "", "customName": "Otros", "icon": "Package", "hidden": False, "order": 0}
        ],
        "catalog": [],
    }


def linea(**kw):
    base = {
        "id": kw["id"],
        "seriesId": kw.get("seriesId", kw["id"]),
        "monthKey": kw["fecha"][:7],
        "kind": kw["kind"],
        "concept": kw["concept"],
        "amountMinor": kw["monto"],
        "currency": kw["moneda"],
        "active": kw.get("active", True),
        "note": kw.get("note", ""),
        "categoryId": kw.get("categoryId", ""),
        "subId": kw.get("subId", ""),
        "recurring": kw.get("recurring", False),
        "storeId": "",
        "providerId": "",
        "productCode": "",
        "productUrl": "",
        "cadence": "",
        "nextDue": "",
        "aprBps": 0,
        "balanceMinor": kw.get("balanceMinor", None),
        "balanceCurrency": kw["moneda"],
        "icon": "",
        "history": [],
        "bookedOn": kw["fecha"],
    }
    for k in ("sourceId", "loanId", "lentId", "cardId", "xfer", "to", "personId", "fund", "fundHost"):
        if k in kw and kw[k] is not None:
            base[k] = kw[k]
    if base.get("xfer"):
        base["active"] = False
    return base


def settings(lang, display):
    return {
        "lang": lang,
        "theme": "claro",
        "display": display,
        "rateE4": RATE_E4,
        "rateSource": "BCN",
        "rateAsOf": "2026-10-12",
        "savingsGoalPct": 20,
        "debtGreenPct": 30,
        "debtYellowPct": 40,
        "emergencyMonths": 3,
        "shortcuts": {},
        "gestures": {},
        "seeds": ["remesas", "segurodevida"],
        "mode": "completo",
    }


# ---------------------------------------------------------------------------
# Los ocho mundos. Cifras en unidades menores. Nombres inventados.
# ---------------------------------------------------------------------------

def mundos():
    return [L1(), L2(), L3(), L4(), L5(), L6(), L7(), L8(), ENSAYO()]


def L1():
    """Taller de motos en córdobas, cuentas, préstamo, libro largo."""
    hoy = "2026-11-18"
    cuentas = [
        {"id": "cta-caja", "nombre": "Caja Taller Norte", "kind": "checking", "moneda": "NIO", "saldo": 1864500},
        {"id": "cta-rep", "nombre": "Ahorro Repuestos", "kind": "savings", "moneda": "NIO", "saldo": 920000},
    ]
    lines = []
    n = 0

    def add(**kw):
        nonlocal n
        n += 1
        kw.setdefault("id", f"l1-{n:04d}")
        lines.append(kw)

    # ingresos fijos de taller, junio a noviembre
    for mes, dias in [
        ("2026-06", [3, 10, 17, 24]),
        ("2026-07", [2, 9, 16, 23, 30]),
        ("2026-08", [4, 11, 18, 25]),
        ("2026-09", [1, 8, 15, 22, 29]),
        ("2026-10", [6, 13, 20, 27]),
        ("2026-11", [3, 10, 17]),
    ]:
        for d in dias:
            add(fecha=f"{mes}-{d:02d}", kind="income-variable", concept="Trabajo de taller",
                monto=185000, moneda="NIO", categoryId="", sourceId="cta-caja")
    # sueldo de ayudante cobrado como ingreso fijo del dueño? no: el dueño cobra reparaciones
    add(fecha="2026-11-01", kind="income-fixed", concept="Alquiler del local anexo",
        monto=350000, moneda="NIO", categoryId="", sourceId="cta-caja")
    add(fecha="2026-10-01", kind="income-fixed", concept="Alquiler del local anexo",
        monto=350000, moneda="NIO", categoryId="", sourceId="cta-caja")
    # gastos
    for fecha, concepto, monto, cat, sub, src in [
        ("2026-11-02", "Renta del taller", 800000, "f-casa", "f-casa.renta", "cta-caja"),
        ("2026-11-04", "Luz del taller", 145000, "f-casa", "f-casa.servicios", "cta-caja"),
        ("2026-11-05", "Despensa de la casa", 210000, "f-alimentos", "f-alimentos.despensa", "cta-caja"),
        ("2026-11-06", "Gasolina de la moto de carga", 98000, "f-transporte", "f-transporte.gasolina", "cta-caja"),
        ("2026-11-08", "Cafe de la manana", 4500, "v-hormiga", "v-hormiga.cafe", "cta-caja"),
        ("2026-11-12", "Almuerzo en fritanga", 18000, "v-entretenimiento", "v-entretenimiento.restaurantes", "cta-caja"),
        ("2026-11-15", "Pastillas", 32000, "v-personales", "v-personales.salud", "cta-caja"),
        ("2026-10-02", "Renta del taller", 800000, "f-casa", "f-casa.renta", "cta-caja"),
        ("2026-10-04", "Luz del taller", 138000, "f-casa", "f-casa.servicios", "cta-caja"),
        ("2026-10-07", "Despensa de la casa", 198000, "f-alimentos", "f-alimentos.despensa", "cta-caja"),
        ("2026-09-02", "Renta del taller", 800000, "f-casa", "f-casa.renta", "cta-caja"),
        ("2026-08-02", "Renta del taller", 800000, "f-casa", "f-casa.renta", "cta-caja"),
        ("2026-07-02", "Renta del taller", 800000, "f-casa", "f-casa.renta", "cta-caja"),
        ("2026-06-02", "Renta del taller", 800000, "f-casa", "f-casa.renta", "cta-caja"),
    ]:
        add(fecha=fecha, kind="expense-fixed" if cat.startswith("f-") else "expense-variable",
            concept=concepto, monto=monto, moneda="NIO", categoryId=cat, subId=sub, sourceId=src)
    # cuota de prestamo (no es gasto llano)
    for fecha in ["2026-06-10", "2026-07-10", "2026-08-10", "2026-09-10", "2026-10-10", "2026-11-10"]:
        add(fecha=fecha, kind="expense-fixed", concept="Cuota Cooperativa El Yunque",
            monto=420000, moneda="NIO", categoryId="f-creditos", subId="f-creditos.personal",
            sourceId="cta-caja", loanId="loan-yunque")
    # remesa enviada
    add(fecha="2026-11-14", kind="expense-variable", concept="Envio a Tia Nubia",
        monto=150000, moneda="NIO", categoryId="v-remesas", subId="v-remesas.envios",
        sourceId="cta-caja", to="rp-nubia")
    add(fecha="2026-10-14", kind="expense-variable", concept="Envio a Tia Nubia",
        monto=150000, moneda="NIO", categoryId="v-remesas", subId="v-remesas.envios",
        sourceId="cta-caja", to="rp-nubia")
    # apartado
    add(fecha="2026-11-11", kind="expense-fixed", concept="Apartado emergencia",
        monto=80000, moneda="NIO", categoryId="f-ahorro", subId="f-ahorro.emergencia",
        sourceId="cta-rep", seriesId="ser-emerg", fund="aparte")
    add(fecha="2026-10-11", kind="expense-fixed", concept="Apartado emergencia",
        monto=80000, moneda="NIO", categoryId="f-ahorro", subId="f-ahorro.emergencia",
        sourceId="cta-rep", seriesId="ser-emerg", fund="aparte")
    # un dolar suelto para las dos monedas
    add(fecha="2026-11-09", kind="income-variable", concept="Propina en dolares",
        monto=2000, moneda="USD", categoryId="", sourceId="cta-caja")

    return {
        "id": "L1",
        "nombre": "Taller Rueda Norte",
        "oficio": "mecanico de motos",
        "hoy": hoy,
        "lang": "es",
        "display": "NIO",
        "voz": "taller nicaraguense, frases de mostrador",
        "cuentas": cuentas,
        "sin_cuentas": False,
        "prestamos": [{
            "id": "loan-yunque", "lender": "Cooperativa El Yunque", "who": "entity",
            "kind": "plain", "amountMinor": 4200000, "currency": "NIO", "aprBps": 0,
            "takenOn": "2026-05-10", "dueDay": 10, "book": "fixed", "note": "prestamo de herramienta",
            "cuotaMinor": 420000,
        }],
        "tarjetas": [],
        "prestados": [],
        "remitPeople": [{"id": "rp-nubia", "name": "Tia Nubia"}],
        "people": [{"id": "pe-nubia", "name": "Tia Nubia", "birthday": "1968-03-12", "dates": [], "note": ""}],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Banco del Farallon",
            "persona": "Primo Zacarías",
            "categoria": "jardineria lunar",
            "prestamo": "Prestamo del cometa",
        },
        "proporcion_huecos": 0.10,
    }


def L2():
    """Panaderia en dolares, sin cuentas, sin deudas, ventas densas."""
    hoy = "2026-12-10"
    lines = []
    n = 0

    def add(**kw):
        nonlocal n
        n += 1
        kw.setdefault("id", f"l2-{n:04d}")
        lines.append(kw)

    # ventas diarias 1 oct – 10 dic
    from datetime import date, timedelta
    d = date(2026, 10, 1)
    fin = date(2026, 12, 10)
    while d <= fin:
        iso = d.isoformat()
        monto = 4200 + (d.day * 37) % 1800  # 42.00–59.99
        add(fecha=iso, kind="income-variable", concept="Venta de pan",
            monto=monto, moneda="USD", categoryId="")
        if d.weekday() < 6:
            add(fecha=iso, kind="expense-variable", concept="Harina y levadura",
                monto=1600 + (d.day % 5) * 50, moneda="USD",
                categoryId="f-alimentos", subId="f-alimentos.despensa")
        d += timedelta(days=1)
    add(fecha="2026-12-01", kind="expense-fixed", concept="Renta del local",
        monto=18000, moneda="USD", categoryId="f-casa", subId="f-casa.renta")
    add(fecha="2026-11-01", kind="expense-fixed", concept="Renta del local",
        monto=18000, moneda="USD", categoryId="f-casa", subId="f-casa.renta")
    add(fecha="2026-10-01", kind="expense-fixed", concept="Renta del local",
        monto=18000, moneda="USD", categoryId="f-casa", subId="f-casa.renta")
    add(fecha="2026-12-03", kind="expense-fixed", concept="Luz del horno",
        monto=5400, moneda="USD", categoryId="f-casa", subId="f-casa.servicios")
    add(fecha="2026-12-05", kind="income-variable", concept="Venta de quequis",
        monto=3500, moneda="USD", categoryId="")
    # cordobas de vuelto
    add(fecha="2026-12-04", kind="expense-variable", concept="Pasaje en bus",
        monto=1500, moneda="NIO", categoryId="f-transporte", subId="f-transporte.publico")

    return {
        "id": "L2",
        "nombre": "Panaderia Masa Clara",
        "oficio": "panadera",
        "hoy": hoy,
        "lang": "es",
        "display": "USD",
        "voz": "panadera, frases cortas de caja",
        "cuentas": [],
        "sin_cuentas": True,
        "prestamos": [],
        "tarjetas": [],
        "prestados": [],
        "remitPeople": [],
        "people": [],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Cuenta Bahia Inventada",
            "persona": "Cliente Fantasma",
            "categoria": "repuestos de tractor",
            "prestamo": "Deuda del molino",
        },
        "proporcion_huecos": 0.12,
    }


def L3():
    """Enfermera, mixto, cuentas, apartados, sin remesas."""
    hoy = "2026-10-22"
    cuentas = [
        {"id": "cta-nom", "nombre": "Nomina Rio", "kind": "checking", "moneda": "NIO", "saldo": 1248000},
        {"id": "cta-usd", "nombre": "Dolares Guardados", "kind": "savings", "moneda": "USD", "saldo": 64000},
    ]
    lines = []
    n = 0

    def add(**kw):
        nonlocal n
        n += 1
        kw.setdefault("id", f"l3-{n:04d}")
        lines.append(kw)

    for mes in ["2026-07", "2026-08", "2026-09", "2026-10"]:
        add(fecha=f"{mes}-15", kind="income-fixed", concept="Sueldo de clinica",
            monto=1850000, moneda="NIO", categoryId="", sourceId="cta-nom")
        add(fecha=f"{mes}-28" if mes != "2026-10" else "2026-10-20", kind="income-variable",
            concept="Turno extra de noche", monto=420000, moneda="NIO", categoryId="", sourceId="cta-nom")
        add(fecha=f"{mes}-02", kind="expense-fixed", concept="Renta del cuarto",
            monto=650000, moneda="NIO", categoryId="f-casa", subId="f-casa.renta", sourceId="cta-nom")
        add(fecha=f"{mes}-06", kind="expense-fixed", concept="Internet",
            monto=95000, moneda="NIO", categoryId="f-casa", subId="f-casa.internet", sourceId="cta-nom")
        add(fecha=f"{mes}-08", kind="expense-variable", concept="Pasaje de bus",
            monto=24000, moneda="NIO", categoryId="f-transporte", subId="f-transporte.publico", sourceId="cta-nom")
        add(fecha=f"{mes}-18", kind="expense-fixed", concept="Apartado Fondo Techo",
            monto=200000, moneda="NIO", categoryId="f-ahorro", subId="f-ahorro.meta",
            sourceId="cta-nom", seriesId="ser-techo", fund="aparte")
    add(fecha="2026-10-09", kind="expense-variable", concept="Uniforme",
        monto=85000, moneda="NIO", categoryId="v-personales", subId="v-personales.ropa", sourceId="cta-nom")
    add(fecha="2026-10-12", kind="income-variable", concept="Pago en dolares de un paciente",
        monto=4000, moneda="USD", categoryId="", sourceId="cta-usd")
    add(fecha="2026-09-21", kind="expense-variable", concept="Cafe del hospital",
        monto=3500, moneda="NIO", categoryId="v-hormiga", subId="v-hormiga.cafe", sourceId="cta-nom")
    add(fecha="2026-10-21", kind="expense-variable", concept="Cafe del hospital",
        monto=3500, moneda="NIO", categoryId="v-hormiga", subId="v-hormiga.cafe", sourceId="cta-nom")

    return {
        "id": "L3",
        "nombre": "Turnos de clinica",
        "oficio": "enfermera",
        "hoy": hoy,
        "lang": "es",
        "display": "NIO",
        "voz": "enfermera, frases de turno y de casa",
        "cuentas": cuentas,
        "sin_cuentas": False,
        "prestamos": [],
        "tarjetas": [],
        "prestados": [],
        "remitPeople": [],
        "people": [],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Banco del Farallon",
            "persona": "Doctor Inexistente",
            "categoria": "gasolina de avion",
            "prestamo": "Credito del turno",
        },
        "proporcion_huecos": 0.09,
    }


def L4():
    """Libro recien nacido, pocos movimientos, muchos huecos."""
    hoy = "2026-12-03"
    lines = [
        {"id": "l4-0001", "fecha": "2026-12-01", "kind": "income-variable", "concept": "Primer cobro",
         "monto": 250000, "moneda": "NIO", "categoryId": ""},
        {"id": "l4-0002", "fecha": "2026-12-02", "kind": "expense-variable", "concept": "Pasaje",
         "monto": 1500, "moneda": "NIO", "categoryId": "f-transporte", "subId": "f-transporte.publico"},
        {"id": "l4-0003", "fecha": "2026-12-03", "kind": "expense-variable", "concept": "Desayuno",
         "monto": 8000, "moneda": "NIO", "categoryId": "v-hormiga", "subId": "v-hormiga.cafe"},
        {"id": "l4-0004", "fecha": "2026-12-02", "kind": "income-variable", "concept": "Venta de un termo",
         "monto": 1200, "moneda": "USD", "categoryId": ""},
    ]
    return {
        "id": "L4",
        "nombre": "Libro recien nacido",
        "oficio": "oficio que empieza",
        "hoy": hoy,
        "lang": "es",
        "display": "NIO",
        "voz": "persona que acaba de abrir el libro, duda y pregunta corto",
        "cuentas": [],
        "sin_cuentas": True,
        "prestamos": [],
        "tarjetas": [],
        "prestados": [],
        "remitPeople": [],
        "people": [],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Cuenta que no abri",
            "persona": "Alguien que no anote",
            "categoria": "colegiatura",
            "prestamo": "Prestamo que no pedi",
        },
        "proporcion_huecos": 0.18,
    }


def L5():
    """Casa de remesas: recibe y envia, dos monedas."""
    hoy = "2026-09-15"
    cuentas = [
        {"id": "cta-casa", "nombre": "Cuenta de la casa", "kind": "checking", "moneda": "NIO", "saldo": 540000},
        {"id": "cta-giro", "nombre": "Giros en dolares", "kind": "checking", "moneda": "USD", "saldo": 28500},
    ]
    lines = []
    n = 0

    def add(**kw):
        nonlocal n
        n += 1
        kw.setdefault("id", f"l5-{n:04d}")
        lines.append(kw)

    for mes in ["2026-06", "2026-07", "2026-08", "2026-09"]:
        add(fecha=f"{mes}-05", kind="income-variable", concept="Remesa de Hermano Quino",
            monto=22000, moneda="USD", categoryId="", sourceId="cta-giro")
        add(fecha=f"{mes}-07", kind="expense-variable", concept="Envio a Abuela Sira",
            monto=8000, moneda="USD", categoryId="v-remesas", subId="v-remesas.envios",
            sourceId="cta-giro", to="rp-sira")
        add(fecha=f"{mes}-12", kind="expense-variable", concept="Envio a Primo Dario",
            monto=45000, moneda="NIO", categoryId="v-remesas", subId="v-remesas.envios",
            sourceId="cta-casa", to="rp-dario")
        add(fecha=f"{mes}-01", kind="expense-fixed", concept="Renta",
            monto=420000, moneda="NIO", categoryId="f-casa", subId="f-casa.renta", sourceId="cta-casa")
        add(fecha=f"{mes}-03", kind="income-fixed", concept="Costura por encargo",
            monto=180000, moneda="NIO", categoryId="", sourceId="cta-casa")
    add(fecha="2026-09-10", kind="expense-variable", concept="Mercado",
        monto=67000, moneda="NIO", categoryId="f-alimentos", subId="f-alimentos.despensa", sourceId="cta-casa")
    add(fecha="2026-09-14", kind="expense-variable", concept="Cafe",
        monto=2500, moneda="NIO", categoryId="v-hormiga", subId="v-hormiga.cafe", sourceId="cta-casa")

    return {
        "id": "L5",
        "nombre": "Casa de remesas",
        "oficio": "costura y remesas",
        "hoy": hoy,
        "lang": "es",
        "display": "NIO",
        "voz": "casa que vive de giros, nombra personas",
        "cuentas": cuentas,
        "sin_cuentas": False,
        "prestamos": [],
        "tarjetas": [],
        "prestados": [],
        "remitPeople": [
            {"id": "rp-sira", "name": "Abuela Sira"},
            {"id": "rp-dario", "name": "Primo Dario"},
        ],
        "people": [
            {"id": "pe-sira", "name": "Abuela Sira", "birthday": "1949-11-02", "dates": [], "note": ""},
            {"id": "pe-dario", "name": "Primo Dario", "birthday": "1994-04-18", "dates": [], "note": ""},
            {"id": "pe-quino", "name": "Hermano Quino", "birthday": "1988-01-09", "dates": [], "note": ""},
        ],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Cuenta del muelle",
            "persona": "Tio Que No Existe",
            "categoria": "colegio privado",
            "prestamo": "Prestamo del coyote",
        },
        "proporcion_huecos": 0.10,
    }


def L6():
    """Deudas y tarjeta, sin apartados."""
    hoy = "2026-08-28"
    cuentas = [
        {"id": "cta-pago", "nombre": "Cuenta de pagos", "kind": "checking", "moneda": "USD", "saldo": 91000},
    ]
    lines = []
    n = 0

    def add(**kw):
        nonlocal n
        n += 1
        kw.setdefault("id", f"l6-{n:04d}")
        lines.append(kw)

    for mes in ["2026-05", "2026-06", "2026-07", "2026-08"]:
        add(fecha=f"{mes}-01", kind="income-fixed", concept="Sueldo de bodega",
            monto=78000, moneda="USD", categoryId="", sourceId="cta-pago")
        add(fecha=f"{mes}-03", kind="expense-fixed", concept="Renta",
            monto=32000, moneda="USD", categoryId="f-casa", subId="f-casa.renta", sourceId="cta-pago")
        add(fecha=f"{mes}-08", kind="expense-variable", concept="Super",
            monto=14500, moneda="USD", categoryId="f-alimentos", subId="f-alimentos.despensa", sourceId="cta-pago")
        add(fecha=f"{mes}-12", kind="expense-fixed", concept="Cuota Financiera Bruma",
            monto=9500, moneda="USD", categoryId="f-creditos", subId="f-creditos.personal",
            sourceId="cta-pago", loanId="loan-bruma")
        add(fecha=f"{mes}-16", kind="subscription", concept="Cuota de telefono",
            monto=2800, moneda="USD", categoryId="f-casa", subId="f-casa.internet", sourceId="cta-pago")
        # compra con tarjeta: gasto
        add(fecha=f"{mes}-18", kind="purchase", concept="Compra en pulperia con Nexo Azul",
            monto=4200, moneda="USD", categoryId="f-alimentos", subId="f-alimentos.despensa")
        # pago de tarjeta: transferencia, no gasto
        add(fecha=f"{mes}-20", kind="expense-fixed", concept="Pago tarjeta Nexo Azul",
            monto=4200, moneda="USD", categoryId="f-creditos", subId="f-creditos.tarjetas",
            sourceId="cta-pago", cardId="card-nexo", xfer=True, active=False)
    add(fecha="2026-08-22", kind="expense-variable", concept="Taxi",
        monto=900, moneda="USD", categoryId="f-transporte", subId="f-transporte.publico", sourceId="cta-pago")
    add(fecha="2026-08-25", kind="expense-variable", concept="Cordobas de mercado",
        monto=36000, moneda="NIO", categoryId="f-alimentos", subId="f-alimentos.despensa")

    return {
        "id": "L6",
        "nombre": "Deudas y tarjeta",
        "oficio": "bodeguero",
        "hoy": hoy,
        "lang": "en",
        "display": "USD",
        "voz": "bodeguero bilingue, mezcla ingles de trabajo",
        "cuentas": cuentas,
        "sin_cuentas": False,
        "prestamos": [{
            "id": "loan-bruma", "lender": "Financiera Bruma", "who": "entity",
            "kind": "plain", "amountMinor": 114000, "currency": "USD", "aprBps": 0,
            "takenOn": "2026-04-12", "dueDay": 12, "book": "fixed", "note": "prestamo de moto de carga",
            "cuotaMinor": 9500,
        }],
        "tarjetas": [{
            "id": "card-nexo", "name": "Nexo Azul", "issuer": "Nexo", "mark": "",
            "color": "#224466", "last4": "4412", "currency": "USD",
            "limitMinor": 80000, "dueDay": 20, "aprBps": 0, "autopay": False, "rewards": "",
            "snaps": [{"on": "2026-08-28", "at": "2026-08-28T12:00:00.000Z",
                       "balanceMinor": 12600, "limitMinor": 80000, "minMinor": 2500,
                       "dueOn": "2026-09-20", "src": "manual"}],
        }],
        "prestados": [],
        "remitPeople": [],
        "people": [],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Cuenta Polar",
            "persona": "Cobrador Inventado",
            "categoria": "veterinario",
            "prestamo": "Prestamo del astillero",
        },
        "proporcion_huecos": 0.08,
    }


def L7():
    """Costura, ingresos variables, ventas, sin cuentas, con apartado."""
    hoy = "2026-07-12"
    lines = []
    n = 0

    def add(**kw):
        nonlocal n
        n += 1
        kw.setdefault("id", f"l7-{n:04d}")
        lines.append(kw)

    ventas = [
        ("2026-05-04", 180000), ("2026-05-11", 95000), ("2026-05-19", 240000), ("2026-05-27", 70000),
        ("2026-06-03", 210000), ("2026-06-14", 130000), ("2026-06-22", 165000),
        ("2026-07-02", 88000), ("2026-07-08", 155000), ("2026-07-11", 120000),
    ]
    for fecha, monto in ventas:
        add(fecha=fecha, kind="income-variable", concept="Venta de costura",
            monto=monto, moneda="NIO", categoryId="")
    for fecha, monto in [("2026-05-06", 42000), ("2026-06-06", 51000), ("2026-07-06", 38000)]:
        add(fecha=fecha, kind="expense-variable", concept="Tela y hilo",
            monto=monto, moneda="NIO", categoryId="v-personales", subId="v-personales.ropa")
    add(fecha="2026-07-01", kind="expense-fixed", concept="Renta del cuarto",
        monto=280000, moneda="NIO", categoryId="f-casa", subId="f-casa.renta")
    add(fecha="2026-06-01", kind="expense-fixed", concept="Renta del cuarto",
        monto=280000, moneda="NIO", categoryId="f-casa", subId="f-casa.renta")
    add(fecha="2026-05-01", kind="expense-fixed", concept="Renta del cuarto",
        monto=280000, moneda="NIO", categoryId="f-casa", subId="f-casa.renta")
    add(fecha="2026-07-09", kind="expense-fixed", concept="Apartado Tela Nueva",
        monto=60000, moneda="NIO", categoryId="f-ahorro", subId="f-ahorro.meta",
        seriesId="ser-tela", fund="aparte")
    add(fecha="2026-06-09", kind="expense-fixed", concept="Apartado Tela Nueva",
        monto=60000, moneda="NIO", categoryId="f-ahorro", subId="f-ahorro.meta",
        seriesId="ser-tela", fund="aparte")
    add(fecha="2026-07-10", kind="expense-variable", concept="Pasaje",
        monto=2000, moneda="NIO", categoryId="f-transporte", subId="f-transporte.publico")
    add(fecha="2026-07-04", kind="income-variable", concept="Arreglo en dolares",
        monto=1500, moneda="USD", categoryId="")
    # me deben
    add(fecha="2026-06-20", kind="expense-variable", concept="Prestamo a Vecina Lila",
        monto=50000, moneda="NIO", categoryId="v-personales", subId="v-personales.salud")

    return {
        "id": "L7",
        "nombre": "Costura a domicilio",
        "oficio": "costurera",
        "hoy": hoy,
        "lang": "es",
        "display": "NIO",
        "voz": "costurera, habla de encargos y de lo que le deben",
        "cuentas": [],
        "sin_cuentas": True,
        "prestamos": [],
        "tarjetas": [],
        "prestados": [{
            "id": "lent-lila", "person": "Vecina Lila", "kind": "plain",
            "amountMinor": 50000, "currency": "NIO", "aprBps": 0,
            "startedOn": "2026-06-20", "dueOn": "2026-08-20", "note": "para tela",
        }],
        "remitPeople": [],
        "people": [{"id": "pe-lila", "name": "Vecina Lila", "birthday": "1979-09-09", "dates": [], "note": ""}],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Cuenta de la feria",
            "persona": "Cliente Sin Nombre",
            "categoria": "gasolina",
            "prestamo": "Deuda del banco",
        },
        "proporcion_huecos": 0.11,
    }


def L8():
    """Comercio de dos monedas, libro largo desde enero."""
    hoy = "2026-12-20"
    cuentas = [
        {"id": "cta-nio", "nombre": "Caja Cordobas", "kind": "checking", "moneda": "NIO", "saldo": 732000},
        {"id": "cta-usd", "nombre": "Caja Dolares", "kind": "checking", "moneda": "USD", "saldo": 41800},
    ]
    lines = []
    n = 0

    def add(**kw):
        nonlocal n
        n += 1
        kw.setdefault("id", f"l8-{n:04d}")
        lines.append(kw)

    for m in range(1, 13):
        mes = f"2026-{m:02d}"
        add(fecha=f"{mes}-04", kind="income-variable", concept="Venta en cordobas",
            monto=95000 + m * 1200, moneda="NIO", categoryId="", sourceId="cta-nio")
        add(fecha=f"{mes}-08", kind="income-variable", concept="Venta en dolares",
            monto=8500 + m * 80, moneda="USD", categoryId="", sourceId="cta-usd")
        add(fecha=f"{mes}-02", kind="expense-fixed", concept="Renta del puesto",
            monto=180000, moneda="NIO", categoryId="f-casa", subId="f-casa.renta", sourceId="cta-nio")
        add(fecha=f"{mes}-10", kind="expense-variable", concept="Mercaderia",
            monto=42000, moneda="NIO", categoryId="f-alimentos", subId="f-alimentos.despensa", sourceId="cta-nio")
        add(fecha=f"{mes}-15", kind="expense-variable", concept="Flete en dolares",
            monto=2200, moneda="USD", categoryId="f-transporte", subId="f-transporte.publico", sourceId="cta-usd")
        if m <= 12 and f"{mes}-18" <= hoy:
            add(fecha=f"{mes}-18", kind="expense-variable", concept="Envio a Prima Olma",
                monto=3000, moneda="USD", categoryId="v-remesas", subId="v-remesas.envios",
                sourceId="cta-usd", to="rp-olma")
    add(fecha="2026-12-12", kind="expense-fixed", concept="Cuota Prestamo del Puesto",
        monto=15000, moneda="USD", categoryId="f-creditos", subId="f-creditos.personal",
        sourceId="cta-usd", loanId="loan-puesto")
    add(fecha="2026-11-12", kind="expense-fixed", concept="Cuota Prestamo del Puesto",
        monto=15000, moneda="USD", categoryId="f-creditos", subId="f-creditos.personal",
        sourceId="cta-usd", loanId="loan-puesto")
    add(fecha="2026-12-16", kind="expense-fixed", concept="Apartado temporada",
        monto=5000, moneda="USD", categoryId="f-ahorro", subId="f-ahorro.meta",
        sourceId="cta-usd", seriesId="ser-temp", fund="aparte")

    return {
        "id": "L8",
        "nombre": "Puesto de dos monedas",
        "oficio": "comerciante de puesto",
        "hoy": hoy,
        "lang": "es",
        "display": "NIO",
        "voz": "comerciante que piensa en cordobas y cobra dolares",
        "cuentas": cuentas,
        "sin_cuentas": False,
        "prestamos": [{
            "id": "loan-puesto", "lender": "Prestamo del Puesto", "who": "entity",
            "kind": "plain", "amountMinor": 180000, "currency": "USD", "aprBps": 0,
            "takenOn": "2026-10-12", "dueDay": 12, "book": "fixed", "note": "capital de puesto",
            "cuotaMinor": 15000,
        }],
        "tarjetas": [],
        "prestados": [],
        "remitPeople": [{"id": "rp-olma", "name": "Prima Olma"}],
        "people": [{"id": "pe-olma", "name": "Prima Olma", "birthday": "1991-06-06", "dates": [], "note": ""}],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Cuenta del aeropuerto",
            "persona": "Socio Inventado",
            "categoria": "colegiatura",
            "prestamo": "Hipoteca lunar",
        },
        "proporcion_huecos": 0.09,
    }


def ENSAYO():
    hoy = "2026-03-15"
    lines = [
        {"id": "e-1", "fecha": "2026-03-02", "kind": "income-fixed", "concept": "Sueldo de ensayo",
         "monto": 100000, "moneda": "NIO", "categoryId": ""},
        {"id": "e-2", "fecha": "2026-03-05", "kind": "expense-variable", "concept": "Pan de ensayo",
         "monto": 2500, "moneda": "NIO", "categoryId": "f-alimentos", "subId": "f-alimentos.despensa"},
        {"id": "e-3", "fecha": "2026-03-10", "kind": "income-variable", "concept": "Venta de ensayo",
         "monto": 800, "moneda": "USD", "categoryId": ""},
    ]
    return {
        "id": "ENSAYO",
        "nombre": "Mundo de juguete",
        "oficio": "ensayo",
        "hoy": hoy,
        "lang": "es",
        "display": "NIO",
        "voz": "ensayo",
        "cuentas": [],
        "sin_cuentas": True,
        "prestamos": [],
        "tarjetas": [],
        "prestados": [],
        "remitPeople": [],
        "people": [],
        "lineas": lines,
        "huecos_nombres": {
            "cuenta": "Cuenta de juguete",
            "persona": "Nadie de juguete",
            "categoria": "categoria de juguete",
            "prestamo": "deuda de juguete",
        },
        "proporcion_huecos": 0.2,
        "contado": False,
    }


def construir_libro(mundo: dict) -> dict:
    st = {
        "v": 1,
        "structure": estructura(),
        "months": {},
        "settings": settings(mundo["lang"], mundo["display"]),
        "audit": [],
        "revision": 1,
        "updatedAt": f"{mundo['hoy']}T12:00:00.000Z",
    }
    catalog = []
    sources = []
    snaps = {}
    for i, c in enumerate(mundo["cuentas"]):
        catalog.append({
            "id": c["id"], "nameKey": "", "customName": c["nombre"], "icon": "Wallet",
            "hidden": False, "order": 50 + i, "kind": "acct", "urlTemplate": "",
        })
        sources.append({"id": c["id"], "bank": c["nombre"], "kind": c["kind"], "rates": {}, "mine": True})
        snaps[c["id"]] = [{
            "on": mundo["hoy"], "at": f"{mundo['hoy']}T12:00:00.000Z",
            "balanceMinor": c["saldo"], "currency": c["moneda"], "src": "manual",
        }]
    if catalog:
        st["structure"]["catalog"] = catalog
        st["imports"] = {"sources": sources, "rules": [], "maps": {}}
        st["accountSnaps"] = snaps
    if mundo.get("prestamos"):
        st["loans"] = [{k: v for k, v in p.items() if k != "cuotaMinor"} for p in mundo["prestamos"]]
    if mundo.get("tarjetas"):
        st["cards"] = mundo["tarjetas"]
    if mundo.get("prestados"):
        st["lent"] = mundo["prestados"]
    if mundo.get("remitPeople"):
        st["remitPeople"] = mundo["remitPeople"]
    if mundo.get("people"):
        st["people"] = mundo["people"]
    for raw in mundo["lineas"]:
        ln = linea(**raw)
        mk = ln["monthKey"]
        st["months"].setdefault(mk, {"lines": []})
        st["months"][mk]["lines"].append(ln)
    return st


def guardar_mundos():
    out_dir = ROOT / "mundos"
    out_dir.mkdir(parents=True, exist_ok=True)
    for m in mundos():
        libro = construir_libro(m)
        (out_dir / f"{m['id']}.json").write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
        dest = ROOT / ("ensayo" if m["id"] == "ENSAYO" else "libros")
        dest.mkdir(parents=True, exist_ok=True)
        if m["id"] == "ENSAYO":
            (ROOT / "ensayo" / "mundo.json").write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
            (ROOT / "ensayo" / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1), encoding="utf-8")
        else:
            d = ROOT / "libros" / m["id"]
            d.mkdir(parents=True, exist_ok=True)
            (d / "mundo.json").write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
            (d / "libro.json").write_text(json.dumps(libro, ensure_ascii=False, indent=1), encoding="utf-8")
    print("mundos guardados", len(mundos()))


if __name__ == "__main__":
    guardar_mundos()
