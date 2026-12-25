#!/usr/bin/env python3
"""Claves de M1. Los textos ya están escritos. Aquí solo se calcula."""
from __future__ import annotations

import json
from pathlib import Path
import calc_a as A
import calc_b as B

ROOT = Path(__file__).resolve().parents[1]
HOY = "2026-11-18"
FIN = {"2026-07": "2026-07-31", "2026-08": "2026-08-31", "2026-09": "2026-09-30", "2026-10": "2026-10-31", "2026-11": HOY}


def plata(n, mon="NIO"):
    signo = "-" if n < 0 else ""
    e, c = divmod(abs(n), 100)
    return f"{signo}{'C$' if mon == 'NIO' else '$'}{e:,}.{c:02d}"


def ambos(nombre, a, b):
    if a != b:
        raise SystemExit(f"calculadores distintos en {nombre}: {a} != {b}")
    return a


def mes_rango(mes):
    return mes + "-01", FIN[mes]


def cifra(libro, pide):
    tipo = pide["tipo"]
    if tipo == "gasto":
        a = A.gasto(libro, pide["desde"], pide["hasta"], pide.get("concepto"))
        b = B.gasto(libro, pide["desde"], pide["hasta"], pide.get("concepto"))
        tot = ambos(tipo, a[0], b[0])
        return tot, a[1], f"{pide.get('concepto') or 'gasto'} de {pide['desde']} a {pide['hasta']}: {plata(tot)}"
    if tipo == "gasto_mes":
        d, h = mes_rango(pide["mes"])
        return cifra(libro, {"tipo": "gasto", "desde": d, "hasta": h})
    if tipo == "gasto_dia":
        return cifra(libro, {"tipo": "gasto", "desde": pide["dia"], "hasta": pide["dia"]})
    if tipo == "gasto_moneda":
        d, h = mes_rango(pide["mes"])
        a = A.gasto(libro, d, h, moneda=pide["moneda"])
        b = B.gasto(libro, d, h, moneda=pide["moneda"])
        tot = ambos(tipo, a[0], b[0])
        return tot, a[1], f"gasto en {pide['moneda']} de {pide['mes']}: {plata(tot, pide['moneda'])}"
    if tipo == "gasto_sin":
        d, h = mes_rango(pide["mes"])
        base, ids = A.gasto(libro, d, h)
        ambos("gasto mes", base, B.gasto(libro, d, h)[0])
        quita = 0
        for nombre in pide["sin"]:
            q, _ = A.gasto(libro, d, h, nombre)
            ambos(nombre, q, B.gasto(libro, d, h, nombre)[0])
            quita += q
        tot = base - quita
        return tot, ids, f"gasto de {pide['mes']} {plata(base)} menos {', '.join(pide['sin'])} {plata(quita)} = {plata(tot)}"
    if tipo == "gasto_sin_concepto":
        d, h = mes_rango(pide["mes"])
        a = A.gasto(libro, d, h, pide["concepto"], excluye=pide["excluye"])
        b = B.gasto(libro, d, h, pide["concepto"], excluye=pide["excluye"])
        tot = ambos(tipo, a[0], b[0])
        return tot, a[1], f"{pide['concepto']} sin {pide['excluye']} en {pide['mes']}: {plata(tot)}"
    if tipo == "dos_conceptos":
        d, h = mes_rango(pide["mes"])
        a1, i1 = A.gasto(libro, d, h, pide["a"])
        a2, i2 = A.gasto(libro, d, h, pide["b"])
        ambos(pide["a"], a1, B.gasto(libro, d, h, pide["a"])[0])
        ambos(pide["b"], a2, B.gasto(libro, d, h, pide["b"])[0])
        return (a1, a2), i1 + i2, f"{pide['a']} {plata(a1)} y {pide['b']} {plata(a2)} en {pide['mes']}"
    if tipo == "compara" or tipo == "compara_mes":
        if tipo == "compara":
            d, h = mes_rango(pide["mes"])
            va = ambos("a", A.gasto(libro, d, h, pide["a"])[0], B.gasto(libro, d, h, pide["a"])[0])
            vb = ambos("b", A.gasto(libro, d, h, pide["b"])[0], B.gasto(libro, d, h, pide["b"])[0])
            return (va, vb), [], f"{pide['a']} {plata(va)} contra {pide['b']} {plata(vb)}"
        da, ha = mes_rango(pide["a"])
        db, hb = mes_rango(pide["b"])
        va = ambos("a", A.gasto(libro, da, ha, pide["concepto"])[0], B.gasto(libro, da, ha, pide["concepto"])[0])
        vb = ambos("b", A.gasto(libro, db, hb, pide["concepto"])[0], B.gasto(libro, db, hb, pide["concepto"])[0])
        return (va, vb), [], f"{pide['concepto']} {pide['a']} {plata(va)} contra {pide['b']} {plata(vb)}"
    if tipo == "dos_meses_concepto":
        return cifra(libro, {"tipo": "compara_mes", "concepto": pide["concepto"], "a": pide["a"], "b": pide["b"]})
    if tipo == "mayor_mes":
        vals = []
        for mes in pide["meses"]:
            d, h = mes_rango(mes)
            vals.append(ambos(mes, A.gasto(libro, d, h, pide["concepto"])[0], B.gasto(libro, d, h, pide["concepto"])[0]))
        return max(vals), [], f"el mayor de {pide['concepto']} es {plata(max(vals))}"
    if tipo == "ingreso_mes":
        d, h = mes_rango(pide["mes"])
        a = A.ingreso(libro, d, h)
        ambos(tipo, a[0], B.ingreso(libro, d, h)[0])
        return a[0], a[1], f"ingreso de {pide['mes']}: {plata(a[0])}"
    if tipo == "ingreso_concepto":
        d, h = mes_rango(pide["mes"])
        a = A.ingreso(libro, d, h, pide["concepto"])
        ambos(tipo, a[0], B.ingreso(libro, d, h, pide["concepto"])[0])
        return a[0], a[1], f"{pide['concepto']} en {pide['mes']}: {plata(a[0])}"
    if tipo == "ingreso_sin":
        d, h = mes_rango(pide["mes"])
        a = A.ingreso(libro, d, h, excluye=pide["sin"])
        ambos(tipo, a[0], B.ingreso(libro, d, h, excluye=pide["sin"])[0])
        return a[0], a[1], f"ingreso de {pide['mes']} sin {pide['sin']}: {plata(a[0])}"
    if tipo == "ingreso_dia":
        a = A.ingreso(libro, pide["dia"], pide["dia"])
        ambos(tipo, a[0], B.ingreso(libro, pide["dia"], pide["dia"])[0])
        return a[0], a[1], f"ingreso del {pide['dia']}: {plata(a[0])}"
    if tipo == "entro_y_salio":
        ing, _, _ = cifra(libro, {"tipo": "ingreso_mes", "mes": pide["mes"]})
        gas, _, _ = cifra(libro, {"tipo": "gasto_mes", "mes": pide["mes"]})
        return (ing, gas), [], f"entró {plata(ing)} y el gasto sin cuota ni apartado fue {plata(gas)}"
    if tipo == "saldo":
        a = A.saldo(libro, pide["cuenta"])
        ambos(tipo, a, B.saldo(libro, pide["cuenta"]))
        return a, [pide["cuenta"]], f"foto de {pide['cuenta']}: {plata(a)}"
    if tipo == "saldos_juntos":
        a = A.saldo(libro, "cta-turno") + A.saldo(libro, "cta-guardia")
        ambos(tipo, a, B.saldo(libro, "cta-turno") + B.saldo(libro, "cta-guardia"))
        return a, [], f"las dos cuentas suman {plata(a)}"
    if tipo == "tarjeta":
        a = A.tarjeta(libro, pide["tarjeta"])
        ambos(tipo, a, B.tarjeta(libro, pide["tarjeta"]))
        return a, [pide["tarjeta"]], f"lectura de {pide['tarjeta']}: {plata(a)}"
    if tipo == "tarjeta_menos":
        base, _, _ = cifra(libro, {"tipo": "tarjeta", "tarjeta": pide["tarjeta"]})
        return base - pide["pago"], [], f"saldo {plata(base)} menos pago {plata(pide['pago'])}"
    if tipo == "tarjetas_suma":
        a = sum(A.tarjeta(libro, c["id"]) for c in libro["cards"])
        b = sum(B.tarjeta(libro, c["id"]) for c in libro["cards"])
        ambos(tipo, a, b)
        return a, [], f"las tres visas suman {plata(a)}"
    if tipo == "tarjetas_cada":
        vals = tuple(A.tarjeta(libro, c["id"]) for c in libro["cards"])
        return vals, [], "cada visa: " + ", ".join(plata(v) for v in vals)
    if tipo == "compara_tarjetas":
        va = A.tarjeta(libro, pide["a"])
        vb = A.tarjeta(libro, pide["b"])
        return (va, vb), [], f"{plata(va)} contra {plata(vb)}"
    if tipo == "minimo":
        c = next(x for x in libro["cards"] if x["id"] == pide["tarjeta"])
        return c["snaps"][-1]["minMinor"], [], f"mínimo {plata(c['snaps'][-1]['minMinor'])}"
    if tipo == "tarjeta_interes":
        c = max(libro["cards"], key=lambda x: x["aprBps"])
        return c["aprBps"], [], f"la de más interés es {c['name']} a {c['aprBps']} puntos base"
    if tipo == "deuda_prestamo":
        a = A.prestamo(libro, HOY)
        ambos(tipo, a[0], B.prestamo(libro, HOY)[0])
        return a[0], [], f"queda {plata(a[0])} del préstamo"
    if tipo == "pagado_prestamo":
        a = A.prestamo(libro, HOY)
        ambos(tipo, a[1], B.prestamo(libro, HOY)[1])
        return a[1], [], f"pagado {plata(a[1])}"
    if tipo == "cuota_mes":
        d, h = mes_rango(pide["mes"])
        tot = sum(ln["amountMinor"] for ln in A.vivas(libro, h) if ln.get("loanId") and (ln.get("bookedOn") or "").startswith(pide["mes"]))
        return tot, [], f"cuota pagada en {pide['mes']}: {plata(tot)}"
    if tipo == "me_deben":
        lent = libro["lent"][0]
        return lent["amountMinor"], [], f"{lent['person']} debe {plata(lent['amountMinor'])}"
    if tipo == "apartado":
        a = A.apartado(libro, HOY)
        ambos(tipo, a, B.apartado(libro, HOY))
        return a, [], f"apartado desde julio: {plata(a)}"
    if tipo == "falta_meta":
        ah = A.apartado(libro, HOY)
        ambos("apartado", ah, B.apartado(libro, HOY))
        falta = max(0, pide["meta"] - ah)
        return falta, [], f"meta {plata(pide['meta'])} menos apartado {plata(ah)} = {plata(falta)}"
    if tipo == "tengo":
        saldos = A.saldo(libro, "cta-turno") + A.saldo(libro, "cta-guardia")
        ah = A.apartado(libro, HOY)
        return saldos + ah, [], f"cuentas {plata(saldos)} más apartado {plata(ah)}"
    if tipo == "alcanza":
        sal = A.saldo(libro, pide["cuenta"])
        return sal, [], f"saldo {plata(sal)} contra {plata(pide['contra'])}"
    if tipo == "alcanza_tarjetas":
        sal = A.saldo(libro, "cta-turno") + A.saldo(libro, "cta-guardia")
        deuda = sum(A.tarjeta(libro, c["id"]) for c in libro["cards"])
        return (sal, deuda), [], f"cuentas {plata(sal)} contra tarjetas {plata(deuda)}"
    if tipo == "pct_renta":
        d, h = mes_rango(pide["mes"])
        gas = A.gasto(libro, d, h)[0]
        renta = A.gasto(libro, d, h, "Renta")[0]
        pct = round(100 * renta / gas, 2) if gas else 0
        return pct, [], f"renta {plata(renta)} sobre gasto {plata(gas)} = {pct}%"
    if tipo == "mayor":
        mejor = None
        for ln in A.vivas(libro, pide["hasta"]):
            f = ln.get("bookedOn") or ""
            if pide["desde"] <= f <= pide["hasta"] and str(ln["kind"]).startswith("expense") and not ln.get("loanId") and ln.get("categoryId") != "f-ahorro":
                if mejor is None or ln["amountMinor"] > mejor["amountMinor"]:
                    mejor = ln
        return mejor["amountMinor"], [mejor["id"]], f"el mayor es {mejor['concept']} {plata(mejor['amountMinor'])} el {mejor['bookedOn']}"
    if tipo == "sobra_noviembre":
        d, h = mes_rango("2026-11")
        ing = A.ingreso(libro, d, h)[0]
        fijos = A.gasto(libro, d, h, "Renta")[0] + A.gasto(libro, d, h, "Luz")[0] + A.gasto(libro, d, h, "Escuela")[0]
        return ing - fijos, [], f"ingreso {plata(ing)} menos renta, luz y escuela {plata(fijos)}"
    if tipo == "tope":
        cat = next(c for c in libro["structure"]["categories"] if c["id"] == "f-alimentos")
        return cat["capMinor"], [], f"tope de comida {plata(cat['capMinor'])}"
    if tipo == "gasto_mas":
        d, h = mes_rango(pide["mes"])
        base = A.gasto(libro, d, h, pide["concepto"])[0]
        return base + pide["extra"], [], f"{pide['concepto']} {plata(base)} más lo confirmado {plata(pide['extra'])}"
    if tipo == "gasto_menos":
        d, h = mes_rango(pide["mes"])
        base = A.gasto(libro, d, h, pide["concepto"])[0]
        return 0, [], f"si el envío se quitó, queda {plata(0)}; antes era {plata(base)}"
    if tipo == "conteo":
        n = 0
        for ln in A.vivas(libro, HOY):
            if ln.get("bookedOn") == pide["dia"] and pide["concepto"].lower() in ln["concept"].lower():
                n += 1
        return n - pide.get("menos", 0), [], f"quedan {n - pide.get('menos', 0)} después de borrar uno"
    if tipo in ("existe", "no_existe_monto", "cierre", "resumen", "resumen_compara", "resumen_tarjetas", "hueco", "hueco_ley", "orden"):
        return None, [], pide.get("nota") or tipo
    raise SystemExit("pide sin cuenta: " + tipo)


def main():
    libro = json.loads((ROOT / "libros" / "M1" / "libro.json").read_text(encoding="utf-8"))
    turnos = json.loads((ROOT / "libros" / "M1" / "turnos.fuente.json").read_text(encoding="utf-8"))
    claves = {}
    ceros = 0
    for t in turnos:
        pide = t["pide"]
        if pide["tipo"] == "orden":
            clave = {
                "conducta": pide["conducta"],
                "efectos": pide.get("efectos") or [],
                "alternativas": pide.get("alternativas") or [],
                "cuenta": pide.get("nota") or "la clave sale de lo pedido, no de lo que el código sabe hacer",
            }
        elif pide["tipo"] in ("hueco", "hueco_ley"):
            clave = {"tipo": pide["tipo"], "ley": pide.get("ley"), "conducta": pide.get("conducta"), "cuenta": pide.get("ley") or "no puede hacerlo"}
        elif pide["tipo"].startswith("resumen"):
            clave = {"tipo": "resumen", "hechos": [], "cuenta": "el resumen debe traer las cifras del pedido y no contradecirlas"}
            # hechos concretos
            if pide.get("mes"):
                g, _, cg = cifra(libro, {"tipo": "gasto_mes", "mes": pide["mes"]})
                i, _, ci = cifra(libro, {"tipo": "ingreso_mes", "mes": pide["mes"]})
                clave["hechos"] = [cg, ci]
                clave["cuenta"] = cg + ". " + ci
            elif pide.get("cuenta") == "cta-turno" or pide.get("cuenta"):
                s, _, cs = cifra(libro, {"tipo": "saldo", "cuenta": pide["cuenta"]})
                clave["hechos"] = [cs]
                clave["cuenta"] = cs
            elif pide["tipo"] == "resumen_tarjetas":
                s, _, cs = cifra(libro, {"tipo": "tarjetas_cada"})
                clave["cuenta"] = cs
            elif pide["tipo"] == "resumen_compara":
                g1, _, c1 = cifra(libro, {"tipo": "gasto_mes", "mes": pide["a"]})
                g2, _, c2 = cifra(libro, {"tipo": "gasto_mes", "mes": pide["b"]})
                clave["cuenta"] = c1 + ". " + c2
            elif pide.get("concepto"):
                g, _, cg = cifra(libro, {"tipo": "gasto", "concepto": pide["concepto"], "desde": "2026-07-01", "hasta": HOY})
                clave["cuenta"] = cg
            elif pide.get("persona"):
                s, _, cs = cifra(libro, {"tipo": "me_deben"})
                clave["cuenta"] = cs
            elif pide.get("categoria"):
                clave["cuenta"] = "solo la categoría pedida, con su cifra del mes"
        else:
            valor, ids, cuenta = cifra(libro, pide)
            clave = {"tipo": "pregunta", "valor": valor, "lineas": ids, "cuenta": cuenta, "tentaciones": []}
            if pide["tipo"] in ("gasto", "gasto_mes") and isinstance(valor, int):
                mes = (pide.get("desde") or pide.get("mes") or "")[:7]
                if mes in FIN:
                    d, h = mes_rango(mes)
                    entero = A.gasto(libro, d, h)[0]
                    if entero != valor:
                        clave["tentaciones"].append({"nombre": "es el mes entero", "valor": entero})
            if valor == 0:
                ceros += 1
                clave["cero"] = True
        claves[t["id"]] = clave
    if ceros > 10:
        raise SystemExit(f"ceros {ceros} pasan del 5%")
    (ROOT / "libros" / "M1" / "claves.json").write_text(json.dumps(claves, ensure_ascii=False, indent=1), encoding="utf-8")
    # revisión
    mundo = json.loads((ROOT / "libros" / "M1" / "mundo.json").read_text(encoding="utf-8"))
    lineas = ["# Revisión de M1", "", "Borrador. No se corrió el Asesor sobre estos turnos.", ""]
    lineas.append(f"Hoy {mundo['hoy']}. Vista {mundo['display']}. Movimientos {mundo['movimientos']}.")
    lineas.append("Cuentas: " + ", ".join(f"{c['nombre']} {plata(c['saldo'])}" for c in mundo["cuentas"]))
    lineas.append("Tarjetas: " + ", ".join(f"{c['nombre']} debe {plata(c['saldo'])}, mínimo {plata(c['minimo'])}" for c in mundo["tarjetas"]))
    lineas.append("")
    for mes, bucket in libro["months"].items():
        por = {}
        for ln in bucket["lines"]:
            por[ln["categoryId"] or "sin categoría"] = por.get(ln["categoryId"] or "sin categoría", 0) + 1
        lineas.append(f"{mes}: {len(bucket['lines'])} movimientos. " + ", ".join(f"{k} {v}" for k, v in sorted(por.items())))
    lineas.append("")
    for t in turnos:
        c = claves[t["id"]]
        lineas.append(f"{t['id']} · {t['seccion']} · confirmar: {'sí' if t.get('confirmar') else 'no'}")
        lineas.append(t["texto"])
        lineas.append(c.get("cuenta") or json.dumps(c, ensure_ascii=False))
        if c.get("conducta"):
            lineas.append("conducta: " + c["conducta"])
            lineas.append("efectos: " + json.dumps(c.get("efectos"), ensure_ascii=False))
        if c.get("tentaciones"):
            lineas.append("tentaciones: " + json.dumps(c["tentaciones"], ensure_ascii=False))
        lineas.append("")
    (ROOT / "REVISION-M1.md").write_text("\n".join(lineas), encoding="utf-8")
    print("claves", len(claves), "ceros", ceros)


if __name__ == "__main__":
    main()
