#!/usr/bin/env python3
"""Calculador A. Suma líneas. No importa el calculador B ni Faro."""

def vivas(libro, hasta):
    out = []
    for b in libro["months"].values():
        for ln in b["lines"]:
            if ln.get("active") is False or ln.get("xfer") or ln.get("rest"):
                continue
            if (ln.get("bookedOn") or "") <= hasta:
                out.append(ln)
    return out

def gasto(libro, desde, hasta, contiene=None, moneda=None, excluye=None):
    tot, ids = 0, []
    for ln in vivas(libro, hasta):
        f = ln.get("bookedOn") or ""
        if f < desde or f > hasta:
            continue
        if not str(ln["kind"]).startswith("expense"):
            continue
        if ln.get("loanId") or ln.get("categoryId") == "f-ahorro":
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
    for ln in vivas(libro, hasta):
        f = ln.get("bookedOn") or ""
        if f < desde or not str(ln["kind"]).startswith("income"):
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
    return libro["accountSnaps"][cid][-1]["balanceMinor"]

def tarjeta(libro, cid):
    for c in libro["cards"]:
        if c["id"] == cid:
            return c["snaps"][-1]["balanceMinor"]
    return None

def prestamo(libro, hasta):
    loan = libro["loans"][0]
    pagado = sum(ln["amountMinor"] for ln in vivas(libro, hasta) if ln.get("loanId") == loan["id"])
    return loan["amountMinor"] - pagado, pagado

def apartado(libro, hasta):
    return sum(ln["amountMinor"] for ln in vivas(libro, hasta) if ln.get("categoryId") == "f-ahorro" and str(ln["kind"]).startswith("expense"))
