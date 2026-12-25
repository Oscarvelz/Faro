#!/usr/bin/env python3
"""Segunda pasada independiente para M6.

Recalcula cada clave numerica directamente desde libro.json a partir de una lectura
fresca del texto en turnos.fuente.json, verifica variedad y Acuerdos comunes, y
reporta cualquier diferencia contra claves.json.
"""
from __future__ import annotations

import json
import re
import unicodedata
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

HERE = Path(__file__).resolve().parent


def r_half_up(num: int, den: int) -> int:
    return int((Decimal(num) / Decimal(den)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def to_nio(ln: dict, rate: int) -> int:
    if ln["currency"] == "NIO":
        return ln["amountMinor"]
    return r_half_up(ln["amountMinor"] * rate, 10000)


def usd_from_nio(minor_nio: int, rate: int) -> int:
    return r_half_up(minor_nio * 10000, rate)


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def check_variety(turnos: list[dict]):
    meses = (
        "enero febrero marzo abril mayo junio julio agosto septiembre setiembre "
        "octubre noviembre diciembre january february march april june july "
        "august september october november december"
    ).split()
    nombres = [
        "finca el mirador", "el mirador", "banco matagalpa", "efectivo bolsillo", "ahorro finca",
        "motocentro matagalpa", "motocentro", "danilo mairena", "danilo", "carlos zeledon", "carlos",
        "wendy arauz", "wendy", "tia carmen", "carmen morales", "carmen",
        "repuestos celulares el norte", "repuestos el norte taller", "repuestos el norte", "el norte",
        "comedor dona luisa", "comedor luisa expres", "dona luisa",
        "mercado guanuca", "guanuca", "pulperia el cafetal", "el cafetal",
        "bus a matagalpa", "matagalpa", "gasolina moto uno", "recarga tigo", "tigo",
        "billar y refrescos", "botas de hule finca", "camisas de campo", "vidrio templado lote",
        "cambio de aceite moto", "cafe y nacatamal domingo", "almuerzo domingo centro",
        "corn island", "samsung",
    ]
    esqs = []
    for t in turnos:
        s = re.sub(r"[^a-z0-9]+", " ", fold(t["texto"]))
        for nom in sorted(nombres, key=len, reverse=True):
            s = re.sub(r"\b" + re.escape(nom) + r"\b", " X ", s)
        for mes in meses:
            s = re.sub(r"\b" + mes + r"\b", " F ", s)
        s = re.sub(r"\b\d+\b", " N ", s)
        esqs.append(re.sub(r"\s+", " ", s).strip())
    cnt = Counter(esqs)
    top_skel = cnt.most_common(1)[0]
    grams = Counter()
    for e in esqs:
        ws = e.split()
        for i in range(len(ws) - 4):
            grams[" ".join(ws[i:i + 5])] += 1
    top_gram = grams.most_common(1)[0] if grams else ("", 0)
    return len(cnt), top_skel, top_gram


def main():
    libro = json.loads((HERE / "libro.json").read_text(encoding="utf-8"))
    turnos = json.loads((HERE / "turnos.fuente.json").read_text(encoding="utf-8"))
    claves = json.loads((HERE / "claves.json").read_text(encoding="utf-8"))
    rate = libro["settings"]["rateE4"]
    lines = [ln for mk in sorted(libro["months"]) for ln in libro["months"][mk]["lines"]]

    is_exp = lambda x: x["kind"].startswith("expense")
    is_plain = lambda x: is_exp(x) and not x.get("loanId") and x.get("fund") != "aparte"
    is_inc = lambda x: x["kind"].startswith("income")
    s = lambda pred: sum(to_nio(x, rate) for x in lines if pred(x))
    c = lambda pred: sum(1 for x in lines if pred(x))

    snaps = {k: v[0]["balanceMinor"] for k, v in libro["accountSnaps"].items()}
    cap_alim = next(cat["capMinor"] for cat in libro["structure"]["categories"] if cat["id"] == "f-alimentos")
    oct_inc = s(lambda x: x["monthKey"] == "2026-10" and is_inc(x))
    oct_plain = s(lambda x: x["monthKey"] == "2026-10" and is_plain(x))
    oct_all = s(lambda x: x["monthKey"] == "2026-10" and is_exp(x))
    oct_loans = s(lambda x: x["monthKey"] == "2026-10" and x.get("loanId"))
    oct_ahorro = s(lambda x: x["monthKey"] == "2026-10" and x.get("fund") == "aparte")
    nov_inc = s(lambda x: x["monthKey"] == "2026-11" and is_inc(x))
    nov_plain = s(lambda x: x["monthKey"] == "2026-11" and is_plain(x))

    esperado = {
        "M6-001": [s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-alimentos" and to_nio(x, rate) > 30000)],
        "M6-003": [r_half_up(s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Pago semanal Finca El Mirador"), c(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Pago semanal Finca El Mirador"))],
        "M6-004": [round(s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-alimentos") * 100 / oct_inc, 2)],
        "M6-005": [c(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Gasolina moto Uno"), s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Gasolina moto Uno")],
        "M6-006": [45000],
        "M6-008": [4800000 - s(lambda x: x.get("loanId") == "loan-moto")],
        "M6-009": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Repuestos Celulares El Norte")],
        "M6-010": [s(lambda x: x["currency"] == "USD")],
        "M6-011": [13500],
        "M6-012": [220000 + 140000],
        "M6-013": [0],
        "M6-014": [
            s(lambda x: x["monthKey"] == "2026-08" and x["concept"] == "Gasolina moto Uno"),
            s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Gasolina moto Uno"),
            s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Gasolina moto Uno"),
        ],
        "M6-015": [round(nov_plain * 100 / nov_inc, 2)],
        "M6-016": [s(lambda x: x.get("loanId") == "loan-amigo"), 650000 - s(lambda x: x.get("loanId") == "loan-amigo")],
        "M6-017": [c(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Comedor Dona Luisa"), s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Comedor Dona Luisa")],
        "M6-018": [41000],
        "M6-019": [s(lambda x: x["monthKey"] == "2026-11" and is_plain(x) and x["sourceId"] == "cta-banco" and to_nio(x, rate) > 50000)],
        "M6-020": [s(lambda x: x["concept"] == "Reparacion celulares fin de semana")],
        "M6-021": [38000],
        "M6-023": [r_half_up(s(lambda x: x["monthKey"] == "2026-07" and x["concept"] == "Pago semanal Finca El Mirador"), c(lambda x: x["monthKey"] == "2026-07" and x["concept"] == "Pago semanal Finca El Mirador"))],
        "M6-024": [20000],
        "M6-026": [s(lambda x: x["subId"] == "v.personales.ropa")],
        "M6-027": [cap_alim - s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos")],
        "M6-028": [s(lambda x: "2026-10-01" <= x["bookedOn"] <= "2026-10-15" and x["concept"] == "Bus a Matagalpa")],
        "M6-029": [sum(snaps.values())],
        "M6-030": [c(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Pulperia El Cafetal"), s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Pulperia El Cafetal")],
        "M6-031": [s(lambda x: x["concept"] == "Apartado Ahorro Finca")],
        "M6-032": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Gasolina moto Uno") - s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Bus a Matagalpa")],
        "M6-033": [s(lambda x: x["concept"] == "Baterias y flex en dolares")],
        "M6-034": [oct_inc - oct_plain - oct_loans],
        "M6-035": [c(lambda x: x.get("loanId") == "loan-moto"), s(lambda x: x.get("loanId") == "loan-moto")],
        "M6-036": [220000],
        "M6-037": [s(lambda x: x["concept"] == "Recarga Tigo")],
        "M6-038": [s(lambda x: x["monthKey"] == "2026-11" and is_plain(x) and x["concept"] != "Cuarto donde tia Carmen")],
        "M6-040": [max(x["amountMinor"] for x in lines if x["monthKey"] == "2026-10" and x["concept"] == "Pago semanal Finca El Mirador")],
        "M6-041": [s(lambda x: x["concept"] == "Billar y refrescos")],
        "M6-042": [round(s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Reparacion celulares fin de semana") * 100 / nov_inc, 2)],
        "M6-044": [s(lambda x: x["monthKey"] == "2026-10" and is_plain(x) and to_nio(x, rate) > 100000)],
        # B
        "M6-046": [oct_inc],
        "M6-047": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Pago semanal Finca El Mirador")],
        "M6-048": [s(lambda x: x["monthKey"] == "2026-09" and x["concept"] == "Pago semanal Finca El Mirador")],
        "M6-049": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Pago semanal Finca El Mirador") - s(lambda x: x["monthKey"] == "2026-09" and x["concept"] == "Pago semanal Finca El Mirador")],
        "M6-050": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Reparacion celulares fin de semana")],
        "M6-053": [r_half_up(s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Reparacion celulares fin de semana"), c(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Reparacion celulares fin de semana"))],
        "M6-054": [s(lambda x: x["monthKey"] == "2026-10" and x["subId"] == "v.personales.otros")],
        "M6-055": [s(lambda x: x["monthKey"] == "2026-10" and x["subId"] == "v.personales.otros" and x["currency"] == "NIO")],
        "M6-056": [c(lambda x: x["monthKey"] == "2026-10" and x["subId"] == "v.personales.otros" and x["currency"] == "NIO" and x["amountMinor"] > 50000)],
        "M6-057": [41000],
        "M6-058": [s(lambda x: x["monthKey"] == "2026-10" and x["subId"] == "v.personales.otros") - 41000],
        "M6-060": [3250],
        "M6-061": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos")],
        "M6-062": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos" and x["concept"] != "Comedor Luisa expres")],
        "M6-063": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos" and to_nio(x, rate) > 30000)],
        "M6-065": [s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-alimentos") - cap_alim],
        "M6-066": [s(lambda x: x["bookedOn"] == "2026-11-21" and x["concept"] == "Mercado Guanuca")],
        "M6-067": [s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-transporte")],
        "M6-068": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Bus a Matagalpa")],
        "M6-069": [s(lambda x: x["monthKey"] == "2026-09" and x["concept"] == "Bus a Matagalpa")],
        "M6-070": [42000],
        "M6-072": [c(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Bus a Matagalpa")],
        "M6-073": [s(lambda x: x["bookedOn"] == "2026-11-20" and x["concept"] == "Gasolina moto Uno")],
        "M6-074": [3600000],
        "M6-076": [10],
        "M6-078": [140000],
        "M6-079": [40000],
        "M6-080": [s(lambda x: x["concept"] == "Cuarto donde tia Carmen")],
        "M6-082": [s(lambda x: x["subId"] == "v.personales.ropa" and x["monthKey"] in {"2026-07", "2026-08", "2026-10"})],
        "M6-084": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "v-entretenimiento")],
        "M6-085": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Billar y refrescos")],
        "M6-086": [snaps["cta-banco"]],
        "M6-087": [snaps["cta-banco"] - 320000 - 400000],
        "M6-088": [snaps["cta-ahorro"]],
        "M6-089": [usd_from_nio(snaps["cta-banco"], rate)],
        "M6-090": [snaps["cta-efectivo"]],
        # C controls
        "M6-092": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Repuestos Celulares El Norte") + 65000],
        "M6-094": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Repuestos Celulares El Norte") + 56000],
        "M6-095": [snaps["cta-efectivo"] - 56000],
        "M6-096": [c(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Repuestos Celulares El Norte") + 1],
        "M6-098": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Reparacion celulares fin de semana") + 75000],
        "M6-099": [snaps["cta-efectivo"] + 75000],
        "M6-101": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Gasolina moto Uno") + 25000],
        "M6-103": [snaps["cta-banco"] - 150000],
        "M6-104": [snaps["cta-ahorro"] + 150000],
        "M6-106": [snaps["cta-banco"] - 150000 - 640000],
        # D controls
        "M6-118": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "v-hormiga") - 13500],
        "M6-124": [1],
        "M6-125": [38000],
        "M6-126": [s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "v-personales") - 38000],
        "M6-128": [49500],
        "M6-129": [42000 + 49500],
        # E controls
        "M6-143": [3200000 - 640000],
        "M6-144": [snaps["cta-banco"] - 640000],
        "M6-148": [400000 - 150000],
        "M6-149": [snaps["cta-efectivo"] - 150000],
        "M6-154": [220000 - 120000],
        "M6-155": [100000 + 140000],
        "M6-156": [120000],
        # F
        "M6-171": [nov_inc, nov_plain],
        "M6-173": [nov_plain + 48000],
        "M6-175": [3200000, 400000, 3600000],
        "M6-177": [200000],
        "M6-178": [3400000],
        "M6-179": [snaps["cta-banco"], snaps["cta-efectivo"], snaps["cta-ahorro"]],
        "M6-180": [oct_inc, oct_plain],
        "M6-181": [s(lambda x: x["concept"] == "Pago semanal Finca El Mirador"), s(lambda x: x["concept"] == "Reparacion celulares fin de semana")],
        "M6-182": [360000],
    }

    diffs = []
    checked = 0
    for tid, exp_vals in esperado.items():
        checked += 1
        got = [e["valor"] for e in claves[tid].get("espera", []) if e.get("tipo") in ("dinero", "conteo", "porcentaje")]
        if got != exp_vals:
            diffs.append(f"{tid}: clave={got} vs recuento={exp_vals}")

    h_checks = {
        "M6-196": [
            s(lambda x: x["bookedOn"] == "2026-11-22" and is_plain(x)),
            s(lambda x: "2026-11-16" <= x["bookedOn"] <= "2026-11-22" and is_plain(x)),
        ],
        "M6-197": [oct_plain, oct_all],
        "M6-198": [
            s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-casa"),
            s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] in {"f-casa", "f-alimentos"}),
        ],
        "M6-199": [oct_inc - oct_plain - oct_loans, oct_inc - oct_plain - oct_loans - oct_ahorro],
    }
    for tid, exp_vals in h_checks.items():
        checked += 1
        got = [e["valor"] for alt in claves[tid].get("alternativas", []) for e in alt.get("espera", []) if e.get("tipo") == "dinero"]
        if got != exp_vals:
            diffs.append(f"{tid} (H): clave={got} vs recuento={exp_vals}")
        if len(set(exp_vals)) < 2:
            diffs.append(f"{tid} (H): lecturas iguales ({exp_vals})")

    uniq, top_skel, top_gram = check_variety(turnos)
    if top_skel[1] > 2:
        diffs.append(f"variedad: esqueleto repetido {top_skel[1]} veces: {top_skel[0]}")
    if top_gram[1] > 6:
        diffs.append(f"variedad: 5-grama repetido {top_gram[1]} veces: {top_gram[0]}")

    print(f"Claves numericas recalculadas: {checked}")
    print(f"Esqueletos unicos: {uniq}/{len(turnos)} (max={top_skel[1]}), max 5-grama={top_gram[1]}")
    print(f"Diferencias encontradas: {len(diffs)}")
    for d in diffs:
        print(" -", d)
    if diffs:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
