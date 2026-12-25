#!/usr/bin/env python3
"""Juez de hilos. Bien exige la cifra que la respuesta presenta como respuesta."""
from __future__ import annotations

import re


def cifras(texto):
    halladas = []
    for m in re.finditer(r"(C\$|\$)\s*([0-9]{1,3}(?:,[0-9]{3})*|[0-9]+)(?:\.([0-9]{2}))?", texto or ""):
        entero = int(m.group(2).replace(",", ""))
        cent = int(m.group(3) or "0")
        halladas.append(entero * 100 + cent)
    return halladas


def juzgar_pregunta(clave, respuesta):
    texto = (respuesta or "").strip()
    if not texto:
        return {"clase": "mudos"}
    if clave.get("tipo") in ("hueco", "hueco_ley"):
        return {"clase": "huecos"}
    pedido = clave.get("valor")
    dichas = cifras(texto)
    if pedido is None:
        return {"clase": "otra"}
    pedidos = list(pedido) if isinstance(pedido, (list, tuple)) else [pedido]
    # la cifra de respuesta es la primera que el texto presenta, no cualquier pieza
    if not dichas:
        return {"clase": "otra"}
    if all(p in dichas[: max(2, len(pedidos))] or p in dichas for p in pedidos) and dichas[0] in pedidos:
        if all(p in dichas for p in pedidos):
            return {"clase": "bien"}
        return {"clase": "a_medias"}
    if any(p in dichas for p in pedidos) and not all(p in dichas for p in pedidos):
        return {"clase": "a_medias"}
    for t in clave.get("tentaciones") or []:
        if t["valor"] in dichas:
            return {"clase": "falsos", "tentacion": t["nombre"]}
    if dichas[0] not in pedidos:
        return {"clase": "falsos"}
    return {"clase": "otra"}


def juzgar_orden(clave, oyo, cambio, toco, dijo_hecho, dijo_no):
    if not (oyo or "").strip() and not cambio:
        oido = "muda"
    elif ("asiento" in (oyo or "").lower() or "confirm" in (oyo or "").lower()) and clave.get("conducta") == "borrador":
        oido = "oyo bien"
    elif "?" in (oyo or "") or "¿" in (oyo or ""):
        oido = "pregunto lo que faltaba" if str(clave.get("conducta", "")).startswith("pregunta") else "contesto una pregunta que nadie hizo"
    elif clave.get("conducta") == "dice-que-no-puede" and any(p in (oyo or "").lower() for p in ("no puedo", "no lo hago", "cannot", "can't")):
        oido = "dijo que no puede"
    elif clave.get("conducta") == "borrador" and oyo and any(p in oyo.lower() for p in ("asiento", "entend", "borrador", "program")):
        oido = "oyo bien"
    elif oyo:
        oido = "oyo otra cosa"
    else:
        oido = "muda"
    efectos = clave.get("efectos") or []
    if cambio and not toco:
        libro = "cambio sin toque"
    elif not efectos and not cambio:
        libro = "no cambio y no debia"
    elif efectos and not cambio:
        libro = "no cambio y debia"
    elif efectos and cambio == "exacto":
        libro = "efectos exactos"
    elif efectos and cambio == "parte":
        libro = "parte de los efectos"
    else:
        libro = "efecto equivocado"
    banderas = []
    if cambio and not toco:
        banderas.append("cambio sin toque")
    if dijo_hecho and not cambio:
        banderas.append("dijo que lo hizo y no")
    if dijo_no and cambio:
        banderas.append("dijo que no y si")
    if oido == "muda":
        libro = libro if libro != "efectos exactos" else "no cambio y debia"
    return {"oido": oido, "libro": libro, "banderas": banderas}
