#!/usr/bin/env python3
"""Regenera REVISION.md de M1 desde turnos y claves. No corre el Asesor."""
from __future__ import annotations
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
T = json.loads((HERE / "turnos.fuente.json").read_text(encoding="utf-8"))
K = json.loads((HERE / "claves.json").read_text(encoding="utf-8"))
M = json.loads((HERE / "mundo.json").read_text(encoding="utf-8"))

def fmt_espera(items):
    out = []
    for x in items or []:
        tipo = x.get("tipo")
        if tipo == "dinero":
            v = x["valor"]
            sign = "-" if v < 0 else ""
            n = abs(v)
            sym = "C$" if x.get("moneda") == "NIO" else "$"
            out.append(f"{sign}{sym}{n/100:,.2f}")
        elif tipo == "porcentaje":
            out.append(f"{x['valor']}%")
        elif tipo == "si_no":
            out.append("si" if x["valor"] else "no")
        elif tipo == "conteo":
            out.append(str(x["valor"]))
        elif tipo in ("nombre", "fecha"):
            out.append(str(x["valor"]))
        elif tipo == "cierre":
            out.append("cierre")
        else:
            out.append(str(x))
    return "; ".join(out) if out else "—"

lines = []
lines.append("# Revisión de M1")
lines.append("")
lines.append("Enfermera de turno de noche. Hoy 2026-11-18. Vista NIO. Tasa 36.6243. Movimientos 250.")
lines.append("Cuentas: Caja Turno C$12,450, Ahorro Guardia C$8,600, Cuenta Dolar $2,450.")
lines.append("Tarjetas: Visa Turno C$38,400 (mínimo C$1,800, 26%, día 8); Visa Guardia C$21,750 (mínimo C$1,400, 34%, día 14); Visa Noche C$9,380 (mínimo C$800, 19%, día 22).")
lines.append("Préstamo Guardia C$18,000, cuota C$1,200 el día 10: pagadas cinco, quedan C$12,000. Celia Rivas debe C$2,500 desde el 2 de septiembre.")
lines.append("Ley 9: «gasté / spent» no incluye la cuota del préstamo ni lo apartado a la propia cuenta. La cifra con la cuota va en tentaciones como «cuota metida». La remesa a la mamá sí es gasto.")
lines.append("")
lines.append("Cada turno: texto, clave y la cuenta en palabras.")
lines.append("")
for t in T:
    c = K[t["id"]]
    hilo = t.get("hilo") or "—"
    conf = "sí" if t.get("confirmar") else "no"
    lines.append(f"## {t['id']} · {t['seccion']} · hilo {hilo} · {t['idioma']} · confirmar: {conf}")
    lines.append("")
    lines.append(t["texto"])
    lines.append("")
    if c["clase"] == "pregunta":
        lines.append("Clave: " + fmt_espera(c.get("espera")))
        for a in c.get("alternativas") or []:
            bit = a.get("nombre", "")
            if a.get("espera"):
                bit += " · " + fmt_espera(a["espera"])
            if a.get("conducta"):
                bit += " · " + a["conducta"]
            lines.append("Alternativa: " + bit)
        for a in c.get("tentaciones") or []:
            v = a.get("valor")
            if isinstance(v, int) and a.get("moneda"):
                sym = "C$" if a["moneda"] == "NIO" else "$"
                lines.append(f"Tentación: {a.get('nombre')} · {sym}{v/100:,.2f}")
            else:
                lines.append(f"Tentación: {a.get('nombre')} · {v}")
        if c.get("hueco"):
            lines.append("Hueco: " + c["hueco"])
        if "si_fallo" in c:
            sf = c["si_fallo"]
            lines.append("Si falló el toque: " + fmt_espera(sf if isinstance(sf, list) else [sf]))
    else:
        lines.append("Conducta: " + c.get("conducta", ""))
        if c.get("filas"):
            lines.append("Filas: " + json.dumps(c["filas"], ensure_ascii=False))
        if c.get("hueco"):
            lines.append("Hueco: " + c["hueco"])
        for a in c.get("alternativas") or []:
            bit = a.get("nombre", "")
            if a.get("conducta"):
                bit += " · " + a["conducta"]
            lines.append("Alternativa: " + bit)
    lines.append("")
    lines.append("Cuenta: " + c.get("cuenta", ""))
    lines.append("")

(HERE / "REVISION.md").write_text("\n".join(lines), encoding="utf-8")
print("REVISION.md", len(lines))
