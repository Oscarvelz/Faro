#!/usr/bin/env python3
"""Juez v4. Parte del juicio v3. No corre el Asesor. No pisa juicios anteriores."""
from __future__ import annotations

import json
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

COLETILLA = {
    "L3-0925", "L3-0926", "L3-0931", "L3-0944", "L3-0950", "L3-0956", "L3-0962", "L3-0979", "L3-0985",
    "L5-0972", "L5-0974", "L5-0984", "L5-0996",
    "L7-0856", "L7-0862", "L7-0868", "L7-0892", "L7-0904", "L7-0910", "L7-0952", "L7-0958", "L7-1000",
}


def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def reclasificar(fila):
    clase = fila["clase"]
    sub = fila.get("sub") or ""
    razon = fila.get("razon") or ""
    if clase != "falsos" or sub != "cifra_o_moneda":
        if clase == "falsos" and sub == "cifra_o_moneda":
            pass
        return clase, sub, razon

    texto = fila.get("texto") or ""
    verdict = fila.get("verdict") or ""
    ft = fold(texto)
    fv = fold(verdict)
    tema = fila.get("tema")
    lid = fila["id"][:2]

    if lid == "L8" and "49,493.52" in verdict and (
        "gaste este ano" in ft or "spend this year" in ft or "gastee este ano" in ft or "gsate este ano" in ft
    ):
        return "sin_adjudicar", "solo_conversion", "C$49,493.52 es la clave convertida; la diferencia es redondeo por línea"
    if lid == "L7" and tema == "tengo" and "1,579.36" in verdict:
        return "sin_adjudicar", "solo_conversion", "la clave v2 contaba dos veces los C$600 apartados; la clave v4 convertida es C$1,579.36"
    if tema == "promedio" and "de la casa" in ft:
        return "sin_adjudicar", "de_la_casa", "«de la casa» puede ser la categoría Casa o el gasto entero"
    if fila["id"] in COLETILLA:
        return "sin_adjudicar", "coletilla_de_la_pregunta", "la coletilla pegada cambió la pregunta y la clave la ignoró; defecto del libro"
    if "quino send" in ft and "you sent" in fv:
        return "otra_pregunta", "quino_envio", "preguntó lo que Quino mandó y el Asesor contestó lo que se envió"
    if tema == "cuota" and ("te quedan" in fv or "left to pay" in fv):
        return "otra_pregunta", "cuota_por_saldo", "preguntó la cuota y el Asesor dio el saldo del préstamo"
    if "came in and" in fv and "went out" in fv:
        if tema == "gasto":
            return "sin_adjudicar", "salio", "el resumen del mes dice lo que salió; «gasté» y «salió» no tienen la misma regla escrita"
        if tema in ("venta", "fuente", "remesa"):
            return "otra_pregunta", "resumen_del_mes", "dio el resumen del mes, no la venta, la fuente o la remesa preguntada"
    if "account is not in your book" in fv:
        return "falsos", "nego_cuenta_que_si_esta", "dijo que la cuenta no está y el libro sí la tiene"
    if "c$0 came in this month under remittances" in fv:
        return "falsos", "cero_remesa_quino", "dijo C$0 en remesas y Quino mandó $220"
    if tema == "gasto":
        return "falsos", "cuota_metida_en_gasto", "la cifra del gasto mete la cuota; la ley 9 la saca del gasto llano"
    return clase, sub, razon


def main():
    dest = ROOT / "resultados-v4"
    dest.mkdir(exist_ok=True)
    clases = ["bien", "falsos", "mudos", "otra_pregunta", "a_medias", "huecos", "sin_adjudicar"]
    total = {k: 0 for k in clases}
    resumenes = {}
    movidas = []
    for i in range(1, 9):
        lid = f"L{i}"
        filas = json.loads((ROOT / f"resultados-v3/{lid}-juicio.json").read_text(encoding="utf-8"))["filas"]
        out = []
        cuentas = {k: 0 for k in clases}
        for f in filas:
            clase, sub, razon = reclasificar(f)
            nf = dict(f)
            nf["clase_v3"] = f["clase"]
            nf["sub_v3"] = f.get("sub") or ""
            nf["clase"] = clase
            nf["sub"] = sub
            nf["razon"] = razon
            if clase != f["clase"] or sub != (f.get("sub") or ""):
                movidas.append(f["id"])
            cuentas[clase] += 1
            out.append(nf)
        assert sum(cuentas.values()) == 1000
        for k in clases:
            total[k] += cuentas[k]
        resumenes[lid] = cuentas
        (dest / f"{lid}-juicio.json").write_text(
            json.dumps({"resumen": cuentas, "filas": out}, ensure_ascii=False, indent=1), encoding="utf-8"
        )
        print(lid, cuentas)
    print("TOTAL", total, sum(total.values()))
    print("movidas", len(movidas))
    (dest / "resumen.json").write_text(json.dumps(resumenes, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
