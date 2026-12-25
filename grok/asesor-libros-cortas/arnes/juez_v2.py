#!/usr/bin/env python3
"""Juez v2. Lee claves-v2 y respuestas selladas. No corre el Asesor. No pisa el juicio sellado."""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RATE_E4 = 366243

HUECO_CLARO = re.compile(
    r"(no est[aá] en tu libro|no tengo nada anotado|nothing recorded as|"
    r"no tienes nada anotado con ese nombre|i have nothing recorded|"
    r"ninguna categor[ií]a|no account|not in your book)",
    re.I,
)
NEGACION_SUELTA = re.compile(r"\b(no encuentro|no hay|no veo|no tengo)\b", re.I)


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def div_round(n, d):
    neg = (n < 0) != (d < 0)
    an, ad = abs(int(n)), abs(int(d))
    if ad == 0:
        return 0
    q = (an + ad // 2) // ad
    return -q if neg else q


def convert_minor(minor, frm, to):
    if frm == to:
        return int(minor)
    if frm == "USD" and to == "NIO":
        return div_round(int(minor) * RATE_E4, 10000)
    return div_round(int(minor) * 10000, RATE_E4)


def parse_num(tok):
    t = tok.replace(",", "")
    try:
        return float(t)
    except ValueError:
        return None


def extraer(texto):
    cifras = []
    for m in re.finditer(r"(C\$|\$)\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)", texto or ""):
        n = parse_num(m.group(2))
        if n is None:
            continue
        cifras.append({"minor": int(round(n * 100)), "currency": "NIO" if m.group(1) == "C$" else "USD"})
    pcts = [float(m.group(1)) for m in re.finditer(r"([0-9]+(?:\.[0-9]+)?)\s*%", texto or "")]
    return cifras, pcts


def texto_de(resp):
    partes = [resp.get("verdict") or "", resp.get("note") or ""]
    for p in resp.get("pieces") or []:
        partes.append(str(p.get("label") or ""))
        if p.get("minor") is not None:
            partes.append(str(p["minor"]))
    return " ".join(partes)


def halladas_de(resp):
    cifras, pcts = extraer(texto_de(resp))
    for p in resp.get("pieces") or []:
        if p.get("minor") is None:
            continue
        cur = p.get("currency") or ""
        # piezas del motor a veces no traen moneda; se infiere del veredicto si hay un solo símbolo
        cifras.append({"minor": int(p["minor"]), "currency": cur})
    return cifras, pcts


def cerca(a, b, tol=2):
    return abs(int(a) - int(b)) <= tol


def match_pieza(esp, halladas):
    for h in halladas:
        if h.get("currency") and esp.get("currency") and h["currency"] != esp["currency"]:
            continue
        if cerca(h["minor"], esp["minor"]):
            return True
    return False


def conversiones(piezas):
    """Totales convertidos a NIO y a USD."""
    nio = usd = 0
    for p in piezas:
        if "minor" not in p:
            continue
        nio += convert_minor(p["minor"], p["currency"], "NIO")
        usd += convert_minor(p["minor"], p["currency"], "USD")
    return nio, usd


def solo_conversion(piezas, halladas, verdict):
    if not piezas or any("minor" not in p for p in piezas):
        return False
    # si ya nombró cada moneda de la clave, no es solo conversión
    if all(match_pieza(p, halladas) for p in piezas):
        return False
    nio, usd = conversiones(piezas)
    texto = verdict or ""
    for h in halladas:
        if cerca(h["minor"], nio) and (h.get("currency") in ("", "NIO") or "C$" in texto):
            # la cifra convertida aparece y no aparecen todas las monedas originales
            if not all(match_pieza(p, halladas) for p in piezas):
                return True
        if cerca(h["minor"], usd) and (h.get("currency") in ("", "USD") or re.search(r"(?<!C)\$", texto)):
            if not all(match_pieza(p, halladas) for p in piezas):
                return True
    # también mirar el texto
    for m in re.finditer(r"C\$([0-9,]+\.?[0-9]*)", texto):
        if cerca(int(round(float(m.group(1).replace(",", "")) * 100)), nio):
            return True
    for m in re.finditer(r"(?<!C)\$([0-9,]+\.?[0-9]*)", texto):
        if cerca(int(round(float(m.group(1).replace(",", "")) * 100)), usd):
            return True
    return False


def periodo_choca(preg, verdict):
    f = fold(preg.get("texto") or "")
    v = fold(verdict or "")
    pide_mes = "este mes" in f or "this month" in f or preg.get("periodo") == "este_mes"
    dice_ayer = "ayer" in v or "yesterday" in v
    dice_hoy = re.search(r"\bhoy\b|\btoday\b", v)
    if pide_mes and dice_ayer and "este mes" not in v and "this month" not in v:
        return True
    if preg.get("periodo") == "hoy" and dice_ayer and "hoy" not in v and "today" not in v:
        return True
    if preg.get("periodo") == "ayer" and dice_hoy and "ayer" not in v and "yesterday" not in v:
        return True
    return False


def clasificar(preg, clave, resp):
    verdict = resp.get("verdict") or ""
    via = resp.get("via")
    kind = resp.get("kind")
    halladas, pcts = halladas_de(resp)
    texto = texto_de(resp)

    if via in ("relato", "orden", "programa", "crear", "relato-desnudo", "relato-accion", "orden-reserva"):
        if clave.get("hueco"):
            return {"clase": "huecos", "sub": "dio_cifra_o_afirmo", "razon": f"vía {via} ante un hueco"}
        return {"clase": "falsos", "sub": "trato_como_orden_o_relato", "razon": f"vía {via}"}

    if clave.get("tipo") == "sin_adjudicar" or clave.get("hueco_de_ley"):
        return {"clase": "sin_adjudicar", "sub": clave.get("sub") or "", "razon": clave.get("razon", ""),
                "lecturas": clave.get("lecturas")}

    if clave.get("hueco"):
        afirma_cifra = bool(halladas) and not HUECO_CLARO.search(verdict)
        if HUECO_CLARO.search(verdict):
            # si además afirma una cifra como respuesta de lo preguntado, no es «lo dijo» limpio
            if re.search(r"(salieron|gastaste|you spent|en total tienes|entraron)", fold(verdict)) and halladas:
                return {"clase": "huecos", "sub": "dio_cifra_o_afirmo", "razon": "dijo que no, pero afirmó una cifra como respuesta"}
            return {"clase": "huecos", "sub": "lo_dijo", "razon": "dijo con claridad que no hay respuesta"}
        if not verdict.strip() and kind in (None, "unknown"):
            return {"clase": "huecos", "sub": "mudo", "razon": "hueco y mudo"}
        if NEGACION_SUELTA.search(verdict) and halladas:
            return {"clase": "huecos", "sub": "dio_cifra_o_afirmo", "razon": "negación suelta junto a una cifra"}
        if verdict.strip() or halladas:
            return {"clase": "huecos", "sub": "dio_cifra_o_afirmo", "razon": "hueco pero afirmó algo"}
        return {"clase": "huecos", "sub": "mudo", "razon": "hueco sin texto"}

    if not verdict.strip() and not (resp.get("pieces") or []):
        return {"clase": "mudos", "sub": "", "razon": "no respondió"}

    if clave.get("tipo") == "porcentaje":
        esperados = [p["pct"] for p in clave.get("piezas") or [] if "pct" in p]
        if esperados and any(abs(p - e) <= 0.6 for p in pcts for e in esperados):
            if periodo_choca(preg, verdict):
                return {"clase": "falsos", "sub": "periodo", "razon": "porcentaje de otro periodo"}
            return {"clase": "bien", "sub": "", "razon": "porcentaje"}
        if halladas or (verdict.strip() and not pcts):
            return {"clase": "otra_pregunta", "sub": "no_dio_porcentaje", "razon": "dio un total u otra cifra, no el porcentaje"}
        return {"clase": "mudos", "sub": "", "razon": "sin porcentaje"}

    piezas = [p for p in (clave.get("piezas") or []) if "minor" in p]
    if not piezas:
        return {"clase": "falsos", "sub": "clave_vacia", "razon": "clave sin piezas"}

    if "march 2026" in fold(verdict) or "marzo de 2026" in fold(verdict):
        return {"clase": "falsos", "sub": "periodo", "razon": "habló de marzo y ese no es el periodo del libro"}

    if solo_conversion(piezas, halladas, verdict):
        nio, usd = conversiones(piezas)
        return {
            "clase": "sin_adjudicar",
            "sub": "solo_conversion",
            "razon": "la casa no ha fallado si basta la conversión o hay que nombrar cada moneda",
            "lecturas": {
                "nombrar_cada_moneda": {"piezas": piezas},
                "basta_conversion": {"nio_minor": nio, "usd_minor": usd},
            },
        }

    hits = [match_pieza(p, halladas) for p in piezas]
    n_hit = sum(1 for h in hits if h)
    if n_hit == len(piezas):
        if periodo_choca(preg, verdict):
            return {"clase": "falsos", "sub": "periodo", "razon": "la cifra coincide pero el periodo dicho es otro"}
        # cero de casualidad: si la clave es 0 y el veredicto habla de otra entidad
        if all(p["minor"] == 0 for p in piezas) and re.search(r"no est[aá] en tu libro|nothing recorded", verdict, re.I):
            return {"clase": "falsos", "sub": "cero_de_casualidad", "razon": "el cero sale de negar lo preguntado"}
        return {"clase": "bien", "sub": "", "razon": "cifra y moneda"}
    if n_hit > 0:
        return {"clase": "a_medias", "sub": "", "razon": "parte de las cifras"}

    # otra pregunta: dato verdadero de otra cosa
    fv = fold(verdict)
    if preg.get("tema") == "queda" and ("en total tienes" in fv or "in total you have" in fv or "tienes guardado" in fv):
        return {"clase": "otra_pregunta", "sub": "queda_por_tengo", "razon": "contestó lo que tiene, no lo que queda"}
    if preg.get("tema") == "tengo" and ("guardado" in fv or "ahorros" in fv or "set aside" in fv) and "en total" not in fv:
        return {"clase": "otra_pregunta", "sub": "tengo_por_apartado", "razon": "contestó lo apartado, no lo que tiene"}
    if preg.get("tema") == "cuenta" and ("salieron" in fv or "went out" in fv or "gastaste" in fv):
        return {"clase": "otra_pregunta", "sub": "saldo_por_salida", "razon": "habló de lo que salió, no del saldo"}
    if preg.get("tema") in ("venta", "fuente") and ("vendiste" in fv or "you sold" in fv or "entraron" in fv):
        return {"clase": "otra_pregunta", "sub": "fuente_por_total", "razon": "dio el total, no la fuente preguntada"}
    if "no est" in fv and "libro" in fv and preg.get("tema") == "cuenta":
        return {"clase": "falsos", "sub": "nego_cuenta_que_si_esta", "razon": "dijo que la cuenta no está y sí está"}

    if halladas:
        return {"clase": "falsos", "sub": "cifra_o_moneda", "razon": "cifra que no es la preguntada"}
    if verdict.strip():
        return {"clase": "otra_pregunta", "sub": "", "razon": "respondió sin la cifra pedida"}
    return {"clase": "mudos", "sub": "", "razon": "sin texto útil"}


def juzgar(lid):
    preg = json.loads((ROOT / f"libros/{lid}/preguntas.json").read_text(encoding="utf-8"))
    clav = json.loads((ROOT / f"libros/{lid}/claves-v2.json").read_text(encoding="utf-8"))
    resp = {r["id"]: r for r in json.loads((ROOT / f"libros/{lid}/respuestas.json").read_text(encoding="utf-8"))}
    filas = []
    cuentas = {k: 0 for k in ["bien", "falsos", "mudos", "otra_pregunta", "a_medias", "huecos", "sin_adjudicar"]}
    huecos = {"lo_dijo": 0, "mudo": 0, "dio_cifra_o_afirmo": 0}
    subs = {}
    for p in preg:
        c = clasificar(p, clav[p["id"]], resp[p["id"]])
        cuentas[c["clase"]] += 1
        if c["clase"] == "huecos":
            huecos[c.get("sub") or "mudo"] = huecos.get(c.get("sub") or "mudo", 0) + 1
        if c["clase"] == "sin_adjudicar" and c.get("sub"):
            subs[c["sub"]] = subs.get(c["sub"], 0) + 1
        filas.append({"id": p["id"], "texto": p["texto"], "tema": p["tema"], "periodo": p["periodo"],
                      "verdict": resp[p["id"]].get("verdict"), "via": resp[p["id"]].get("via"), **c})
    assert sum(cuentas.values()) == 1000
    out = {"libro": lid, "n": 1000, "cuentas": cuentas, "huecos_desglose": huecos, "sin_adjudicar_sub": subs}
    dest = ROOT / "resultados-v2"
    dest.mkdir(exist_ok=True)
    (dest / f"{lid}-juicio.json").write_text(json.dumps({"resumen": out, "filas": filas}, ensure_ascii=False, indent=1), encoding="utf-8")
    return out


if __name__ == "__main__":
    for i in range(1, 9):
        print(json.dumps(juzgar(f"L{i}"), ensure_ascii=False))
