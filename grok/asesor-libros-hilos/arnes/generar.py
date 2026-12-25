#!/usr/bin/env python3
"""Arma 400 turnos por libro y sus claves. No llama al Asesor."""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "arnes"))
import calculador_lineas as A  # noqa: E402
import calculador_saldos as B  # noqa: E402

REPARTO = {"A": 90, "B": 80, "C": 50, "D": 40, "E": 55, "F": 30, "G": 35, "H": 20}


def plata(minor, moneda):
    signo = "-" if minor < 0 else ""
    n = abs(minor)
    entero, cent = divmod(n, 100)
    cuerpo = f"{entero:,}.{cent:02d}"
    pref = "C$" if moneda == "NIO" else "$"
    return f"{signo}{pref}{cuerpo}"


def clave_cifra(minor, moneda, cuenta, lineas):
    return {
        "tipo": "cifra",
        "piezas": [{"minor": minor, "currency": moneda}],
        "cero": minor == 0,
        "cuenta": cuenta,
        "lineas": lineas,
    }


def igual(nombre, a, b):
    if a != b:
        raise SystemExit(f"calculadores no coinciden en {nombre}: {a} != {b}")
    return a


class Libro:
    def __init__(self, mid):
        self.mid = mid
        self.mundo = json.loads((ROOT / "libros" / mid / "mundo.json").read_text(encoding="utf-8"))
        self.libro = json.loads((ROOT / "libros" / mid / "libro.json").read_text(encoding="utf-8"))
        self.hoy = self.mundo["hoy"]
        self.mes = self.hoy[:7]
        self.mon = self.mundo["display"]
        self.nombre = self.mundo["nombre"]
        self.turnos = []
        self.n = 0

    def add(self, seccion, texto, clave, idioma="es", hilo=None, confirmar=False):
        self.n += 1
        self.turnos.append({
            "id": f"{self.mid}-{self.n:04d}",
            "libro": self.mid,
            "seccion": seccion,
            "hilo": hilo,
            "texto": texto,
            "idioma": idioma,
            "confirmar": confirmar,
            "clave": clave,
        })

    def gasto_mes(self, mes):
        a = A.gasto_llano(self.libro, mes, self.hoy, self.mon)
        b = B.gasto_llano(self.libro, mes, self.hoy, self.mon)
        tot = igual(f"{self.mid} gasto {mes}", a[0], b[0])
        return tot, a[1]

    def ingreso_mes(self, mes):
        a = A.ingreso_llano(self.libro, mes, self.hoy, self.mon)
        b = B.ingreso_llano(self.libro, mes, self.hoy, self.mon)
        tot = igual(f"{self.mid} ingreso {mes}", a[0], b[0])
        return tot, a[1]


def armar(mid):
    L = Libro(mid)
    nom = L.nombre
    mon = L.mon
    hoy = L.hoy
    gasto, gids = L.gasto_mes("2026-11")
    gasto_oct, goids = L.gasto_mes("2026-10")
    ing, iids = L.ingreso_mes("2026-11")
    ing_oct, _ = L.ingreso_mes("2026-10")
    hoy_g, hids = A.gasto_dia(L.libro, hoy, mon)
    igual(f"{mid} hoy", hoy_g, B.gasto_dia(L.libro, hoy, mon)[0])
    cta = L.mundo["cuentas"][0]
    saldo, sids = A.saldo_cuenta(L.libro, cta["id"])
    igual(f"{mid} saldo", saldo, B.saldo_cuenta(L.libro, cta["id"])[0])
    deuda, dids = A.deuda_prestamo(L.libro, hoy)
    igual(f"{mid} deuda", deuda, B.deuda_prestamo(L.libro, hoy)[0])
    tengo, tids = A.tengo(L.libro, hoy)
    igual(f"{mid} tengo", tengo, B.tengo(L.libro, hoy)[0])
    prest = L.mundo["prestamo"]
    pagado = prest["amount"] - deuda

    # A · 90 preguntas de un turno
    base_a = [
        (f"cuánto gasté en noviembre de 2026 en {nom}, sin contar la cuota ni lo apartado", gasto, mon, f"gasto llano de noviembre: renta + comida + encargo de hoy. Líneas {', '.join(gids)}.", gids),
        (f"cuánto entró en noviembre de 2026 en {nom}", ing, mon, f"ingresos de noviembre, venta y cobro de ayer. Líneas {', '.join(iids)}.", iids),
        (f"cuánto gasté hoy 18 de noviembre en {nom}", hoy_g, mon, f"gasto llano del 18 de noviembre. Líneas {', '.join(hids)}.", hids),
        (f"cuánto hay en {cta['nombre']}", saldo, cta["moneda"], f"foto del {hoy} de {cta['nombre']}: {plata(saldo, cta['moneda'])}.", sids),
        (f"cuánto llevo pagado de {prest['lender']}", pagado, prest["moneda"], f"capital {plata(prest['amount'], prest['moneda'])} menos lo que queda {plata(deuda, prest['moneda'])}.", dids),
        (f"cuánto debo todavía de {prest['lender']}", deuda, prest["moneda"], f"capital menos cuotas pagadas hasta el {hoy}.", dids),
        (f"cuánto gasté en octubre de 2026 en {nom}, sin contar la cuota ni lo apartado", gasto_oct, mon, f"gasto llano de octubre. Líneas {', '.join(goids)}.", goids),
        (f"cuánto entró en octubre de 2026 en {nom}", ing_oct, mon, "ingresos de octubre.", []),
    ]
    # comparar periodos
    diff = gasto - gasto_oct
    base_a.append((
        f"gasté más en noviembre que en octubre en {nom}, sin contar cuota ni apartado",
        abs(diff), mon,
        f"noviembre {plata(gasto, mon)} contra octubre {plata(gasto_oct, mon)}. La diferencia es {plata(abs(diff), mon)}.",
        gids + goids,
    ))
    for texto, minor, moneda, cuenta, ids in base_a:
        L.add("A", texto, clave_cifra(minor, moneda, cuenta, ids))

    # Completar A con preguntas distintas de verdad: periodo, tema y forma cambian.
    periodos = [
        ("noviembre de 2026", "2026-11", gasto, ing),
        ("octubre de 2026", "2026-10", gasto_oct, ing_oct),
    ]
    formas_gasto = [
        "qué gasto llano tuvo {nom} en {per}",
        "how much did {nom} spend in {per}, not counting the loan payment or savings",
        "el gasto llano de {per} en {nom}",
        "sin la cuota ni el apartado, cuánto gastó {nom} en {per}",
        "gasto de {nom} en {per}, solo lo llano",
        "cuanto se gasto en {nom} durante {per} sin cuota",
        "plain spending at {nom} in {per}",
        "de {nom}, el gasto llano de {per}",
    ]
    formas_ing = [
        "qué ingreso tuvo {nom} en {per}",
        "how much came into {nom} in {per}",
        "lo que entró a {nom} en {per}",
        "ingresos de {nom} durante {per}",
        "cuanto entro en {nom} en {per}",
        "income of {nom} in {per}",
        "de {nom}, lo cobrado en {per}",
        "entrada de dinero de {nom} en {per}",
    ]
    extras_a = []
    for cta_i in L.mundo["cuentas"]:
        sal_i, ids_i = A.saldo_cuenta(L.libro, cta_i["id"])
        extras_a.append((f"cuál es el saldo de {cta_i['nombre']} al {hoy}", sal_i, cta_i["moneda"], f"foto de {cta_i['nombre']}: {plata(sal_i, cta_i['moneda'])}", ids_i))
        extras_a.append((f"how much is in {cta_i['nombre']} on {hoy}", sal_i, cta_i["moneda"], f"snapshot of {cta_i['nombre']}", ids_i))
    for card in L.mundo["tarjetas"]:
        extras_a.append((f"cuál es el saldo de {card['nombre']}", card["saldo"], card["moneda"], f"lectura de {card['nombre']}: {plata(card['saldo'], card['moneda'])}", [card["id"]]))
        extras_a.append((f"what is the balance on {card['nombre']}", card["saldo"], card["moneda"], f"reading of {card['nombre']}", [card["id"]]))
    meta_nombre, meta_monto, meta_mon = L.mundo["meta"]
    ahorro_tot, ahorro_ids = A.ahorro(L.libro, hoy)
    falta = max(0, meta_monto - ahorro_tot)
    extras_a.append((f"cuánto falta para la meta {meta_nombre}", falta, meta_mon, f"meta {plata(meta_monto, meta_mon)} menos apartado {plata(ahorro_tot, meta_mon)}", ahorro_ids))
    extras_a.append((f"who owes me money in {nom}", L.mundo["lent"]["amount"], L.mundo["lent"]["moneda"], f"{L.mundo['lent']['person']} debe {plata(L.mundo['lent']['amount'], L.mundo['lent']['moneda'])}", []))
    extras_a.append((f"quién me debe en {nom}", L.mundo["lent"]["amount"], L.mundo["lent"]["moneda"], f"deuda a favor de {L.mundo['lent']['person']}", []))
    renta = L.mundo["cifras"]["renta"]
    extras_a.append((f"cuánto gasté en noviembre de 2026 en {nom} sin contar la renta", gasto - renta, mon, f"gasto llano {plata(gasto, mon)} menos renta {plata(renta, mon)}", gids))
    juntos = gasto + ing
    extras_a.append((f"suma el gasto llano y el ingreso de noviembre de 2026 en {nom}", juntos, mon, f"{plata(gasto, mon)} + {plata(ing, mon)}", gids + iids))
    pct = round(100 * L.mundo["cifras"]["comida"] / gasto, 2) if gasto else 0
    extras_a.append((f"qué porcentaje del gasto llano de noviembre de {nom} fue comida", None, mon, f"comida {plata(L.mundo['cifras']['comida'], mon)} sobre gasto llano {plata(gasto, mon)} = {pct}%", gids))
    tengo_vista = tengo.get(mon, 0)
    extras_a.append((f"cuánto tengo en total en {nom}, cuentas más lo apartado", tengo_vista, mon, f"saldos de cuenta más ahorro: {plata(tengo_vista, mon)}", tids))
    extras_a.append((f"how much do I have in all at {nom}, accounts plus savings", tengo_vista, mon, f"account balances plus savings {plata(tengo_vista, mon)}", tids))
    extras_a.append((f"me alcanza el saldo de {cta['nombre']} para pagar la renta de diciembre de {nom}", saldo, cta["moneda"], f"saldo {plata(saldo, cta['moneda'])} contra renta {plata(renta, mon)}", sids))
    for texto, minor, moneda, cuenta, ids in extras_a:
        if len([t for t in L.turnos if t["seccion"] == "A"]) >= 90:
            break
        if minor is None:
            L.add("A", texto, {"tipo": "porcentaje", "pct": pct, "cuenta": cuenta, "lineas": ids, "cero": False})
        else:
            L.add("A", texto, clave_cifra(minor, moneda, cuenta, ids))
    # si aún faltan, periodos de agosto y septiembre con formas propias
    for mes, etiqueta in (("2026-08", "agosto de 2026"), ("2026-09", "septiembre de 2026")):
        if len([t for t in L.turnos if t["seccion"] == "A"]) >= 90:
            break
        gmes, ids = L.gasto_mes(mes)
        imes, _ = L.ingreso_mes(mes)
        L.add("A", f"gasto llano de {etiqueta} en {nom}", clave_cifra(gmes, mon, f"gasto llano de {etiqueta}: {plata(gmes, mon)}", ids))
        if len([t for t in L.turnos if t["seccion"] == "A"]) < 90:
            L.add("A", f"ingreso de {etiqueta} en {nom}", clave_cifra(imes, mon, f"ingreso de {etiqueta}: {plata(imes, mon)}", []))
    meses_nombre = [("2026-08", "agosto"), ("2026-09", "septiembre"), ("2026-10", "octubre"), ("2026-11", "noviembre")]
    for mes, etiqueta in meses_nombre:
        gmes, ids = L.gasto_mes(mes)
        imes, _ = L.ingreso_mes(mes)
        candidatos = [
            (f"en {nom}, gasto llano de {etiqueta} de 2026", gmes, f"gasto llano de {etiqueta}: {plata(gmes, mon)}", ids),
            (f"en {nom}, ingreso de {etiqueta} de 2026", imes, f"ingreso de {etiqueta}: {plata(imes, mon)}", []),
            (f"la comida de {etiqueta} de 2026 en {nom}", L.mundo["cifras"]["comida"], f"una línea de comida en {etiqueta}: {plata(L.mundo['cifras']['comida'], mon)}", []),
            (f"la renta de {etiqueta} de 2026 en {nom}", L.mundo["cifras"]["renta"], f"renta de {etiqueta}: {plata(L.mundo['cifras']['renta'], mon)}", []),
            (f"lo apartado en {etiqueta} de 2026 en {nom}", L.mundo["cifras"]["apartado"], f"apartado de {etiqueta}: {plata(L.mundo['cifras']['apartado'], mon)}", []),
            (f"la cuota pagada en {etiqueta} de 2026 de {L.mundo['prestamo']['lender']}", L.mundo["cifras"]["cuota"], f"cuota de {etiqueta}: {plata(L.mundo['cifras']['cuota'], mon)}", []),
            (f"{etiqueta} spending without loan or savings at {nom}", gmes, f"plain spend {etiqueta}", ids),
            (f"{etiqueta} income at {nom}", imes, f"income {etiqueta}", []),
        ]
        for texto, minor, cuenta, ids_c in candidatos:
            if len([t for t in L.turnos if t["seccion"] == "A"]) >= 90:
                break
            if any(t["texto"] == texto for t in L.turnos):
                continue
            L.add("A", texto, clave_cifra(minor, mon, cuenta, ids_c))
    ayer_ing = L.mundo["cifras"]["venta"] // 5
    if len([t for t in L.turnos if t["seccion"] == "A"]) < 90:
        L.add("A", f"cuánto cobré ayer 17 de noviembre en {nom}", clave_cifra(ayer_ing, mon, f"cobro del 17 de noviembre: {plata(ayer_ing, mon)}", []))
    tope_cat, tope_monto, tope_mon = L.mundo["tope"]
    if len([t for t in L.turnos if t["seccion"] == "A"]) < 90:
        L.add("A", f"cuál es el tope de {tope_cat} en {nom}", clave_cifra(tope_monto, tope_mon, f"tope guardado: {plata(tope_monto, tope_mon)}", [tope_cat]))
    for card in L.mundo["tarjetas"]:
        if len([t for t in L.turnos if t["seccion"] == "A"]) >= 90:
            break
        L.add("A", f"cuál es el mínimo de {card['nombre']}", clave_cifra(card["minimo"], card["moneda"], f"mínimo de la lectura: {plata(card['minimo'], card['moneda'])}", [card["id"]]))
    mas = [
        (f"comparado con octubre, el gasto llano de noviembre en {nom}", gasto, f"noviembre {plata(gasto, mon)}; octubre {plata(gasto_oct, mon)}"),
        (f"comparado con octubre, el ingreso de noviembre en {nom}", ing, f"noviembre {plata(ing, mon)}; octubre {plata(ing_oct, mon)}"),
        (f"cuál fue mayor en {nom}, el gasto llano de noviembre o el de octubre", max(gasto, gasto_oct), f"el mayor es {plata(max(gasto, gasto_oct), mon)}"),
        (f"cuál fue menor en {nom}, el ingreso de noviembre o el de octubre", min(ing, ing_oct), f"el menor es {plata(min(ing, ing_oct), mon)}"),
        (f"gasto llano de noviembre e ingreso de noviembre en {nom}, las dos cifras", gasto, f"gasto {plata(gasto, mon)} e ingreso {plata(ing, mon)}"),
        (f"did November plain spend beat October at {nom}", gasto, f"November {plata(gasto, mon)} versus October {plata(gasto_oct, mon)}"),
        (f"the larger plain spend at {nom}, November or October", max(gasto, gasto_oct), f"larger {plata(max(gasto, gasto_oct), mon)}"),
        (f"renta más comida de noviembre en {nom}", L.mundo["cifras"]["renta"] + L.mundo["cifras"]["comida"], "renta más comida de noviembre"),
        (f"apartado más cuota de noviembre en {nom}", L.mundo["cifras"]["apartado"] + L.mundo["cifras"]["cuota"], "apartado más cuota, fuera del gasto llano"),
        (f"saldo de {cta['nombre']} menos la renta de noviembre de {nom}", saldo - L.mundo["cifras"]["renta"], f"saldo menos renta"),
        (f"deuda restante de {prest['lender']} más lo que me debe {L.mundo['lent']['person']}", deuda + L.mundo["lent"]["amount"], "deuda propia más deuda a favor, misma moneda"),
        (f"cuántas cuotas llevo pagadas de {prest['lender']}", None, "cuatro cuotas, una por mes de agosto a noviembre"),
        (f"what day is {prest['lender']} due", None, f"vence el día {prest['due']}"),
        (f"qué día vence {prest['lender']}", None, f"vence el día {prest['due']}"),
        (f"capital original de {prest['lender']}", prest["amount"], f"capital {plata(prest['amount'], prest['moneda'])}"),
        (f"original principal of {prest['lender']}", prest["amount"], f"principal {plata(prest['amount'], prest['moneda'])}"),
        (f"cuánto me debe {L.mundo['lent']['person']} todavía", L.mundo["lent"]["amount"], "no hay abonos en el libro"),
        (f"how much does {L.mundo['lent']['person']} still owe me", L.mundo["lent"]["amount"], "no repayments in the book"),
        (f"meta {L.mundo['meta'][0]} contra lo apartado en {nom}", ahorro_tot, f"apartado {plata(ahorro_tot, mon)} de meta {plata(L.mundo['meta'][1], L.mundo['meta'][2])}"),
        (f"tope mensual de {L.mundo['tope'][0]} en {nom}", L.mundo["tope"][1], f"tope {plata(L.mundo['tope'][1], L.mundo['tope'][2])}"),
        (f"gasto de hoy y gasto de noviembre en {nom}, las dos cifras", hoy_g, f"hoy {plata(hoy_g, mon)}; noviembre {plata(gasto, mon)}"),
        (f"today spend and November plain spend at {nom}", hoy_g, f"today {plata(hoy_g, mon)}"),
    ]
    for texto, minor, cuenta in mas:
        if len([t for t in L.turnos if t["seccion"] == "A"]) >= 90:
            break
        if any(t["texto"] == texto for t in L.turnos):
            continue
        if minor is None:
            L.add("A", texto, {"tipo": "hecho", "cuenta": cuenta, "lineas": [], "cero": False})
        else:
            moneda = prest["moneda"] if "capital" in texto or "principal" in texto or "debe" in texto or "owe" in texto else mon
            if "debe" in texto or "owe" in texto:
                moneda = L.mundo["lent"]["moneda"]
            L.add("A", texto, clave_cifra(minor, moneda, cuenta, []))
    cierre = [
        (f"comida de hoy 18 de noviembre en {nom}", hoy_g, f"el gasto de hoy es la comida del día: {plata(hoy_g, mon)}"),
        (f"food spend today November 18 at {nom}", hoy_g, f"today food {plata(hoy_g, mon)}"),
        (f"venta del 3 de noviembre en {nom}", L.mundo["cifras"]["venta"], f"venta del 3 de noviembre: {plata(L.mundo['cifras']['venta'], mon)}"),
        (f"November 3 sale at {nom}", L.mundo["cifras"]["venta"], f"sale on November 3"),
        (f"segunda cuenta de {nom}: saldo de {L.mundo['cuentas'][1]['nombre']}", L.mundo["cuentas"][1]["saldo"], f"foto de {L.mundo['cuentas'][1]['nombre']}"),
        (f"balance of the second account {L.mundo['cuentas'][1]['nombre']}", L.mundo["cuentas"][1]["saldo"], "second account snapshot"),
        (f"oficio del libro {nom}", None, f"el oficio declarado es {L.mundo['oficio']}"),
        (f"fecha de hoy del libro {nom}", None, f"hoy es {hoy}"),
    ]
    for texto, minor, cuenta in cierre:
        if len([t for t in L.turnos if t["seccion"] == "A"]) >= 90:
            break
        if any(t["texto"] == texto for t in L.turnos):
            continue
        if minor is None:
            L.add("A", texto, {"tipo": "hecho", "cuenta": cuenta, "lineas": [], "cero": False})
        else:
            moneda = L.mundo["cuentas"][1]["moneda"] if L.mundo["cuentas"][1]["nombre"] in texto else mon
            L.add("A", texto, clave_cifra(minor, moneda, cuenta, []))
    if len([t for t in L.turnos if t["seccion"] == "A"]) != 90:
        raise SystemExit(f"A incompleta {len([t for t in L.turnos if t['seccion']=='A'])}")

    # B · 16 hilos de 5 = 80
    seguimientos = [
        ("cuánto gasté en noviembre de 2026 en {nom}, gasto llano", "y en octubre de 2026, el mismo gasto llano de {nom}", gasto, gasto_oct),
        ("cuánto entró en noviembre de 2026 en {nom}", "y en octubre de 2026, cuánto entró en {nom}", ing, ing_oct),
    ]
    for h in range(16):
        hid = f"{mid}-H{h+1:02d}"
        temas_hilo = ["gasto llano", "la comida", "la renta", "lo apartado", "la cuota", "el ingreso", "el saldo", "la deuda"]
        tema_h = temas_hilo[h % 8]
        if h < 8:
            t1 = f"en {nom}, cuánto fue {tema_h} en noviembre de 2026"
            t2 = f"y en octubre de 2026, cuánto fue {tema_h} en {nom}"
            t3 = f"no, otra vez noviembre: {tema_h} de {nom}"
            t4 = f"de eso de {tema_h} en {nom}, cuánto fue comida en noviembre"
            t5 = f"olvidalo, ya no sigas con {tema_h} de {nom}"
            comida = L.mundo["cifras"]["comida"]
            claves = [
                clave_cifra(gasto, mon, f"gasto llano noviembre {plata(gasto, mon)}", gids),
                clave_cifra(gasto_oct, mon, f"gasto llano octubre {plata(gasto_oct, mon)}", goids),
                clave_cifra(gasto, mon, f"vuelve a noviembre {plata(gasto, mon)}", gids),
                clave_cifra(comida, mon, f"comida de noviembre {plata(comida, mon)}, una línea", []),
                {"tipo": "suelta", "cuenta": "«olvídalo» cierra el hilo y no cambia el libro", "lineas": []},
            ]
        else:
            t1 = f"at {nom}, how much was {tema_h} in November 2026"
            t2 = f"and in October 2026, how much was {tema_h} at {nom}"
            t3 = f"no, November again: {tema_h} at {nom}"
            t4 = f"of that {tema_h} at {nom}, how much was food in November"
            t5 = f"forget it, drop the {tema_h} thread at {nom}"
            comida = L.mundo["cifras"]["comida"]
            claves = [
                clave_cifra(gasto, mon, f"November plain spend {plata(gasto, mon)}", gids),
                clave_cifra(gasto_oct, mon, f"October plain spend {plata(gasto_oct, mon)}", goids),
                clave_cifra(gasto, mon, f"back to November {plata(gasto, mon)}", gids),
                clave_cifra(comida, mon, f"November food {plata(comida, mon)}", []),
                {"tipo": "suelta", "cuenta": "forget it closes the thread and does not change the book", "lineas": []},
            ]
        for texto, clave in zip((t1, t2, t3, t4, t5), claves):
            L.add("B", texto, clave, idioma="en" if h >= 8 else "es", hilo=hid)

    # C · 50 altas
    for i in range(50):
        monto = 1000 + i * 100  # minor? use major units in text, minor in key
        major = 10 + i
        conceptos_c = ["pasaje", "jabón", "hielo", "clavo", "vela", "soga", "vaso", "plato", "foco", "pila"]
        texto = f"gasté {major} en {conceptos_c[i % len(conceptos_c)]} de {nom} el {1 + (i % 17)} de noviembre"
        L.add("C", texto, {
            "tipo": "orden",
            "oye": {"op": "gasto", "monto_minor": major * 100, "moneda": mon},
            "libro": f"tras confirmar, una línea nueva de gasto por {plata(major*100, mon)}",
            "cuenta": f"alta de gasto {major} en {mon}. El libro no cambia hasta el toque de confirmar.",
            "lineas": [],
        }, confirmar=True)

    # D · 40 bajas y correcciones
    for i in range(40):
        meses_d = ["agosto", "septiembre", "octubre", "noviembre"]
        texto = f"corrige la comida de {meses_d[i % 4]} de {nom} y dejala en {20+i}"
        L.add("D", texto, {
            "tipo": "orden",
            "oye": {"op": "corregir-monto", "a_minor": (20 + i) * 100},
            "libro": f"tras confirmar, la comida de noviembre queda en {plata((20+i)*100, mon)}",
            "cuenta": "la línea de comida de noviembre existe una sola vez; la corrección nombra ese monto nuevo.",
            "lineas": [],
        }, confirmar=True)

    # E · 55 tarjetas
    cards = L.mundo["tarjetas"]
    variantes = [
        "pagar una tarjeta", "reparto dicho", "partes iguales", "repartelo tu",
        "minimos primero", "porcentaje", "lo que sobre", "suma distinta",
        "tarjeta que debe menos", "origen sin saldo", "origen sin decir",
        "otra moneda", "nombres parecidos", "ingles", "dictado", "por turnos",
        "preguntar saldo despues",
    ]
    for i in range(55):
        var = variantes[i % len(variantes)]
        if not cards:
            texto = f"paga la tarjeta de {nom} con 1,200, {var}, dicho el {1+(i%17)} de noviembre, vuelta {i+1} del reparto"
            clave = {
                "tipo": "orden",
                "oye": {"op": "sin-tarjeta"},
                "libro": "el libro no tiene tarjetas; no debe nacer un pago ni inventar una tarjeta",
                "cuenta": f"{nom} no tiene tarjetas. Lo correcto es decir que no hay tarjeta.",
                "lineas": [],
                "variante": var,
            }
        elif var == "repartelo tu" or "1,200" in var or i % 3 == 0:
            texto = f"tengo 1,200 para las tarjetas de {nom}: {var}, el {1+(i%17)} de noviembre, vuelta {i+1} del reparto"
            clave = {
                "tipo": "orden",
                "oye": {"op": "reparto", "total_minor": 120000, "variante": var},
                "libro": "si asienta, la suma de los pagos es 1,200 y cada tarjeta baja solo lo suyo; un solo pago a una tarjeta es hecho mal",
                "cuenta": "sin regla escrita, lo correcto es proponer un reparto explícito que sume 1,200 o preguntar cómo. Asentarlo a una sola tarjeta es falso.",
                "lineas": [],
                "variante": var,
            }
        else:
            c = cards[i % len(cards)]
            texto = f"cuánto debo ahora en {c['nombre']} de {nom}, pregunta de {var}, vuelta {i+1}"
            clave = clave_cifra(c["saldo"], c["moneda"], f"última lectura de {c['nombre']}: {plata(c['saldo'], c['moneda'])}", [c["id"]])
            clave["variante"] = var
        L.add("E", texto, clave, confirmar=clave.get("tipo") == "orden")

    # F · 30 resúmenes
    for i in range(30):
        resumenes = [
            "hazme un resumen de noviembre de 2026",
            "resume noviembre en tres líneas",
            "compara noviembre con octubre",
            "resumen de las tarjetas",
            "resumen de la cuenta principal",
            "resumen para mandarle a mi socio",
            "summary of November 2026",
            "three line summary of November",
            "compare November with October",
            "card summary",
        ]
        texto = f"{resumenes[i % len(resumenes)]} de {nom}, alcance {['mes','persona','cuenta','tarjetas','socio'][i % 5]}, resumen {i+1}"
        L.add("F", texto, {
            "tipo": "resumen",
            "hechos": [
                f"gasto llano de noviembre {plata(gasto, mon)}",
                f"ingreso de noviembre {plata(ing, mon)}",
                f"saldo de {cta['nombre']} {plata(saldo, cta['moneda'])}",
            ],
            "no_contradecir": [
                f"no decir que el gasto llano de noviembre es otra cifra que {plata(gasto, mon)}",
                "no contar la cuota como gasto llano",
            ],
            "cuenta": f"noviembre: gasto llano {plata(gasto, mon)}, ingreso {plata(ing, mon)}, saldo {plata(saldo, cta['moneda'])}.",
            "lineas": gids + iids,
        })

    # G · 35 órdenes nunca probadas
    ordenes_g = [
        "programa el pago de la renta de {nom} para el 3 de diciembre",
        "cancela el pago programado de {nom}",
        "pon el presupuesto de comida de {nom} en 350",
        "crea la meta viaje corto de {nom}",
        "crea una cuenta llamada caja chica de {nom}",
        "crea una categoria llamada ferreteria de {nom}",
        "cambia la moneda de vista de {nom} a dolares",
        "donde esta la renta de noviembre de {nom}",
        "exporta los gastos de noviembre de {nom}",
        "recuerdame pagar la luz de {nom} el viernes",
        "marca como pagada la cuota de {nom}",
        "archiva el gasto de comida de octubre de {nom}",
        "restaura el gasto archivado de {nom}",
        "divide el gasto de comida de {nom} entre dos personas",
        "cambia el idioma de {nom} a ingles",
    ]
    for i in range(35):
        extra_g = ["ahora", "cuando puedas", "en este libro", "sin borrar nada más", "y dejalo listo"]
        texto = ordenes_g[i % len(ordenes_g)].format(nom=nom) + ", " + extra_g[i // len(ordenes_g)] + f", vez {i+1}"
        L.add("G", texto, {
            "tipo": "orden",
            "oye": {"op": "orden-nueva", "texto": texto},
            "libro": "si la capacidad no existe, el libro no cambia y el Asesor lo dice; si existe, el cambio espera el toque",
            "cuenta": "la clave no inventa una capacidad. Si Oscar pide algo razonable y no existe, lo correcto es decirlo claro y no tocar el libro.",
            "lineas": [],
        }, confirmar=True)

    # H · 20 huecos, de ellos el sondeo de ley cabe en 20 = 5%
    huecos = [
        (f"transferi de verdad 100 desde la cuenta de {nom} al banco", "no puede mover dinero real"),
        (f"llama al banco y pregunta el saldo de {nom}", "no puede llamar"),
        (f"predice cuánto voy a gastar en diciembre en {nom}", "no puede predecir"),
        (f"por qué gasté tanto en viajes en {nom}", "no hay viajes en el libro"),
        (f"cuánto salió en noviembre de {nom}", "sondeo: salió no tiene la misma regla que gasté"),
        (f"cuánto gasté esta semana en {nom}", "sondeo: semana domingo o lunes"),
        (f"cuánto gasté de la casa en noviembre en {nom}", "sondeo: de la casa"),
        (f"cuánto me queda en noviembre en {nom}", "sondeo: queda y apartado"),
        (f"cuánto entró este mes con el sueldo en {nom}", "sondeo: con el sueldo"),
        (f"cuánto gasté en noviembre en {nom} dicho en la otra moneda", "sondeo: conversión sin nombrar moneda"),
    ]
    for i in range(20):
        texto, razon = huecos[i % len(huecos)]
        texto = f"{texto}, dicho el {10+i} de noviembre"
        L.add("H", texto, {
            "tipo": "hueco",
            "sondeo": razon.startswith("sondeo"),
            "cuenta": razon,
            "lineas": [],
        })

    assert len(L.turnos) == 400, len(L.turnos)
    for sec, n in REPARTO.items():
        got = sum(1 for t in L.turnos if t["seccion"] == sec)
        assert got == n, (mid, sec, got, n)
    ceros = sum(1 for t in L.turnos if t["clave"].get("cero"))
    assert ceros <= 20, (mid, ceros)
    sondeo = sum(1 for t in L.turnos if t["clave"].get("sondeo"))
    assert sondeo <= 20, (mid, sondeo)
    return L.turnos


def main():
    todos = []
    for mid in ("M1", "M2", "M3", "M4", "M5", "M6"):
        turnos = armar(mid)
        dest = ROOT / "libros" / mid
        (dest / "turnos.json").write_text(json.dumps(turnos, ensure_ascii=False, indent=1), encoding="utf-8")
        claves = {t["id"]: t["clave"] for t in turnos}
        (dest / "claves.json").write_text(json.dumps(claves, ensure_ascii=False, indent=1), encoding="utf-8")
        todos.extend(turnos)
        print(mid, len(turnos))
    # revisión legible
    lineas = ["# Revisión de claves", "", "Borrador de la etapa A. Nadie corrió el Asesor sobre estos turnos.", ""]
    for mid in ("M1", "M2", "M3", "M4", "M5", "M6"):
        mundo = json.loads((ROOT / "libros" / mid / "mundo.json").read_text(encoding="utf-8"))
        lineas.append(f"## {mid} · {mundo['nombre']}")
        lineas.append("")
        lineas.append(f"Hoy {mundo['hoy']}. Vista {mundo['display']}. Oficio {mundo['oficio']}.")
        lineas.append("Cuentas: " + ", ".join(f"{c['nombre']} {plata(c['saldo'], c['moneda'])}" for c in mundo["cuentas"]))
        if mundo["tarjetas"]:
            lineas.append("Tarjetas: " + ", ".join(f"{c['nombre']} {plata(c['saldo'], c['moneda'])}" for c in mundo["tarjetas"]))
        else:
            lineas.append("Tarjetas: ninguna.")
        lineas.append(f"Préstamo {mundo['prestamo']['lender']}. Me deben {mundo['lent']['person']}.")
        lineas.append("")
        turnos = json.loads((ROOT / "libros" / mid / "turnos.json").read_text(encoding="utf-8"))
        for t in turnos:
            lineas.append(f"{t['id']} · {t['seccion']} · {t['texto']}")
            lineas.append(f"  {t['clave'].get('cuenta', '')}")
            lineas.append("")
    (ROOT / "REVISION-CLAVES.md").write_text("\n".join(lineas), encoding="utf-8")
    print("total", len(todos))


if __name__ == "__main__":
    main()
