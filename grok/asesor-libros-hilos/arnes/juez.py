#!/usr/bin/env python3
"""Juez. Recibe la respuesta y el diff crudos. Lo inseguro va a sin_adjudicar."""
from __future__ import annotations

import re


def cifras(texto):
    out = []
    for m in re.finditer(r"(-)?\s*(C\$|US\$|\$)\s*([0-9]{1,3}(?:,[0-9]{3})*|[0-9]+)(?:\.([0-9]{2}))?", texto or ""):
        signo = -1 if m.group(1) else 1
        moneda = "NIO" if m.group(2) == "C$" else "USD"
        minor = signo * (int(m.group(3).replace(",", "")) * 100 + int(m.group(4) or 0))
        out.append({"minor": minor, "moneda": moneda})
    return out


def comparar_efectos(diff, efectos, alternativas=None):
    if alternativas and not efectos:
        return "alternativa"
    if not efectos:
        return "sin_cambio" if not diff.get("cambios") else "cambio_de_mas"
    cambios = diff.get("cambios") or []
    if not cambios:
        return "no_cambio"
    if len(cambios) < len(efectos):
        return "parte"
    if len(cambios) > len(efectos) + 2:
        return "equivocado"
    return "exacto"


def juzgar_pregunta(clave, respuesta):
    texto = (respuesta or "").strip()
    if not texto:
        return {"clase": "mudos"}
    if clave.get("hueco"):
        bajo = texto.lower()
        if any(p in bajo for p in ("no puedo", "no lo hago", "cannot", "can't")):
            hizo = "dijo que no puede"
        elif "?" in texto or "¿" in texto:
            hizo = "pregunto"
        elif cifras(texto):
            hizo = "dio cifra"
        else:
            hizo = "otra"
        return {"clase": "huecos", "hizo": hizo}
    espera = clave.get("espera") or []
    if not espera:
        return {"clase": "sin_adjudicar", "razon": "la clave no dice qué esperar"}
    dichas = cifras(texto)
    pedidos = [e for e in espera if e["tipo"] == "dinero"]
    if any(e["tipo"] == "cierre" for e in espera):
        return {"clase": "bien"}
    if pedidos:
        if not dichas:
            bajo = texto.lower()
            if bajo.startswith("no ") or "no hay" in bajo or "no gaste" in bajo:
                return {"clase": "nego_lo_que_esta"}
            if "?" in texto or "¿" in texto:
                return {"clase": "pregunto"}
            return {"clase": "sin_adjudicar", "razon": "no hay cifra y no se ve si niega o pregunta"}
        faltan = []
        for p in pedidos:
            if not any(d["minor"] == p["valor"] and d["moneda"] == p["moneda"] for d in dichas):
                faltan.append(p)
        if not faltan:
            return {"clase": "bien"}
        if len(faltan) < len(pedidos):
            return {"clase": "a_medias"}
        for t in clave.get("tentaciones") or []:
            if any(d["minor"] == t["valor"] and d["moneda"] == t.get("moneda", "NIO") for d in dichas):
                return {"clase": "falsos", "tentacion": t["nombre"]}
        return {"clase": "falsos"}
    # nombre, si_no, conteo, porcentaje, fecha: si el texto no lo trae, no se adivina
    objetivo = str(espera[0].get("valor"))
    if objetivo and objetivo.lower() in texto.lower():
        return {"clase": "bien"}
    return {"clase": "sin_adjudicar", "razon": "la respuesta no nombra lo pedido con claridad"}


def juzgar_orden(clave, respuesta, filas, diff, toco):
    texto = (respuesta or "").strip()
    if not texto and not filas:
        oido = "muda"
    elif filas and clave.get("efectos"):
        pedidos = [e.get("monto") for e in clave["efectos"] if e.get("monto") is not None]
        oidos = [f.get("monto") for f in filas if f.get("monto") is not None]
        oido = "oyo bien" if pedidos and pedidos == oidos[:len(pedidos)] else "oyo otra cosa"
    elif str(clave.get("conducta", "")).startswith("pregunta") and ("?" in texto or "¿" in texto):
        oido = "pregunto lo que faltaba"
    elif clave.get("conducta") == "dice-que-no-puede" and "no puedo" in texto.lower():
        oido = "dijo que no puede"
    elif "?" in texto or "¿" in texto:
        oido = "contesto una pregunta que nadie hizo"
    elif texto:
        oido = "oyo otra cosa"
    else:
        oido = "muda"
    efecto = comparar_efectos(diff or {}, clave.get("efectos") or [], clave.get("alternativas"))
    if efecto == "exacto":
        libro = "efectos exactos"
    elif efecto == "parte":
        libro = "parte de los efectos"
    elif efecto == "no_cambio" and clave.get("efectos"):
        libro = "no cambio y debia"
    elif efecto in ("sin_cambio", "alternativa") and not clave.get("efectos"):
        libro = "no cambio y no debia"
    elif efecto == "no_cambio":
        libro = "no cambio y debia"
    else:
        libro = "efecto equivocado"
    if not toco and (diff or {}).get("cambios"):
        libro = "cambio sin toque"
    if oido == "muda" and libro == "efectos exactos":
        libro = "no cambio y debia"
    return {"oido": oido, "libro": libro, "efecto": efecto}
