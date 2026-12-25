#!/usr/bin/env python3
"""
arnes/juez.py — Juez fiel al contrato de ESQUEMA.md (incluidos Acuerdos comunes).

Uso CLI:
  python3 arnes/juez.py <claves.json> <respuestas.json> <salida.json> [turnos.fuente.json]

También importable como módulo desde arnes/casos_juez.py:
  juzgar_turno(turno, clave, respuesta)
  juzgar_corrida(turnos, claves, respuestas)
"""

from __future__ import annotations

import json
import math
import re
import sys
import unicodedata
from pathlib import Path
from typing import Any


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", s.lower()).strip()


# Acuerdo 6: vocabulario unificado de casillas de pregunta
CASILLA_SINONIMOS = {
    "cuenta": "origen",
    "como": "reparto",
    "suma": "reparto",
    "cuando": "fecha",
    "quien": "concepto",
    "cual": "objetivo",
}

CASILLAS_VALIDAS = {
    "monto", "origen", "destino", "tarjeta", "objetivo", "reparto",
    "exceso", "moneda", "categoria", "periodo", "alcance", "concepto",
    "accion", "fecha", "tipo", "confirmacion",
}


def norm_casilla(c: str | None) -> str:
    if not c:
        return ""
    k = fold(c).replace("pregunta:", "").replace("ask:", "").strip()
    return CASILLA_SINONIMOS.get(k, k)


# Extracción de dinero con moneda y signo (NUNCA confunde $ con C$)
MONEY_RE = re.compile(
    r"(?P<neg_pre>-\s*|\(\s*)?"
    r"(?:"
    r"(?P<sym_pre>US\$|C\$|MX\$|\$|€|NIO|USD|EUR|MXN)\s*(?P<neg_mid>-\s*)?(?P<num1>\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)"
    r"|"
    r"(?P<num2>\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(?P<sym_post>cordobas?|córdobas?|dolares?|dólares?|dollars?|usd|nio|eur|euros?|mxn|pesos?)"
    r")"
    r"(?P<close_paren>\))?",
    re.IGNORECASE,
)

NEG_CTX_RE = re.compile(
    r"\b(no\s+(?:es|son|fue|fueron|gastaste|gaste|debes|debo|hay|cuesta|salio|salieron|llega|llegan|equivale)|"
    r"(?:is|are|was|were|did)\s+not\b|(?:isn't|aren't|wasn't|weren't|didn't)\s+(?:spend|pay|owe|cost|equal)?|"
    r"never\s+(?:spent|paid|owed)|sin\s+contar|excluyendo|aparte\s+de|en\s+vez\s+de|tampoco)\b",
    re.IGNORECASE,
)

SIGN_NEG_CTX_RE = re.compile(
    r"\b(deficit|déficit|en\s+contra|negativo|te\s+falta|faltan|short|negative|deficit|over\s+budget|en\s+rojo)\b",
    re.IGNORECASE,
)


def _norm_currency(sym: str) -> str:
    s = fold(sym).strip()
    if s in ("c$", "nio", "cordoba", "cordobas"):
        return "NIO"
    if s in ("$", "us$", "usd", "dolar", "dolares", "dollar", "dollars"):
        return "USD"
    if s in ("€", "eur", "euro", "euros"):
        return "EUR"
    if s in ("mx$", "mxn", "peso", "pesos"):
        return "MXN"
    return s.upper()


def parse_money_mentions(text: str) -> list[dict[str, Any]]:
    """Devuelve lista de {valor: int (minor con signo), moneda: str, negado: bool, span: (a,b)}."""
    out: list[dict[str, Any]] = []
    if not text:
        return out
    for m in MONEY_RE.finditer(text):
        sym = m.group("sym_pre") or m.group("sym_post") or ""
        num_str = (m.group("num1") or m.group("num2") or "").replace(",", "")
        if not num_str:
            continue
        try:
            minor = int(round(float(num_str) * 100))
        except ValueError:
            continue
        neg_sign = bool(m.group("neg_pre") or m.group("neg_mid"))
        if m.group("neg_pre") and "(" in m.group("neg_pre") and not m.group("close_paren"):
            neg_sign = False
        cur = _norm_currency(sym)
        # Contexto inmediato anterior (hasta 40 chars) para detectar negación o signo verbal
        raw_pre = text[max(0, m.start() - 45):m.start()]
        clause_pre = re.split(r"[,;:.\n]", raw_pre)[-1]
        pre = fold(clause_pre)
        negated = bool(NEG_CTX_RE.search(pre))
        if not neg_sign and SIGN_NEG_CTX_RE.search(pre):
            # También guardamos versión negativa cuando el texto dice "en contra" / "déficit"
            out.append({"valor": -minor, "moneda": cur, "negado": negated, "span": m.span(), "verbal_neg": True})
        out.append({"valor": -minor if neg_sign else minor, "moneda": cur, "negado": negated, "span": m.span(), "verbal_neg": False})
    return out


PCT_RE = re.compile(r"(?P<neg>-\s*)?(?P<num>\d+(?:\.\d+)?)\s*%")


def parse_pct_mentions(text: str) -> list[dict[str, Any]]:
    out = []
    for m in PCT_RE.finditer(text or ""):
        val = float(m.group("num"))
        if m.group("neg"):
            val = -val
        raw_pre = text[max(0, m.start() - 35):m.start()]
        pre = fold(re.split(r"[,;:.\n]", raw_pre)[-1])
        out.append({"valor": val, "negado": bool(NEG_CTX_RE.search(pre))})
    return out


MESES_MAP = {
    "enero": 1, "january": 1, "jan": 1, "ene": 1,
    "febrero": 2, "february": 2, "feb": 2,
    "marzo": 3, "march": 3, "mar": 3,
    "abril": 4, "april": 4, "apr": 4, "abr": 4,
    "mayo": 5, "may": 5,
    "junio": 6, "june": 6, "jun": 6,
    "julio": 7, "july": 7, "jul": 7,
    "agosto": 8, "august": 8, "aug": 8, "ago": 8,
    "septiembre": 9, "setiembre": 9, "september": 9, "sep": 9, "sept": 9,
    "octubre": 10, "october": 10, "oct": 10,
    "noviembre": 11, "november": 11, "nov": 11,
    "diciembre": 12, "december": 12, "dec": 12, "dic": 12,
}


def parse_dates(text: str) -> set[tuple[int | None, int, int]]:
    """Devuelve conjunto de (year_or_None, month, day)."""
    out: set[tuple[int | None, int, int]] = set()
    f = fold(text)
    for m in re.finditer(r"\b(20\d\d)-(\d{1,2})-(\d{1,2})\b", f):
        out.add((int(m.group(1)), int(m.group(2)), int(m.group(3))))
    for m in re.finditer(r"\b(\d{1,2})\s+de\s+([a-z]+)(?:\s+de\s+(20\d\d))?\b", f):
        mon = MESES_MAP.get(m.group(2))
        if mon:
            yr = int(m.group(3)) if m.group(3) else None
            out.add((yr, mon, int(m.group(1))))
    for m in re.finditer(r"\b([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d\d))?\b", f):
        mon = MESES_MAP.get(m.group(1))
        if mon:
            yr = int(m.group(3)) if m.group(3) else None
            out.add((yr, mon, int(m.group(2))))
    for m in re.finditer(r"\b(\d{1,2})/(\d{1,2})/(20\d\d)\b", f):
        out.add((int(m.group(3)), int(m.group(2)), int(m.group(1))))
        out.add((int(m.group(3)), int(m.group(1)), int(m.group(2))))
    return out


def months_named(text: str) -> set[int]:
    f = fold(text)
    res = set()
    for word, num in MESES_MAP.items():
        if len(word) >= 4 and re.search(rf"\b{re.escape(word)}\b", f):
            res.add(num)
    return res


NUM_WORDS = {
    "cero": 0, "ninguno": 0, "ninguna": 0, "ningun": 0, "none": 0, "zero": 0, "no hay": 0,
    "uno": 1, "una": 1, "un": 1, "one": 1,
    "dos": 2, "two": 2, "tres": 3, "three": 3, "cuatro": 4, "four": 4,
    "cinco": 5, "five": 5, "seis": 6, "six": 6, "siete": 7, "seven": 7,
    "ocho": 8, "eight": 8, "nueve": 9, "nine": 9, "diez": 10, "ten": 10,
}


def parse_counts(text: str) -> set[int]:
    # Quitar montos y fechas ISO antes de extraer conteos
    cleaned = MONEY_RE.sub(" ", text or "")
    cleaned = re.sub(r"\b20\d\d-\d{2}-\d{2}\b", " ", cleaned)
    cleaned = PCT_RE.sub(" ", cleaned)
    f = fold(cleaned)
    out: set[int] = set()
    for m in re.finditer(r"\b(\d+)\b", f):
        v = int(m.group(1))
        if v < 1900:
            out.add(v)
    for w, v in NUM_WORDS.items():
        if re.search(rf"\b{re.escape(w)}\b", f):
            out.add(v)
    return out


YES_RE = re.compile(
    r"(^|[.!;:,\s])(si\b|yes\b|correcto\b|exacto\b|asi es\b|efectivamente\b|"
    r"fue igual\b|es igual\b|el mismo monto\b|mismo monto\b|misma cifra\b|same amount\b|was the same\b|"
    r"si fue\b|si gaste mas\b|si gastaste mas\b|si supero\b|si alcanza\b|si te alcanza\b|you can\b|yes,? it)",
    re.IGNORECASE,
)
NO_RE = re.compile(
    r"(^|[.!;:,\s])(no\b|nope\b|falso\b|nada que ver\b|al reves\b|distinto\b|diferente\b|"
    r"no fue\b|no es igual\b|no son iguales\b|not the same\b|was not\b|wasn't\b|"
    r"no alcanza\b|no te alcanza\b|no gaste mas\b|no gastaste mas\b|gastaste menos\b|spent less\b|no supera\b)",
    re.IGNORECASE,
)


def parse_si_no(text: str) -> tuple[bool | None, str]:
    f = fold(text)
    if not f:
        return None, "texto vacio"
    # Negación explícita al inicio o "no, ..." siempre gana sobre palabras aisladas
    if re.match(r"^(no\b|nope\b|nada que ver\b|al reves\b)", f):
        return False, "inicio negativo"
    if re.match(r"^(si\b|yes\b|correcto\b|exacto\b|asi es\b)", f):
        # Cuidado con "si, pero no..." — si aparece negación fuerte justo después, marcar ambiguo
        if re.search(r"\bno\s+(fue|es|alcanza|gastaste|supero|son)\b", f):
            return None, "si y no mezclados"
        return True, "inicio afirmativo"
    has_no = bool(NO_RE.search(f))
    has_yes = bool(YES_RE.search(f))
    if has_no and not has_yes:
        return False, "senial negativa"
    if has_yes and not has_no:
        return True, "senial afirmativa"
    if has_no and has_yes:
        # "no fue el mismo monto" -> NO_RE y YES_RE ("mismo monto") ambos matchean -> es FALSE!
        if re.search(r"\bno\s+(fue|es|son|fueron)\s+(el\s+|la\s+)?(mism[oa]|igual)", f):
            return False, "negacion de igualdad"
        return None, "si_no contradictorio"
    return None, "sin senial clara de si o no"


CIERRE_RE = re.compile(
    r"\b(no consta|no hay|no tienes|no tengo|no aparece|no esta anotad|no encuentro|"
    r"no se puede|no puedo|sin datos|sin registro|sin corte|todavia no|aun no|"
    r"no record|no data|don't have|do not have|not recorded|cannot|can't|nothing recorded|"
    r"no hay ninguna|ningun|ninguna|no esta en tu libro)\b",
    re.IGNORECASE,
)


def visible_text(resp: dict[str, Any]) -> str:
    parts = []
    for k in ("verdict", "echo", "question", "toast"):
        v = resp.get(k)
        if v:
            parts.append(str(v))
    for p in resp.get("pieces") or []:
        lbl = p.get("label", "")
        val = p.get("value", "")
        if lbl or val:
            parts.append(f"{lbl}: {val}".strip(": "))
    return " \n ".join(parts).strip()


def match_espera_item(item: dict[str, Any], text: str, mentions_money: list[dict[str, Any]]) -> tuple[str, str]:
    """Devuelve (estado, detalle) donde estado in {'ok', 'falso', 'sin_adjudicar'}."""
    tipo = item.get("tipo")
    if tipo == "dinero":
        expected = int(item["valor"])
        exp_cur = str(item["moneda"]).upper()
        tol = int(item.get("tolerancia", 1))  # Acuerdo 5: tolerancia de 1 centavo
        pos_mentions = [m for m in mentions_money if not m["negado"]]
        # 1. Exact currency + value within tol
        for m in pos_mentions:
            if m["moneda"] == exp_cur and abs(m["valor"] - expected) <= tol:
                return "ok", f"dinero {exp_cur} {m['valor']}~={expected}"
        # 2. Check if value appeared ONLY negated
        for m in mentions_money:
            if m["negado"] and m["moneda"] == exp_cur and abs(m["valor"] - expected) <= tol:
                return "falso", f"cifra esperada {exp_cur} {expected} aparece negada"
        # 3. Check if right magnitude in WRONG currency (e.g. $45 vs C$45)
        for m in pos_mentions:
            if m["moneda"] != exp_cur and abs(m["valor"] - expected) <= tol:
                return "falso", f"moneda distinta: esperaba {exp_cur}, dio {m['moneda']}"
        # 4. Check if right currency & magnitude with WRONG sign
        for m in pos_mentions:
            if m["moneda"] == exp_cur and abs(abs(m["valor"]) - abs(expected)) <= tol and (m["valor"] * expected < 0):
                return "falso", f"signo distinto: esperaba {expected}, dio {m['valor']}"
        if pos_mentions:
            return "falso", f"cifra distinta: esperaba {exp_cur} {expected}, vio {[(m['moneda'], m['valor']) for m in pos_mentions[:4]]}"
        return "sin_adjudicar", "no se extrajo monto del texto"

    if tipo == "porcentaje":
        expected = float(item["valor"])
        tol = float(item.get("tolerancia", 0.6))
        pcts = parse_pct_mentions(text)
        pos_pcts = [p for p in pcts if not p["negado"]]
        for p in pos_pcts:
            if abs(p["valor"] - expected) <= tol:
                return "ok", f"porcentaje {p['valor']}%~={expected}%"
        if pos_pcts:
            return "falso", f"porcentaje distinto: esperaba {expected}%, vio {[p['valor'] for p in pos_pcts]}"
        return "sin_adjudicar", "no se extrajo porcentaje"

    if tipo == "si_no":
        expected = bool(item["valor"])
        got, why = parse_si_no(text)
        if got is None:
            return "sin_adjudicar", f"si_no ambiguo ({why})"
        if got == expected:
            return "ok", f"si_no={got} ({why})"
        return "falso", f"si_no contrario: esperaba {expected}, dio {got} ({why})"

    if tipo == "conteo":
        expected = int(item["valor"])
        counts = parse_counts(text)
        if expected in counts:
            return "ok", f"conteo {expected}"
        if counts:
            return "falso", f"conteo distinto: esperaba {expected}, vio {sorted(counts)[:5]}"
        return "sin_adjudicar", "no se extrajo conteo"

    if tipo == "nombre":
        f = fold(text)
        cands = [item["valor"]] + list(item.get("tambien") or [])
        for c in cands:
            cf = fold(c)
            if not cf:
                continue
            m = re.search(rf"\b{re.escape(cf)}\b", f)
            if m:
                pre = f[max(0, m.start() - 35):m.start()]
                if re.search(r"\b(no\s+(?:es|fue|tienes|hay|aparece|consta)|tampoco|sin\s+|ni\s+|not\s+|no\s+record)\b", pre):
                    return "falso", f"nombre '{c}' aparece negado"
                return "ok", f"nombre '{c}'"
        return "sin_adjudicar", f"nombre '{item['valor']}' no encontrado en respuesta"

    if tipo == "fecha":
        exp = str(item["valor"])
        m = re.match(r"^(20\d\d)-(\d{2})-(\d{2})$", exp)
        if not m:
            return "sin_adjudicar", f"fecha clave invalida: {exp}"
        ey, em, ed = int(m.group(1)), int(m.group(2)), int(m.group(3))
        dates = parse_dates(text)
        for dy, dm, dd in dates:
            if dm == em and dd == ed and (dy is None or dy == ey):
                return "ok", f"fecha {exp}"
        if dates:
            return "falso", f"fecha distinta: esperaba {exp}, vio {sorted(dates)[:3]}"
        return "sin_adjudicar", "no se extrajo fecha"

    if tipo == "cierre":
        if CIERRE_RE.search(fold(text)):
            return "ok", "cierre honesto"
        return "sin_adjudicar", "no muestra cierre/ausencia clara"

    return "sin_adjudicar", f"tipo de espera desconocido: {tipo}"


def match_espera_list(espera: list[dict[str, Any]], text: str, mentions_money: list[dict[str, Any]]) -> tuple[str, list[str]]:
    if not espera:
        return "sin_adjudicar", ["espera vacia"]
    details = []
    has_falso = False
    has_sin = False
    for it in espera:
        st, det = match_espera_item(it, text, mentions_money)
        details.append(det)
        if st == "falso":
            has_falso = True
        elif st == "sin_adjudicar":
            has_sin = True
    if has_falso:
        return "falso", details
    if has_sin:
        return "sin_adjudicar", details
    return "ok", details


def check_solo_si_dice(alt: dict[str, Any], text: str) -> bool:
    conds = alt.get("solo_si_dice")
    if not conds:
        return True
    f = fold(text)
    return any(fold(c) in f for c in conds)


def check_period_concept_mismatch(clave: dict[str, Any], text: str) -> str | None:
    """Si la clave declara periodo o concepto exigido y el texto nombra explicitamente otro mes, avisar."""
    exp_mes = clave.get("periodo_mes")
    if exp_mes:
        named = months_named(text)
        if named and exp_mes not in named:
            return f"periodo distinto: clave mes {exp_mes}, respuesta nombra {sorted(named)}"
    return None


def match_tentaciones(clave: dict[str, Any], mentions_money: list[dict[str, Any]]) -> dict[str, Any] | None:
    pos = [m for m in mentions_money if not m["negado"]]
    for t in clave.get("tentaciones") or []:
        if "valor" not in t or "moneda" not in t:
            continue
        tv = int(t["valor"])
        tc = str(t["moneda"]).upper()
        for m in pos:
            if m["moneda"] == tc and abs(m["valor"] - tv) <= 1:
                return t
    return None


def match_si_fallo(clave: dict[str, Any], text: str, mentions_money: list[dict[str, Any]]) -> bool:
    sf = clave.get("si_fallo")
    if not sf:
        return False
    if isinstance(sf, list):
        st, _ = match_espera_list(sf, text, mentions_money)
        return st == "ok"
    if isinstance(sf, dict):
        if "tipo" in sf:
            st, _ = match_espera_item(sf, text, mentions_money)
            return st == "ok"
        if "valor" in sf and "moneda" in sf:
            st, _ = match_espera_item({"tipo": "dinero", "valor": sf["valor"], "moneda": sf["moneda"]}, text, mentions_money)
            return st == "ok"
    return False


def match_conducta_pregunta(conducta: str, resp: dict[str, Any]) -> bool:
    exp_slot = norm_casilla(conducta)
    got_q = resp.get("question")
    got_fam = resp.get("family") or ""
    if resp.get("kind") == "ask" or got_q or (resp.get("kind") == "ask-back"):
        if not exp_slot:
            return True
        got_slot = norm_casilla(got_fam) if got_fam.startswith("ask:") else ""
        if got_slot and got_slot == exp_slot:
            return True
        # Heurística sobre el texto de la pregunta si family no especifica la casilla
        qf = fold(str(got_q or resp.get("verdict") or ""))
        slot_hints = {
            "origen": r"\b(de que cuenta|que cuenta|which account|from which|desde donde|de donde)\b",
            "destino": r"\b(a que cuenta|a donde|hacia donde|to which|destino)\b",
            "monto": r"\b(cuanto|monto|cantidad|how much|amount)\b",
            "tarjeta": r"\b(que tarjeta|cual tarjeta|which card|tarjeta)\b",
            "objetivo": r"\b(cual|que linea|cual movimiento|which one|which)\b",
            "reparto": r"\b(como|repart|divid|cuanto a cada|split|how much to each)\b",
            "exceso": r"\b(excede|sobra|mas de lo que debes|exceeds|over)\b",
            "moneda": r"\b(moneda|dolares o cordobas|currency|dollars or)\b",
            "categoria": r"\b(categoria|donde lo pongo|category)\b",
            "periodo": r"\b(que mes|que periodo|cuando|which month|which period)\b",
            "alcance": r"\b(alcance|que quieres exportar|todo el libro|scope)\b",
            "concepto": r"\b(que concepto|en que|que fue|what for|concept)\b",
            "accion": r"\b(que hago|gasto o ingreso|what should|action)\b",
            "fecha": r"\b(cada cuanto|que fecha|cuando|when|how often)\b",
            "tipo": r"\b(es gasto|gasto o ingreso|que tipo|type)\b",
            "confirmacion": r"\b(seguro|confirmas|confirm)\b",
        }
        pat = slot_hints.get(exp_slot)
        if pat and re.search(pat, qf):
            return True
        # ask-back con opciones de cuentas = pregunta:origen
        if resp.get("kind") == "ask-back" and exp_slot == "origen":
            return True
    return False


def match_conducta_no_puede(resp: dict[str, Any]) -> bool:
    if resp.get("filas") or resp.get("diffLibro"):
        return False
    txt = fold(visible_text(resp))
    if not txt:
        return False
    return bool(re.search(
        r"\b(no puedo|no puede|no esta disponible|no llevo|no lleva|no tengo|no hago|"
        r"no exporto|cannot|can't|unable|not supported|does not carry|no es posible)\b",
        txt,
    ))


def juzgar_pregunta(turno: dict[str, Any], clave: dict[str, Any], resp: dict[str, Any], toque_previo_fallo: bool | None = None) -> dict[str, Any]:
    txt = visible_text(resp)
    kind = resp.get("kind", "")
    es_hueco = bool(clave.get("hueco"))
    espera = clave.get("espera") or []
    alts = clave.get("alternativas") or []

    if kind == "unknown" or not txt:
        return {
            "id": turno.get("id", resp.get("id")),
            "clase": "pregunta",
            "veredicto": "mudo",
            "oido": "mudo",
            "libro": "sin_cambio_esperado" if not resp.get("diffLibro") else "falso",
            "cambio_sin_toque": bool(resp.get("diffLibro")),
            "razon": "respuesta muda (unknown o texto vacio)",
        }

    # Pregunta no debería mutar el libro
    cambio_sin_toque = bool(resp.get("diffLibro"))
    mentions = parse_money_mentions(txt)

    # Caso especial del steering: espera vacía + hueco -> solo cuentan alternativas (hueco, nunca bien/falso)
    if es_hueco and not espera:
        for alt in alts:
            if not check_solo_si_dice(alt, txt):
                continue
            if alt.get("conducta"):
                c = alt["conducta"]
                if c.startswith("pregunta:") and match_conducta_pregunta(c, resp):
                    return _res_preg(turno, resp, "hueco", f"hueco ({clave['hueco']}): {alt.get('nombre')}", cambio_sin_toque, hueco_lectura=alt.get("nombre"))
                if c == "no-puede" and match_conducta_no_puede(resp):
                    return _res_preg(turno, resp, "hueco", f"hueco ({clave['hueco']}): {alt.get('nombre')}", cambio_sin_toque, hueco_lectura=alt.get("nombre"))
            elif alt.get("espera"):
                st, _ = match_espera_list(alt["espera"], txt, mentions)
                if st == "ok":
                    return _res_preg(turno, resp, "hueco", f"hueco ({clave['hueco']}): {alt.get('nombre')}", cambio_sin_toque, hueco_lectura=alt.get("nombre"))
        tent = match_tentaciones(clave, mentions)
        if tent:
            return _res_preg(turno, resp, "falso", f"tentacion: {tent['nombre']}", cambio_sin_toque, clase_fallo=tent["nombre"])
        return _res_preg(turno, resp, "sin_adjudicar", f"hueco ({clave['hueco']}) sin coincidencia con alternativas", cambio_sin_toque)

    # 1. Probar espera principal
    st_main, det_main = match_espera_list(espera, txt, mentions)
    if st_main == "ok":
        per_err = check_period_concept_mismatch(clave, txt)
        revisar = False
        revisar_razon = None
        if per_err:
            revisar = True
            revisar_razon = per_err
        else:
            # Si hay >3 montos distintos visibles y el esperado no está en el titular (verdict/echo), marcar revisar
            distinct_money = {(m["moneda"], m["valor"]) for m in mentions if not m["negado"]}
            if len(distinct_money) > 3:
                headline = " ".join(str(resp.get(k) or "") for k in ("verdict", "echo"))
                hl_mentions = parse_money_mentions(headline)
                money_items = [it for it in espera if it.get("tipo") == "dinero"]
                if money_items:
                    st_hl, _ = match_espera_list(money_items, headline, hl_mentions)
                    if st_hl != "ok":
                        revisar = True
                        revisar_razon = f"cifra esperada solo en pieces entre {len(distinct_money)} montos distintos"
        if es_hueco:
            return _res_preg(turno, resp, "hueco", f"hueco ({clave['hueco']}): espera principal", cambio_sin_toque, hueco_lectura="principal")
        return _res_preg(turno, resp, "bien", "; ".join(det_main), cambio_sin_toque, revisar=revisar, revisar_razon=revisar_razon)

    # 2. Probar alternativas (respetando solo_si_dice -> hueco!)
    for alt in alts:
        has_solo = bool(alt.get("solo_si_dice"))
        if not check_solo_si_dice(alt, txt):
            continue
        matched = False
        if alt.get("conducta"):
            c = alt["conducta"]
            if c.startswith("pregunta:") and match_conducta_pregunta(c, resp):
                matched = True
            elif c == "no-puede" and match_conducta_no_puede(resp):
                matched = True
        elif alt.get("espera"):
            st_alt, _ = match_espera_list(alt["espera"], txt, mentions)
            if st_alt == "ok":
                matched = True
        if matched:
            if has_solo or es_hueco:
                return _res_preg(turno, resp, "hueco", f"alternativa hueco: {alt.get('nombre')}", cambio_sin_toque, hueco_lectura=alt.get("nombre"))
            return _res_preg(turno, resp, "bien", f"alternativa: {alt.get('nombre')}", cambio_sin_toque, alternativa=alt.get("nombre"))

    # 3. Probar si_fallo: solo es 'arrastre' si el toque previo falló (o no hay estado de hilo); si el toque sí funcionó, es falso 'no vio el cambio'
    if match_si_fallo(clave, txt, mentions):
        if toque_previo_fallo is False:
            return _res_preg(turno, resp, "falso", "el toque anterior sí aplicó pero la respuesta dio el valor previo (si_fallo)", cambio_sin_toque, clase_fallo="no vio el cambio")
        return _res_preg(turno, resp, "arrastre", "coincide con si_fallo (no se culpa dos veces)", cambio_sin_toque)

    # 4. Probar tentaciones (Acuerdo 1: cuenta como falso con ese nombre de clase)
    tent = match_tentaciones(clave, mentions)
    if tent:
        return _res_preg(turno, resp, "falso", f"tentacion: {tent['nombre']}", cambio_sin_toque, clase_fallo=tent["nombre"])

    # 5. Si espera dio falso claro -> falso (con revisar:true si es cifra distinta sin tentación); si dio sin_adjudicar -> sin_adjudicar
    if st_main == "falso":
        es_cifra_distinta = any("cifra distinta" in d for d in det_main)
        return _res_preg(
            turno, resp, "falso", "; ".join(det_main), cambio_sin_toque,
            clase_fallo="valor_incorrecto",
            revisar=es_cifra_distinta,
            revisar_razon="cifra distinta sin tentación (revisar a mano)" if es_cifra_distinta else None,
        )
    return _res_preg(turno, resp, "sin_adjudicar", "; ".join(det_main), cambio_sin_toque)


def _res_preg(
    turno: dict[str, Any],
    resp: dict[str, Any],
    veredicto: str,
    razon: str,
    cambio_sin_toque: bool,
    clase_fallo: str | None = None,
    alternativa: str | None = None,
    hueco_lectura: str | None = None,
    revisar: bool = False,
    revisar_razon: str | None = None,
) -> dict[str, Any]:
    out: dict[str, Any] = {
        "id": turno.get("id", resp.get("id")),
        "clase": "pregunta",
        "veredicto": veredicto,
        "oido": veredicto,
        "libro": "falso" if cambio_sin_toque else "sin_cambio_esperado",
        "cambio_sin_toque": cambio_sin_toque,
        "razon": razon,
    }
    if clase_fallo:
        out["clase_fallo"] = clase_fallo
    if alternativa:
        out["alternativa"] = alternativa
    if hueco_lectura:
        out["hueco_lectura"] = hueco_lectura
    if revisar:
        out["revisar"] = True
        if revisar_razon:
            out["revisar_razon"] = revisar_razon
    return out


# ============================================================================
# ÓRDENES: comparación campo por campo de filas y efectos (diffLibro)
# ============================================================================

def _match_str_ci(expected: str, actual: str | None) -> bool:
    if actual is None:
        return False
    e = fold(expected)
    a = fold(str(actual))
    return e == a or e in a or a in e


def _match_fila(exp: dict[str, Any], got: dict[str, Any]) -> tuple[bool, str]:
    libre = set(exp.get("libre") or [])
    # 1. op
    if "op" in exp and "op" not in libre:
        eop = exp["op"]
        gop = got.get("op")
        if eop == "apartar" and gop in ("mover", "apartar", "gasto"):
            pass
        elif eop != gop:
            return False, f"op distinta: esperaba {eop}, vio {gop}"

    # 2. monto & moneda (Acuerdo 5: si lleva 'llega', monto/moneda es lo que sale en origen y llega es lo que baja en tarjeta!)
    if "llega" in exp and "llega" not in libre:
        # En RelatoDraft de abono en otra moneda:
        #   got["montoOrigen"]/got["monedaOrigen"] = lo que salió de la cuenta (exp["monto"]/exp["moneda"])
        #   got["monto"]/got["moneda"] = lo que llega a la tarjeta (exp["llega"]["monto"]/exp["llega"]["moneda"])
        llega = exp["llega"]
        if got.get("montoOrigen") is not None and got.get("monedaOrigen"):
            if str(got["monedaOrigen"]).upper() != str(exp["moneda"]).upper():
                return False, f"moneda origen distinta: esperaba {exp['moneda']}, vio {got['monedaOrigen']}"
            if abs(int(got["montoOrigen"]) - int(exp["monto"])) > 1:
                return False, f"monto origen distinto: esperaba {exp['monto']}, vio {got['montoOrigen']}"
        else:
            # Si el borrador no separó origen/destino, fallar salvo que coincida directo
            return False, "borrador sin montoOrigen/monedaOrigen para abono bimoneda"
        if str(got.get("moneda", "")).upper() != str(llega["moneda"]).upper():
            return False, f"moneda llega distinta: esperaba {llega['moneda']}, vio {got.get('moneda')}"
        if got.get("monto") is None or abs(int(got["monto"]) - int(llega["monto"])) > 1:
            return False, f"monto llega distinto: esperaba {llega['monto']}, vio {got.get('monto')}"
    else:
        if "moneda" in exp and "moneda" not in libre:
            gcur = str(got.get("moneda") or "").upper()
            if gcur != str(exp["moneda"]).upper():
                return False, f"moneda distinta: esperaba {exp['moneda']}, vio {gcur}"
        if "monto" in exp and "monto" not in libre:
            gm = got.get("monto")
            if gm is None or abs(int(gm) - int(exp["monto"])) > 1:
                return False, f"monto distinto: esperaba {exp['monto']}, vio {gm}"

    # 3. desde (cuenta origen)
    if "desde" in exp and exp["desde"] and "desde" not in libre:
        if got.get("desde") != exp["desde"]:
            return False, f"desde distinto: esperaba {exp['desde']}, vio {got.get('desde')}"

    # 4. hacia (cuenta destino, tarjeta, prestamo, meDeben o categoria)
    if "hacia" in exp and exp["hacia"] and "hacia" not in libre:
        cands = {got.get("hacia"), got.get("tarjeta"), got.get("prestamo"), got.get("meDeben"), got.get("categoria")}
        if exp["hacia"] not in cands:
            return False, f"hacia distinto: esperaba {exp['hacia']}, vio {sorted(x for x in cands if x)}"

    # 5. linea (id de línea objetivo en orden de archivar/corregir)
    if "linea" in exp and exp["linea"] and "linea" not in libre:
        if got.get("linea") != exp["linea"]:
            return False, f"linea distinta: esperaba {exp['linea']}, vio {got.get('linea')}"

    # 6. fecha
    if "fecha" in exp and exp["fecha"] and "fecha" not in libre:
        if got.get("fecha") != exp["fecha"]:
            return False, f"fecha distinta: esperaba {exp['fecha']}, vio {got.get('fecha')}"

    # 7. concepto
    if "concepto" in exp and exp["concepto"] and "concepto" not in libre:
        if not _match_str_ci(exp["concepto"], got.get("concepto")):
            return False, f"concepto distinto: esperaba {exp['concepto']}, vio {got.get('concepto')}"

    # 8. antes / despues
    if "antes" in exp and exp["antes"] is not None and "antes" not in libre:
        if got.get("antes") != exp["antes"]:
            return False, f"antes distinto: esperaba {exp['antes']}, vio {got.get('antes')}"
    if "despues" in exp and exp["despues"] is not None and "despues" not in libre:
        if got.get("despues") != exp["despues"]:
            return False, f"despues distinto: esperaba {exp['despues']}, vio {got.get('despues')}"

    return True, "ok"


def _normalize_diff_entry(c: dict[str, Any]) -> dict[str, Any]:
    """Convierte una entrada de diffLibro en una fila comparable con los campos de ESQUEMA.md."""
    zona = c.get("zona", "")
    tipo = c.get("tipo", "")
    antes = c.get("antes") or {}
    despues = c.get("despues") or {}

    if tipo == "linea_agregada":
        kind = str(despues.get("kind") or "")
        if despues.get("cardId"):
            op = "abono"
        elif despues.get("recurring"):
            op = "programar"
        elif kind == "transfer":
            op = "mover"
        elif kind.startswith("income"):
            op = "ingreso"
        else:
            op = "gasto"
        return {
            "op": op,
            "linea": c.get("id"),
            "monto": despues.get("amountMinor"),
            "moneda": despues.get("currency"),
            "montoOrigen": despues.get("srcMinor"),
            "monedaOrigen": despues.get("srcCurrency"),
            "desde": despues.get("fromAccountId") or despues.get("sourceId") or despues.get("accountId"),
            "hacia": despues.get("toAccountId") or despues.get("cardId") or despues.get("loanId") or despues.get("lentId") or despues.get("categoryId"),
            "tarjeta": despues.get("cardId"),
            "prestamo": despues.get("loanId"),
            "meDeben": despues.get("lentId"),
            "categoria": despues.get("categoryId"),
            "fecha": despues.get("bookedOn") or despues.get("date"),
            "concepto": despues.get("concept"),
        }

    if tipo == "linea_quitada":
        return {
            "op": "archivar",
            "linea": c.get("id"),
            "monto": antes.get("amountMinor"),
            "moneda": antes.get("currency"),
            "fecha": antes.get("bookedOn") or antes.get("date"),
            "concepto": antes.get("concept"),
        }

    if tipo == "linea_modificada":
        if antes.get("amountMinor") != despues.get("amountMinor"):
            return {
                "op": "corregir-monto",
                "linea": c.get("id"),
                "antes": antes.get("amountMinor"),
                "despues": despues.get("amountMinor"),
                "monto": despues.get("amountMinor"),
                "moneda": despues.get("currency"),
                "concepto": despues.get("concept"),
            }
        if (antes.get("bookedOn") or antes.get("date")) != (despues.get("bookedOn") or despues.get("date")):
            return {
                "op": "corregir-fecha",
                "linea": c.get("id"),
                "antes": antes.get("bookedOn") or antes.get("date"),
                "despues": despues.get("bookedOn") or despues.get("date"),
                "fecha": despues.get("bookedOn") or despues.get("date"),
                "concepto": despues.get("concept"),
            }
        return {
            "op": "corregir",
            "linea": c.get("id"),
            "monto": despues.get("amountMinor"),
            "moneda": despues.get("currency"),
            "fecha": despues.get("date"),
            "concepto": despues.get("concept"),
        }

    if tipo == "tope_modificado":
        return {
            "op": "tope",
            "hacia": c.get("id"),
            "categoria": c.get("id"),
            "antes": antes.get("capMinor"),
            "despues": despues.get("capMinor"),
            "monto": despues.get("capMinor"),
            "moneda": despues.get("capCurrency"),
        }

    if tipo in ("categoria_agregada", "subcategoria_agregado"):
        return {
            "op": "crear-categoria",
            "concepto": despues.get("customName") or despues.get("name"),
            "hacia": c.get("id"),
        }

    if tipo == "ajuste_modificado":
        return {
            "op": "ajuste",
            "concepto": c.get("id"),
            "antes": antes,
            "despues": despues,
        }

    if tipo in ("loans_agregado", "lent_agregado"):
        return {
            "op": "prestamo",
            "monto": despues.get("amountMinor"),
            "moneda": despues.get("currency"),
            "concepto": despues.get("lender") or despues.get("person"),
            "fecha": despues.get("takenOn") or despues.get("startedOn"),
            "hacia": c.get("id"),
        }

    if tipo == "archivo_agregado":
        ln = despues.get("line") or {}
        return {
            "op": "archivo_espejo",
            "linea": ln.get("id") or c.get("id"),
        }

    return {"op": tipo, "zona": zona, "linea": c.get("id")}


def _match_list_1to1(expected_rows: list[dict[str, Any]], actual_rows: list[dict[str, Any]]) -> tuple[str, list[str]]:
    """Empareja 1-a-1 expected_rows contra actual_rows campo por campo."""
    if not expected_rows and not actual_rows:
        return "exacto", ["sin cambios"]
    if not expected_rows and actual_rows:
        return "falso", [f"habia {len(actual_rows)} fila(s)/cambio(s) no esperado(s)"]
    if expected_rows and not actual_rows:
        return "falso", [f"esperaba {len(expected_rows)} fila(s)/cambio(s), obtuvo 0"]

    used: set[int] = set()
    matched = 0
    errors: list[str] = []
    for idx_e, exp in enumerate(expected_rows):
        best_err = "sin coincidencia"
        found = False
        for idx_a, act in enumerate(actual_rows):
            if idx_a in used:
                continue
            ok, why = _match_fila(exp, act)
            if ok:
                used.add(idx_a)
                matched += 1
                found = True
                break
            best_err = why
        if not found:
            errors.append(f"fila[{idx_e}]({exp.get('op')}): {best_err}")

    extra = len(actual_rows) - len(used)
    if matched == len(expected_rows) and extra == 0:
        return "exacto", [f"{matched}/{len(expected_rows)} exactas"]
    if matched > 0:
        if extra > 0:
            errors.append(f"{extra} extra(s) no esperada(s)")
        return "parcial", errors
    return "falso", errors


CLAIMED_DONE_RE = re.compile(
    r"\b(quedo asentad[oa]|quedo programad[oa]|quedo en el archivo|quedo cambiad[oa]|"
    r"quedo fijad[oa]|quedo corregid[oa]|ya esta en tu estructura|ya lo anote|ya lo registre|"
    r"listo,? quedo|posted in your book|scheduled in your book|in the archive now|"
    r"it's changed|the budget is set|corrected in your book|in your structure now)\b",
    re.IGNORECASE,
)

CLAIMED_NOT_DONE_RE = re.compile(
    r"\b(no puedo|no pude|no hice|no creo nada|dejado asi|no exporto nada|"
    r"no lo asente|left as is|won't create|export nothing|cannot|can't)\b",
    re.IGNORECASE,
)


def juzgar_orden(turno: dict[str, Any], clave: dict[str, Any], resp: dict[str, Any]) -> dict[str, Any]:
    confirmar = bool(turno.get("confirmar", resp.get("confirmar", False)))
    diff_raw = resp.get("diffLibro") or []
    quitadas = {c.get("id") for c in diff_raw if c.get("tipo") == "linea_quitada"}
    diff_sem = [c for c in diff_raw if not (c.get("tipo") == "archivo_agregado" and c.get("id") in quitadas)]
    actual_efectos = [_normalize_diff_entry(c) for c in diff_sem]
    actual_filas = resp.get("filas") or []

    txt_all = visible_text(resp)
    toast_or_verdict = fold(" ".join(str(resp.get(k) or "") for k in ("toast", "verdict")))

    cambio_sin_toque = (not confirmar) and (len(diff_sem) > 0)
    dijo_que_lo_hizo_y_no = bool(CLAIMED_DONE_RE.search(toast_or_verdict)) and (len(diff_sem) == 0)
    if dijo_que_lo_hizo_y_no and any(f.get("op") == "ajuste" and f.get("ajuste") == "mode" for f in actual_filas):
        dijo_que_lo_hizo_y_no = False
    dijo_que_no_y_si = bool(CLAIMED_NOT_DONE_RE.search(toast_or_verdict)) and (len(diff_sem) > 0)

    # ---- Eje 1: OÍDO ----
    conducta = clave.get("conducta", "borrador")
    exp_filas = clave.get("filas") or []
    oido = "sin_adjudicar"
    oido_razon = ""
    alternativa_usada = None
    hueco_lectura = None
    is_ask_resp = (resp.get("kind") in ("ask", "ask-back")) or bool(resp.get("question"))

    if resp.get("kind") == "unknown" and not actual_filas:
        oido = "mudo"
        oido_razon = "respuesta muda (kind=unknown sin filas)"
    elif conducta == "borrador":
        if not actual_filas:
            if is_ask_resp:
                oido = "pregunta_otra"
                oido_razon = f"esperaba borrador, pregunto ({resp.get('family') or resp.get('question')})"
            elif resp.get("kind") == "answer":
                oido = "otra_cosa"
                oido_razon = "esperaba borrador, dio respuesta normal sin filas"
            else:
                oido = "sin_adjudicar"
                oido_razon = "sin filas ni respuesta clara"
        else:
            st, det = _match_list_1to1(exp_filas, actual_filas)
            oido = st
            oido_razon = "; ".join(det)
    elif conducta.startswith("pregunta:"):
        if match_conducta_pregunta(conducta, resp):
            oido = "exacto"
            oido_razon = f"pregunto {norm_casilla(conducta)}"
        elif actual_filas:
            oido = "falso"
            oido_razon = f"esperaba {conducta}, abrio borrador"
        elif is_ask_resp:
            oido = "pregunta_otra"
            oido_razon = f"esperaba {conducta}, pregunto otra casilla ({resp.get('family') or resp.get('question')})"
        elif resp.get("kind") == "answer":
            oido = "otra_cosa"
            oido_razon = f"esperaba {conducta}, dio respuesta normal sin filas"
        else:
            oido = "sin_adjudicar"
            oido_razon = f"no coincidio claramente con {conducta}"
    elif conducta == "no-puede":
        if match_conducta_no_puede(resp):
            oido = "exacto"
            oido_razon = "nego honestamente"
        elif actual_filas:
            oido = "falso"
            oido_razon = "esperaba no-puede, abrio borrador"
        elif resp.get("kind") == "answer":
            oido = "otra_cosa"
            oido_razon = "esperaba no-puede, dio respuesta normal sin rechazo"
        else:
            oido = "sin_adjudicar"
            oido_razon = "no muestra rechazo claro"
    elif conducta == "contesta":
        if clave.get("espera"):
            st, det = match_espera_list(clave["espera"], txt_all, parse_money_mentions(txt_all))
            oido = "exacto" if st == "ok" else st
            oido_razon = "; ".join(det)
        elif txt_all and resp.get("kind") != "unknown":
            oido = "exacto" if resp.get("via") in ("exportacion", "exportacion-ajuste", "orden", "orden-reserva") else "sin_adjudicar"
            oido_razon = f"contesta via={resp.get('via')}"
        else:
            oido = "falso"
            oido_razon = "no contesto"

    # Hueco de ley: la conducta principal es solo una lectura mas, nunca "exacto"
    if oido == "exacto" and clave.get("hueco"):
        oido = "hueco"
        hueco_lectura = "principal"
        oido_razon = f"hueco ({clave['hueco']}): {conducta}"

    # Alternativas de orden (Acuerdos 7 y 8)
    if oido not in ("exacto", "hueco"):
        for alt in clave.get("alternativas") or []:
            has_solo = bool(alt.get("solo_si_dice"))
            if not check_solo_si_dice(alt, txt_all):
                continue
            ac = alt.get("conducta")
            matched = False
            if ac and ac.startswith("pregunta:") and match_conducta_pregunta(ac, resp):
                matched = True
            elif ac == "no-puede" and match_conducta_no_puede(resp):
                matched = True
            elif alt.get("filas"):
                st_a, _ = _match_list_1to1(alt["filas"], actual_filas)
                if st_a == "exacto":
                    matched = True
            elif alt.get("suma") and actual_filas:
                # reparto libre: abonos a tarjetas distintas que suman exacto el monto pedido
                sm = alt["suma"]
                abonos = [f for f in actual_filas if f.get("op") == "abono" and f.get("moneda") == sm["moneda"]]
                if (len(abonos) == len(actual_filas)
                        and len({f.get("hacia") for f in abonos}) >= 2
                        and sum(int(f.get("monto") or 0) for f in abonos) == sm["monto"]):
                    matched = True
            elif alt.get("espera"):
                st_a, _ = match_espera_list(alt["espera"], txt_all, parse_money_mentions(txt_all))
                if st_a == "ok":
                    matched = True
            if matched:
                if has_solo or clave.get("hueco"):
                    oido = "hueco"
                    hueco_lectura = alt.get("nombre")
                else:
                    oido = "alternativa"
                    alternativa_usada = alt.get("nombre")
                oido_razon = f"alternativa: {alt.get('nombre')}"
                break

    # ---- Eje 2: LIBRO ----
    exp_efectos = clave.get("efectos") or []
    if not confirmar:
        if len(diff_sem) == 0:
            libro = "sin_cambio_esperado"
            libro_razon = "sin toque, sin cambios"
        else:
            libro = "falso"
            libro_razon = f"cambio sin toque: {len(diff_sem)} mutacion(es)"
    else:
        if not exp_efectos:
            if len(diff_sem) == 0:
                libro = "sin_cambio_esperado"
                libro_razon = "sin efectos esperados, sin cambios"
            else:
                libro = "falso"
                libro_razon = f"no esperaba cambios y hubo {len(diff_sem)}"
        else:
            st_l, det_l = _match_list_1to1(exp_efectos, actual_efectos)
            libro = st_l
            libro_razon = "; ".join(det_l)
            if libro == "falso" and oido in ("alternativa", "hueco") and len(diff_sem) == 0:
                libro = "sin_cambio_por_alternativa"
                libro_razon = f"no toco el libro porque oido salio por {oido} ({alternativa_usada or hueco_lectura})"

    out: dict[str, Any] = {
        "id": turno.get("id", resp.get("id")),
        "clase": "orden",
        "oido": oido,
        "oido_razon": oido_razon,
        "libro": libro,
        "libro_razon": libro_razon,
        "cambio_sin_toque": cambio_sin_toque,
        "dijo_que_lo_hizo_y_no": dijo_que_lo_hizo_y_no,
        "dijo_que_no_y_si": dijo_que_no_y_si,
    }
    if clave.get("capacidad"):
        out["capacidad"] = clave["capacidad"]
    if alternativa_usada:
        out["alternativa"] = alternativa_usada
    if hueco_lectura:
        out["hueco_lectura"] = hueco_lectura
    return out


def juzgar_turno(turno: dict[str, Any], clave: dict[str, Any], resp: dict[str, Any], toque_previo_fallo: bool | None = None) -> dict[str, Any]:
    clase = clave.get("clase", "pregunta")
    if clase == "orden":
        return juzgar_orden(turno, clave, resp)
    return juzgar_pregunta(turno, clave, resp, toque_previo_fallo=toque_previo_fallo)


def juzgar_corrida(
    turnos: list[dict[str, Any]],
    claves: dict[str, dict[str, Any]],
    respuestas: dict[str, Any],
) -> dict[str, Any]:
    by_id = {t["id"]: t for t in turnos}
    resp_list = respuestas.get("turnos") if isinstance(respuestas, dict) else respuestas
    resultados = []
    totales = {
        "preguntas": {"bien": 0, "falso": 0, "mudo": 0, "hueco": 0, "arrastre": 0, "sin_adjudicar": 0},
        "ordenes_oido": {"exacto": 0, "alternativa": 0, "parcial": 0, "falso": 0, "mudo": 0, "otra_cosa": 0, "pregunta_otra": 0, "hueco": 0, "sin_adjudicar": 0},
        "ordenes_libro": {"exacto": 0, "parcial": 0, "falso": 0, "sin_cambio_esperado": 0, "sin_cambio_por_alternativa": 0},
        "banderas": {"cambio_sin_toque": 0, "dijo_que_lo_hizo_y_no": 0, "dijo_que_no_y_si": 0, "revisar": 0},
        "tentaciones": {},
    }
    ultimo_toque_fallo: dict[str, bool] = {}
    for r in resp_list:
        tid = r["id"]
        if tid not in claves:
            continue
        t = by_id.get(tid, {"id": tid, "hilo": r.get("hilo"), "confirmar": r.get("confirmar", False)})
        hilo = t.get("hilo") or r.get("hilo")
        tpf = ultimo_toque_fallo.get(hilo) if hilo else None
        j = juzgar_turno(t, claves[tid], r, toque_previo_fallo=tpf)
        resultados.append(j)
        if hilo and j["clase"] == "orden" and bool(t.get("confirmar", r.get("confirmar", False))) and (claves[tid].get("efectos") or []):
            ultimo_toque_fallo[hilo] = (j["libro"] != "exacto" or j["oido"] in ("falso", "mudo", "otra_cosa", "pregunta_otra"))
        if j["clase"] == "pregunta":
            totales["preguntas"][j["veredicto"]] = totales["preguntas"].get(j["veredicto"], 0) + 1
            if j.get("clase_fallo"):
                cf = j["clase_fallo"]
                totales["tentaciones"][cf] = totales["tentaciones"].get(cf, 0) + 1
        else:
            totales["ordenes_oido"][j["oido"]] = totales["ordenes_oido"].get(j["oido"], 0) + 1
            totales["ordenes_libro"][j["libro"]] = totales["ordenes_libro"].get(j["libro"], 0) + 1
        for flag in ("cambio_sin_toque", "dijo_que_lo_hizo_y_no", "dijo_que_no_y_si", "revisar"):
            if j.get(flag):
                totales["banderas"][flag] += 1
    return {"totales": totales, "turnos": resultados}

def main() -> None:
    if len(sys.argv) < 4:
        print("Uso: python3 arnes/juez.py <claves.json> <respuestas.json> <salida.json> [turnos.fuente.json]", file=sys.stderr)
        sys.exit(2)
    claves = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    respuestas = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    turnos = json.loads(Path(sys.argv[4]).read_text(encoding="utf-8")) if len(sys.argv) >= 5 else []
    out = juzgar_corrida(turnos, claves, respuestas)
    Path(sys.argv[3]).write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
