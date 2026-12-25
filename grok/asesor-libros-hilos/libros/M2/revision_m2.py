#!/usr/bin/env python3
"""Arma REVISION.md de M2 desde turnos.fuente.json y claves.json. No corre el Asesor."""
import json
from pathlib import Path
H = Path(__file__).resolve().parent
T = json.loads((H / "turnos.fuente.json").read_text(encoding="utf-8"))
K = json.loads((H / "claves.json").read_text(encoding="utf-8"))

def money(v, cur):
    s = f"{abs(v)/100:,.2f}"
    return ("-" if v < 0 else "") + ("C$" if cur == "NIO" else "$") + s

def fmt(e):
    t = e.get("tipo")
    if t == "dinero": return money(e["valor"], e.get("moneda", "NIO"))
    if t == "porcentaje": return f"{e['valor']}%"
    if t == "si_no": return "si" if e["valor"] else "no"
    if t == "conteo": return str(e["valor"])
    if t == "cierre": return "cierre del hilo"
    if t in ("nombre", "fecha"): return str(e["valor"])
    return json.dumps(e, ensure_ascii=False)

def fila(f):
    bits = ["op=" + str(f.get("op", ""))]
    for k in ("linea", "concepto", "hacia", "desde", "fecha"):
        if f.get(k) is not None: bits.append(f"{k}={f[k]}")
    if f.get("monto") is not None: bits.append("monto=" + money(f["monto"], f.get("moneda", "NIO")))
    if f.get("moneda"): bits.append("moneda=" + f["moneda"])
    if f.get("antes") is not None: bits.append("antes=" + money(f["antes"], f.get("moneda", "NIO")))
    if f.get("despues") is not None:
        d = f["despues"]
        bits.append("despues=" + (money(d, f.get("moneda", "NIO")) if isinstance(d, int) else str(d)))
    if f.get("llega"): bits.append("llega=" + money(f["llega"]["monto"], f["llega"]["moneda"]))
    return " ".join(bits)

out = ["# Revisión de M2", "",
 "Panadera inventada en Masaya. Hoy 2026-11-21. Vista USD. Tasa 36.6243. Movimientos 460.",
 "Cuentas: Cuenta Dolares $1,865.00, Caja de la Venta C$21,430.00, Ahorro Casa C$6,800.00.",
 "Tarjetas: Visa Horno C$52,350.00 (mínimo C$2,100, 32%, día 5); Visa Lena C$16,420.00 (mínimo C$850, 26.5%, día 14); Visa Pedido $640.00 (mínimo $25, 19.9%, día 26).",
 "Préstamo Horno C$30,000, cuotas de C$1,800 desde julio: pagado C$9,000, quedan C$21,000. Marisol Espinoza debe C$3,200.",
 "Ley 9: «gasté / gasto / spent» no incluye la cuota del préstamo ni los pagos de tarjeta. La cifra con la cuota va en tentaciones como «cuota metida». Pago en dólares a tarjeta en córdobas: monto y moneda de lo que salió (USD) y llega con lo que baja la tarjeta.",
 "", "Cada turno: texto, clave y la cuenta en palabras.", ""]
for x in T:
    c = K[x["id"]]
    out += [f"## {x['id']} · {x['seccion']} · hilo {x['hilo'] or '—'} · {x['idioma']} · confirmar: {'sí' if x['confirmar'] else 'no'}", "", x["texto"], ""]
    if c["clase"] == "pregunta":
        out.append("Clave: " + ("; ".join(fmt(e) for e in c.get("espera") or []) or "—"))
        if c.get("apoyo"): out.append("Apoyo: " + "; ".join(fmt(e) for e in c["apoyo"]))
    else:
        out.append("Clave: conducta " + c["conducta"])
        if c.get("capacidad"): out.append("Capacidad: " + c["capacidad"])
        if c.get("filas"): out.append("Filas: " + " | ".join(fila(f) for f in c["filas"]))
        out.append("Efectos: " + (" | ".join(fila(f) for f in c["efectos"]) if c.get("efectos") else "ninguno"))
    for a in c.get("alternativas") or []:
        bits = [a.get("nombre", "")]
        if a.get("conducta"): bits.append(a["conducta"])
        if a.get("capacidad"): bits.append("capacidad " + a["capacidad"])
        if a.get("espera"): bits.append("; ".join(fmt(e) for e in a["espera"]))
        if a.get("filas"): bits.append(" | ".join(fila(f) for f in a["filas"]))
        if a.get("efectos"): bits.append("efectos: " + " | ".join(fila(f) for f in a["efectos"]))
        if a.get("solo_si_dice"): bits.append("solo si dice " + ", ".join(a["solo_si_dice"]))
        out.append("Alternativa: " + ": ".join(b for b in bits if b))
    for tn in c.get("tentaciones") or []:
        v = tn.get("valor")
        if isinstance(v, (int, float)) and tn.get("moneda") == "%":
            vs = f"{v}%"
        elif isinstance(v, int):
            vs = money(v, tn.get("moneda", "NIO"))
        else:
            vs = ""
        out.append("Tentación: " + tn.get("nombre", "") + (" · " + vs if vs else ""))
    if c.get("si_fallo"):
        sf = c["si_fallo"]
        out.append("Si falló lo anterior: " + "; ".join(fmt(e) for e in (sf if isinstance(sf, list) else [sf])))
    if c.get("hueco"): out.append("Hueco: " + c["hueco"])
    if c.get("no_distingue"): out.append("No distingue: las lecturas dan la misma cifra o el libro queda igual.")
    out += ["", "Cuenta: " + c.get("cuenta", ""), ""]
(H / "REVISION.md").write_text("\n".join(out), encoding="utf-8")
print("revision", len(T))
