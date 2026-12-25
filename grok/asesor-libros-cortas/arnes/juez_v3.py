#!/usr/bin/env python3
"""Juez v3. Parte del juicio v2 final. No corre el Asesor. No pisa v2 ni lo sellado."""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


LO_DIJO = re.compile(
    r"(no esta en tu libro|is not in your book|no guarda tu dinero separado|"
    r"doesn't keep your money separated|does not keep your money separated|"
    r"no tienes una deuda asi|don't have a debt like that|do not have a debt like that|"
    r"no debes nada anotado|no se a quien te refieres|no se quien es|"
    r"i don't know who|i dont know who|i can't tell who|i cant tell who|"
    r"no tienes movimientos en|you have no movements under|"
    r"no tengo nada anotado|nothing recorded as|i have nothing recorded)",
    re.I,
)


def reclasificar(fila):
    clase = fila["clase"]
    sub = fila.get("sub") or ""
    razon = fila.get("razon") or ""
    texto = fila.get("texto") or ""
    verdict = fila.get("verdict") or ""
    fv = fold(verdict)
    ft = fold(texto)

    if clase == "falsos" and sub == "precio_inventado":
        return "otra_pregunta", "contesto_de_un_precio", "«ese precio no está» no afirma nada falso de la cuenta: contesta otra cosa"
    if clase == "falsos" and sub == "nombre_perdido":
        return "sin_adjudicar", "nombre_del_oficio", "la frase nombra el oficio y no hay categoría con ese nombre; que el Asesor lo diga es verdad"
    if clase == "falsos" and fila.get("tema") == "queda" and sub == "cifra_o_moneda":
        return "sin_adjudicar", "queda_apartado", "la diferencia es lo apartado del mes; el comentario de ask2.ts:38955-38972 choca con el fallo 43"
    if clase == "falsos" and sub == "periodo":
        return "falsos", "periodo", "«mach», dedo de «much», lo leyó como marzo"
    if "con el sueldo" in ft and clase == "falsos" and "sueldo de clinica" in fv:
        return "sin_adjudicar", "con_el_sueldo", "«con el sueldo» puede pedir el sueldo o el ingreso entero del mes"
    if fila.get("tema") in ("ingreso", "fuente") and "tela" in ft and ("salieron" in fv or "tela y hilo" in fv) and "entraron" not in fv:
        if clase in ("falsos", "sin_adjudicar", "otra_pregunta"):
            return "otra_pregunta", "entrado_por_salida_de_tela", "preguntó lo entrado de la tela y el Asesor habló de la salida de tela"
    return clase, sub, razon


def desglose_hueco(fila):
    verdict = (fila.get("verdict") or "").strip()
    fv = fold(verdict)
    via = fila.get("via")
    if via in ("relato", "orden", "programa", "crear", "relato-desnudo", "relato-accion", "orden-reserva"):
        return "contesto_otra_cosa"
    if not verdict:
        return "mudo"
    if "that price isn't" in fv or "that price isnt" in fv or "ese precio no esta" in fv:
        return "contesto_otra_cosa"
    if "nada que avisar" in fv or "corri la deriva" in fv:
        return "contesto_otra_cosa"
    if re.search(r"apartado tienes [c]?\$0|set aside you have [c]?\$0", fv):
        return "dijo_cero"
    if LO_DIJO.search(verdict) or LO_DIJO.search(fv):
        return "lo_dijo"
    if re.search(r"(en ahorros tienes|lo que tienes guardado|del prestamo de|in savings)", fv):
        return "dio_cifra_de_otra_cosa"
    return "dio_cifra_de_otra_cosa"


def main():
    antes_e = {k: 0 for k in ["bien", "falsos", "mudos", "otra_pregunta", "a_medias", "huecos", "sin_adjudicar"]}
    despues = {k: 0 for k in antes_e}
    dest = ROOT / "resultados-v3"
    dest.mkdir(exist_ok=True)
    resumenes = {}
    for i in range(1, 9):
        lid = f"L{i}"
        filas = json.loads((ROOT / f"resultados-v2/{lid}-juicio-final.json").read_text(encoding="utf-8"))["filas"]
        out = []
        cuentas = {k: 0 for k in antes_e}
        huecos = {k: 0 for k in ["lo_dijo", "dijo_cero", "mudo", "contesto_otra_cosa", "dio_cifra_de_otra_cosa"]}
        cero = 0
        bien = 0
        clav = json.loads((ROOT / f"libros/{lid}/claves-v2.json").read_text(encoding="utf-8"))
        for f in filas:
            # counts before e
            clase, sub, razon = reclasificar(f)
            # antes de e: solo a, b, c y d
            clase_ad, sub_ad = f["clase"], f.get("sub") or ""
            if clase_ad == "falsos" and sub_ad == "precio_inventado":
                clase_ad, sub_ad = "otra_pregunta", "contesto_de_un_precio"
            elif clase_ad == "falsos" and sub_ad == "nombre_perdido":
                clase_ad, sub_ad = "sin_adjudicar", "nombre_del_oficio"
            elif clase_ad == "falsos" and f.get("tema") == "queda" and sub_ad == "cifra_o_moneda":
                clase_ad, sub_ad = "sin_adjudicar", "queda_apartado"
            antes_e[clase_ad] += 1

            nf = dict(f)
            nf["clase_v2"] = f["clase"]
            nf["clase"] = clase
            nf["sub"] = sub
            nf["razon"] = razon
            if clase == "huecos":
                nf["hueco_desglose"] = desglose_hueco(f)
                huecos[nf["hueco_desglose"]] += 1
            cuentas[clase] += 1
            piezas = clav[f["id"]].get("piezas") or []
            if clase == "bien":
                bien += 1
                if piezas and all(p.get("minor") == 0 for p in piezas if "minor" in p) and any("minor" in p for p in piezas):
                    cero += 1
            out.append(nf)
        assert sum(cuentas.values()) == 1000
        assert sum(huecos.values()) == cuentas["huecos"]
        for k in despues:
            despues[k] += cuentas[k]
        resumenes[lid] = {"cuentas": cuentas, "huecos": huecos, "bien": bien, "bien_clave_cero": cero, "bien_sin_cero": bien - cero}
        (dest / f"{lid}-juicio.json").write_text(json.dumps({"resumen": resumenes[lid], "filas": out}, ensure_ascii=False, indent=1), encoding="utf-8")
        print(lid, cuentas, huecos, "cero", cero)
    print("ANTES_E", antes_e, sum(antes_e.values()))
    print("DESPUES", despues, sum(despues.values()))
    (dest / "resumen.json").write_text(json.dumps(resumenes, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
