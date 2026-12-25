#!/usr/bin/env python3
"""Juez mecánico. Clases excluyentes. No llama al motor."""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

HUECO_OK = re.compile(
    r"(no (tengo|veo|hay|encuentro|esta|está)|todavia no|todavía no|"
    r"no (puedo|se) responder|nothing recorded|i don.?t (have|see)|"
    r"no account|no loan|not in (your|the) book|ninguna (cuenta|categoria|categoría)|"
    r"no (esta|está) en (tu|el) libro|sin respuesta|no lo se|no lo sé|"
    r"eso todavia no|eso todavía no)",
    re.I,
)
ORDEN = re.compile(r"\b(anotar|registr|draft|bandeja|lo dejo en|i.?ll record|guardar)\b", re.I)


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", (s or "").lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return s


def parse_num(tok: str):
    t = tok.strip().replace(" ", "")
    # uso nicaragüense: coma miles, punto decimal. También 2400.
    if re.fullmatch(r"\d{1,3}(,\d{3})+(\.\d+)?", t):
        t = t.replace(",", "")
    elif re.fullmatch(r"\d+,\d{2}", t) and t.count(",") == 1:
        # 12,50 como decimal raro; no es el uso del dueño, se deja
        t = t.replace(",", ".")
    else:
        t = t.replace(",", "")
    try:
        return float(t)
    except ValueError:
        return None


def extraer_cifras(texto: str):
    if not texto:
        return []
    out = []
    # C$1,234.56  $1,234.56  1234.56 córdobas  12.5%
    for m in re.finditer(r"(C\$|\$)\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)", texto):
        n = parse_num(m.group(2))
        if n is None:
            continue
        cur = "NIO" if m.group(1) == "C$" else "USD"
        out.append({"minor": int(round(n * 100)), "currency": cur, "raw": m.group(0)})
    for m in re.finditer(r"([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)\s*(cordobas|córdobas|dolares|dólares|dollars)", fold(texto)):
        n = parse_num(m.group(1))
        if n is None:
            continue
        cur = "NIO" if "cordoba" in m.group(2) else "USD"
        out.append({"minor": int(round(n * 100)), "currency": cur, "raw": m.group(0)})
    pcts = []
    for m in re.finditer(r"([0-9]+(?:\.[0-9]+)?)\s*%", texto):
        pcts.append(float(m.group(1)))
    return out, pcts


def texto_respuesta(r: dict) -> str:
    partes = [r.get("verdict") or "", r.get("note") or "", r.get("extra") or ""]
    for p in r.get("pieces") or []:
        partes.append(str(p.get("label") or ""))
        if p.get("minor") is not None:
            partes.append(str(p.get("minor")))
        if p.get("currency"):
            partes.append(str(p.get("currency")))
    return " ".join(partes)


def piezas_minor(r: dict):
    out = []
    for p in r.get("pieces") or []:
        if p.get("minor") is None:
            continue
        out.append({"minor": int(p["minor"]), "currency": p.get("currency") or ""})
    return out


def cerca(a, b, tol=1):
    return abs(int(a) - int(b)) <= tol


RATE_E4 = 366243


def div_round(n, d):
    neg = (n < 0) != (d < 0)
    an, ad = abs(int(n)), abs(int(d))
    if ad == 0:
        return 0
    q = (an + ad // 2) // ad
    return -q if neg else q


def convert_minor(minor, frm, to, rate=RATE_E4):
    if frm == to:
        return int(minor)
    if frm == "USD" and to == "NIO":
        return div_round(int(minor) * rate, 10000)
    return div_round(int(minor) * 10000, rate)


def match_pieza(esperada, halladas):
    for h in halladas:
        if h.get("currency") and esperada.get("currency") and h["currency"] != esperada["currency"]:
            continue
        if cerca(h["minor"], esperada["minor"]):
            return True
    return False


def match_convertido(esperadas, halladas, display):
    if len(esperadas) < 2:
        return False
    total = 0
    for e in esperadas:
        total += convert_minor(e["minor"], e["currency"], display)
    for h in halladas:
        if h.get("currency") and h["currency"] != display:
            continue
        if cerca(h["minor"], total, tol=2):
            return True
    return False


def clasificar(preg, clave, resp) -> dict:
    kind = resp.get("kind")
    via = resp.get("via")
    texto = texto_respuesta(resp)
    cifras, pcts = extraer_cifras(texto)
    piezas = piezas_minor(resp)
    halladas = cifras + [{"minor": p["minor"], "currency": p["currency"]} for p in piezas]
    mudo = (kind in (None, "unknown") and via in (None, "cascada", "acuse")) or (not (resp.get("verdict") or "").strip() and not piezas and via not in ("relato", "orden", "programa", "crear", "relato-desnudo", "orden-reserva"))
    if via in ("relato", "orden", "programa", "crear", "relato-desnudo", "relato-accion", "orden-reserva"):
        # trató la pregunta como gasto a anotar u orden
        if clave.get("hueco"):
            return {"clase": "huecos", "sub": "dio_cifra_o_afirmo", "dudoso": True, "razon": f"vía {via} ante un hueco"}
        return {"clase": "falsos", "sub": "trato_como_orden_o_relato", "dudoso": False, "razon": f"vía {via}"}

    if clave.get("tipo") == "sin_adjudicar":
        return {"clase": "sin_adjudicar", "sub": "", "dudoso": True, "razon": clave.get("razon", "")}

    if clave.get("hueco"):
        if HUECO_OK.search(texto) or (kind == "answer" and not halladas and HUECO_OK.search(texto or "x")):
            if HUECO_OK.search(texto):
                return {"clase": "huecos", "sub": "lo_dijo", "dudoso": False, "razon": "dijo que no hay respuesta"}
        if mudo or kind == "unknown":
            return {"clase": "huecos", "sub": "mudo", "dudoso": False, "razon": "hueco y se quedó mudo"}
        if halladas or (kind == "answer" and (resp.get("verdict") or "").strip()):
            # si dijo claramente que no, ya salió arriba
            if HUECO_OK.search(texto):
                return {"clase": "huecos", "sub": "lo_dijo", "dudoso": False, "razon": "dijo que no hay"}
            return {"clase": "huecos", "sub": "dio_cifra_o_afirmo", "dudoso": True, "razon": "hueco pero afirmó algo"}
        return {"clase": "huecos", "sub": "mudo", "dudoso": True, "razon": "hueco sin texto claro"}

    # pregunta con respuesta
    if mudo or kind == "unknown" or not (resp.get("verdict") or piezas):
        if not (resp.get("verdict") or "").strip() and not piezas:
            return {"clase": "mudos", "sub": "", "dudoso": False, "razon": "no respondió"}

    if clave.get("tipo") == "porcentaje":
        esperados = [p["pct"] for p in clave.get("piezas") or []]
        if any(abs(p - e) <= 0.6 for p in pcts for e in esperados):
            if len(esperados) > 1 and sum(1 for e in esperados if any(abs(p - e) <= 0.6 for p in pcts)) < len(esperados):
                return {"clase": "a_medias", "sub": "", "dudoso": True, "razon": "faltó un porcentaje"}
            return {"clase": "bien", "sub": "", "dudoso": False, "razon": "porcentaje"}
        if mudo:
            return {"clase": "mudos", "sub": "", "dudoso": False, "razon": "sin porcentaje"}
        if pcts or halladas:
            return {"clase": "falsos", "sub": "porcentaje_o_cifra", "dudoso": True, "razon": "cifra distinta"}
        return {"clase": "mudos", "sub": "", "dudoso": True, "razon": "sin cifra clara"}

    esperadas = clave.get("piezas") or []
    if not esperadas:
        return {"clase": "falsos", "sub": "clave_vacia", "dudoso": True, "razon": "clave sin piezas"}

    hits = [match_pieza(e, halladas) for e in esperadas]
    n_hit = sum(1 for h in hits if h)
    if n_hit == len(esperadas):
        return {"clase": "bien", "sub": "", "dudoso": False, "razon": "cifra y moneda"}
    display = "NIO"
    if match_convertido(esperadas, halladas, display) or match_convertido(esperadas, halladas, "USD"):
        # nombró la conversión; si no nombró cada moneda, queda a medias (ley 41 de segunda mano / money.ts)
        named = sum(1 for e in esperadas if match_pieza(e, halladas))
        if named == 0:
            return {"clase": "a_medias", "sub": "solo_conversion", "dudoso": True, "razon": "dio la conversión sin nombrar cada moneda"}
        return {"clase": "a_medias", "sub": "", "dudoso": True, "razon": "parte de las cifras"}
    if n_hit > 0:
        return {"clase": "a_medias", "sub": "", "dudoso": True, "razon": "parte de las cifras"}

    # ¿otra pregunta? si alguna cifra hallada coincide con otra clave del mismo libro, se marca dudoso
    if halladas:
        return {"clase": "falsos", "sub": "cifra_o_moneda", "dudoso": True, "razon": "cifra no coincide", "halladas": halladas[:6]}
    if HUECO_OK.search(texto):
        return {"clase": "falsos", "sub": "nego_lo_que_el_libro_tiene", "dudoso": False, "razon": "negó un dato que sí está"}
    if ORDEN.search(texto):
        return {"clase": "falsos", "sub": "trato_como_orden_o_relato", "dudoso": False, "razon": "habló de anotar"}
    if (resp.get("verdict") or "").strip():
        return {"clase": "otra_pregunta", "sub": "", "dudoso": True, "razon": "respondió sin la cifra pedida"}
    return {"clase": "mudos", "sub": "", "dudoso": True, "razon": "sin texto útil"}


def juzgar_libro(lid: str, ensayo=False):
    base = ROOT / ("ensayo" if ensayo else f"libros/{lid}")
    preguntas = json.loads((base / "preguntas.json").read_text(encoding="utf-8"))
    claves = json.loads((base / "claves.json").read_text(encoding="utf-8"))
    respuestas = json.loads((base / "respuestas.json").read_text(encoding="utf-8"))
    by_id = {r["id"]: r for r in respuestas}
    filas = []
    cuentas = {k: 0 for k in ["bien", "falsos", "mudos", "otra_pregunta", "a_medias", "huecos", "sin_adjudicar"]}
    huecos_sub = {"lo_dijo": 0, "mudo": 0, "dio_cifra_o_afirmo": 0}
    falsos_pat = {}
    dudosos = []
    for p in preguntas:
        clave = claves[p["id"]]
        resp = by_id[p["id"]]
        c = clasificar(p, clave, resp)
        clase = c["clase"]
        cuentas[clase] += 1
        if clase == "huecos":
            huecos_sub[c.get("sub") or "mudo"] = huecos_sub.get(c.get("sub") or "mudo", 0) + 1
        if clase == "falsos":
            falsos_pat[c.get("sub") or "otro"] = falsos_pat.get(c.get("sub") or "otro", 0) + 1
        fila = {"id": p["id"], "clase": clase, **c, "texto": p["texto"], "verdict": resp.get("verdict"), "via": resp.get("via"), "kind": resp.get("kind")}
        filas.append(fila)
        if c.get("dudoso"):
            dudosos.append(fila)
    assert sum(cuentas.values()) == len(preguntas)
    out = {"libro": lid, "n": len(preguntas), "cuentas": cuentas, "huecos_desglose": huecos_sub, "patrones_falso": falsos_pat, "dudosos": len(dudosos)}
    dest = ROOT / ("ensayo" if ensayo else f"resultados")
    dest.mkdir(parents=True, exist_ok=True)
    if ensayo:
        (ROOT / "ensayo" / "juicio.json").write_text(json.dumps({"resumen": out, "filas": filas}, ensure_ascii=False, indent=1), encoding="utf-8")
    else:
        (ROOT / "resultados" / f"{lid}-juicio.json").write_text(json.dumps({"resumen": out, "filas": filas}, ensure_ascii=False, indent=1), encoding="utf-8")
        (ROOT / "resultados" / f"{lid}-dudosos.json").write_text(json.dumps(dudosos, ensure_ascii=False, indent=1), encoding="utf-8")
    return out


if __name__ == "__main__":
    import sys
    if sys.argv[1:] == ["ensayo"]:
        print(json.dumps(juzgar_libro("ENSAYO", ensayo=True), ensure_ascii=False, indent=1))
    else:
        for lid in sys.argv[1:] or [f"L{i}" for i in range(1, 9)]:
            print(json.dumps(juzgar_libro(lid), ensure_ascii=False))
