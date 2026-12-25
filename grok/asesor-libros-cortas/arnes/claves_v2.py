#!/usr/bin/env python3
"""Claves v2. No edita claves selladas. Escribe libros/L#/claves-v2.json."""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
import sys
sys.path.insert(0, str(ROOT / "arnes"))
from mundo import mundos  # noqa: E402
from calculador import periodos, gasto, filtrar, role_of  # noqa: E402


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", (s or "").lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def es_salida(texto: str) -> bool:
    f = fold(texto)
    if re.search(r"\b(gaste|spent|spend|gasto|spending)\b", f) and not re.search(r"\b(salio|went out|plata salio)\b", f):
        return False
    return bool(re.search(r"\b(salio|se fue|went out|plata salio|what went out)\b", f))


def es_queda(texto: str, tema: str) -> bool:
    if tema == "queda":
        return True
    f = fold(texto)
    return bool(re.search(r"\b(me queda|que queda|have left|is left|do i have left)\b", f))


# Recuento a mano, leyes 12 y 43 y ask2.ts:38955-38968.
# La cuota ya pagada este mes ya salió: se resta una vez. El apartado no se resta.
QUEDA_V2 = {
    "L1": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": -972500, "currency": "NIO"}, {"minor": 2000, "currency": "USD"}],
           "razon": "resta la cuota pagada de C$4,200; no resta el apartado de C$800"},
    "L2": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": -1500, "currency": "NIO"}, {"minor": 8785, "currency": "USD"}]},
    "L3": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": 1412500, "currency": "NIO"}, {"minor": 4000, "currency": "USD"}]},
    "L4": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": 240500, "currency": "NIO"}, {"minor": 1200, "currency": "USD"}]},
    "L5": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": -354500, "currency": "NIO"}, {"minor": 14000, "currency": "USD"}]},
    "L6": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": -36000, "currency": "NIO"}, {"minor": 14100, "currency": "USD"}],
           "razon": "resta la cuota pagada de $95"},
    "L7": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": 43000, "currency": "NIO"}, {"minor": 1500, "currency": "USD"}]},
    "L8": {"tipo": "dinero", "hueco": False, "piezas": [{"minor": -112600, "currency": "NIO"}, {"minor": -10740, "currency": "USD"}],
           "razon": "resta la cuota pagada de $150"},
}

# Lecturas de «salió» este mes: gasto llano vs movimientos de salida (cuota y apartado incluidos).
SALIDA_MES = {
    "L1": {"gasto": {"NIO": 1457500, "USD": 0}, "salida": {"NIO": 1957500, "USD": 0}},
    "L2": {"gasto": {"NIO": 1500, "USD": 38750}, "salida": {"NIO": 1500, "USD": 38750}},
    "L3": {"gasto": {"NIO": 857500, "USD": 0}, "salida": {"NIO": 1057500, "USD": 0}},
    "L4": {"gasto": {"NIO": 9500, "USD": 0}, "salida": {"NIO": 9500, "USD": 0}},
    "L5": {"gasto": {"NIO": 534500, "USD": 8000}, "salida": {"NIO": 534500, "USD": 8000}},
    "L6": {"gasto": {"NIO": 36000, "USD": 54400}, "salida": {"NIO": 36000, "USD": 63900}},
    "L7": {"gasto": {"NIO": 320000, "USD": 0}, "salida": {"NIO": 380000, "USD": 0}},
    "L8": {"gasto": {"NIO": 222000, "USD": 5200}, "salida": {"NIO": 222000, "USD": 25200}},
}


def piezas_de(tot):
    out = []
    for cur in ("NIO", "USD"):
        if tot.get(cur):
            out.append({"minor": tot[cur], "currency": cur})
    if not out:
        out = [{"minor": 0, "currency": "NIO"}]
    return out


def pct_v2(clave):
    piezas = [p for p in clave.get("piezas") or [] if not (p.get("pct") == 0.0)]
    # 0% solo se cae si la otra moneda sí tiene porcentaje; si el único dato es 0, se deja
    if not piezas:
        return clave
    nuevo = dict(clave)
    nuevo["piezas"] = piezas
    nuevo["razon_v2"] = "se quitó el 0% de la moneda sin ingreso; no era una parte de lo que entró"
    return nuevo


def main():
    cambios = []
    for i in range(1, 9):
        lid = f"L{i}"
        preg = json.loads((ROOT / f"libros/{lid}/preguntas.json").read_text(encoding="utf-8"))
        clav = json.loads((ROOT / f"libros/{lid}/claves.json").read_text(encoding="utf-8"))
        out = {}
        for p in preg:
            c = json.loads(json.dumps(clav[p["id"]]))
            razon = None
            if es_queda(p["texto"], p["tema"]) and not c.get("hueco") and c.get("tipo") != "sin_adjudicar":
                nueva = QUEDA_V2[lid]
                if c.get("piezas") != nueva["piezas"]:
                    razon = nueva.get("razon") or "queda recalculada"
                    c = {k: v for k, v in nueva.items() if k != "razon"}
            if p["tema"] == "porcentaje" and c.get("tipo") == "porcentaje":
                antes = c.get("piezas")
                c2 = pct_v2(c)
                if c2.get("piezas") != antes:
                    razon = c2.get("razon_v2")
                    c = c2
            if es_salida(p["texto"]) and p["tema"] == "gasto" and not c.get("hueco") and c.get("tipo") != "sin_adjudicar":
                mundo = next(m for m in mundos() if m["id"] == lid)
                per = periodos(mundo).get(p["periodo"], periodos(mundo)["este_mes"])
                g, _ = gasto(mundo, per)
                sal = {"USD": 0, "NIO": 0}
                for ln in filtrar(mundo, per):
                    if not ln["kind"].startswith("income"):
                        sal[ln["moneda"]] += ln["monto"]
                lect = {"gasto": g, "salida": sal}
                if lect["gasto"] != lect["salida"]:
                    c = {
                        "tipo": "sin_adjudicar",
                        "hueco": False,
                        "piezas": [],
                        "razon": "«salió» no tiene regla escrita; la ley 9 habla de gasto, no de salida",
                        "lecturas": {
                            "gasto_sin_cuota": {"tipo": "dinero", "piezas": piezas_de(lect["gasto"]), "hueco": False},
                            "salida_movimientos": {"tipo": "dinero", "piezas": piezas_de(lect["salida"]), "hueco": False},
                        },
                    }
                    razon = c["razon"]
            # «de la casa» en L3: categoría Casa o gasto entero
            if lid == "L3" and "de la casa" in fold(p["texto"]) and p["tema"] == "gasto" and p["periodo"] in ("este_mes", "sin_nombrar"):
                c = {
                    "tipo": "sin_adjudicar",
                    "hueco": False,
                    "piezas": [],
                    "razon": "«de la casa» puede ser la categoría Casa (C$7,450) o el gasto entero del mes (C$8,575)",
                    "lecturas": {
                        "categoria_casa": {"tipo": "dinero", "piezas": [{"minor": 745000, "currency": "NIO"}], "hueco": False},
                        "gasto_entero": {"tipo": "dinero", "piezas": [{"minor": 857500, "currency": "NIO"}], "hueco": False},
                    },
                }
                razon = c["razon"]
            out[p["id"]] = c
            if razon:
                cambios.append({"libro": lid, "id": p["id"], "razon": razon})
        dest = ROOT / f"libros/{lid}/claves-v2.json"
        dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
        print(lid, "cambios", sum(1 for x in cambios if x["libro"] == lid))
    (ROOT / "revision-v2").mkdir(exist_ok=True)
    (ROOT / "revision-v2" / "cambios-claves.json").write_text(json.dumps(cambios, ensure_ascii=False, indent=1), encoding="utf-8")
    print("total cambios", len(cambios))


if __name__ == "__main__":
    main()
