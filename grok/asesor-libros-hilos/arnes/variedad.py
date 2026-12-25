#!/usr/bin/env python3
"""Esqueleto: minúsculas, sin tildes ni signos, números a N, fechas a F, nombres del mundo a X."""
from __future__ import annotations

import json
import re
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MESES = "enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre january february march april june july august september october november december".split()
NOMBRES = [
    "caja turno", "ahorro guardia", "visa turno", "visa guardia", "visa noche",
    "prestamo guardia", "celia rivas", "celia", "super la colonia", "la colonia",
    "pulperia dona chepita", "farmacia saba", "puma", "tip top", "ruta 110",
    "mercado oriental", "super express",
]


def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def esqueleto(texto, nombres):
    s = fold(texto)
    s = re.sub(r"[^a-z0-9]+", " ", s)
    for nom in sorted(nombres, key=len, reverse=True):
        s = re.sub(r"\b" + re.escape(nom) + r"\b", " X ", s)
    for mes in MESES:
        s = re.sub(r"\b" + mes + r"\b", " F ", s)
    s = re.sub(r"\b\d+\b", " N ", s)
    return re.sub(r"\s+", " ", s).strip()


def main():
    mundos = sorted(p.name for p in (ROOT / "libros").iterdir() if (p / "turnos.fuente.json").exists())
    todos = []
    for mid in mundos:
        turnos = json.loads((ROOT / "libros" / mid / "turnos.fuente.json").read_text(encoding="utf-8"))
        if mid == "M1" and len(turnos) != 200:
            raise SystemExit(f"{mid} tiene {len(turnos)} turnos")
        esqs = [esqueleto(t["texto"], NOMBRES) for t in turnos]
        cuenta = Counter(esqs)
        peor = cuenta.most_common(1)[0]
        if peor[1] > 2:
            raise SystemExit(f"{mid}: esqueleto repetido {peor[1]} veces: {peor[0]}")
        gramas = Counter()
        for e in esqs:
            ws = e.split()
            for i in range(len(ws) - 4):
                gramas[" ".join(ws[i:i + 5])] += 1
        if gramas and gramas.most_common(1)[0][1] > 6:
            g = gramas.most_common(1)[0]
            raise SystemExit(f"{mid}: 5 palabras en {g[1]} turnos: {g[0]}")
        todos.extend(esqs)
        print(mid, "turnos", len(turnos), "esqueletos", len(cuenta), "max", peor[1])
    juntos = Counter(todos)
    if juntos and juntos.most_common(1)[0][1] > 4:
        raise SystemExit("esqueleto en mas de 4 turnos de la tanda")
    print("tanda", len(todos))


if __name__ == "__main__":
    main()
