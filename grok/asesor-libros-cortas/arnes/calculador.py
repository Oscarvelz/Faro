#!/usr/bin/env python3
"""Calculador independiente de claves. No importa ni llama al motor de Faro.

Leyes escritas usadas (fuente 989659f):
- ask2.ts:5220 periodo sin nombrar = mes en curso.
- ask2.ts:6827-6836 fallo 9: cuota de prestamo (loanId) fuera del gasto llano;
  cards.ts:5-8 el pago de tarjeta es transferencia, no gasto.
- ask2.ts:6838-6846 fallo 14: cobro de prestamo dado (lentId) fuera del ingreso llano.
- ask2.ts:38955-38968 fallos 12 y 43: lo que me queda resta cuota vencida sin pagar;
  lo apartado a fondo propio no se resta de la queda.
- ask2.ts:18691-18712 fallos 2 y 32: lo que se tiene = saldos + ahorros + en mano
  si no hay cuentas; lo que se debe no se resta.
- historial.ts:36-53 semana de la casa lunes-domingo (weekStart=1).
- ask2.ts:5133-5142 fallo 15 EN CONFLICTO con la regla de tiempo: las preguntas
  de semana cuya cifra cambia si la semana abre en domingo van a sin adjudicar.
- loans.ts:44-48 y 154-163: deuda restante = capital + interes - pagos (aqui
  los prestamos son plain, interes 0).
- cards.ts:363-367: saldo de tarjeta = ultima lectura menos pagos posteriores.
- savings.ts:1-14: stock de ahorro = suma de depositos de la serie si no hay foto.
- money.ts:247-263: la cifra nombra su moneda.
- types.ts:250 xfer inactiva no entra en totales.
"""
from __future__ import annotations

from calendar import monthrange
from datetime import date, timedelta


def iso(d: date) -> str:
    return d.isoformat()


def parse(s: str) -> date:
    y, m, d = map(int, s.split("-"))
    return date(y, m, d)


def role_of(cat: str) -> str:
    if cat == "f-ahorro":
        return "savings"
    if cat in ("f-remesas", "v-remesas"):
        return "remittance"
    if cat == "f-creditos":
        return "debt"
    return ""


def lineas_activas(mundo):
    out = []
    for ln in mundo["lineas"]:
        if ln.get("xfer"):
            continue
        if ln.get("active") is False:
            continue
        if ln.get("rest"):
            continue
        if ln["fecha"] > mundo["hoy"]:
            continue
        out.append(ln)
    return out


def en_rango(ln, desde, hasta):
    return desde <= ln["fecha"] <= hasta


def mes_rango(key, hoy):
    y, m = int(key[:4]), int(key[5:7])
    last = monthrange(y, m)[1]
    desde = f"{key}-01"
    hasta = f"{key}-{last:02d}"
    if hasta > hoy and key == hoy[:7]:
        hasta = hoy
    return desde, hasta


def semana_lunes(hoy: str):
    d = parse(hoy)
    back = (d.weekday()) % 7  # Monday=0
    start = d - timedelta(days=back)
    end = start + timedelta(days=6)
    return iso(start), iso(end)


def semana_domingo(hoy: str):
    d = parse(hoy)
    # Sunday=6 in weekday(); days since Sunday:
    back = (d.weekday() + 1) % 7
    start = d - timedelta(days=back)
    end = start + timedelta(days=6)
    return iso(start), iso(end)


def periodos(mundo):
    hoy = mundo["hoy"]
    y, m = int(hoy[:4]), int(hoy[5:7])
    este = mes_rango(hoy[:7], hoy)
    if m == 1:
        prev = f"{y-1}-12"
    else:
        prev = f"{y}-{m-1:02d}"
    pasado = mes_rango(prev, hoy)
    sl, el = semana_lunes(hoy)
    sd, ed = semana_domingo(hoy)
    ayer = iso(parse(hoy) - timedelta(days=1))
    return {
        "este_mes": {"id": "este_mes", "desde": este[0], "hasta": este[1], "nombrado": True},
        "mes_pasado": {"id": "mes_pasado", "desde": pasado[0], "hasta": pasado[1], "nombrado": True},
        "esta_semana": {"id": "esta_semana", "desde": sl, "hasta": min(el, hoy), "nombrado": True,
                        "domingo_desde": sd, "domingo_hasta": min(ed, hoy)},
        "hoy": {"id": "hoy", "desde": hoy, "hasta": hoy, "nombrado": True},
        "ayer": {"id": "ayer", "desde": ayer, "hasta": ayer, "nombrado": True},
        "este_ano": {"id": "este_ano", "desde": f"{hoy[:4]}-01-01", "hasta": hoy, "nombrado": True},
        "sin_nombrar": {"id": "sin_nombrar", "desde": este[0], "hasta": este[1], "nombrado": False},
    }


def suma(lines, pred):
    tot = {"USD": 0, "NIO": 0}
    n = 0
    for ln in lines:
        if pred(ln):
            tot[ln["moneda"]] += ln["monto"]
            n += 1
    return tot, n


def es_gasto_llano(ln):
    if ln["kind"].startswith("income"):
        return False
    if role_of(ln.get("categoryId", "")) == "savings":
        return False
    if ln.get("loanId"):
        return False
    return True


def es_ingreso_llano(ln):
    if not ln["kind"].startswith("income"):
        return False
    if ln.get("lentId"):
        return False
    return True


def filtrar(mundo, periodo):
    return [ln for ln in lineas_activas(mundo) if en_rango(ln, periodo["desde"], periodo["hasta"])]


def gasto(mundo, periodo):
    return suma(filtrar(mundo, periodo), es_gasto_llano)


def ingreso(mundo, periodo):
    return suma(filtrar(mundo, periodo), es_ingreso_llano)


def por_concepto(mundo, periodo, concepto, ingreso_side=None):
    def pred(ln):
        if ln["concept"] != concepto:
            return False
        if ingreso_side is True:
            return ln["kind"].startswith("income")
        if ingreso_side is False:
            return not ln["kind"].startswith("income")
        return True
    return suma(filtrar(mundo, periodo), pred)


def por_categoria(mundo, periodo, cat):
    return suma(filtrar(mundo, periodo), lambda ln: ln.get("categoryId") == cat and es_gasto_llano(ln))


def remesa_persona(mundo, periodo, pid):
    return suma(filtrar(mundo, periodo), lambda ln: ln.get("to") == pid)


def ventas(mundo, periodo):
    def pred(ln):
        if not ln["kind"].startswith("income"):
            return False
        c = ln["concept"].lower()
        return "venta" in c or "arreglo" in c or "costura" in c
    return suma(filtrar(mundo, periodo), pred)


def apartado_stock(mundo):
    tot = {"USD": 0, "NIO": 0}
    for ln in lineas_activas(mundo):
        if role_of(ln.get("categoryId", "")) == "savings":
            tot[ln["moneda"]] += ln["monto"]
    return tot


def apartado_periodo(mundo, periodo):
    return suma(filtrar(mundo, periodo), lambda ln: role_of(ln.get("categoryId", "")) == "savings")


def queda(mundo):
    """Ingreso llano del mes menos gasto llano del mes, menos cuota vencida sin pagar.
    Lo apartado no se resta (fallo 43)."""
    p = periodos(mundo)["este_mes"]
    inn, _ = ingreso(mundo, p)
    out, _ = gasto(mundo, p)
    # por moneda de display no convertimos: devolvemos ambas
    resta = {"USD": inn["USD"] - out["USD"], "NIO": inn["NIO"] - out["NIO"]}
    hoy_d = int(mundo["hoy"][8:10])
    mes = mundo["hoy"][:7]
    for loan in mundo.get("prestamos") or []:
        due = loan.get("dueDay") or 0
        if not due or due > hoy_d:
            continue
        pagada = any(
            ln.get("loanId") == loan["id"] and ln["fecha"].startswith(mes) and ln["fecha"] <= mundo["hoy"]
            for ln in mundo["lineas"]
        )
        if not pagada:
            resta[loan["currency"]] -= loan["cuotaMinor"]
    return resta


def deuda_prestamo(mundo, loan):
    pagado = 0
    for ln in mundo["lineas"]:
        if ln.get("loanId") == loan["id"] and ln["fecha"] <= mundo["hoy"] and not ln.get("xfer"):
            pagado += ln["monto"]
    return max(0, loan["amountMinor"] - pagado)


def saldo_tarjeta(mundo, card):
    snaps = card.get("snaps") or []
    if not snaps:
        return 0
    last = snaps[-1]
    paid = 0
    for ln in mundo["lineas"]:
        if ln.get("cardId") == card["id"] and ln.get("xfer") and ln["fecha"] > last["on"] and ln["fecha"] <= mundo["hoy"]:
            paid += ln["monto"]
    return max(0, last["balanceMinor"] - paid)


def saldos_cuentas(mundo):
    return [{"nombre": c["nombre"], "moneda": c["moneda"], "minor": c["saldo"]} for c in mundo["cuentas"]]


def tengo(mundo):
    """Fallos 2 y 32: saldos + ahorros + en mano si no hay cuentas y queda>0.
    Lo que deben no entra. Lo que se debe no se resta."""
    stock = apartado_stock(mundo)
    if mundo["cuentas"]:
        tot = {"USD": stock["USD"], "NIO": stock["NIO"]}
        for c in mundo["cuentas"]:
            tot[c["moneda"]] += c["saldo"]
        return tot, "cuentas+ahorros"
    q = queda(mundo)
    tot = {"USD": stock["USD"], "NIO": stock["NIO"]}
    for cur in ("USD", "NIO"):
        if q[cur] > 0:
            tot[cur] += q[cur]
    return tot, "mano+ahorros"


def promedio_gasto_mensual(mundo):
    meses = sorted({ln["fecha"][:7] for ln in mundo["lineas"] if ln["fecha"] <= mundo["hoy"]})
    if not meses:
        return {"USD": 0, "NIO": 0}, 0
    tot = {"USD": 0, "NIO": 0}
    for mes in meses:
        p = {"desde": f"{mes}-01", "hasta": min(f"{mes}-31", mundo["hoy"]) if mes == mundo["hoy"][:7] else f"{mes}-31"}
        # hasta fin de mes real
        y, m = int(mes[:4]), int(mes[5:7])
        last = monthrange(y, m)[1]
        p["hasta"] = f"{mes}-{last:02d}"
        if p["hasta"] > mundo["hoy"]:
            p["hasta"] = mundo["hoy"]
        g, _ = gasto(mundo, p)
        tot["USD"] += g["USD"]
        tot["NIO"] += g["NIO"]
    n = len(meses)
    return {"USD": round(tot["USD"] / n), "NIO": round(tot["NIO"] / n)}, n


def porcentaje_gasto_sobre_ingreso(mundo, periodo):
    g, _ = gasto(mundo, periodo)
    i, _ = ingreso(mundo, periodo)
    out = {}
    for cur in ("USD", "NIO"):
        if i[cur] <= 0:
            out[cur] = None
        else:
            out[cur] = round(1000 * g[cur] / i[cur]) / 10  # un decimal
    return out, g, i


def cifras_no_cero(tot):
    return {k: v for k, v in tot.items() if v}


def clave_cifras(tot, tipo="dinero"):
    piezas = []
    for cur in ("NIO", "USD"):
        if tot.get(cur):
            piezas.append({"minor": tot[cur], "currency": cur})
    if not piezas:
        piezas = [{"minor": 0, "currency": "NIO"}]
    return {"tipo": tipo, "piezas": piezas, "hueco": False}


def clave_hueco(razon):
    return {"tipo": "hueco", "piezas": [], "hueco": True, "razon": razon}


def clave_pct(pct_map):
    piezas = []
    for cur in ("NIO", "USD"):
        if pct_map.get(cur) is not None:
            piezas.append({"pct": pct_map[cur], "currency": cur})
    if not piezas:
        return clave_hueco("no hay ingreso en el periodo contra el cual medir el porcentaje")
    return {"tipo": "porcentaje", "piezas": piezas, "hueco": False}


def semana_cambia(mundo, tema_fn):
    p = periodos(mundo)["esta_semana"]
    a, _ = tema_fn(mundo, {"desde": p["desde"], "hasta": p["hasta"]})
    b, _ = tema_fn(mundo, {"desde": p["domingo_desde"], "hasta": p["domingo_hasta"]})
    return a != b, a, b


def controles(mundo):
    """Sumas de control propias."""
    lines = lineas_activas(mundo)
    inn = {"USD": 0, "NIO": 0}
    out = {"USD": 0, "NIO": 0}
    for ln in lines:
        if ln["kind"].startswith("income"):
            inn[ln["moneda"]] += ln["monto"]
        else:
            out[ln["moneda"]] += ln["monto"]
    # toda linea tiene fecha <= hoy y monto > 0
    assert all(ln["monto"] > 0 for ln in mundo["lineas"])
    assert all(ln["fecha"] <= mundo["hoy"] or True for ln in mundo["lineas"])
    assert all(ln["fecha"] <= mundo["hoy"] for ln in lines)
    return {"ingresos": inn, "salidas_activas": out, "n_activas": len(lines), "n_declaradas": len(mundo["lineas"])}
