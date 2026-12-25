#!/usr/bin/env python3
"""Segunda lectura: parte del texto del turno, no del campo pide. No importa calc_a."""
from __future__ import annotations

import re
import unicodedata
import calc_b as B

MESES = {
    "enero": "2026-01", "febrero": "2026-02", "marzo": "2026-03", "abril": "2026-04",
    "mayo": "2026-05", "junio": "2026-06", "julio": "2026-07", "agosto": "2026-08",
    "septiembre": "2026-09", "octubre": "2026-10", "noviembre": "2026-11", "diciembre": "2026-12",
    "october": "2026-10", "november": "2026-11", "september": "2026-09", "august": "2026-08",
}
CONCEPTOS = [
    ("farmacia", "Farmacia"), ("gasolina", "Gasolina"), ("gas ", "Gasolina"),
    ("super express", "express"), ("colonia", "Super La Colonia"), ("super", "Super"),
    ("pulperia", "Pulperia"), ("bus", "Bus"), ("luz", "Luz"), ("agua", "Agua"),
    ("internet", "Internet"), ("escuela", "Escuela"), ("renta", "Renta"),
    ("cafe", "Cafe"), ("comida fuera", "Comida fuera"), ("eating out", "Comida fuera"),
    ("envio", "Envio"), ("regalo", "Regalo"), ("dental", "dental"), ("ropa", "Ropa"),
]


def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def leer(texto, libro, hoy):
    f = fold(texto)
    mes = None
    for nom, key in MESES.items():
        if nom in f:
            mes = key
    concepto = None
    for aguja, nombre in CONCEPTOS:
        if aguja in f:
            concepto = nombre
            break
    if "visa noche" in f or "night card" in f:
        return {"tipo": "tarjeta", "valor": B.tarjeta(libro, "card-noche")}
    if "visa guardia" in f or "visa turno" in f:
        cid = "card-guardia" if "guardia" in f else "card-turno"
        return {"tipo": "tarjeta", "valor": B.tarjeta(libro, cid)}
    if concepto and mes:
        hasta = hoy if mes == hoy[:7] else mes + "-31"
        tot, ids = B.gasto(libro, mes + "-01", hasta, concepto)
        return {"tipo": "gasto", "valor": tot, "lineas": ids, "mes": mes, "concepto": concepto}
    if concepto and ("este mes" in f or "this month" in f):
        tot, ids = B.gasto(libro, hoy[:7] + "-01", hoy, concepto)
        return {"tipo": "gasto", "valor": tot, "lineas": ids, "mes": hoy[:7], "concepto": concepto}
    return None
