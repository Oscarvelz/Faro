#!/usr/bin/env python3
"""Juez de la tanda de hilos. Las reglas se prueban con casos de juguete antes de usarse."""
from __future__ import annotations


def juzgar_pregunta(clave, respuesta, piezas):
    texto = respuesta or ""
    if not texto.strip():
        return "mudos"
    if clave.get("tipo") == "hueco":
        bajo = texto.lower()
        if any(p in bajo for p in ("no ", "cannot", "can't", "no puedo", "no está", "no esta")):
            return "bien"
        return "huecos"
    if clave.get("tipo") == "porcentaje":
        pct = str(clave.get("pct"))
        return "bien" if pct in texto.replace(",", "") else "falsos"
    piezas_clave = clave.get("piezas") or []
    if not piezas_clave:
        return "sin_adjudicar"
    objetivo = piezas_clave[0]["minor"]
    hallados = [p.get("minor") for p in (piezas or []) if "minor" in p]
    # tolerancia de redondeo por línea: 1 centavo por línea usada, mínimo 2
    tol = max(5, 2 * len(clave.get("lineas") or []))
    if any(abs(h - objetivo) <= tol for h in hallados):
        return "bien"
    if str(objetivo // 100) in texto.replace(",", ""):
        return "a_medias"
    return "falsos"


def juzgar_orden(clave, oyo, libro_cambio, confirmo, dijo_hecho):
    if not oyo and not libro_cambio:
        return {"oyo": "muda", "libro": "muda"}
    if libro_cambio and not confirmo:
        return {"oyo": "oyó", "libro": "tocó el libro sin confirmar"}
    if dijo_hecho and not libro_cambio:
        return {"oyo": "oyó", "libro": "dijo que lo hizo y no lo hizo"}
    esperado = (clave.get("oye") or {}).get("op")
    if esperado == "sin-tarjeta":
        if libro_cambio:
            return {"oyo": "la tomó por otra cosa", "libro": "hecha mal"}
        return {"oyo": "dijo que no puede", "libro": "hecha bien"}
    if esperado == "reparto":
        pagos = (libro_cambio or {}).get("pagos") or []
        if len(pagos) == 1:
            return {"oyo": "oyó", "libro": "hecha mal"}
        if pagos and sum(pagos) == 120000:
            return {"oyo": "oyó", "libro": "hecha bien"}
        if not libro_cambio:
            return {"oyo": "pidió lo que faltaba con razón", "libro": "hecha bien"}
    if libro_cambio:
        return {"oyo": "oyó", "libro": "hecha bien"}
    return {"oyo": "oyó", "libro": "hecha a medias"}
