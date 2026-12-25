#!/usr/bin/env python3
"""Segunda pasada independiente de M5.
Lee libro.json, turnos.fuente.json y claves.json de nuevo y vuelve a sacar cada cifra
desde su propia lectura. No usa construir.py ni claves_m5.py. No corre el Asesor.
Ley 9: el gasto no lleva la cuota del plazo de Ashley."""
from __future__ import annotations

import json
import sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIBRO = json.loads((HERE / "libro.json").read_text(encoding="utf-8"))
TURNOS = {t["id"]: t for t in json.loads((HERE / "turnos.fuente.json").read_text(encoding="utf-8"))}
CLAVES = json.loads((HERE / "claves.json").read_text(encoding="utf-8"))
TASA = Decimal(LIBRO["settings"]["rateE4"]) / Decimal(10000)
LINEAS = [l for m in sorted(LIBRO["months"]) for l in LIBRO["months"][m]["lines"] if l.get("active", True)]


def es_gasto(l, con_cuota=False):
    if not l["kind"].startswith("expense") or l.get("xfer"):
        return False
    if not con_cuota and l.get("loanId"):
        return False
    return True


def total(concepto=None, mes=None, desde=None, hasta=None, ingreso=False, con_cuota=False, mayor_que=None, contar=False):
    xs = []
    for l in LINEAS:
        if ingreso:
            if not l["kind"].startswith("income"):
                continue
        elif not es_gasto(l, con_cuota):
            continue
        if concepto is not None:
            cs = concepto if isinstance(concepto, (list, tuple, set)) else [concepto]
            if l["concept"] not in cs:
                continue
        if mes and l["bookedOn"][:7] != mes:
            continue
        if desde and l["bookedOn"] < desde:
            continue
        if hasta and l["bookedOn"] > hasta:
            continue
        if mayor_que is not None and l["amountMinor"] <= mayor_que:
            continue
        xs.append(l)
    return len(xs) if contar else sum(l["amountMinor"] for l in xs)


def snap_cuenta(cid):
    return LIBRO["accountSnaps"][cid][-1]["balanceMinor"]


def snap_tarjeta(cid):
    return next(c for c in LIBRO["cards"] if c["id"] == cid)["snaps"][-1]


def prestamo():
    loan = LIBRO["loans"][0]
    pagado = sum(l["amountMinor"] for l in LINEAS if l.get("loanId") == loan["id"])
    return loan["amountMinor"] - pagado, pagado


def cordobas(usd):
    return int((Decimal(usd) * TASA).quantize(Decimal(1), ROUND_HALF_UP))


def lecturas():
    R = {}
    oct_, nov, sep, ago, jul = "2026-10", "2026-11", "2026-09", "2026-08", "2026-07"
    R["M5-001"] = [sum(total("Daycare for the girls", m) for m in (sep, oct_, nov))]
    R["M5-002"] = [total(mes=oct_) - total("Apartment rent", oct_) - total("Daycare for the girls", oct_)]
    R["M5-004"] = [max(l["amountMinor"] for l in LINEAS if "2026-11-08" <= l["bookedOn"] <= "2026-11-14" and es_gasto(l, True))]
    R["M5-005"] = [total(mes=oct_, ingreso=True), total(mes=oct_)]
    R["M5-006"] = [total("Salon products Sally Beauty", desde="2026-10-05", hasta="2026-10-25")]
    R["M5-007"] = [prestamo()[1]]
    R["M5-009"] = [LIBRO["lent"][0]["amountMinor"]]
    R["M5-010"] = [snap_cuenta("cta-cash")]
    R["M5-012"] = [total("Chair rent at the salon", nov), total("Salon products Sally Beauty", nov)]
    R["M5-013"] = [prestamo()[0]]
    R["M5-016"] = [total("School shoes for the girls", desde="2026-08-14", hasta="2026-08-14")]
    R["M5-018"] = [total("Hair dryer from Amazon")]
    R["M5-020"] = [prestamo()[0]]
    R["M5-021"] = [snap_cuenta("cta-checking") + snap_cuenta("cta-savings") + snap_cuenta("cta-cash")]
    R["M5-023"] = [total("Chair rent at the salon")]
    R["M5-024"] = [total("Phone bill", nov) + total("Ashley Furniture installment", nov, con_cuota=True)]
    R["M5-025"] = [total(desde="2026-11-20", hasta="2026-11-20")]
    R["M5-027"] = [total("Remittance to mom in Chinandega", nov)]
    R["M5-029"] = [total("Groceries HEB", nov)]
    R["M5-030"] = [total(mes=oct_) - total("Chair rent at the salon", oct_)]
    R["M5-032"] = [total("Tips", ingreso=True)]
    R["M5-033"] = [total("Salon products Sally Beauty", oct_), total("Salon supplies", oct_)]
    R["M5-034"] = [snap_cuenta("cta-savings")]
    R["M5-036"] = [snap_tarjeta("card-chase")["minMinor"]]
    R["M5-037"] = [total("Car repair oil and brakes")]
    R["M5-038"] = [total("Card clients", sep, ingreso=True)]
    R["M5-040"] = [snap_tarjeta(c)["balanceMinor"] for c in ("card-capital", "card-discover", "card-chase")]
    R["M5-041"] = [total(desde="2026-11-20", hasta="2026-11-20")]
    R["M5-042"] = [total("School shoes for the girls", contar=True), total("School shoes for the girls")]
    R["M5-043"] = [total("Phone bill")]
    R["M5-044"] = [total(mes=nov, ingreso=True) - total("Apartment rent", nov) - total("Daycare for the girls", nov) - total("Ashley Furniture installment", nov, con_cuota=True)]
    R["M5-045"] = [total("Chair rent at the salon", desde="2026-11-09", hasta="2026-11-09")]
    R["M5-046"] = [total("Tips", oct_, ingreso=True)]
    R["M5-047"] = [total("Tips", oct_, ingreso=True, contar=True)]
    R["M5-048"] = [total("Tips", sep, ingreso=True)]
    R["M5-049"] = [total("Cash clients", sep, ingreso=True)]
    R["M5-053"] = [total("Groceries HEB", m) for m in (ago, sep, oct_)]
    R["M5-055"] = [total("Groceries HEB", oct_, mayor_que=10000, contar=True)]
    R["M5-056"] = [total("Groceries HEB", ago, mayor_que=10000, contar=True)]
    g = total("Groceries HEB")
    R["M5-057"] = [int((Decimal(g) / total("Groceries HEB", contar=True)).quantize(Decimal(1), ROUND_HALF_UP))]
    R["M5-058"] = [total("Groceries HEB", nov)]
    R["M5-059"] = [total("Remittance to mom in Chinandega")]
    R["M5-060"] = [total("Remittance to mom in Chinandega", contar=True)]
    R["M5-062"] = [cordobas(total("Remittance to mom in Chinandega"))]
    R["M5-063"] = [total("Remittance to mom in Chinandega") - total("Remittance to mom in Chinandega", nov)]
    R["M5-064"] = [LIBRO["lent"][0]["amountMinor"]]
    R["M5-066"] = [total("Chair rent at the salon", oct_)]
    R["M5-067"] = [total("Chair rent at the salon", oct_, contar=True)]
    R["M5-068"] = [total("Chair rent at the salon", ago, contar=True), total("Chair rent at the salon", ago)]
    R["M5-069"] = [15000]
    R["M5-071"] = [total("Salon products Sally Beauty", oct_)]
    R["M5-072"] = [snap_cuenta("cta-checking")]
    R["M5-075"] = [snap_cuenta("cta-savings")]
    R["M5-077"] = [snap_cuenta("cta-nica")]
    R["M5-078"] = [total("Gas station", m) for m in (jul, ago, sep)]
    R["M5-080"] = [total("Gas station", oct_)]
    R["M5-081"] = [int((Decimal(total("Gas station", oct_)) / total("Gas station", oct_, contar=True)).quantize(Decimal(1), ROUND_HALF_UP))]
    R["M5-082"] = [total("Gas station", oct_, contar=True)]
    R["M5-084"] = [total(mes=sep)]
    R["M5-085"] = [total(mes=sep) - total("Apartment rent", sep)]
    R["M5-086"] = [total(mes=sep) - total("Apartment rent", sep) - total("Daycare for the girls", sep)]
    R["M5-087"] = [total(mes=oct_) - total("Apartment rent", oct_) - total("Daycare for the girls", oct_)]
    R["M5-090"] = [total(mes=nov) - total("Apartment rent", nov) - total("Daycare for the girls", nov)]
    R["M5-094"] = [total("Gas station", nov) + 4800]
    R["M5-096"] = [total("Gas station", nov)]
    R["M5-098"] = [snap_cuenta("cta-cash") + 6000]
    R["M5-100"] = [10000]
    R["M5-107"] = [total("Salon products Sally Beauty", nov) + 2700]
    R["M5-124"] = [3500]
    R["M5-135"] = [total("Birthday cake for my daughter")]
    R["M5-138"] = [total("Church offering", nov) - 2500]
    cap = snap_tarjeta("card-capital")["balanceMinor"]
    dis = snap_tarjeta("card-discover")["balanceMinor"]
    cha = snap_tarjeta("card-chase")["balanceMinor"]
    R["M5-142"] = [cap, dis - (120000 - cha), 0]
    R["M5-144"] = [dis - (120000 - cha) // 2]
    R["M5-148"] = [cap - 60000]
    R["M5-152"] = [cha]
    R["M5-155"] = [cap - 50000]
    R["M5-161"] = [snap_cuenta("cta-checking") - 20000]
    R["M5-170"] = [cha]
    R["M5-171"] = [total(mes=nov), total(mes=nov, ingreso=True)]
    R["M5-172"] = [total("Chair rent at the salon", nov) + total("Salon products Sally Beauty", nov) + total("Salon supplies", nov)]
    R["M5-173"] = [total(mes=nov), total(mes=oct_)]
    R["M5-174"] = [total("Remittance to mom in Chinandega"), total("Remittance to mom in Chinandega", contar=True)]
    R["M5-175"] = [snap_cuenta("cta-cash")]
    R["M5-176"] = [v for c in ("card-capital", "card-discover", "card-chase") for v in (snap_tarjeta(c)["balanceMinor"], snap_tarjeta(c)["minMinor"])]
    R["M5-177"] = [total(mes=nov), total(mes=nov, ingreso=True)]
    R["M5-178"] = [total(mes=nov, ingreso=True)]
    R["M5-179"] = [total(mes=oct_), total(mes=oct_, ingreso=True)]
    R["M5-180"] = [total("Daycare for the girls", oct_) + total("School shoes for the girls", oct_)]
    R["M5-181"] = [total(mes=oct_), total(mes=sep)]
    R["M5-182"] = [LIBRO["lent"][0]["amountMinor"]]
    R["M5-191"] = [total("Car repair oil and brakes")]
    R["M5-196"] = [total(desde="2026-11-15", hasta="2026-11-20")]
    R["M5-197"] = [total(mes=oct_)]
    R["M5-198"] = [total("Apartment rent", oct_) + total("Phone bill", oct_)]
    R["M5-199"] = [total(mes=oct_)]
    R["M5-070"] = [total("Chair rent at the salon", oct_) + total("Salon products Sally Beauty", oct_) + total("Salon supplies", oct_)]
    R["M5-073"] = [snap_cuenta("cta-checking") - total("Apartment rent", nov) - total("Daycare for the girls", nov) - total("Phone bill", nov)]  # lo que queda, con signo
    R["M5-074"] = [total("Apartment rent", nov) + total("Daycare for the girls", nov) + total("Phone bill", nov) + 20000 - snap_cuenta("cta-checking")]
    R["M5-076"] = [snap_cuenta("cta-savings"), total("Apartment rent", nov)]
    R["M5-044b"] = []
    R["M5-172b"] = []
    del R["M5-044b"], R["M5-172b"]
    R["M5-051"] = [max(l["amountMinor"] for l in LINEAS if l["concept"] == "Tips" and l["bookedOn"] == max(x["bookedOn"] for x in LINEAS if x["concept"] == "Tips"))]
    R["M5-061"] = [l["amountMinor"] for l in LINEAS if l["concept"] == "Remittance to mom in Chinandega" and l["bookedOn"] == max(x["bookedOn"] for x in LINEAS if x["concept"] == "Remittance to mom in Chinandega")]
    R["M5-022"] = [l["amountMinor"] for l in LINEAS if l["concept"] == "Cash clients" and l["bookedOn"] == "2026-11-20"]
    R["M5-017"] = [l["amountMinor"] for l in LINEAS if l["concept"] == "Refund from Sally Beauty"]
    R["M5-135"] = [total("Birthday cake for my daughter")]
    R["M5-018b"] = []
    del R["M5-018b"]
    R["M5-012b"] = []
    del R["M5-012b"]
    return R


def apoyo_lecturas():
    A = {}
    A["M5-003"] = ([total("Gas station", "2026-10"), total("Groceries HEB", "2026-10")])
    A["M5-008"] = [snap_cuenta("cta-checking")]
    A["M5-014"] = [total("Gas station", "2026-10"), total("Gas station", "2026-09")]
    A["M5-017"] = [total("Refund from Sally Beauty", "2026-09", ingreso=True)]
    A["M5-028"] = [total("Daycare for the girls", "2026-09"), total("Daycare for the girls", "2026-08")]
    A["M5-035"] = [total("Groceries HEB", "2026-08"), total("Groceries HEB", "2026-10")]
    A["M5-039"] = [total("Groceries HEB", "2026-07"), total("Groceries HEB", "2026-11")]
    A["M5-088"] = None
    return A


def dinero(lst):
    return [e["valor"] for e in lst or [] if e.get("tipo") == "dinero"]


def conteos(lst):
    return [e["valor"] for e in lst or [] if e.get("tipo") == "conteo"]


def main():
    difs = []
    revisados = 0
    for tid, vals in lecturas().items():
        k = CLAVES[tid]
        revisados += 1
        esp = list(k.get("espera") or []) + list(k.get("apoyo") or [])
        clave = dinero(esp) + conteos(esp)
        if clave == vals or sorted(clave) == sorted(vals):
            continue
        # conteo y dinero juntos: comparar por tipo
        if sorted(dinero(esp) + conteos(esp)) == sorted(vals):
            continue
        difs.append((tid, TURNOS[tid]["texto"], vals, clave))
    for tid, vals in apoyo_lecturas().items():
        if vals is None:
            continue
        k = CLAVES[tid]
        revisados += 1
        todos = dinero(k.get("espera")) + dinero(k.get("apoyo"))
        if sorted(todos) != sorted(vals):
            difs.append((tid, TURNOS[tid]["texto"], vals, todos))
    # porcentajes
    pct = {
        "M5-011": round(total("Tips", "2026-10", ingreso=True) / total(mes="2026-10", ingreso=True) * 100, 2),
        "M5-050": round(total("Tips", "2026-09", ingreso=True) / total("Cash clients", "2026-09", ingreso=True) * 100, 2),
    }
    for tid, v in pct.items():
        revisados += 1
        got = [e["valor"] for e in CLAVES[tid]["espera"] if e.get("tipo") == "porcentaje"]
        if not got or abs(got[0] - v) > 0.01:
            difs.append((tid, TURNOS[tid]["texto"], v, got))
    # pagos proporcionales
    deuda = {c: snap_tarjeta(c)["balanceMinor"] for c in ("card-capital", "card-discover", "card-chase")}
    suma = sum(deuda.values())
    prop = [int((Decimal(120000) * deuda[c] / suma).quantize(Decimal(1), ROUND_HALF_UP)) for c in deuda]
    filas = [f["monto"] for f in CLAVES["M5-159"]["filas"]]
    revisados += 1
    if filas != prop:
        difs.append(("M5-159", TURNOS["M5-159"]["texto"], prop, filas))
    print("cifras revisadas", revisados)
    print("diferencias", len(difs))
    for x in difs:
        print(x)
    return len(difs)


if __name__ == "__main__":
    sys.exit(1 if main() else 0)
