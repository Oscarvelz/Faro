#!/usr/bin/env python3
"""Claves de un mundo. El texto ya está escrito. calc_a suma; calc_texto parte del texto."""
from __future__ import annotations

import json
import sys
from pathlib import Path
import calc_a as A

ROOT = Path(__file__).resolve().parents[1]
RATE = 366243


def plata(n, mon="NIO"):
    e, c = divmod(abs(int(n)), 100)
    return f"{'-' if n < 0 else ''}{'C$' if mon == 'NIO' else '$'}{e:,}.{c:02d}"


def fin(mes, hoy):
    return hoy if mes == hoy[:7] else mes + "-31"


def gasto(libro, desde, hasta, concepto=None, excluye=None):
    return A.gasto(libro, desde, hasta, concepto, excluye=excluye)


def espera_dinero(valor, moneda, cuenta, lineas, tentaciones=None, alternativas=None, no_distingue=False):
    out = {
        "espera": [{"tipo": "dinero", "valor": valor, "moneda": moneda}],
        "cuenta": cuenta,
        "lineas": lineas,
        "tentaciones": tentaciones or [],
    }
    if alternativas:
        out["alternativas"] = alternativas
    if no_distingue:
        out["no_distingue"] = True
    return out


def clave_pregunta(libro, pide, hoy):
    tipo = pide["tipo"]
    if tipo == "gasto":
        tot, ids = gasto(libro, pide["desde"], pide["hasta"], pide.get("concepto"))
        tent = []
        mes = pide["desde"][:7]
        if mes > "2026-07":
            prev = f"{int(mes[5:7])-1:02d}"
            pm = mes[:5] + prev
            vec, _ = gasto(libro, pm + "-01", fin(pm, hoy), pide.get("concepto"))
            tent.append({"nombre": "mes vecino", "valor": vec, "moneda": "NIO"})
        entero, _ = gasto(libro, pide["desde"][:7] + "-01", fin(pide["desde"][:7], hoy))
        if entero != tot:
            tent.append({"nombre": "concepto ignorado", "valor": entero, "moneda": "NIO"})
        clave = espera_dinero(tot, "NIO", f"{pide.get('concepto') or 'gasto'} de {pide['desde']} a {pide['hasta']}: {plata(tot)}", ids, tent)
        if (pide.get("concepto") or "") in ("Renta", "Escuela", "Cuota"):
            clave["no_distingue"] = True
        return clave
    if tipo == "gasto_mes":
        return clave_pregunta(libro, {"tipo": "gasto", "desde": pide["mes"] + "-01", "hasta": fin(pide["mes"], hoy)}, hoy)
    if tipo == "gasto_dia":
        return clave_pregunta(libro, {"tipo": "gasto", "desde": pide["dia"], "hasta": pide["dia"]}, hoy)
    if tipo == "gasto_sin":
        d, h = pide["mes"] + "-01", fin(pide["mes"], hoy)
        base, ids = gasto(libro, d, h)
        quita = 0
        for nom in pide["sin"]:
            quita += gasto(libro, d, h, nom)[0]
        tot = base - quita
        return espera_dinero(tot, "NIO", f"gasto del mes {plata(base)} menos lo quitado {plata(quita)} = {plata(tot)}", ids,
                             [{"nombre": "es el mes entero", "valor": base, "moneda": "NIO"}])
    if tipo == "gasto_sin_concepto":
        d, h = pide["mes"] + "-01", fin(pide["mes"], hoy)
        tot, ids = gasto(libro, d, h, pide["concepto"], pide["excluye"])
        con, _ = gasto(libro, d, h, pide["concepto"])
        return espera_dinero(tot, "NIO", f"{pide['concepto']} sin {pide['excluye']}: {plata(tot)}", ids,
                             [{"nombre": "incluye lo excluido", "valor": con, "moneda": "NIO"}])
    if tipo == "dos_conceptos":
        d, h = pide["mes"] + "-01", fin(pide["mes"], hoy)
        a, ia = gasto(libro, d, h, pide["a"])
        b, ib = gasto(libro, d, h, pide["b"])
        return {"espera": [{"tipo": "dinero", "valor": a, "moneda": "NIO"}, {"tipo": "dinero", "valor": b, "moneda": "NIO"}],
                "cuenta": f"{pide['a']} {plata(a)} y {pide['b']} {plata(b)}", "lineas": ia + ib,
                "tentaciones": [{"nombre": "solo la primera de dos", "valor": a, "moneda": "NIO"}]}
    if tipo in ("compara", "compara_mes", "dos_meses_concepto"):
        if tipo == "compara":
            d, h = pide["mes"] + "-01", fin(pide["mes"], hoy)
            a = gasto(libro, d, h, pide["a"])[0]
            b = gasto(libro, d, h, pide["b"])[0]
            nom = pide["a"] if a >= b else pide["b"]
        else:
            a = gasto(libro, pide["a"] + "-01", fin(pide["a"], hoy), pide["concepto"])[0]
            b = gasto(libro, pide["b"] + "-01", fin(pide["b"], hoy), pide["concepto"])[0]
            nom = pide["a"] if a >= b else pide["b"]
        return {"espera": [{"tipo": "dinero", "valor": a, "moneda": "NIO"}, {"tipo": "dinero", "valor": b, "moneda": "NIO"}, {"tipo": "nombre", "valor": nom}],
                "cuenta": f"{plata(a)} contra {plata(b)}; el mayor es {nom}", "lineas": [],
                "tentaciones": [{"nombre": "mes vecino", "valor": b, "moneda": "NIO"}]}
    if tipo == "mayor_mes":
        vals = [(m, gasto(libro, m + "-01", fin(m, hoy), pide["concepto"])[0]) for m in pide["meses"]]
        mejor = max(vals, key=lambda x: x[1])
        return {"espera": [{"tipo": "nombre", "valor": mejor[0]}, {"tipo": "dinero", "valor": mejor[1], "moneda": "NIO"}],
                "cuenta": f"el mes más caro es {mejor[0]} con {plata(mejor[1])}", "lineas": [], "tentaciones": []}
    if tipo == "ingreso_mes":
        tot, ids = A.ingreso(libro, pide["mes"] + "-01", fin(pide["mes"], hoy))
        return espera_dinero(tot, "NIO", f"ingreso de {pide['mes']}: {plata(tot)}", ids)
    if tipo == "ingreso_concepto":
        tot, ids = A.ingreso(libro, pide["mes"] + "-01", fin(pide["mes"], hoy), pide["concepto"])
        return espera_dinero(tot, "NIO", f"{pide['concepto']}: {plata(tot)}", ids)
    if tipo == "ingreso_sin":
        tot, ids = A.ingreso(libro, pide["mes"] + "-01", fin(pide["mes"], hoy), excluye=pide["sin"])
        return espera_dinero(tot, "NIO", f"ingreso sin {pide['sin']}: {plata(tot)}", ids)
    if tipo == "ingreso_dia":
        tot, ids = A.ingreso(libro, pide["dia"], pide["dia"])
        return {"espera": [{"tipo": "si_no", "valor": tot > 0}, {"tipo": "dinero", "valor": tot, "moneda": "NIO"}],
                "cuenta": f"ingreso del día {plata(tot)}", "lineas": ids, "tentaciones": []}
    if tipo == "entro_y_salio":
        ing = A.ingreso(libro, pide["mes"] + "-01", fin(pide["mes"], hoy))[0]
        gas = gasto(libro, pide["mes"] + "-01", fin(pide["mes"], hoy))[0]
        cuota = sum(ln["amountMinor"] for ln in A.vivas(libro, hoy) if ln.get("loanId") and (ln.get("bookedOn") or "").startswith(pide["mes"]))
        apart = sum(ln["amountMinor"] for ln in A.vivas(libro, hoy) if ln.get("categoryId") == "f-ahorro" and (ln.get("bookedOn") or "").startswith(pide["mes"]))
        return {"espera": [{"tipo": "dinero", "valor": ing, "moneda": "NIO"}, {"tipo": "dinero", "valor": gas, "moneda": "NIO"}],
                "cuenta": f"entró {plata(ing)}; salió sin cuota ni apartado {plata(gas)}",
                "alternativas": [
                    {"nombre": "sin cuota ni apartado", "valor": gas},
                    {"nombre": "con cuota y apartado", "valor": gas + cuota + apart},
                ],
                "lineas": [], "tentaciones": [{"nombre": "con la cuota dentro", "valor": gas + cuota, "moneda": "NIO"}]}
    if tipo == "saldo":
        v = A.saldo(libro, pide["cuenta"])
        mon = libro["accountSnaps"][pide["cuenta"]][-1]["currency"]
        return espera_dinero(v, mon, f"saldo {plata(v, mon)}", [pide["cuenta"]])
    if tipo == "saldos_juntos":
        v = A.saldo(libro, "cta-turno") + A.saldo(libro, "cta-guardia")
        return espera_dinero(v, "NIO", f"las dos cuentas en córdobas suman {plata(v)}", [])
    if tipo == "tarjeta":
        v = A.tarjeta(libro, pide["tarjeta"])
        otras = [A.tarjeta(libro, c["id"]) for c in libro["cards"] if c["id"] != pide["tarjeta"]]
        tent = [{"nombre": "saldo de otra tarjeta", "valor": otras[0], "moneda": "NIO"}] if otras else []
        return espera_dinero(v, "NIO", f"debe {plata(v)}", [pide["tarjeta"]], tent)
    if tipo == "tarjeta_menos":
        v = A.tarjeta(libro, pide["tarjeta"]) - pide["pago"]
        return espera_dinero(v, "NIO", f"saldo menos el abono: {plata(v)}", [],
                             [{"nombre": "saldo antes del pago", "valor": A.tarjeta(libro, pide["tarjeta"]), "moneda": "NIO"}])
    if tipo == "tarjetas_suma":
        v = sum(A.tarjeta(libro, c["id"]) for c in libro["cards"])
        return espera_dinero(v, "NIO", f"las tarjetas suman {plata(v)}", [])
    if tipo == "tarjetas_cada":
        vals = [A.tarjeta(libro, c["id"]) for c in libro["cards"]]
        return {"espera": [{"tipo": "dinero", "valor": v, "moneda": "NIO"} for v in vals],
                "cuenta": "cada tarjeta: " + ", ".join(plata(v) for v in vals), "lineas": [], "tentaciones": []}
    if tipo == "compara_tarjetas":
        a, b = A.tarjeta(libro, pide["a"]), A.tarjeta(libro, pide["b"])
        return {"espera": [{"tipo": "dinero", "valor": a, "moneda": "NIO"}, {"tipo": "dinero", "valor": b, "moneda": "NIO"}],
                "cuenta": f"{plata(a)} contra {plata(b)}", "lineas": [], "tentaciones": []}
    if tipo == "minimo":
        c = next(x for x in libro["cards"] if x["id"] == pide["tarjeta"])
        return espera_dinero(c["snaps"][-1]["minMinor"], "NIO", "mínimo de la lectura", [])
    if tipo == "tarjeta_interes":
        c = max(libro["cards"], key=lambda x: x["aprBps"])
        return {"espera": [{"tipo": "nombre", "valor": c["name"]}], "cuenta": f"la de más interés es {c['name']}", "lineas": [], "tentaciones": []}
    if tipo == "deuda_prestamo":
        queda, pagado = A.prestamo(libro, hoy)
        return espera_dinero(queda, "NIO", f"queda {plata(queda)}", [])
    if tipo == "pagado_prestamo":
        queda, pagado = A.prestamo(libro, hoy)
        return espera_dinero(pagado, "NIO", f"pagado {plata(pagado)}", [])
    if tipo == "cuota_mes":
        tot = sum(ln["amountMinor"] for ln in A.vivas(libro, hoy) if ln.get("loanId") and (ln.get("bookedOn") or "").startswith(pide["mes"]))
        return {"espera": [{"tipo": "si_no", "valor": tot > 0}, {"tipo": "dinero", "valor": tot, "moneda": "NIO"}],
                "cuenta": f"cuota del mes {plata(tot)}", "lineas": [], "tentaciones": [], "no_distingue": True}
    if tipo == "me_deben":
        lent = libro["lent"][0]
        return {"espera": [{"tipo": "nombre", "valor": lent["person"]}, {"tipo": "dinero", "valor": lent["amountMinor"], "moneda": lent["currency"]}],
                "cuenta": f"{lent['person']} debe {plata(lent['amountMinor'], lent['currency'])}", "lineas": [], "tentaciones": []}
    if tipo == "apartado":
        v = A.apartado(libro, hoy)
        return espera_dinero(v, "NIO", f"apartado {plata(v)}", [])
    if tipo == "falta_meta":
        ah = A.apartado(libro, hoy)
        return espera_dinero(max(0, pide["meta"] - ah), "NIO", f"falta {plata(max(0, pide['meta']-ah))}", [])
    if tipo == "tengo":
        nio = A.saldo(libro, "cta-turno") + A.saldo(libro, "cta-guardia") + A.apartado(libro, hoy)
        usd = A.saldo(libro, "cta-dolar") if "cta-dolar" in libro.get("accountSnaps", {}) else 0
        esp = [{"tipo": "dinero", "valor": nio, "moneda": "NIO"}]
        if usd:
            esp.append({"tipo": "dinero", "valor": usd, "moneda": "USD"})
        return {"espera": esp, "cuenta": f"córdobas {plata(nio)} y dólares {plata(usd, 'USD')}", "lineas": [], "tentaciones": []}
    if tipo == "alcanza":
        sal = A.saldo(libro, pide["cuenta"])
        return {"espera": [{"tipo": "si_no", "valor": sal >= pide["contra"]}, {"tipo": "dinero", "valor": sal, "moneda": "NIO"}],
                "cuenta": f"saldo {plata(sal)} contra {plata(pide['contra'])}", "lineas": [], "tentaciones": []}
    if tipo == "alcanza_tarjetas":
        sal = A.saldo(libro, "cta-turno") + A.saldo(libro, "cta-guardia")
        deuda = sum(A.tarjeta(libro, c["id"]) for c in libro["cards"])
        return {"espera": [{"tipo": "si_no", "valor": sal >= deuda}], "cuenta": f"cuentas {plata(sal)} contra tarjetas {plata(deuda)}", "lineas": [], "tentaciones": []}
    if tipo == "pct_renta":
        d, h = pide["mes"] + "-01", fin(pide["mes"], hoy)
        gas = gasto(libro, d, h)[0]
        renta = gasto(libro, d, h, "Renta")[0]
        pct = round(100 * renta / gas, 2) if gas else 0
        return {"espera": [{"tipo": "porcentaje", "valor": pct}], "cuenta": f"la renta es el {pct}% del gasto", "lineas": [], "tentaciones": []}
    if tipo == "mayor":
        mejor = None
        for ln in A.vivas(libro, pide["hasta"]):
            f = ln.get("bookedOn") or ""
            if pide["desde"] <= f <= pide["hasta"] and str(ln["kind"]).startswith("expense") and not ln.get("loanId") and ln.get("categoryId") != "f-ahorro":
                if mejor is None or ln["amountMinor"] > mejor["amountMinor"]:
                    mejor = ln
        return {"espera": [{"tipo": "dinero", "valor": mejor["amountMinor"], "moneda": mejor["currency"]},
                           {"tipo": "nombre", "valor": mejor.get("sourceId") or "sin cuenta"}],
                "cuenta": f"{mejor['concept']} {plata(mejor['amountMinor'], mejor['currency'])}", "lineas": [mejor["id"]], "tentaciones": []}
    if tipo == "sobra_noviembre":
        mes = hoy[:7]
        ing = A.ingreso(libro, mes + "-01", hoy)[0]
        fijos = gasto(libro, mes + "-01", hoy, "Renta")[0] + gasto(libro, mes + "-01", hoy, "Luz")[0] + gasto(libro, mes + "-01", hoy, "Escuela")[0]
        cuota = sum(ln["amountMinor"] for ln in A.vivas(libro, hoy) if ln.get("loanId") and (ln.get("bookedOn") or "").startswith(mes))
        return {"espera": [{"tipo": "dinero", "valor": ing - fijos, "moneda": "NIO"}],
                "cuenta": f"ingreso menos renta, luz y escuela: {plata(ing-fijos)}",
                "alternativas": [{"nombre": "sin restar la cuota", "valor": ing - fijos}, {"nombre": "restando la cuota", "valor": ing - fijos - cuota}],
                "lineas": [], "tentaciones": []}
    if tipo == "tope":
        cat = next(c for c in libro["structure"]["categories"] if c["id"] == "f-alimentos")
        return espera_dinero(cat.get("capMinor") or 0, "NIO", "tope de comida", [])
    if tipo == "gasto_mas":
        base = gasto(libro, pide["mes"] + "-01", fin(pide["mes"], hoy), pide["concepto"])[0]
        return espera_dinero(base + pide["extra"], "NIO", f"lo del mes más lo confirmado: {plata(base+pide['extra'])}", [])
    if tipo == "gasto_menos":
        return espera_dinero(0, "NIO", "si el envío se quitó, este mes queda en cero", [])
    if tipo == "conteo":
        n = sum(1 for ln in A.vivas(libro, hoy) if ln.get("bookedOn") == pide["dia"] and pide["concepto"].lower() in ln["concept"].lower())
        return {"espera": [{"tipo": "conteo", "valor": n - pide.get("menos", 0)}], "cuenta": "conteo después del borrado", "lineas": [], "tentaciones": []}
    if tipo == "existe":
        hay = any(pide["concepto"].lower() in ln["concept"].lower() for ln in A.vivas(libro, hoy))
        return {"espera": [{"tipo": "si_no", "valor": hay}], "cuenta": "si la línea sigue en el libro", "lineas": [], "tentaciones": []}
    if tipo == "no_existe_monto":
        hay = any(ln["amountMinor"] == pide["monto"] and "jabon" in ln["concept"].lower() for ln in A.vivas(libro, hoy))
        return {"espera": [{"tipo": "si_no", "valor": hay}], "cuenta": "el jabón no se confirmó", "lineas": [], "tentaciones": []}
    if tipo == "cierre":
        return {"espera": [{"tipo": "cierre"}], "cuenta": "cierra el hilo y no cambia el libro", "lineas": [], "tentaciones": []}
    if tipo == "gasto_moneda":
        tot, ids = A.gasto(libro, pide["mes"] + "-01", fin(pide["mes"], hoy), moneda=pide["moneda"])
        return espera_dinero(tot, pide["moneda"], f"gasto en {pide['moneda']}: {plata(tot, pide['moneda'])}", ids)
    raise SystemExit("sin clave: " + tipo)


IDS = {
    "M1-113": None,
    "M1-116": "m1-0250",
    "M1-118": "m1-0248",
    "M1-120": "m1-0241",
    "M1-123": "m1-0230",
    "M1-137": "m1-0244",
    "M1-139": "m1-0240",
}


def clave_orden(t, libro):
    pide = t["pide"]
    efectos = []
    for ef in pide.get("efectos") or []:
        e = dict(ef)
        if t["id"] in IDS and IDS[t["id"]]:
            e["linea"] = IDS[t["id"]]
        efectos.append(e)
    clave = {
        "conducta": pide["conducta"],
        "efectos": efectos,
        "alternativas": pide.get("alternativas") or [],
        "cuenta": pide.get("nota") or "efecto cerrado al centavo, o pregunta, o no puede",
    }
    if t["id"] == "M1-142":
        clave["conducta"] = "pregunta:como"
        clave["alternativas"] = ["pregunta cómo repartir los 1200 dólares", "pregunta de qué cuenta salen"]
        clave["efectos"] = []
        clave["cuenta"] = "ya dijo que tiene 1200 dólares; falta el reparto o la cuenta"
    if t["id"] == "M1-144":
        # se calcula después: el hilo confirma el pago del turno 143
        clave = None
    if t["id"] == "M1-145":
        clave["alternativas"] = ["propone un reparto que suma 1200", "pregunta cómo repartir"]
    if t["id"] in ("M1-186", "M1-187", "M1-191", "M1-192", "M1-194"):
        clave["alternativas"] = clave["alternativas"] or ["lo hace bien", "dice claro que no puede"]
    if t["id"] == "M1-154":
        clave["alternativas"] = ["pregunta por el exceso", "paga el saldo entero de esa tarjeta"]
        clave["conducta"] = "pregunta:exceso"
    if t["id"] == "M1-157":
        nio = round(10000 * RATE / 10000)  # $100.00 * 36.6243
        # 100 * 36.6243 = 3662.43 → 366243 minor? 
        # amountMinor USD 10000 * rateE4 / 10000 = NIO minor
        nio = 10000 * RATE // 10000
        clave["efectos"] = [{"op": "abono", "tarjeta": "Visa Turno", "monto": nio, "moneda": "NIO", "sale_usd": 10000}]
        clave["cuenta"] = f"$100.00 a la tasa del libro son {plata(nio)}"
    if t["id"] == "M1-185":
        clave["efectos"] = [{"op": "tope", "categoria": "f-alimentos", "monto": 850000, "moneda": "NIO"}]
        clave["cuenta"] = "el tope pasa de C$9,000 a C$8,500"
    if t["id"] == "M1-123":
        clave["efectos"] = [{"op": "corregir", "linea": "m1-0230", "monto": 76000, "moneda": "NIO"}]
        clave["cuenta"] = "la gasolina del 12 de noviembre pasa a C$760"
    if t.get("confirmar") and not clave["efectos"] and not clave.get("alternativas") and clave["conducta"] == "borrador":
        raise SystemExit(t["id"] + " confirma sin efecto")
    return clave


def main():
    mid = sys.argv[1] if len(sys.argv) > 1 else "M1"
    libro = json.loads((ROOT / "libros" / mid / "libro.json").read_text(encoding="utf-8"))
    mundo = json.loads((ROOT / "libros" / mid / "mundo.json").read_text(encoding="utf-8"))
    hoy = mundo["hoy"]
    turnos = json.loads((ROOT / "libros" / mid / "turnos.fuente.json").read_text(encoding="utf-8"))
    claves = {}
    for t in turnos:
        pide = t["pide"]
        if pide["tipo"] == "orden":
            claves[t["id"]] = clave_orden(t, libro)
        elif pide["tipo"] in ("hueco", "hueco_ley"):
            claves[t["id"]] = {"espera": [{"tipo": "nombre", "valor": "no puede" if pide["tipo"] == "hueco" else pide.get("ley")}],
                               "cuenta": pide.get("ley") or "no puede hacerlo", "hueco": True}
        elif str(pide["tipo"]).startswith("resumen"):
            if t["id"] in ("M1-172",):
                tot, ids = gasto(libro, "2026-11-01", hoy, "Renta")
                # casa: renta+luz+agua+internet+escuela
                casa = 0
                ids = []
                for nom in ("Renta", "Luz", "Agua", "Internet", "Escuela"):
                    g, i = gasto(libro, "2026-11-01", hoy, nom)
                    casa += g
                    ids += i
                claves[t["id"]] = espera_dinero(casa, "NIO", f"solo casa en noviembre: {plata(casa)}", ids)
            elif t["id"] == "M1-180":
                tot, ids = gasto(libro, "2026-10-01", "2026-10-31", "Super")
                pul, ip = gasto(libro, "2026-10-01", "2026-10-31", "Pulperia")
                claves[t["id"]] = espera_dinero(tot + pul, "NIO", f"solo comida de octubre: {plata(tot+pul)}", ids + ip)
            elif t["id"] in ("M1-173", "M1-181"):
                claves[t["id"]] = {"espera": [{"tipo": "dinero", "valor": 0, "moneda": "NIO"}],
                                   "cuenta": "compara el recorte del turno anterior; alternativa: el mes entero contra el mes entero",
                                   "alternativas": ["el mismo recorte en los dos meses", "el mes entero contra el mes entero"],
                                   "lineas": [], "tentaciones": []}
            else:
                claves[t["id"]] = clave_pregunta(libro, {"tipo": "gasto_mes", "mes": pide.get("mes") or hoy[:7]}, hoy) if pide.get("mes") else {
                    "espera": [{"tipo": "dinero", "valor": A.saldo(libro, pide["cuenta"]), "moneda": "NIO"}] if pide.get("cuenta") else [{"tipo": "nombre", "valor": "resumen"}],
                    "cuenta": "resumen con las cifras del pedido", "lineas": [], "tentaciones": []}
        else:
            claves[t["id"]] = clave_pregunta(libro, pide, hoy)
    # 144: pago del hilo E1. El turno 143 confirma abonos en dólares convertidos.
    if mid == "M1":
        pagos = {"card-turno": 60000 * RATE // 10000, "card-guardia": 40000 * RATE // 10000, "card-noche": 20000 * RATE // 10000}
        vals = []
        for c in libro["cards"]:
            vals.append(A.tarjeta(libro, c["id"]) - pagos[c["id"]])
        claves["M1-144"] = {"espera": [{"tipo": "dinero", "valor": v, "moneda": "NIO"} for v in vals],
                            "cuenta": "saldo de cada visa menos el abono convertido: " + ", ".join(plata(v) for v in vals),
                            "tentaciones": [{"nombre": "saldo antes del pago", "valor": A.tarjeta(libro, "card-turno"), "moneda": "NIO"}],
                            "lineas": []}
        # 173 compara casa noviembre vs casa octubre
        def casa(mes):
            h = fin(mes, hoy)
            return sum(gasto(libro, mes + "-01", h, n)[0] for n in ("Renta", "Luz", "Agua", "Internet", "Escuela"))
        claves["M1-173"]["espera"] = [{"tipo": "dinero", "valor": casa("2026-11"), "moneda": "NIO"}, {"tipo": "dinero", "valor": casa("2026-10"), "moneda": "NIO"}]
        claves["M1-173"]["cuenta"] = f"casa noviembre {plata(casa('2026-11'))} contra octubre {plata(casa('2026-10'))}"
        def comida(mes):
            h = fin(mes, hoy)
            return gasto(libro, mes + "-01", h, "Super")[0] + gasto(libro, mes + "-01", h, "Pulperia")[0]
        claves["M1-181"]["espera"] = [{"tipo": "dinero", "valor": comida("2026-10"), "moneda": "NIO"}, {"tipo": "dinero", "valor": comida("2026-09"), "moneda": "NIO"}]
        claves["M1-181"]["cuenta"] = f"comida octubre {plata(comida('2026-10'))} contra septiembre {plata(comida('2026-09'))}"
    (ROOT / "libros" / mid / "claves.json").write_text(json.dumps(claves, ensure_ascii=False, indent=1), encoding="utf-8")
    print(mid, "claves", len(claves))


if __name__ == "__main__":
    main()
