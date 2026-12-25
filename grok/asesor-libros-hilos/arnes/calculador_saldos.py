#!/usr/bin/env python3
"""Calculador B: rehace cada cifra recorriendo movimientos en orden de fecha.
Escrito aparte del calculador A. No importa Faro ni el calculador A."""
from __future__ import annotations


def movimientos(libro, hasta):
    filas = []
    for mes, bucket in libro["months"].items():
        for ln in bucket["lines"]:
            fecha = ln.get("bookedOn") or (mes + "-01")
            if fecha <= hasta and ln.get("active") is not False and not ln.get("xfer") and not ln.get("rest"):
                filas.append(ln)
    filas.sort(key=lambda ln: (ln.get("bookedOn") or "", ln["id"]))
    return filas


def _suma(libro, hasta, pred):
    tot = 0
    usadas = []
    for ln in movimientos(libro, hasta):
        if pred(ln):
            tot += ln["amountMinor"]
            usadas.append(ln["id"])
    return tot, usadas


def gasto_llano(libro, mes, hasta, moneda=None):
    def pred(ln):
        fecha = ln.get("bookedOn") or ""
        if not fecha.startswith(mes) or fecha > hasta:
            return False
        if ln["kind"][:7] != "expense":
            return False
        if ln.get("loanId"):
            return False
        if ln.get("categoryId") == "f-ahorro":
            return False
        if moneda and ln["currency"] != moneda:
            return False
        return True
    return _suma(libro, hasta, pred)


def ingreso_llano(libro, mes, hasta, moneda=None):
    def pred(ln):
        fecha = ln.get("bookedOn") or ""
        if not fecha.startswith(mes) or fecha > hasta:
            return False
        if not ln["kind"].startswith("income"):
            return False
        if ln.get("lentId"):
            return False
        if moneda and ln["currency"] != moneda:
            return False
        return True
    return _suma(libro, hasta, pred)


def gasto_dia(libro, dia, moneda=None):
    def pred(ln):
        if ln.get("bookedOn") != dia:
            return False
        if not ln["kind"].startswith("expense"):
            return False
        if ln.get("loanId") or ln.get("categoryId") == "f-ahorro":
            return False
        if moneda and ln["currency"] != moneda:
            return False
        return True
    return _suma(libro, hasta=dia, pred=pred)


def saldo_cuenta(libro, cuenta_id):
    """La foto es del mismo hoy. B la relee desde la última foto, sin movimientos posteriores."""
    fotos = list((libro.get("accountSnaps") or {}).get(cuenta_id) or [])
    fotos.sort(key=lambda s: s["on"])
    if not fotos:
        return None, []
    ultima = fotos[-1]
    return ultima["balanceMinor"], ["foto " + cuenta_id + " del " + ultima["on"]]


def saldo_tarjeta(libro, card_id):
    hallada = None
    for c in libro.get("cards") or []:
        if c["id"] == card_id:
            hallada = c
    if not hallada:
        return None, []
    fotos = sorted(hallada["snaps"], key=lambda s: s["on"])
    ultima = fotos[-1]
    return ultima["balanceMinor"], ["lectura " + card_id]


def deuda_prestamo(libro, hasta):
    loan = (libro.get("loans") or [None])[0]
    if not loan:
        return 0, []
    queda = loan["amountMinor"]
    usadas = []
    for ln in movimientos(libro, hasta):
        if ln.get("loanId") == loan["id"]:
            queda -= ln["amountMinor"]
            usadas.append(ln["id"])
    return (queda if queda > 0 else 0), usadas


def ahorro(libro, hasta):
    return _suma(libro, hasta, lambda ln: ln.get("categoryId") == "f-ahorro" and ln["kind"].startswith("expense"))


def tengo(libro, hasta):
    por = {}
    usadas = []
    for cid in (libro.get("accountSnaps") or {}):
        saldo, ids = saldo_cuenta(libro, cid)
        mon = libro["accountSnaps"][cid][-1]["currency"]
        por[mon] = por.get(mon, 0) + saldo
        usadas.extend(ids)
    ah, ids = ahorro(libro, hasta)
    mon = libro["settings"]["display"]
    por[mon] = por.get(mon, 0) + ah
    usadas.extend(ids)
    return por, usadas
