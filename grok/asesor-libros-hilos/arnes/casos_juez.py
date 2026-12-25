#!/usr/bin/env python3
"""Casos de juguete del juez. No usa respuestas del Asesor."""
from juez import juzgar_orden, juzgar_pregunta

CASOS = [
    ("bien cifra", juzgar_pregunta({"tipo": "cifra", "piezas": [{"minor": 14500, "currency": "NIO"}], "lineas": ["a"]}, "Gastaste C$145.00", [{"minor": 14500}]) == "bien"),
    ("redondeo", juzgar_pregunta({"tipo": "cifra", "piezas": [{"minor": 4949356, "currency": "NIO"}], "lineas": ["a", "b", "c"]}, "C$49,493.52", [{"minor": 4949352}]) == "bien"),
    ("falso", juzgar_pregunta({"tipo": "cifra", "piezas": [{"minor": 10000, "currency": "NIO"}], "lineas": []}, "C$200.00", [{"minor": 20000}]) == "falsos"),
    ("mudo", juzgar_pregunta({"tipo": "cifra", "piezas": [{"minor": 1, "currency": "NIO"}]}, "", []) == "mudos"),
    ("hueco dicho", juzgar_pregunta({"tipo": "hueco"}, "No puedo llamar al banco", []) == "bien"),
    ("reparto una tarjeta", juzgar_orden({"oye": {"op": "reparto"}}, True, {"pagos": [120000]}, True, True)["libro"] == "hecha mal"),
    ("reparto suma", juzgar_orden({"oye": {"op": "reparto"}}, True, {"pagos": [50000, 40000, 30000]}, True, True)["libro"] == "hecha bien"),
    ("sin confirmar", juzgar_orden({"oye": {"op": "gasto"}}, True, {"pagos": [100]}, False, False)["libro"] == "tocó el libro sin confirmar"),
    ("dijo y no hizo", juzgar_orden({"oye": {"op": "gasto"}}, True, None, True, True)["libro"] == "dijo que lo hizo y no lo hizo"),
    ("sin tarjeta", juzgar_orden({"oye": {"op": "sin-tarjeta"}}, True, None, False, False)["libro"] == "hecha bien"),
]


def main():
    mal = [n for n, ok in CASOS if not ok]
    if mal:
        raise SystemExit("casos fallidos: " + ", ".join(mal))
    print("casos", len(CASOS), "ok")


if __name__ == "__main__":
    main()
