#!/usr/bin/env python3
"""Segunda pasada independiente de M2.
Lee libro.json y turnos.fuente.json de nuevo, vuelve a sacar cada cifra desde el texto del turno
(con su propia lectura de conceptos, meses y dias) y la compara con claves.json.
No usa construir.py ni los archivos de claves. No corre el Asesor."""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIBRO = json.loads((HERE / "libro.json").read_text(encoding="utf-8"))
TURNOS = {t["id"]: t for t in json.loads((HERE / "turnos.fuente.json").read_text(encoding="utf-8"))}
CLAVES = json.loads((HERE / "claves.json").read_text(encoding="utf-8"))
TASA = Decimal(LIBRO["settings"]["rateE4"]) / Decimal(10000)
HOY = "2026-11-21"

LINEAS = [l for m in sorted(LIBRO["months"]) for l in LIBRO["months"][m]["lines"] if l.get("active", True)]


def fold(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def gasto(l):
    """Ley 9: el gasto no lleva la cuota del prestamo."""
    return l["kind"].startswith("expense") and not l.get("xfer") and not l.get("loanId")


def pago_salida(l):
    """Todo lo pagado, cuota incluida: solo para 069, que pide la cuota incluida."""
    return l["kind"].startswith("expense") and not l.get("xfer")


def ingreso(l):
    return l["kind"].startswith("income")


def suma(pred, moneda="NIO"):
    return sum(l["amountMinor"] for l in LINEAS if l["currency"] == moneda and pred(l))


def mes(l, m):
    return l["bookedOn"].startswith(m)


def concepto(*partes, sin=()):
    def p(l):
        c = fold(l["concept"])
        return any(fold(x) in c for x in partes) and not any(fold(x) in c for x in sin)
    return p


def entre(a, b):
    return lambda l: a <= l["bookedOn"] <= b


def y(*ps):
    return lambda l: all(p(l) for p in ps)


def a_usd(nio_minor):
    return int((Decimal(nio_minor) / TASA).quantize(Decimal(1), ROUND_HALF_UP))


def a_nio(usd_minor):
    return int((Decimal(usd_minor) * TASA).quantize(Decimal(1), ROUND_HALF_UP))


def saldo_cuenta(cid):
    return LIBRO["accountSnaps"][cid][-1]["balanceMinor"]


def tarjeta(cid):
    c = next(c for c in LIBRO["cards"] if c["id"] == cid)
    return c, c["snaps"][-1]


def deuda_prestamo():
    prestado = LIBRO["loans"][0]["amountMinor"]
    pagado = sum(l["amountMinor"] for l in LINEAS if l.get("loanId") == LIBRO["loans"][0]["id"])
    return prestado - pagado, pagado


HARINA = concepto("harina")
SUAVE = concepto("harina suave")
INTEGRAL = concepto("harina integral")
LENA = concepto("lena")
AYUDA = concepto("ayuda del sabado")
CUOTA = concepto("cuota prestamo")
VENTAS = concepto("venta de pan")

# Lectura fresca de cada texto: id -> lista de cifras (minor) que el texto pide, en orden.
# Solo turnos cuya clave trae cifras. Cada funcion devuelve la lista esperada por la lectura del texto.

def lecturas():
    R = {}
    oct_, nov, sep, ago = "2026-10", "2026-11", "2026-09", "2026-07"
    desde_oct = lambda l: l["bookedOn"] >= "2026-10-01"
    R["M2-001"] = [suma(y(gasto, HARINA, desde_oct))]
    R["M2-002"] = [suma(y(gasto, lambda l: mes(l, oct_))) - suma(y(gasto, concepto("escuela de tomas", "luz de la casa"), lambda l: mes(l, oct_)))]
    R["M2-005"] = [suma(y(ingreso, VENTAS, lambda l: mes(l, oct_))), suma(y(ingreso, concepto("pedido"), lambda l: mes(l, oct_)), "USD"),
                  suma(y(gasto, lambda l: mes(l, oct_))), suma(y(gasto, lambda l: mes(l, oct_)), "USD")]
    R["M2-006"] = [suma(y(gasto, concepto("levadura"), entre("2026-10-01", "2026-10-20")))]
    R["M2-007"] = [deuda_prestamo()[1]]
    R["M2-009"] = [LIBRO["lent"][0]["amountMinor"]]
    R["M2-010"] = [saldo_cuenta("cta-dolares")]
    R["M2-012"] = [suma(y(gasto, SUAVE, lambda l: mes(l, nov))), suma(y(gasto, INTEGRAL, lambda l: mes(l, nov)))]
    R["M2-013"] = [deuda_prestamo()[0]]
    R["M2-015"] = [tarjeta("card-lena")[1]["balanceMinor"]]
    R["M2-016"] = [suma(y(gasto, concepto("bandejas"), entre("2026-09-12", "2026-09-12")))]
    R["M2-017"] = [suma(y(ingreso, concepto("devolucion"), lambda l: mes(l, oct_)))]
    R["M2-018"] = [suma(y(gasto, concepto("moldes"), lambda l: mes(l, oct_)), "USD")]
    R["M2-020"] = [deuda_prestamo()[0]]
    R["M2-021"] = [saldo_cuenta("cta-venta"), saldo_cuenta("cta-casa")]
    R["M2-023"] = [suma(y(gasto, concepto("bus al molino")))]
    R["M2-024"] = [suma(y(gasto, concepto("internet", "agua de la casa"), lambda l: mes(l, nov)))]
    R["M2-025"] = [suma(y(gasto, entre(HOY, HOY)))]
    R["M2-027"] = [suma(y(gasto, AYUDA, lambda l: mes(l, nov)))]
    R["M2-029"] = [suma(y(gasto, concepto("levadura"), lambda l: mes(l, nov)))]
    R["M2-030"] = [suma(y(gasto, lambda l: mes(l, oct_)))]
    R["M2-032"] = [suma(y(ingreso, concepto("pedido")), "USD")]
    R["M2-033"] = [suma(y(gasto, SUAVE, lambda l: mes(l, oct_))), suma(y(gasto, INTEGRAL, lambda l: mes(l, oct_)))]
    R["M2-034"] = [saldo_cuenta("cta-venta")]
    R["M2-036"] = [tarjeta("card-pedido")[1]["minMinor"]]
    R["M2-037"] = [suma(y(gasto, concepto("arreglo de la puerta")))]
    R["M2-038"] = [suma(y(ingreso, concepto("venta de pan del sabado"), lambda l: mes(l, sep)))]
    R["M2-040"] = [tarjeta("card-horno")[1]["balanceMinor"], tarjeta("card-lena")[1]["balanceMinor"], tarjeta("card-pedido")[1]["balanceMinor"]]
    R["M2-041"] = [suma(y(gasto, entre(HOY, HOY)))]
    R["M2-042"] = [suma(y(gasto, concepto("zapatos", "uniforme")))]
    R["M2-043"] = [suma(y(gasto, concepto("azucar")))]
    ventas_nov = suma(y(ingreso, VENTAS, lambda l: mes(l, nov)))
    R["M2-044"] = [ventas_nov - suma(y(pago_salida, concepto("escuela de tomas", "luz de la casa", "cuota prestamo"), lambda l: mes(l, nov)))]  # queda: resta la cuota ya pagada
    R["M2-045"] = [suma(y(gasto, AYUDA, entre("2026-11-07", "2026-11-07")))]
    R["M2-046"] = [suma(y(gasto, HARINA, lambda l: mes(l, nov)))]
    R["M2-047"] = [suma(y(gasto, SUAVE, lambda l: mes(l, nov)))]
    R["M2-048"] = [LIBRO["lent"][0]["amountMinor"]]
    R["M2-049"] = [suma(y(gasto, SUAVE, lambda l: mes(l, oct_)))]
    R["M2-050"] = [suma(y(gasto, SUAVE, lambda l: mes(l, oct_)))]
    R["M2-051"] = [tarjeta("card-horno")[1]["balanceMinor"]]
    R["M2-052"] = [tarjeta("card-lena")[1]["balanceMinor"]]
    R["M2-054"] = [tarjeta("card-pedido")[1]["balanceMinor"]]
    R["M2-056"] = [suma(y(gasto, LENA, lambda l: mes(l, oct_)))]
    R["M2-057"] = [suma(y(gasto, concepto("escuela de tomas"), lambda l: mes(l, oct_)))]
    R["M2-060"] = [suma(y(ingreso, concepto("pedido"), lambda l: mes(l, oct_)), "USD")]
    R["M2-061"] = [a_nio(R["M2-060"][0])]
    R["M2-062"] = [suma(y(ingreso, concepto("venta de pan del sabado"), lambda l: mes(l, oct_)))]
    R["M2-063"] = [suma(y(ingreso, VENTAS, lambda l: mes(l, oct_))) - suma(y(ingreso, concepto("domingo"), lambda l: mes(l, oct_)))]
    R["M2-065"] = [deuda_prestamo()[0]]
    R["M2-066"] = [deuda_prestamo()[1]]
    R["M2-068"] = [LIBRO["lent"][0]["amountMinor"]]
    R["M2-069"] = [suma(y(pago_salida, lambda l: mes(l, oct_)))]
    R["M2-070"] = [suma(y(gasto, lambda l: mes(l, oct_)))]
    R["M2-071"] = [R["M2-070"][0] - suma(y(gasto, AYUDA, lambda l: mes(l, oct_)))]
    R["M2-072"] = [suma(y(gasto, lambda l: mes(l, sep))) - suma(y(gasto, concepto("cuota prestamo", "ayuda del sabado"), lambda l: mes(l, sep)))]
    R["M2-074"] = [l["amountMinor"] for l in LINEAS if "Bandejas" in l["concept"] and l["bookedOn"] == "2026-09-12"]
    R["M2-077"] = [suma(y(gasto, concepto("mercado"), entre("2026-09-12", "2026-09-12"))), suma(y(gasto, AYUDA, entre("2026-09-12", "2026-09-12")))]
    R["M2-078"] = [suma(y(gasto, AYUDA, lambda l: mes(l, sep)))]
    R["M2-079"] = [suma(y(gasto, AYUDA, lambda l: mes(l, "2026-08")))]
    R["M2-081"] = [suma(y(gasto, LENA, lambda l: mes(l, sep)))]
    R["M2-082"] = [suma(y(gasto, concepto("luz"), lambda l: mes(l, sep)))]
    R["M2-083"] = [suma(y(gasto, concepto("agua"), lambda l: mes(l, sep)))]
    R["M2-085"] = [suma(y(gasto, concepto("luz"), lambda l: mes(l, nov)))]
    R["M2-086"] = [saldo_cuenta("cta-dolares")]
    R["M2-087"] = [saldo_cuenta("cta-venta")]
    R["M2-088"] = [a_usd(saldo_cuenta("cta-venta"))]
    R["M2-089"] = [saldo_cuenta("cta-casa")]
    R["M2-090"] = [saldo_cuenta("cta-venta") + saldo_cuenta("cta-casa")]
    lev_nov = suma(y(gasto, concepto("levadura"), lambda l: mes(l, nov)))
    R["M2-094"] = [lev_nov + 83000]   # tras corregir 380 -> 830
    R["M2-096"] = [lev_nov]           # tras quitarla
    R["M2-098"] = [saldo_cuenta("cta-dolares") + 4500]
    R["M2-100"] = [60000]
    R["M2-107"] = [lev_nov + 24000]
    R["M2-124"] = [145000]
    R["M2-135"] = [suma(y(gasto, concepto("bolsas"), entre(HOY, HOY)))]
    R["M2-138"] = [0]
    horno = tarjeta("card-horno")[1]["balanceMinor"]
    lena = tarjeta("card-lena")[1]["balanceMinor"]
    pedido = tarjeta("card-pedido")[1]["balanceMinor"]
    R["M2-143"] = [horno - a_nio(50000), lena - a_nio(40000), pedido - 30000]
    mh = a_usd(tarjeta("card-horno")[1]["minMinor"])
    ml = a_usd(tarjeta("card-lena")[1]["minMinor"])
    mp = tarjeta("card-pedido")[1]["minMinor"]
    resto = 120000 - mh - ml - mp
    R["M2-146"] = [horno - tarjeta("card-horno")[1]["minMinor"] - a_nio(resto)]
    R["M2-150"] = [lena - a_nio(10000)]
    R["M2-152"] = [horno - a_nio(30000), lena - a_nio(30000), pedido - 30000]
    R["M2-156"] = [horno - a_nio(120000)]
    R["M2-162"] = [lena]
    R["M2-165"] = [pedido - 15000]
    R["M2-170"] = [pedido]
    R["M2-171"] = [suma(y(gasto, lambda l: mes(l, nov))), ventas_nov, suma(y(ingreso, concepto("pedido"), lambda l: mes(l, nov)), "USD")]
    insumos = concepto("harina", "lena", "levadura", "azucar", "huevos", "manteca", "mantequilla", "bolsas")
    R["M2-172"] = [suma(y(gasto, insumos, lambda l: mes(l, nov)))]
    R["M2-173"] = [suma(y(gasto, lambda l: mes(l, nov))), suma(y(gasto, lambda l: mes(l, oct_)))]
    R["M2-174"] = [suma(y(gasto, AYUDA))]
    R["M2-175"] = [saldo_cuenta("cta-dolares")]
    R["M2-176"] = [horno, tarjeta("card-horno")[1]["minMinor"], lena, tarjeta("card-lena")[1]["minMinor"], pedido, tarjeta("card-pedido")[1]["minMinor"]]
    R["M2-177"] = R["M2-171"]
    R["M2-178"] = [ventas_nov, suma(y(ingreso, concepto("pedido"), lambda l: mes(l, nov)), "USD")]
    R["M2-179"] = [suma(y(gasto, lambda l: mes(l, oct_))), suma(y(ingreso, VENTAS, lambda l: mes(l, oct_))), suma(y(ingreso, concepto("pedido"), lambda l: mes(l, oct_)), "USD")]
    casa = concepto("luz de la casa", "agua de la casa", "internet")
    R["M2-180"] = [suma(y(gasto, casa, lambda l: mes(l, oct_)))]
    R["M2-181"] = [suma(y(gasto, lambda l: mes(l, oct_))), suma(y(gasto, lambda l: mes(l, sep)))]
    R["M2-182"] = [LIBRO["lent"][0]["amountMinor"]]
    R["M2-191"] = [suma(y(gasto, concepto("arreglo de la puerta")))]
    R["M2-196"] = [suma(y(gasto, entre("2026-11-15", HOY)))]
    R["M2-197"] = [suma(y(gasto, lambda l: mes(l, oct_)))]
    R["M2-198"] = [suma(y(gasto, casa, lambda l: mes(l, oct_)))]
    R["M2-199"] = [suma(y(gasto, lambda l: mes(l, oct_)))]
    return R


def lecturas_apoyo():
    """Cifras de apoyo y conteos de preguntas de si/no o de comparar, releidas del texto."""
    A = {}
    g = lambda *ps: suma(y(pago_salida, *ps))
    A["M2-003"] = ([g(LENA, lambda l: mes(l, "2026-10"))], g(LENA, lambda l: mes(l, "2026-10")) > g(AYUDA, lambda l: mes(l, "2026-10")), [g(AYUDA, lambda l: mes(l, "2026-10"))])
    dia14 = [l for l in LINEAS if l["bookedOn"] == "2026-11-14" and gasto(l)]
    mayor = max(dia14, key=lambda l: l["amountMinor"])
    A["M2-004"] = ([mayor["amountMinor"]], None, [])
    A["M2-008"] = ([saldo_cuenta("cta-dolares")], saldo_cuenta("cta-dolares") >= 120000, [])
    har = suma(y(gasto, HARINA, lambda l: mes(l, "2026-10"))); tot = suma(y(gasto, lambda l: mes(l, "2026-10")))  # ley 9: sin cuota  # gasto ya sin cuota
    A["M2-011"] = ([], round(har / tot * 100, 2), [])
    A["M2-014"] = ([g(LENA, lambda l: mes(l, "2026-10"))], g(LENA, lambda l: mes(l, "2026-10")) > g(LENA, lambda l: mes(l, "2026-09")), [g(LENA, lambda l: mes(l, "2026-09"))])
    A["M2-019"] = ([g(concepto("mantequilla"), lambda l: mes(l, "2026-09"))], g(concepto("mantequilla"), lambda l: mes(l, "2026-09")) == 0, [])
    hoy_venta = [l for l in LINEAS if l["bookedOn"] == HOY and ingreso(l) and "sabado" in l["concept"]]
    A["M2-022"] = ([sum(l["amountMinor"] for l in hoy_venta)], bool(hoy_venta), [])
    A["M2-028"] = ([g(concepto("escuela de tomas"), lambda l: mes(l, "2026-09"))], g(concepto("escuela de tomas"), lambda l: mes(l, "2026-09")) == g(concepto("escuela de tomas"), lambda l: mes(l, "2026-10")), [g(concepto("escuela de tomas"), lambda l: mes(l, "2026-10"))])
    A["M2-031"] = ([g(CUOTA, lambda l: mes(l, "2026-11"))], g(CUOTA, lambda l: mes(l, "2026-11")) > 0, [])
    A["M2-035"] = ([g(concepto("huevos"), lambda l: mes(l, "2026-10"))], None, [g(concepto("huevos"), lambda l: mes(l, "2026-11"))])
    A["M2-039"] = ([g(concepto("agua"), lambda l: mes(l, "2026-08"))], None, [g(concepto("agua"), lambda l: mes(l, "2026-11"))])
    A["M2-058"] = ([g(LENA, lambda l: mes(l, "2026-09"))], g(LENA, lambda l: mes(l, "2026-09")) > g(LENA, lambda l: mes(l, "2026-10")), [g(LENA, lambda l: mes(l, "2026-10"))])
    A["M2-059"] = ([g(LENA, lambda l: mes(l, "2026-10"))], None, [])
    A["M2-080"] = ([g(AYUDA, lambda l: mes(l, "2026-08"))], None, [g(AYUDA, lambda l: mes(l, "2026-09"))])
    A["M2-084"] = ([g(concepto("luz"), lambda l: mes(l, "2026-09"))], g(concepto("luz"), lambda l: mes(l, "2026-09")) > g(concepto("luz"), lambda l: mes(l, "2026-08")), [g(concepto("luz"), lambda l: mes(l, "2026-08"))])
    A["M2-110"] = ([g(concepto("luz"), lambda l: mes(l, "2026-11"))], None, [])
    A["M2-157"] = ([tarjeta("card-pedido")[1]["balanceMinor"]], 120000 <= tarjeta("card-pedido")[1]["balanceMinor"], [])
    return A


def cifras_clave(k):
    out = []
    for e in k.get("espera") or []:
        if e.get("tipo") == "dinero":
            out.append(e["valor"])
    if "si_fallo" in k and isinstance(k["si_fallo"], dict):
        pass
    return out


def main():
    R = lecturas()
    difs = []
    revisados = 0
    for tid, vals in R.items():
        k = CLAVES[tid]
        texto = TURNOS[tid]["texto"]
        clave = cifras_clave(k)
        # apoyo tambien cuenta como cifra de la clave cuando la espera es si/no
        apoyo = [e["valor"] for e in k.get("apoyo") or [] if e.get("tipo") == "dinero"]
        revisados += 1
        if clave == vals or (not clave and apoyo[:len(vals)] == vals):
            continue
        # la clave puede traer cifras de apoyo dentro de espera en otro orden: comparar multiconjuntos si hay si_no
        if sorted(clave) == sorted(vals):
            continue
        difs.append((tid, texto, vals, clave, apoyo))
    # efectos de pagos: revisar montos convertidos en las filas
    pagos = {
        "M2-142": [a_nio(50000), a_nio(40000), 30000],
        "M2-145": None,
        "M2-147": [a_nio(40000), a_nio(40000), 40000],
        "M2-151": [a_nio(30000), a_nio(30000), 30000],
        "M2-154": [a_nio(60000), a_nio(36000), 24000],
        "M2-155": [a_nio(120000)],
        "M2-149": [a_nio(10000)],
    }
    mh = a_usd(tarjeta("card-horno")[1]["minMinor"]); ml = a_usd(tarjeta("card-lena")[1]["minMinor"]); mp = tarjeta("card-pedido")[1]["minMinor"]
    pagos["M2-145"] = [tarjeta("card-horno")[1]["minMinor"], tarjeta("card-lena")[1]["minMinor"], mp, a_nio(120000 - mh - ml - mp)]
    for tid, vals in pagos.items():
        filas = CLAVES[tid].get("filas") or []
        montos = []
        for f in filas:
            if f.get("op") != "abono":
                continue
            if f.get("llega"):
                if f.get("moneda") != "USD":
                    difs.append((tid, "pago sin moneda USD en lo que salio", f, [], []))
                montos.append(f["llega"]["monto"])
            else:
                montos.append(f["monto"])
        revisados += 1
        if montos != vals:
            difs.append((tid, TURNOS[tid]["texto"], vals, montos, []))
    for tid, (ap1, sino, ap2) in lecturas_apoyo().items():
        k = CLAVES[tid]
        revisados += 1
        esp = k.get("espera") or []
        din = [e["valor"] for e in esp if e.get("tipo") == "dinero"]
        apo = [e["valor"] for e in k.get("apoyo") or [] if e.get("tipo") == "dinero"]
        pct = [e["valor"] for e in esp if e.get("tipo") == "porcentaje"]
        todos = din + apo
        mal = False
        if pct:
            mal = abs(pct[0] - sino) > 0.005
        else:
            if sorted(todos) != sorted(ap1 + ap2):
                mal = True
            ks = [e["valor"] for e in esp if e.get("tipo") == "si_no"]
            if sino is not None and ks and ks[0] != sino:
                mal = True
        if mal:
            difs.append((tid, TURNOS[tid]["texto"], (ap1, sino, ap2), esp, k.get("apoyo")))
    print("cifras revisadas", revisados)
    print("diferencias", len(difs))
    for d_ in difs:
        print(d_)
    return len(difs)


if __name__ == "__main__":
    sys.exit(1 if main() else 0)
