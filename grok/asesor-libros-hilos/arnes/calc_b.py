#!/usr/bin/env python3
"""Calculador B. Recorre movimientos por fecha. No importa el calculador A ni Faro."""

def ordenados(libro, hasta):
    filas = []
    for mes, b in libro["months"].items():
        for ln in b["lines"]:
            fecha = ln.get("bookedOn") or mes + "-01"
            if fecha <= hasta and ln.get("active") is not False and not ln.get("xfer") and not ln.get("rest"):
                filas.append(ln)
    filas.sort(key=lambda ln: (ln.get("bookedOn") or "", ln["id"]))
    return filas

def gasto(libro, desde, hasta, contiene=None, moneda=None, excluye=None):
    tot, ids = 0, []
    for ln in ordenados(libro, hasta):
        f = ln.get("bookedOn") or ""
        if not (desde <= f <= hasta):
            continue
        if ln["kind"][:7] != "expense":
            continue
        if ln.get("loanId"):
            continue
        if ln.get("categoryId") == "f-ahorro":
            continue
        nombre = ln["concept"].lower()
        if contiene and contiene.lower() not in nombre:
            continue
        if contiene and contiene.lower() == "super la colonia" and "express" in nombre:
            continue
        if excluye and excluye.lower() in nombre:
            continue
        if moneda and ln["currency"] != moneda:
            continue
        tot += ln["amountMinor"]
        ids.append(ln["id"])
    return tot, ids

def ingreso(libro, desde, hasta, contiene=None, excluye=None):
    tot, ids = 0, []
    for ln in ordenados(libro, hasta):
        f = ln.get("bookedOn") or ""
        if f < desde or not ln["kind"].startswith("income"):
            continue
        nombre = ln["concept"].lower()
        if contiene and contiene.lower() not in nombre:
            continue
        if contiene and contiene.lower() == "super la colonia" and "express" in nombre:
            continue
        if excluye and excluye.lower() in nombre:
            continue
        tot += ln["amountMinor"]
        ids.append(ln["id"])
    return tot, ids

def saldo(libro, cid):
    fotos = sorted(libro["accountSnaps"][cid], key=lambda s: s["on"])
    return fotos[-1]["balanceMinor"]

def tarjeta(libro, cid):
    hallada = [c for c in libro["cards"] if c["id"] == cid][0]
    fotos = sorted(hallada["snaps"], key=lambda s: s["on"])
    return fotos[-1]["balanceMinor"]

def prestamo(libro, hasta):
    loan = libro["loans"][0]
    queda = loan["amountMinor"]
    for ln in ordenados(libro, hasta):
        if ln.get("loanId") == loan["id"]:
            queda -= ln["amountMinor"]
    return queda, loan["amountMinor"] - queda

def apartado(libro, hasta):
    tot = 0
    for ln in ordenados(libro, hasta):
        if ln.get("categoryId") == "f-ahorro" and ln["kind"].startswith("expense"):
            tot += ln["amountMinor"]
    return tot
