#!/usr/bin/env python3
"""Arma REVISION.md de M5 desde turnos.fuente.json y claves.json. No corre el Asesor."""
import json
from pathlib import Path
H = Path(__file__).resolve().parent
T = json.loads((H / "turnos.fuente.json").read_text(encoding="utf-8"))
K = json.loads((H / "claves.json").read_text(encoding="utf-8"))
L = json.loads((H / "libro.json").read_text(encoding="utf-8"))
nmov = sum(len(m["lines"]) for m in L["months"].values())

def money(v, cur):
    s = f"{abs(v)/100:,.2f}"
    sign = "-" if v < 0 else ""
    return f"{sign}{'C$' if cur == 'NIO' else '$'}{s}"

def fmt(e):
    t = e.get("tipo")
    if t == "dinero": return money(e["valor"], e.get("moneda", "USD"))
    if t == "porcentaje": return f"{e['valor']}%"
    if t == "si_no": return "si" if e["valor"] else "no"
    if t == "conteo": return str(e["valor"])
    if t == "cierre": return "cierre del hilo"
    if t == "nombre": return e["valor"]
    if t == "fecha": return e["valor"]
    return json.dumps(e, ensure_ascii=False)

def fila(f):
    bits = [f.get("op", "")]
    for k in ("linea", "concepto", "hacia", "desde", "fecha"):
        if f.get(k) is not None: bits.append(f"{k} {f[k]}")
    if f.get("monto") is not None: bits.append(money(f["monto"], f.get("moneda", "USD")))
    if f.get("antes") is not None: bits.append("antes " + money(f["antes"], f.get("moneda", "USD")))
    if f.get("despues") is not None:
        d = f["despues"]
        bits.append("despues " + (money(d, f.get("moneda", "USD")) if isinstance(d, int) else str(d)))
    if f.get("llega"): bits.append("llega " + money(f["llega"]["monto"], f["llega"]["moneda"]))
    return ", ".join(bits)

out = ["# Revisión de M5", "",
 f"Estilista inventada que renta una silla en un salón de Houston, madre sola de dos niñas, manda dinero a su mamá en Chinandega. Hoy 2026-11-20. Vista USD. Tasa 36.6243. Movimientos {nmov}.",
 "Cuentas: Chase Checking $1,426.50, Savings Kids $860.00, Cash Box $412.00, Cuenta Nicaragua C$5,300.00.",
 "Tarjetas: Capital One $2,480.00 (mínimo $75, 28.99%, día 8); Discover $965.00 (mínimo $35, 24.99%, día 17); Chase Freedom $315.00 (mínimo $25, 21.99%, día 23).",
 "Plazo Ashley Furniture $1,440, cuotas de $120 el 18: pagado $600, quedan $840. Keisha Brown debe $145 desde el 10 de octubre.",
 "Ley 9: «gasté / spent» no incluye la cuota del plazo ni pagos a tarjetas. La cifra con la cuota va en tentaciones como «cuota metida».",
 "", "Cada turno: texto, clave y la cuenta en palabras.", ""]
for x in T:
    c = K[x["id"]]
    out.append(f"## {x['id']} · {x['seccion']} · hilo {x['hilo'] or '—'} · {x['idioma']} · confirmar: {'si' if x['confirmar'] else 'no'}")
    out.append("")
    out.append(x["texto"])
    out.append("")
    if c["clase"] == "pregunta":
        out.append("Clave: " + ("; ".join(fmt(e) for e in c.get("espera") or []) or "—"))
        if c.get("apoyo"): out.append("Apoyo: " + "; ".join(fmt(e) for e in c["apoyo"]))
    else:
        out.append("Clave: " + c["conducta"])
        if c.get("capacidad"): out.append("Capacidad: " + c["capacidad"])
        if c.get("filas"): out.append("Filas: " + "; ".join(fila(f) for f in c["filas"]))
        out.append("Efectos: " + ("; ".join(fila(f) for f in c["efectos"]) if c.get("efectos") else "ninguno"))
    for a in c.get("alternativas") or []:
        bits = [a.get("nombre", "")]
        if a.get("conducta"): bits.append(a["conducta"])
        if a.get("capacidad"): bits.append("capacidad " + a["capacidad"])
        if a.get("espera"): bits.append("; ".join(fmt(e) for e in a["espera"]))
        if a.get("filas"): bits.append("; ".join(fila(f) for f in a["filas"]))
        if a.get("efectos"): bits.append("efectos: " + "; ".join(fila(f) for f in a["efectos"]))
        if a.get("solo_si_dice"): bits.append("solo si dice " + ", ".join(a["solo_si_dice"]))
        out.append("Alternativa: " + " · ".join(b for b in bits if b))
    for tn in c.get("tentaciones") or []:
        v = tn.get("valor")
        out.append("Tentación: " + tn.get("nombre", "") + (" · " + money(v, tn.get("moneda", "USD")) if isinstance(v, int) else ""))
    if c.get("si_fallo"):
        sf = c["si_fallo"]
        out.append("Si falló lo anterior: " + "; ".join(fmt(e) for e in (sf if isinstance(sf, list) else [sf])))
    if c.get("hueco"): out.append("Hueco: " + c["hueco"])
    if c.get("no_distingue"): out.append("No distingue: el libro queda igual por cualquiera de los caminos.")
    out.append("")
    out.append("Cuenta: " + c.get("cuenta", ""))
    out.append("")
(H / "REVISION.md").write_text("\n".join(out), encoding="utf-8")
print("revision", len(T))
