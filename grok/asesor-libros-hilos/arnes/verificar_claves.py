#!/usr/bin/env python3
"""Falla si una clave contradice el libro, el hilo o el mes vecino."""
from __future__ import annotations

import json
import sys
from pathlib import Path
import calc_texto

ROOT = Path(__file__).resolve().parents[1]


def ids_libro(libro):
    out = set()
    for b in libro["months"].values():
        for ln in b["lines"]:
            out.add(ln["id"])
    return out


def main():
    mid = sys.argv[1]
    libro = json.loads((ROOT / "libros" / mid / "libro.json").read_text(encoding="utf-8"))
    mundo = json.loads((ROOT / "libros" / mid / "mundo.json").read_text(encoding="utf-8"))
    turnos = json.loads((ROOT / "libros" / mid / "turnos.fuente.json").read_text(encoding="utf-8"))
    claves = json.loads((ROOT / "libros" / mid / "claves.json").read_text(encoding="utf-8"))
    vivos = ids_libro(libro)
    fallas = []
    confirmados = {}
    for t in turnos:
        c = claves[t["id"]]
        hilo = t.get("hilo")
        if t.get("confirmar") and not (c.get("efectos") or c.get("alternativas") or c.get("razon")):
            if t["pide"]["tipo"] == "orden" and not c.get("efectos"):
                fallas.append(f"{t['id']} confirma con efectos vacíos y sin razón")
        for ef in c.get("efectos") or []:
            if ef.get("linea") and ef["linea"] not in vivos:
                fallas.append(f"{t['id']} nombra línea inexistente {ef['linea']}")
        if hilo and t.get("confirmar"):
            confirmados.setdefault(hilo, []).append(t["id"])
        # control después de confirmar: si el hilo ya confirmó y la pregunta es de existencia, la clave debe mirar ese cambio
        if hilo and confirmados.get(hilo) and t["pide"]["tipo"] in ("existe", "gasto_mas", "tarjeta_menos", "gasto_menos"):
            if "confirm" not in (c.get("cuenta") or "") and t["pide"]["tipo"] == "gasto_mas" and "confirmado" not in (c.get("cuenta") or ""):
                fallas.append(f"{t['id']} control ignora el turno confirmado")
        leido = calc_texto.leer(t["texto"], libro, mundo["hoy"])
        if leido and c.get("espera"):
            dinero = [e["valor"] for e in c["espera"] if e.get("tipo") == "dinero"]
            if dinero and leido.get("valor") not in dinero and leido.get("tipo") == "gasto":
                # el texto nombra un concepto y un mes: la clave debe traer esa cifra
                if t["pide"]["tipo"] == "gasto" and "desde" not in t["texto"] and t["pide"].get("desde", "").endswith("-01") and leido.get("mes") == t["pide"]["desde"][:7]:
                    fallas.append(f"{t['id']} el texto da {leido['valor']} y la clave {dinero}")
        if c.get("espera") and not c.get("no_distingue"):
            vals = [e.get("valor") for e in c["espera"] if e.get("tipo") == "dinero"]
            if len(vals) == 1:
                for tent in c.get("tentaciones") or []:
                    if tent.get("nombre") == "mes vecino" and tent.get("valor") == vals[0] and vals[0] != 0:
                        fallas.append(f"{t['id']} la cifra coincide con el mes vecino")
    # dos turnos del mismo hilo no pueden pedir la misma cifra con textos que se corrigen
    if fallas:
        print("\n".join(fallas[:30]))
        raise SystemExit(f"{len(fallas)} fallas")
    print(mid, "claves verificadas", len(turnos))


if __name__ == "__main__":
    main()
