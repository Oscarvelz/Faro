#!/usr/bin/env python3
"""Calculador A: suma las líneas del mundo. No importa Faro ni el calculador B."""
from __future__ import annotations


def lineas(libro, hasta):
    out = []
    for bucket in libro["months"].values():
        for ln in bucket["lines"]:
            if ln.get("xfer") or ln.get("active") is False or ln.get("rest"):
                continue
            fecha = ln.get("bookedOn") or ""
            if fecha and fecha <= hasta:
                out.append(ln)
    return out


def en_mes(ln, mes, hasta):
    fecha = ln.get("bookedOn") or ""
    return fecha.startswith(mes) and fecha <= hasta


def gasto_llano(libro, mes, hasta, moneda=None):
    tot = 0
    usadas = []
    for ln in lineas(libro, hasta):
        if not en_mes(ln, mes, hasta):
            continue
        if not str(ln["kind"]).startswith("expense"):
            continue
        if ln.get("loanId") or ln.get("categoryId") == "f-ahorro":
            continue
        if moneda and ln["currency"] != moneda:
            continue
        tot += ln["amountMinor"]
        usadas.append(ln["id"])
    return tot, usadas


def ingreso_llano(libro, mes, hasta, moneda=None):
    tot = 0
    usadas = []
    for ln in lineas(libro, hasta):
        if not en_mes(ln, mes, hasta):
            continue
        if not str(ln["kind"]).startswith("income") or ln.get("lentId"):
            continue
        if moneda and ln["currency"] != moneda:
            continue
        tot += ln["amountMinor"]
        usadas.append(ln["id"])
    return tot, usadas


def gasto_dia(libro, dia, moneda=None):
    tot = 0
    usadas = []
    for ln in lineas(libro, dia):
        if ln.get("bookedOn") != dia or not str(ln["kind"]).startswith("expense"):
            continue
        if ln.get("loanId") or ln.get("categoryId") == "f-ahorro":
            continue
        if moneda and ln["currency"] != moneda:
            continue
        tot += ln["amountMinor"]
        usadas.append(ln["id"])
    return tot, usadas


def saldo_cuenta(libro, cuenta_id):
    snaps = (libro.get("accountSnaps") or {}).get(cuenta_id) or []
    if not snaps:
        return None, []
    last = snaps[-1]
    return last["balanceMinor"], [f"snap:{cuenta_id}:{last['on']}"]


def saldo_tarjeta(libro, card_id):
    for c in libro.get("cards") or []:
        if c["id"] == card_id:
            snap = c["snaps"][-1]
            return snap["balanceMinor"], [f"snap:{card_id}:{snap['on']}"]
    return None, []


def deuda_prestamo(libro, hasta):
    loan = libro["loans"][0]
    pagado = 0
    usadas = []
    for ln in lineas(libro, hasta):
        if ln.get("loanId") == loan["id"]:
            pagado += ln["amountMinor"]
            usadas.append(ln["id"])
    return max(0, loan["amountMinor"] - pagado), usadas


def ahorro(libro, hasta):
    tot = 0
    usadas = []
    for ln in lineas(libro, hasta):
        if ln.get("categoryId") == "f-ahorro" and str(ln["kind"]).startswith("expense"):
            tot += ln["amountMinor"]
            usadas.append(ln["id"])
    return tot, usadas


def tengo(libro, hasta):
    """Con cuentas: saldos de cuenta + ahorro. El apartado ya salió de la cuenta en la foto."""
    total = {}
    usadas = []
    for cid, snaps in (libro.get("accountSnaps") or {}).items():
        last = snaps[-1]
        total[last["currency"]] = total.get(last["currency"], 0) + last["balanceMinor"]
        usadas.append(f"snap:{cid}")
    ah, ids = ahorro(libro, hasta)
    mon = libro["settings"]["display"]
    # el ahorro de estos mundos está en la moneda de vista
    total[mon] = total.get(mon, 0) + ah
    usadas.extend(ids)
    return total, usadas
