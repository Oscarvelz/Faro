#!/usr/bin/env python3
"""Revisión v2 por grupos. Parte del juicio v2 y asienta la clase final."""
from __future__ import annotations

import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def nucleo(texto):
    f = fold(texto)
    f = re.sub(r"^(oye|mira|a ver|rapido|perdon|una pregunta|hey|quick one|decime|tell me)\s+", "", f)
    f = re.sub(r"\b(porfa|please|ahora|si se puede|del taller|de la panaderia|de la casa|de la clinica|de la bodega|de la costura|del puesto|from the warehouse|de la caja|del horno|de la moto|del encargo|de la tela|en las dos cajas|del comercio|de este libro nuevo|desde que empece|en corto)\b", " ", f)
    f = f.replace("cuato", "cuanto").replace("gsate", "gaste").replace("gastee", "gaste")
    f = f.replace("how mch", "how much").replace("how mach", "how much").replace("spentt", "spend")
    return re.sub(r"\s+", " ", f).strip()


def ajustar(fila, clave):
    v = fila.get("verdict") or ""
    fv = fold(v)
    tema = fila.get("tema")
    clase = fila["clase"]
    razon = fila.get("razon") or ""
    sub = fila.get("sub") or ""

    if clase == "huecos":
        return clase, sub, razon

    if "that price isn't in your book" in fv or "that price isnt in your book" in fv or "ese precio no esta" in fv:
        return "falsos", "precio_inventado", "negó lo preguntado y habló de un precio que nadie pidió"

    if (("sell" in fold(fila["texto"]) or "vend" in fold(fila["texto"])) and ("you spent" in fv or "gastaste" in fv)):
        return "otra_pregunta", "venta_por_gasto", "contestó el gasto, no la venta"

    if "quino" in fold(fila["texto"]) and ("0 en remesas" in fv or "entraron c$0" in fv):
        return "falsos", "nego_lo_que_el_libro_tiene", "dijo que no entró remesa y el libro tiene la de Quino"

    if "no tengo nada anotado como" in fv or "nothing recorded as" in fv:
        return "falsos", "nombre_perdido", "dijo que no hay ese nombre y dio a entender que no puede contestar lo preguntado"

    if tema == "gasto" and clave.get("piezas") == [{"minor": 0, "currency": "NIO"}] or (
        tema in ("gasto", "ingreso") and all(p.get("minor") == 0 for p in (clave.get("piezas") or []) if "minor" in p)
    ):
        if "no guarda nada" in fv or "holds nothing" in fv or "empieza en" in fv or "starts in" in fv:
            return "bien", "periodo_vacio", "el periodo pedido no tiene movimientos y el Asesor lo dijo"

    if tema == "cuenta" and ("en ahorros tienes" in fv or "apartado tienes" in fv) and "no esta" not in fv:
        return "otra_pregunta", "cuenta_por_ahorros", "contestó ahorros, no el saldo de la cuenta"

    if tema in ("fuente", "venta", "remesa") and ("came in and" in fv or "entro" in fv and "salio" in fv or "biggest" in fv):
        if "quino" in fold(fila["texto"]) or "sira" in fold(fila["texto"]) or "vend" in fold(fila["texto"]):
            return "otra_pregunta", "fuente_por_resumen", "dio el resumen del mes, no la fuente o la persona preguntada"

    if tema == "venta" and ("you spent" in fv or "gastaste" in fv):
        return "otra_pregunta", "venta_por_gasto", "contestó el gasto, no la venta"

    if "march 2026" in fv or "marzo de 2026" in fv:
        return "falsos", "periodo", "habló de marzo y ese no es el periodo del libro"

    if "lo asiento" in fv or "shall i record" in fv:
        return "falsos", "trato_como_orden_o_relato", "ofreció asentar el gasto en vez de contestar"

    if "la cuota no vive" in fv or "cuota no vive" in fv:
        return "falsos", "nego_lo_que_el_libro_tiene", "dijo que la cuota no está y el libro tiene pagos de esa cuota"

    if fila["id"].startswith("L5-") and "de la casa" in fold(fila["texto"]) and fila.get("tema") == "gasto":
        return "sin_adjudicar", "casa_ambigua", "«de la casa» puede ser la categoría Casa o el gasto entero"

    if "sewing did i sell" in fold(fila["texto"]) and ("came in and" in fv or "went out" in fv):
        return "otra_pregunta", "venta_por_resumen", "dio el resumen del mes, no la venta de costura"

    # L2 «tengo»: la clave sellada sigue el fallo 32 ($87.85). El Asesor da $87.44,
    # la resta con los C$15 convertidos. Las dos lecturas quedan sin adjudicar.
    if fila["id"].startswith("L2-") and tema == "tengo" and ("87.44" in (fila.get("verdict") or "")):
        return "sin_adjudicar", "tengo_segunda_moneda", "fallo 32 ignora la resta negativa; la otra lectura convierte los C$15"

    return clase, sub, razon


def main():
    grupos = []
    cuentas_final = {}
    matriz = defaultdict(int)
    for i in range(1, 9):
        lid = f"L{i}"
        juicio = json.loads((ROOT / f"resultados-v2/{lid}-juicio.json").read_text(encoding="utf-8"))
        clav = json.loads((ROOT / f"libros/{lid}/claves-v2.json").read_text(encoding="utf-8"))
        sellado = {f["id"]: f["clase"] for f in json.loads((ROOT / f"resultados/{lid}-juicio.json").read_text(encoding="utf-8"))["filas"]}
        filas = []
        cuentas = {k: 0 for k in ["bien", "falsos", "mudos", "otra_pregunta", "a_medias", "huecos", "sin_adjudicar"]}
        bag = defaultdict(list)
        for f in juicio["filas"]:
            clase, sub, razon = ajustar(f, clav[f["id"]])
            nf = dict(f)
            nf["clase_v2_mecanica"] = f["clase"]
            nf["clase"] = clase
            nf["sub"] = sub
            nf["razon"] = razon
            nf["clase_sellada"] = sellado[f["id"]]
            filas.append(nf)
            cuentas[clase] += 1
            matriz[(sellado[f["id"]], clase)] += 1
            if clase in ("falsos", "a_medias", "otra_pregunta", "sin_adjudicar"):
                key = (lid, clase, nucleo(f["texto"]), (f.get("verdict") or "")[:160], json.dumps(clav[f["id"]].get("piezas") or clav[f["id"]].get("tipo"), ensure_ascii=False))
                bag[key].append(f["id"])
        assert sum(cuentas.values()) == 1000
        cuentas_final[lid] = cuentas
        (ROOT / f"resultados-v2/{lid}-juicio-final.json").write_text(
            json.dumps({"cuentas": cuentas, "filas": filas}, ensure_ascii=False, indent=1), encoding="utf-8")
        for key, ids in bag.items():
            grupos.append({
                "libro": key[0], "clase": key[1], "nucleo": key[2], "respuesta": key[3], "clave": key[4],
                "filas": len(ids), "ids": ids, "razon": next(x["razon"] for x in filas if x["id"] == ids[0]),
            })
        print(lid, cuentas, "suma", sum(cuentas.values()))
    (ROOT / "revision-v2").mkdir(exist_ok=True)
    (ROOT / "revision-v2/grupos.json").write_text(json.dumps(grupos, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "revision-v2/matriz.json").write_text(json.dumps({f"{a}->{b}": n for (a, b), n in sorted(matriz.items())}, indent=1), encoding="utf-8")
    print("grupos", len(grupos))
    tot = {k: 0 for k in cuentas_final["L1"]}
    for c in cuentas_final.values():
        for k, v in c.items():
            tot[k] += v
    print("TOTAL", tot, sum(tot.values()))


if __name__ == "__main__":
    main()
