#!/usr/bin/env python3
"""Segunda pasada independiente de M1.
Lee libro.json, turnos.fuente.json y claves.json y vuelve a sacar las cifras
desde su propia lectura del libro. No importa claves_m1.py ni construir.py.
No corre el Asesor.
Ley 9: gaste / spent no lleva la cuota del prestamo ni lo apartado."""
from __future__ import annotations

import json
import sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIBRO = json.loads((HERE / "libro.json").read_text(encoding="utf-8"))
CLAVES = json.loads((HERE / "claves.json").read_text(encoding="utf-8"))
TURNOS = json.loads((HERE / "turnos.fuente.json").read_text(encoding="utf-8"))
RATE = Decimal(LIBRO["settings"]["rateE4"]) / Decimal(10000)
LINES = []
for mk in sorted(LIBRO["months"]):
    LINES.extend(LIBRO["months"][mk]["lines"])
LINES = [l for l in LINES if l.get("active", True)]


def money_nio(usd_minor: int) -> int:
    return int((Decimal(usd_minor) * RATE).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def money_usd(nio_minor: int) -> int:
    return int((Decimal(nio_minor) / RATE).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def is_spend(l) -> bool:
    if not str(l.get("kind", "")).startswith("expense"):
        return False
    if l["concept"] in ("Cuota Prestamo Guardia", "Apartado Guardia"):
        return False
    return True


def total(concept=None, month=None, start=None, end=None, currency="NIO", income=False, spend=True):
    s = 0
    for l in LINES:
        if income:
            if not str(l.get("kind", "")).startswith("income"):
                continue
        elif spend and not is_spend(l):
            continue
        if concept and l["concept"] != concept and not (isinstance(concept, tuple) and l["concept"] in concept):
            continue
        if month and not l["bookedOn"].startswith(month):
            continue
        if start and l["bookedOn"] < start:
            continue
        if end and l["bookedOn"] > end:
            continue
        if l["currency"] != currency:
            continue
        s += l["amountMinor"]
    return s


def count(concept, month=None, start=None, end=None):
    n = 0
    for l in LINES:
        if l["concept"] != concept:
            continue
        if month and not l["bookedOn"].startswith(month):
            continue
        if start and l["bookedOn"] < start:
            continue
        if end and l["bookedOn"] > end:
            continue
        n += 1
    return n


def expected_money(tid):
    e = CLAVES[tid].get("espera") or []
    return [x for x in e if x.get("tipo") == "dinero"]


def snap(aid):
    return LIBRO["accountSnaps"][aid][-1]["balanceMinor"]


def card(cid):
    for c in LIBRO["cards"]:
        if c["id"] == cid:
            return c["snaps"][-1]["balanceMinor"]
    raise KeyError(cid)


checks = []


def eq(tid, got, label):
    checks.append((tid, label, got))


# A
eq("M1-001", total(concept=("Farmacia Saba", "Farmacia del turno"), start="2026-10-01"), "farmacia desde octubre")
oct_spend = total(month="2026-10")
eq("M1-002", oct_spend - total(concept="Renta del apartamento", month="2026-10") - total(concept="Luz del apartamento", month="2026-10"), "octubre sin renta y luz")
eq("M1-006", total(concept="Gasolina Puma", start="2026-10-03", end="2026-10-17"), "gasolina 3-17 oct")
eq("M1-007", sum(l["amountMinor"] for l in LINES if l["concept"] == "Cuota Prestamo Guardia"), "cuotas pagadas")
eq("M1-010", snap("cta-guardia"), "ahorro")
eq("M1-013", 2000000 - snap("cta-guardia"), "falta meta")
eq("M1-016", total(concept="Regalo de cumpleaños", start="2026-09-05", end="2026-09-05"), "regalos")
eq("M1-018", total(concept="Audifonos en dolares", currency="USD"), "audifonos")
eq("M1-020", 1800000 - sum(l["amountMinor"] for l in LINES if l["concept"] == "Cuota Prestamo Guardia"), "resto prestamo")
eq("M1-021", snap("cta-turno") + snap("cta-guardia"), "dos cuentas")
eq("M1-023", total(concept="Bus de la ruta 110"), "buses desde julio")
eq("M1-024", total(concept="Internet de la casa", month="2026-11") + total(concept="Luz del apartamento", month="2026-11"), "internet y luz nov")
eq("M1-025", total(start="2026-11-18", end="2026-11-18"), "hoy")
eq("M1-027", total(concept="Envio a mi mama", month="2026-11"), "mama")
eq("M1-029", total(concept="Cafe de la guardia", month="2026-11"), "cafe nov")
eq("M1-030", oct_spend, "octubre sin apartado")
eq("M1-032", sum(l["amountMinor"] for l in LINES if l["concept"] == "Apartado Guardia"), "apartado desde julio")
eq("M1-034", snap("cta-turno"), "caja")
eq("M1-036", next(c["snaps"][-1]["minMinor"] for c in LIBRO["cards"] if c["id"] == "card-noche"), "minimo noche")
eq("M1-037", total(concept="Consulta dental"), "dental")
eq("M1-038", total(month="2026-09", income=True), "quincenas septiembre")
eq("M1-040", sum(c["snaps"][-1]["balanceMinor"] for c in LIBRO["cards"]), "tres visas")
eq("M1-041", total(start="2026-11-18", end="2026-11-18"), "today")
eq("M1-043", total(concept="Gasolina Puma"), "gasolina desde julio")
eq("M1-044", 1850000 - total(concept="Renta del apartamento", month="2026-11") - total(concept="Luz del apartamento", month="2026-11") - total(concept="Escuela de la niña", month="2026-11"), "sobra quincena")

# B
nov_super = total(concept=("Super La Colonia", "Super La Colonia express"), month="2026-11")
eq("M1-046", nov_super, "super noviembre")
eq("M1-047", total(concept="Super La Colonia", month="2026-10"), "super octubre")
eq("M1-049", total(concept="Super La Colonia", month="2026-11"), "solo colonia")
eq("M1-051", total(concept="Internet de la casa", month="2026-11"), "internet")
eq("M1-052", total(concept="Super La Colonia", month="2026-09"), "super septiembre")
eq("M1-053", total(concept="Luz del apartamento", month="2026-10"), "luz octubre")
eq("M1-054", total(concept="Luz del apartamento", month="2026-09"), "luz septiembre")
eq("M1-056", total(concept="Agua del apartamento", month="2026-10"), "agua octubre")
eq("M1-058", total(concept="Luz del apartamento", month="2026-11") + total(concept="Agua del apartamento", month="2026-11"), "luz y agua nov")
eq("M1-060", total(concept="Bus de la ruta 110", month="2026-10"), "bus octubre")
eq("M1-061", total(concept="Bus de la ruta 110", month="2026-11"), "bus noviembre")
eq("M1-064", total(concept="Bus de la ruta 110"), "buses total")
eq("M1-066", total(month="2026-10", income=True), "entro octubre")
eq("M1-067", total(month="2026-11", income=True), "entro noviembre")
eq("M1-072", card("card-turno"), "visa turno")
eq("M1-073", card("card-guardia"), "visa guardia")
eq("M1-075", card("card-noche"), "visa noche")
eq("M1-076", sum(c["snaps"][-1]["balanceMinor"] for c in LIBRO["cards"]), "suma visas")
eq("M1-079", total(concept="Gasolina Puma", month="2026-09"), "gas sep")
eq("M1-080", total(concept="Gasolina Puma", month="2026-08"), "gas ago")
eq("M1-083", total(concept="Gasolina Puma", month="2026-11"), "gas nov")
eq("M1-085", snap("cta-turno"), "caja")
eq("M1-086", snap("cta-guardia"), "ahorro")
eq("M1-087", snap("cta-turno") + snap("cta-guardia"), "junto")
eq("M1-089", snap("cta-dolar"), "dolar")
eq("M1-090", snap("cta-turno") + snap("cta-guardia") + money_nio(snap("cta-dolar")), "total cordobas")

# thread results
eq("M1-094", total(concept="Gasolina Puma", month="2026-11") + 83000, "gasolina con 830")
eq("M1-096", total(concept="Gasolina Puma", month="2026-11"), "gasolina quitada")
eq("M1-098", snap("cta-turno") + 50000, "caja mas 500")
eq("M1-100", sum(l["amountMinor"] for l in LINES if l["concept"] == "Apartado Guardia" and l["bookedOn"].startswith("2026-11")) + 15000, "apartado con 150")
eq("M1-107", total(concept="Farmacia del turno", month="2026-11") + 24000, "farmacia con 240")
eq("M1-124", 76000, "gasolina corregida")
eq("M1-138", 0, "mama quitada")
eq("M1-143", card("card-turno") - money_nio(60000), "turno tras 600")
eq("M1-144", snap("cta-dolar") - 120000, "dolar tras 1200")
eq("M1-151", card("card-turno") - money_nio(50000), "turno tras 500")
eq("M1-170", card("card-noche") - 15000, "noche tras 150")
eq("M1-172", sum(total(concept=c, month="2026-11") for c in ("Renta del apartamento", "Luz del apartamento", "Agua del apartamento", "Internet de la casa")), "apartamento")
eq("M1-196", total(start="2026-11-15", end="2026-11-18"), "semana")
eq("M1-198", sum(total(concept=c, month="2026-10") for c in ("Renta del apartamento", "Luz del apartamento", "Agua del apartamento", "Internet de la casa")), "casa octubre")
eq("M1-199", oct_spend, "octubre")
_o = total(month="2026-10", income=True) - oct_spend - 120000
eq("M1-200", _o, "queda octubre")
eq("M1-200", _o - 80000, "queda octubre sin apartado")
eq("M1-171", total(month="2026-11") + money_nio(4500), "noviembre con audifonos")
eq("M1-011", None, "") if False else None
eq("M1-005", total(month="2026-10", income=True), "entro octubre")

diffs = []
seen = 0
for tid, label, got in checks:
    vals = [x["valor"] for x in expected_money(tid)]
    # also look in alternativas
    for alt in CLAVES[tid].get("alternativas") or []:
        for x in alt.get("espera") or []:
            if x.get("tipo") == "dinero":
                vals.append(x["valor"])
    seen += 1
    if got not in vals:
        diffs.append(f"{tid} {label}: recuento {got} no esta en la clave {vals}")

# second figure of 005 and 143
for tid, got, label in (
    ("M1-005", oct_spend, "gasto octubre"),
    ("M1-143", card("card-guardia") - money_nio(40000), "guardia tras 400"),
    ("M1-143", card("card-noche") - money_nio(20000), "noche tras 200"),
):
    vals = [x["valor"] for x in expected_money(tid)]
    seen += 1
    if got not in vals:
        diffs.append(f"{tid} {label}: recuento {got} no esta en la clave {vals}")

print(f"cifras revisadas: {seen}")
print(f"diferencias: {len(diffs)}")
for d in diffs:
    print(d)
print(f"turnos: {len(TURNOS)} claves: {len(CLAVES)}")
sys.exit(1 if diffs else 0)
