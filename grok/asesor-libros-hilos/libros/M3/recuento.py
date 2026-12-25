#!/usr/bin/env python3
"""Segunda pasada independiente para M3.
Lee libro.json, turnos.fuente.json y claves.json, recalcula cada cifra numerica
directamente desde el libro (sin reusar codigo de generacion) y reporta diferencias.
"""
from __future__ import annotations

import json
import sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

DIR = Path(__file__).resolve().parent


def load_lines(libro: dict) -> list[dict]:
    out = []
    for mk in sorted(libro["months"]):
        out.extend(libro["months"][mk]["lines"])
    return out


def is_exp(ln: dict) -> bool:
    return ln["kind"].startswith("expense")


def is_inc(ln: dict) -> bool:
    return ln["kind"].startswith("income")


def is_plain_exp(ln: dict) -> bool:
    return is_exp(ln) and not ln.get("loanId") and ln.get("fund") != "aparte"


def nio(usd_minor: int, rate_e4: int) -> int:
    return round(usd_minor * rate_e4 / 10000)


def main() -> int:
    libro = json.loads((DIR / "libro.json").read_text(encoding="utf-8"))
    turnos = json.loads((DIR / "turnos.fuente.json").read_text(encoding="utf-8"))
    claves = json.loads((DIR / "claves.json").read_text(encoding="utf-8"))

    lines = load_lines(libro)
    rate_e4 = libro["settings"]["rateE4"]

    acct = {k: v[-1]["balanceMinor"] for k, v in libro["accountSnaps"].items()}
    card = libro["cards"][0]["snaps"][-1]
    card_bal = card["balanceMinor"]
    card_min = card["minMinor"]
    card_lim = card["limitMinor"]
    loan = libro["loans"][0]
    loan_orig = loan["amountMinor"]
    lent_ramiro = libro["lent"][0]["amountMinor"]
    food_cap = next(c["capMinor"] for c in libro["structure"]["categories"] if c["id"] == "f-alimentos")

    def S(pred):
        return sum(ln["amountMinor"] for ln in lines if pred(ln))

    def C(pred):
        return sum(1 for ln in lines if pred(ln))

    def exp_plain(mk):
        return S(lambda l: l["monthKey"] == mk and is_plain_exp(l))

    def exp_all(mk):
        return S(lambda l: l["monthKey"] == mk and is_exp(l))

    def inc_m(mk):
        return S(lambda l: l["monthKey"] == mk and is_inc(l))

    loan_paid = S(lambda l: l.get("loanId") == "loan-carro")
    loan_rem = loan_orig - loan_paid

    # Lectura fresca independiente de cada turno numerico (espera de dinero/conteo/porcentaje)
    esperado: dict[str, list[tuple[str, int | float, str | None]]] = {
        # Section A
        "M3-001": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] in ("Gasolina Shell", "Gasolina Chevron")), "USD")],
        "M3-002": [("dinero", S(lambda l: "2026-09-01" <= l["bookedOn"] <= "2026-11-19" and l.get("to") == "rem-gloria"), "USD")],
        "M3-003": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Peaje SunPass"), "USD")],
        "M3-005": [("dinero", exp_plain("2026-10") - S(lambda l: l["monthKey"] == "2026-10" and (l["concept"] == "Renta del cuarto" or l["categoryId"] == "f-remesas")), "USD")],
        "M3-006": [
            ("dinero", S(lambda l: l["monthKey"] == "2026-08" and l["concept"] == "Pago semanal entregas"), "USD"),
            ("dinero", S(lambda l: l["monthKey"] == "2026-08" and l["concept"] == "Propinas en efectivo"), "USD"),
        ],
        "M3-007": [("dinero", S(lambda l: l["monthKey"] == "2026-08" and l["categoryId"] == "v-personales"), "USD")],
        "M3-009": [
            ("dinero", 1850, "USD"),
            ("dinero", S(lambda l: l["bookedOn"] == "2026-10-11" and l["concept"] == "Fritanga Pinolera"), "USD"),
        ],
        "M3-010": [
            ("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Supermercado Sedanos"), "USD"),
            ("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Supermercado Sedanos Express"), "USD"),
        ],
        "M3-011": [
            ("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Lavanderia Hialeah"), "USD"),
            ("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Lavado de carro Hialeah"), "USD"),
        ],
        "M3-012": [("dinero", S(lambda l: l["concept"] == "Reembolso seguro Geico"), "USD")],
        "M3-013": [("dinero", lent_ramiro, "USD")],
        "M3-014": [("dinero", loan_paid, "USD"), ("dinero", loan_rem, "USD")],
        "M3-016": [("porcentaje", round(78000 / exp_plain("2026-10") * 100, 2), None)],
        "M3-017": [("dinero", S(lambda l: "2026-10-05" <= l["bookedOn"] <= "2026-10-20" and l["subId"] == "f.transporte.gasolina"), "USD")],
        "M3-018": [("dinero", max(l["amountMinor"] for l in lines if l["monthKey"] == "2026-10" and is_plain_exp(l)), "USD")],
        "M3-019": [("dinero", max(l["amountMinor"] for l in lines if l["monthKey"] == "2026-08" and l["kind"] == "expense-variable" and is_plain_exp(l)), "USD")],
        "M3-020": [("conteo", C(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Propinas en efectivo"), None)],
        "M3-021": [("dinero", S(lambda l: l["categoryId"] == "f-remesas"), "USD")],
        "M3-022": [("dinero", nio(S(lambda l: l["monthKey"] == "2026-11" and l.get("to") == "rem-hector"), rate_e4), "NIO")],
        "M3-023": [("dinero", acct["cta-miami"] + acct["cta-ahorro"] + acct["cta-efectivo"], "USD")],
        "M3-024": [("dinero", S(lambda l: l["monthKey"] == "2026-09" and l["concept"] == "Seguro del carro Geico") - S(lambda l: l["monthKey"] == "2026-08" and l["concept"] == "Seguro del carro Geico"), "USD")],
        "M3-025": [("dinero", food_cap - S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] == "f-alimentos"), "USD")],
        "M3-027": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and is_plain_exp(l) and l.get("sourceId") == "cta-efectivo"), "USD")],
        "M3-028": [("dinero", inc_m("2026-10"), "USD")],
        "M3-029": [("dinero", int((Decimal(S(lambda l: l["monthKey"] == "2026-07" and l["concept"] == "Pago semanal entregas")) / Decimal(C(lambda l: l["monthKey"] == "2026-07" and l["concept"] == "Pago semanal entregas"))).quantize(Decimal("1"), rounding=ROUND_HALF_UP)), "USD")],
        "M3-031": [("dinero", S(lambda l: l["concept"] == "Cafecito en la ruta"), "USD")],
        "M3-032": [("dinero", sorted([l for l in lines if "Taller El Paisa" in l["concept"]], key=lambda x: x["bookedOn"])[-1]["amountMinor"], "USD")],
        "M3-033": [("dinero", S(lambda l: l["subId"] == "v.transporte.mantenimiento"), "USD")],
        "M3-034": [("dinero", card_bal, "USD"), ("dinero", card_min, "USD")],
        "M3-035": [("dinero", card_lim - card_bal, "USD")],
        "M3-036": [("dinero", S(lambda l: l["concept"] == "Apartado emergencia"), "USD")],
        "M3-037": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["categoryId"] == "v-entretenimiento") - S(lambda l: l["monthKey"] == "2026-09" and l["categoryId"] == "v-entretenimiento"), "USD")],
        "M3-038": [("dinero", S(lambda l: l["monthKey"] in ("2026-10", "2026-11") and l["concept"] == "Farmacia Walgreens"), "USD")],
        "M3-040": [("dinero", nio(acct["cta-ahorro"], rate_e4), "NIO")],
        "M3-041": [
            ("conteo", C(lambda l: l["concept"] == "Barberia La Esquina"), None),
            ("dinero", S(lambda l: l["concept"] == "Barberia La Esquina"), "USD"),
        ],
        "M3-042": [("dinero", S(lambda l: l["bookedOn"] == "2026-11-19" and is_exp(l)), "USD")],
        "M3-043": [("dinero", inc_m("2026-09") - exp_all("2026-09"), "USD")],
        "M3-044": [
            ("dinero", S(lambda l: l["monthKey"] == "2026-10" and l.get("to") == "rem-gloria"), "USD"),
            ("dinero", S(lambda l: l["monthKey"] == "2026-10" and l.get("to") == "rem-hector"), "USD"),
        ],
        "M3-045": [
            ("conteo", C(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Pago semanal entregas"), None),
            ("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Pago semanal entregas"), "USD"),
        ],
        # Section B
        "M3-046": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["subId"] == "f.transporte.gasolina"), "USD")],
        "M3-047": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Peaje SunPass"), "USD")],
        "M3-048": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["subId"] == "f.transporte.gasolina"), "USD")],
        "M3-049": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Gasolina Shell"), "USD")],
        "M3-050": [("dinero", nio(S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Gasolina Shell"), rate_e4), "NIO")],
        "M3-051": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l.get("to") == "rem-gloria"), "USD")],
        "M3-052": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l.get("to") == "rem-hector"), "USD")],
        "M3-053": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l.get("to") == "rem-gloria"), "USD")],
        "M3-055": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["categoryId"] == "v-entretenimiento"), "USD")],
        "M3-056": [
            ("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Fritanga Pinolera"), "USD"),
            ("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Pollo Tropical"), "USD"),
        ],
        "M3-057": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Pollo Tropical"), "USD")],
        "M3-059": [("conteo", C(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Fritanga Pinolera"), None)],
        "M3-060": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["categoryId"] == "f-alimentos"), "USD")],
        "M3-061": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Supermercado Sedanos"), "USD")],
        "M3-063": [("dinero", S(lambda l: l["monthKey"] == "2026-08" and l["concept"] == "Supermercado Sedanos"), "USD")],
        "M3-064": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["subId"] == "v.transporte.mantenimiento"), "USD")],
        "M3-065": [("dinero", max(l["amountMinor"] for l in lines if l["monthKey"] == "2026-10" and l["subId"] == "v.transporte.mantenimiento"), "USD")],
        "M3-066": [("dinero", S(lambda l: l["monthKey"] == "2026-09" and l["subId"] == "v.transporte.mantenimiento"), "USD")],
        "M3-067": [("dinero", S(lambda l: l["monthKey"] == "2026-07" and l["subId"] == "v.transporte.mantenimiento"), "USD")],
        "M3-068": [("dinero", acct["cta-ahorro"], "USD")],
        "M3-069": [("dinero", acct["cta-miami"], "USD")],
        "M3-070": [("dinero", acct["cta-efectivo"], "USD")],
        "M3-072": [("dinero", nio(acct["cta-efectivo"], rate_e4), "NIO")],
        "M3-073": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Pago semanal entregas"), "USD")],
        "M3-074": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Propinas en efectivo"), "USD")],
        "M3-076": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Pago semanal entregas"), "USD")],
        "M3-077": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["kind"] == "expense-fixed"), "USD")],
        "M3-078": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["kind"] == "expense-fixed" and l["concept"] != "Renta del cuarto"), "USD")],
        "M3-079": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Seguro del carro Geico") - S(lambda l: l["monthKey"] == "2026-07" and l["concept"] == "Seguro del carro Geico"), "USD")],
        "M3-080": [("dinero", nio(S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Seguro del carro Geico"), rate_e4), "NIO")],
        "M3-081": [("dinero", S(lambda l: l["monthKey"] == "2026-09" and l["categoryId"] == "v-personales"), "USD")],
        "M3-082": [
            ("dinero", S(lambda l: l["monthKey"] == "2026-09" and l["concept"] == "Barberia La Esquina"), "USD"),
            ("dinero", S(lambda l: l["monthKey"] == "2026-09" and l["concept"] == "Ropa Ross"), "USD"),
        ],
        "M3-084": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["categoryId"] == "v-personales"), "USD")],
        "M3-085": [("dinero", card_bal + loan_rem, "USD")],
        "M3-087": [("dinero", card_bal - lent_ramiro, "USD")],
        "M3-088": [("dinero", exp_plain("2026-11"), "USD")],
        "M3-089": [("dinero", exp_plain("2026-11") - 78000, "USD")],
        # Section C controls
        "M3-093": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["subId"] == "f.transporte.gasolina") + 4850, "USD")],
        "M3-095": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["concept"] == "Propinas en efectivo") + 3700, "USD")],
        "M3-096": [("dinero", acct["cta-efectivo"] + 3700, "USD")],
        "M3-098": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l.get("to") == "rem-hector") + 8500, "USD")],
        "M3-099": [("dinero", acct["cta-miami"] - 8500, "USD")],
        "M3-102": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] == "f-alimentos") + 5240, "USD")],
        "M3-104": [("dinero", acct["cta-ahorro"] + 25000, "USD")],
        "M3-105": [("dinero", acct["cta-miami"] - 25000, "USD")],
        "M3-108": [("dinero", lent_ramiro + 9000, "USD")],
        "M3-109": [("dinero", acct["cta-efectivo"] - 9000, "USD")],
        # Section D controls
        "M3-117": [("dinero", S(lambda l: l["bookedOn"] == "2026-11-19" and is_exp(l)) - 625, "USD")],
        "M3-120": [("dinero", S(lambda l: l["bookedOn"] == "2026-10-11" and l["concept"] == "Fritanga Pinolera") - 1850, "USD")],
        "M3-121": [("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["concept"] == "Fritanga Pinolera") - 1850, "USD")],
        "M3-123": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["subId"] == "v.transporte.mantenimiento") + (11200 - 9500), "USD")],
        "M3-129": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l.get("to") == "rem-gloria") + (17500 - 16000), "USD")],
        "M3-130": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] == "f-remesas") + (17500 - 16000), "USD")],
        "M3-134": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["subId"] == "v.transporte.mantenimiento") - 2000, "USD")],
        # Section E controls
        "M3-142": [("dinero", card_bal - 45000, "USD")],
        "M3-143": [("dinero", acct["cta-miami"] - 45000, "USD")],
        "M3-146": [("dinero", card_bal - 52000, "USD")],
        "M3-147": [("dinero", card_lim - (card_bal - 52000), "USD")],
        "M3-150": [("dinero", acct["cta-miami"] - card_bal, "USD")],
        "M3-153": [("dinero", card_bal - card_min, "USD"), ("dinero", acct["cta-efectivo"] - card_min, "USD")],
        "M3-156": [("dinero", card_bal - 50000, "USD")],
        "M3-157": [("dinero", loan_rem - 40000, "USD")],
        "M3-158": [("dinero", acct["cta-ahorro"] + 30000, "USD")],
        "M3-160": [("dinero", loan_rem - 25000, "USD")],
        "M3-161": [("dinero", acct["cta-ahorro"] - 25000, "USD")],
        # Section F
        "M3-171": [("dinero", inc_m("2026-11"), "USD"), ("dinero", exp_plain("2026-11"), "USD")],
        "M3-172": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] in ("f-transporte", "v-transporte", "f-seguros")), "USD")],
        "M3-173": [("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] in ("f-transporte", "v-transporte")), "USD")],
        "M3-174": [
            ("dinero", S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] in ("f-transporte", "v-transporte")), "USD"),
            ("dinero", S(lambda l: l["monthKey"] == "2026-10" and l["categoryId"] in ("f-transporte", "v-transporte")), "USD"),
        ],
        "M3-175": [("dinero", inc_m("2026-10"), "USD"), ("dinero", exp_plain("2026-10"), "USD")],
        "M3-177": [("dinero", exp_plain("2026-10") + 3500, "USD")],
        "M3-178": [("dinero", inc_m("2026-10") - (exp_all("2026-10") + 3500), "USD")],
        "M3-179": [("dinero", inc_m("2026-08"), "USD"), ("dinero", exp_plain("2026-08"), "USD")],
        "M3-180": [
            ("dinero", S(lambda l: l.get("to") == "rem-gloria"), "USD"),
            ("dinero", S(lambda l: l.get("to") == "rem-hector"), "USD"),
        ],
        "M3-181": [("dinero", inc_m("2026-07"), "USD"), ("dinero", exp_plain("2026-07"), "USD")],
        "M3-182": [("dinero", S(is_inc), "USD"), ("dinero", S(is_plain_exp), "USD")],
    }

    # Check every numeric turn in claves.json is covered by esperado!
    numeric_in_claves = [
        tid for tid, cl in claves.items()
        if any(e.get("tipo") in ("dinero", "conteo", "porcentaje") for e in cl.get("espera") or [])
    ]
    missing = sorted(set(numeric_in_claves) - set(esperado))
    diffs = []
    checked = 0

    for tid, exp_list in sorted(esperado.items()):
        cl = claves[tid]
        got = [
            (e["tipo"], e["valor"], e.get("moneda"))
            for e in cl.get("espera") or []
            if e.get("tipo") in ("dinero", "conteo", "porcentaje")
        ]
        checked += 1
        if got != exp_list:
            diffs.append((tid, exp_list, got))

    # Also verify Section H numeric alternatives independently!
    h_checks = {
        "M3-196": [
            S(lambda l: "2026-11-16" <= l["bookedOn"] <= "2026-11-19" and is_plain_exp(l)),
            S(lambda l: "2026-11-15" <= l["bookedOn"] <= "2026-11-19" and is_plain_exp(l)),
            S(lambda l: "2026-11-15" <= l["bookedOn"] <= "2026-11-19" and is_exp(l)),
        ],
        "M3-197": [exp_plain("2026-10"), exp_all("2026-10")],
        "M3-198": [
            S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] == "f-casa"),
            S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] in ("f-casa", "f-alimentos")),
            S(lambda l: l["monthKey"] == "2026-11" and l["categoryId"] in ("f-casa", "f-remesas")),
        ],
        "M3-199": [acct["cta-miami"] - round(500000 * 10000 / rate_e4)],
        "M3-200": [
            inc_m("2026-11") - exp_plain("2026-11") - 32000,
            inc_m("2026-11") - exp_all("2026-11"),
        ],
    }
    for tid, vals in h_checks.items():
        got = [
            e["valor"]
            for alt in claves[tid].get("alternativas") or []
            for e in alt.get("espera") or []
            if e.get("tipo") == "dinero"
        ]
        checked += 1
        if got != vals:
            diffs.append((tid, vals, got))

    print(f"Turnos totales: {len(turnos)}")
    print(f"Claves numericas verificadas independientemente: {checked}")
    print(f"Turnos numericos sin cubrir en recuento: {len(missing)} {missing}")
    print(f"Diferencias encontradas: {len(diffs)}")
    for d in diffs:
        print("  DIFF:", d)

    # Acuerdos: cuota metida en tentaciones, si_fallo de si/no, lecturas de queda
    acuerdo_diffs = []
    cuota_ids = ["M3-005", "M3-016", "M3-088", "M3-171", "M3-175", "M3-177", "M3-179", "M3-181", "M3-182"]
    for tid in cuota_ids:
        cl = claves[tid]
        if any("cuota" in (a.get("nombre") or "").lower() for a in cl.get("alternativas") or []):
            acuerdo_diffs.append((tid, "cuota sigue en alternativas"))
        if not any(t.get("nombre") == "cuota metida" for t in cl.get("tentaciones") or []):
            acuerdo_diffs.append((tid, "falta tentacion cuota metida"))
    for tid in ("M3-124", "M3-149"):
        sf = claves[tid].get("si_fallo") or []
        if not (len(sf) == 1 and sf[0].get("tipo") == "si_no" and sf[0].get("valor") is False):
            acuerdo_diffs.append((tid, "si_fallo no es si_no false", sf))
    if claves["M3-178"].get("si_fallo") != [{"tipo": "dinero", "valor": inc_m("2026-10") - exp_all("2026-10"), "moneda": "USD"}]:
        acuerdo_diffs.append(("M3-178", "si_fallo", claves["M3-178"].get("si_fallo")))
    if claves["M3-191"].get("conducta") != "borrador" or claves["M3-191"].get("efectos"):
        acuerdo_diffs.append(("M3-191", claves["M3-191"].get("conducta"), claves["M3-191"].get("efectos")))
    if claves["M3-187"].get("conducta") != "contesta":
        acuerdo_diffs.append(("M3-187", claves["M3-187"].get("conducta")))
    print(f"Diferencias de acuerdos: {len(acuerdo_diffs)}")
    for d in acuerdo_diffs:
        print("  ACUERDO:", d)
    if acuerdo_diffs:
        return 1

    return 1 if (missing or diffs) else 0


if __name__ == "__main__":
    sys.exit(main())
