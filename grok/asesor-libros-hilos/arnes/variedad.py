#!/usr/bin/env python3
"""Falla si hay textos repetidos o un núcleo con más de 3 variantes."""
from __future__ import annotations

import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PRELUDIO = re.compile(r"^(oye|mira|a ver|rapido|perdon|una pregunta|hey|quick one|decime|tell me|quiero saber|me dices|please tell me|please)\s+")


def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def nucleo(s):
    f = fold(s)
    f = PRELUDIO.sub("", f)
    f = f.replace("cuato", "cuanto").replace("gsate", "gaste").replace("gastee", "gaste")
    f = f.replace("how mch", "how much")
    return f


def main():
    vistos = {}
    nucleos = defaultdict(set)
    n = 0
    for mid in ("M1", "M2", "M3", "M4", "M5", "M6"):
        turnos = json.loads((ROOT / "libros" / mid / "turnos.json").read_text(encoding="utf-8"))
        if len(turnos) != 400:
            raise SystemExit(f"{mid} tiene {len(turnos)} turnos")
        for t in turnos:
            n += 1
            clave = fold(t["texto"])
            if clave in vistos:
                raise SystemExit(f"texto repetido: {t['id']} y {vistos[clave]}: {clave}")
            vistos[clave] = t["id"]
            nucleos[nucleo(t["texto"])].add(clave)
    peor = max(len(v) for v in nucleos.values())
    if peor > 3:
        culpable = next(k for k, v in nucleos.items() if len(v) > 3)
        raise SystemExit(f"núcleo con {peor} variantes: {culpable}")
    print(f"textos {n} distintos {len(vistos)} nucleos {len(nucleos)} max_variantes {peor}")


if __name__ == "__main__":
    main()
