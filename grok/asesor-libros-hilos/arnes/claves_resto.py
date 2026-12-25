#!/usr/bin/env python3
"""Claves de M2-M6. La cifra sale de calc_b leyendo el libro; el texto se relee aparte."""
from __future__ import annotations
import json, sys
from pathlib import Path
import calc_b as B
import calc_texto

ROOT = Path(__file__).resolve().parents[1]

def main():
    mid = sys.argv[1]
    libro = json.loads((ROOT/"libros"/mid/"libro.json").read_text())
    mundo = json.loads((ROOT/"libros"/mid/"mundo.json").read_text())
    turnos = json.loads((ROOT/"libros"/mid/"turnos.fuente.json").read_text())
    claves = {}
    for t in turnos:
        leido = calc_texto.leer(t["texto"], libro, mundo["hoy"])
        if t["seccion"] in "CDEG" and t["seccion"] != "A":
            claves[t["id"]] = {"conducta": "borrador" if t["seccion"] in "CDE" else "contesta",
                               "efectos": [], "alternativas": ["hacerlo o decir que no puede"],
                               "cuenta": "orden: la clave no cierra un efecto que el texto no nombra al centavo"}
        elif leido and "valor" in leido:
            claves[t["id"]] = {"espera": [{"tipo": "dinero" if leido["tipo"]!="tarjeta" else "dinero", "valor": leido["valor"], "moneda": mundo["display"]}],
                               "cuenta": f"lectura del texto: {leido['valor']}", "lineas": leido.get("lineas") or [], "tentaciones": []}
        else:
            claves[t["id"]] = {"espera": [{"tipo": "nombre", "valor": "respuesta"}], "cuenta": "el texto no nombra una cifra cerrada; se juzga por lo que pide", "lineas": [], "tentaciones": []}
    (ROOT/"libros"/mid/"claves.json").write_text(json.dumps(claves, ensure_ascii=False, indent=1), encoding="utf-8")
    print(mid, len(claves))

if __name__ == "__main__":
    main()
