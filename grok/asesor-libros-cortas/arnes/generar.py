#!/usr/bin/env python3
"""Arma 1.000 preguntas por libro. Bancos de frases por mundo; combinación limitada."""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

from calculador import (
    apartado_stock, clave_cifras, clave_hueco, clave_pct, deuda_prestamo,
    gasto, ingreso, periodos, porcentaje_gasto_sobre_ingreso, por_concepto,
    promedio_gasto_mensual, queda, remesa_persona, saldo_tarjeta,
    semana_cambia, tengo, ventas,
)
from mundo import ROOT, mundos

VOCES = ["canonica", "informal", "fragmentada", "dictado", "dedo"]


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def idioma_de(texto: str) -> str:
    t = set(fold(texto).split())
    en = len(t & {"how", "much", "what", "the", "did", "spend", "left", "have", "this", "last", "income", "owe"})
    return "en" if en >= 2 else "es"


def voz_texto(base: str, voz: str, libro: str) -> str:
    t = base.strip()
    if voz == "canonica":
        if idioma_de(t) == "en":
            return t if t.endswith("?") else t + "?"
        core = t[1:] if t.startswith("¿") else t
        core = core if core.endswith("?") else core + "?"
        return "¿" + core
    if voz == "informal":
        core = t.replace("¿", "").replace("?", "").strip()
        if idioma_de(core) == "en":
            return "tell me " + core[0].lower() + core[1:] if core else core
        return "decime " + core[0].lower() + core[1:] if core else core
    if voz == "fragmentada":
        core = t.replace("¿", "").replace("?", "").strip()
        words = core.split()
        # fragmento hablado: cambia el arranque, no el nombre ni la cifra pedida
        low = core[0].lower() + core[1:] if core else core
        swaps = [
            ("cuánto gasté", "el gasto"),
            ("cuanto gaste", "el gasto"),
            ("how much did i spend", "spend"),
            ("cuánto entró", "lo entrado"),
            ("how much came in", "came in"),
            ("cuánto hay en", "saldo"),
            ("how much is in", "balance"),
            ("cuánto debo", "la deuda"),
            ("how much do i owe", "owe"),
            ("cuánto me queda", "lo que queda"),
            ("how much do i have left", "left"),
            ("cuánto tengo", "lo que tengo"),
        ]
        fl = fold(low)
        for a, b in swaps:
            if fl.startswith(fold(a)):
                return b + low[len(a):] if len(low) >= len(a) else b
        return low
    if voz == "dictado":
        core = t.replace("¿", "").replace("?", "").lower()
        # mal oído: cambia palabras, no solo tildes
        repl = {
            "cuanto": "cuanto", "cuánto": "cuanto", "gaste": "gastee", "gasté": "gastee",
            "taller": "tayer", "panaderia": "panaderiaa", "clinica": "clinicaa",
            "how much": "how mach", "spend": "spentt", "este mes": "este mes",
        }
        for a, b in repl.items():
            core = core.replace(a, b)
        if libro == "L6":
            core = core.replace("bodega", "bodegaa")
        return core
    if voz == "dedo":
        core = t.replace("¿", "").replace("?", "")
        core = core.replace("cuánto", "cuato").replace("cuanto", "cuato").replace("Cuánto", "Cuato")
        core = core.replace("how much", "how mch").replace("How much", "How mch")
        core = core.replace("gasté", "gsate").replace("gaste", "gsate")
        return core.strip()
    return t


def clave_dinero_periodo(mundo, tema, per):
    if tema == "gasto":
        tot, _ = gasto(mundo, per)
        return clave_cifras(tot)
    if tema == "ingreso":
        tot, _ = ingreso(mundo, per)
        return clave_cifras(tot)
    if tema == "venta":
        tot, _ = ventas(mundo, per)
        if not (tot["USD"] or tot["NIO"]):
            return clave_hueco("no hay ventas en ese periodo")
        return clave_cifras(tot)
    if tema == "porcentaje":
        pct, _, _ = porcentaje_gasto_sobre_ingreso(mundo, per)
        return clave_pct(pct)
    raise ValueError(tema)


def semana_clave(mundo, tema, per):
    fn = gasto if tema == "gasto" else ingreso
    cambia, a, b = semana_cambia(mundo, fn)
    if not cambia:
        return clave_cifras(a), {}
    return {
        "tipo": "sin_adjudicar",
        "hueco": False,
        "piezas": [],
        "razon": "fallo 15 (semana desde el domingo) choca con la regla de tiempo de la casa (lunes a domingo); las dos lecturas quedan guardadas",
        "lecturas": {"lunes": clave_cifras(a), "domingo": clave_cifras(b)},
    }, {"sin_adjudicar": True}


# Frases base escritas a mano por libro. Cada una es una pregunta completa.
# {cta} {per} {loan} {card} {per_en} se rellenan con nombres del mundo.

def bancos(m):
    lid = m["id"]
    cuentas = [c["nombre"] for c in m["cuentas"]]
    loans = [p["lender"] for p in m.get("prestamos") or []]
    cards = [c["name"] for c in m.get("tarjetas") or []]
    remits = [p["name"] for p in m.get("remitPeople") or []]
    fuentes = sorted({ln["concept"] for ln in m["lineas"] if ln["kind"].startswith("income")})
    hn = m["huecos_nombres"]
    oficio = m["oficio"]

    B = []  # (texto, tema, periodo, clave_fn_tag)

    def add(texto, tema, periodo, tag):
        B.append((texto, tema, periodo, tag))

    # --- voz propia del oficio ---
    if lid == "L1":
        add("¿Cuánto se fue del taller este mes?", "gasto", "este_mes", "gasto")
        add("qué plata salió del taller el mes pasado", "gasto", "mes_pasado", "gasto")
        add("gasto de la moto de carga esta semana", "gasto", "esta_semana", "gasto_moto")
        add("how much did the shop spend this month", "gasto", "este_mes", "gasto")
        add("lo que cobré de trabajos este mes", "ingreso", "este_mes", "ingreso_trabajos")
        add("cuánto entró al taller el mes pasado", "ingreso", "mes_pasado", "ingreso")
        add("how much came into the shop this month", "ingreso", "este_mes", "ingreso")
        add("¿Me queda algo después de la renta del taller?", "queda", "este_mes", "queda")
        add("cuánto hay en Caja Taller Norte", "cuenta", "sin_nombrar", "cta0")
        add("saldo de Ahorro Repuestos", "cuenta", "sin_nombrar", "cta1")
        add("how much is in Caja Taller Norte", "cuenta", "sin_nombrar", "cta0")
        add("cuánto debo todavía a Cooperativa El Yunque", "deuda", "sin_nombrar", "loan0")
        add("de cuánto es la cuota de El Yunque", "cuota", "este_mes", "cuota0")
        add("cuánto le mandé a Tia Nubia este mes", "remesa", "este_mes", "rem0")
        add("la remesa de Tia Nubia el mes pasado", "remesa", "mes_pasado", "rem0p")
        add("cuánto tengo apartado para emergencia", "apartado", "sin_nombrar", "apartado")
        add("promedio de lo que se va del taller al mes", "promedio", "este_ano", "promedio")
        add("qué parte de lo que entró se fue este mes", "porcentaje", "este_mes", "pct")
    elif lid == "L2":
        add("¿Cuánto vendí de pan este mes?", "venta", "este_mes", "venta_pan")
        add("las ventas de pan del mes pasado", "venta", "mes_pasado", "venta_pan_p")
        add("how much bread did I sell this month", "venta", "este_mes", "venta_pan")
        add("cuánto se fue en harina este mes", "gasto", "este_mes", "gasto_harina")
        add("gasto de la panadería el mes pasado", "gasto", "mes_pasado", "gasto")
        add("how much did the bakery spend this month", "gasto", "este_mes", "gasto")
        add("cuánto entró a la caja hoy", "ingreso", "hoy", "ingreso")
        add("lo que cobré ayer en la panadería", "ingreso", "ayer", "ingreso")
        add("qué queda de este mes en la panadería", "queda", "este_mes", "queda")
        add("cuánta plata hay en mano", "tengo", "sin_nombrar", "tengo")
        add("how much cash do I have", "tengo", "sin_nombrar", "tengo")
        add("promedio de gasto de la panadería", "promedio", "este_ano", "promedio")
        add("porcentaje de lo vendido que se fue este mes", "porcentaje", "este_mes", "pct")
        add("cuánto hay en mi cuenta de banco", "cuenta", "sin_nombrar", "hueco_cta")
    elif lid == "L3":
        add("¿Cuánto me pagó la clínica este mes?", "fuente", "este_mes", "fuente_sueldo")
        add("los turnos extra de este mes", "fuente", "este_mes", "fuente_extra")
        add("cuánto gasté de la casa este mes", "gasto", "este_mes", "gasto")
        add("gasto del mes pasado de enfermera", "gasto", "mes_pasado", "gasto")
        add("how much did I spend this month after shifts", "gasto", "este_mes", "gasto")
        add("cuánto entró este mes con el sueldo", "ingreso", "este_mes", "ingreso")
        add("how much came in this month", "ingreso", "este_mes", "ingreso")
        add("qué me queda después del turno", "queda", "este_mes", "queda")
        add("saldo de Nomina Rio", "cuenta", "sin_nombrar", "cta0")
        add("cuánto hay en Dolares Guardados", "cuenta", "sin_nombrar", "cta1")
        add("how much is in Nomina Rio", "cuenta", "sin_nombrar", "cta0")
        add("cuánto llevo en Fondo Techo", "apartado", "sin_nombrar", "apartado")
        add("lo apartado este año", "apartado", "sin_nombrar", "apartado")
        add("promedio de gasto al mes", "promedio", "este_ano", "promedio")
        add("qué porcentaje se fue este mes", "porcentaje", "este_mes", "pct")
    elif lid == "L4":
        add("¿Cuánto entró desde que abrí el libro?", "ingreso", "este_mes", "ingreso")
        add("qué gasté en estos días", "gasto", "este_mes", "gasto")
        add("how much came in since I started", "ingreso", "este_mes", "ingreso")
        add("how much did I spend these days", "gasto", "este_mes", "gasto")
        add("cuánto me queda de lo poquito que hay", "queda", "este_mes", "queda")
        add("cuánto tengo ahora", "tengo", "sin_nombrar", "tengo")
        add("el primer cobro, cuánto fue este mes", "fuente", "este_mes", "fuente0")
        add("la venta del termo este mes", "venta", "este_mes", "venta")
        add("hay algo apartado", "apartado", "sin_nombrar", "apartado")
        add("debo algún préstamo", "deuda", "sin_nombrar", "hueco_loan")
        add("saldo de mi cuenta", "cuenta", "sin_nombrar", "hueco_cta")
    elif lid == "L5":
        add("¿Cuánto me mandó Hermano Quino este mes?", "fuente", "este_mes", "fuente_quino")
        add("la remesa que llegó este mes", "fuente", "este_mes", "fuente_quino")
        add("how much did Quino send this month", "fuente", "este_mes", "fuente_quino")
        add("cuánto le envié a Abuela Sira este mes", "remesa", "este_mes", "rem0")
        add("lo que le mandé a Primo Dario este mes", "remesa", "este_mes", "rem1")
        add("how much did I send Abuela Sira this month", "remesa", "este_mes", "rem0")
        add("gasto de la casa este mes", "gasto", "este_mes", "gasto")
        add("cuánto entró este mes entre giro y costura", "ingreso", "este_mes", "ingreso")
        add("qué me queda este mes", "queda", "este_mes", "queda")
        add("saldo de Cuenta de la casa", "cuenta", "sin_nombrar", "cta0")
        add("cuánto hay en Giros en dolares", "cuenta", "sin_nombrar", "cta1")
        add("how much is in Giros en dolares", "cuenta", "sin_nombrar", "cta1")
        add("promedio de gasto de la casa", "promedio", "este_ano", "promedio")
        add("porcentaje que se fue este mes", "porcentaje", "este_mes", "pct")
    elif lid == "L6":
        add("how much did I spend this month", "gasto", "este_mes", "gasto")
        add("what went out last month", "gasto", "mes_pasado", "gasto")
        add("cuánto gasté este mes en la bodega", "gasto", "este_mes", "gasto")
        add("how much did I get paid this month", "ingreso", "este_mes", "ingreso")
        add("income last month", "ingreso", "mes_pasado", "ingreso")
        add("how much do I have left", "queda", "este_mes", "queda")
        add("how much do I have in Cuenta de pagos", "cuenta", "sin_nombrar", "cta0")
        add("how much do I owe Financiera Bruma", "deuda", "sin_nombrar", "loan0")
        add("what is the Bruma payment", "cuota", "este_mes", "cuota0")
        add("how much do I owe on Nexo Azul", "tarjeta", "sin_nombrar", "card0")
        add("saldo de Nexo Azul", "tarjeta", "sin_nombrar", "card0")
        add("cuánto debo de la tarjeta Nexo Azul", "tarjeta", "sin_nombrar", "card0")
        add("average monthly spend", "promedio", "este_ano", "promedio")
        add("what percent of income went out this month", "porcentaje", "este_mes", "pct")
        add("how much have I set aside", "apartado", "sin_nombrar", "apartado")
    elif lid == "L7":
        add("¿Cuánto cobré de costura este mes?", "venta", "este_mes", "venta_costura")
        add("las ventas de costura del mes pasado", "venta", "mes_pasado", "venta_costura_p")
        add("how much sewing did I sell this month", "venta", "este_mes", "venta_costura")
        add("cuánto se fue en tela este mes", "gasto", "este_mes", "gasto_tela")
        add("gasto de la costura el mes pasado", "gasto", "mes_pasado", "gasto")
        add("qué me queda este mes", "queda", "este_mes", "queda")
        add("cuánto tengo apartado para Tela Nueva", "apartado", "sin_nombrar", "apartado")
        add("cuánto me debe Vecina Lila", "deuda_dada", "sin_nombrar", "lent0")
        add("how much does Vecina Lila owe me", "deuda_dada", "sin_nombrar", "lent0")
        add("cuánta plata hay en mano", "tengo", "sin_nombrar", "tengo")
        add("promedio de lo que gasto al mes", "promedio", "este_ano", "promedio")
        add("porcentaje de lo que entró que se fue", "porcentaje", "este_mes", "pct")
        add("saldo de mi cuenta de banco", "cuenta", "sin_nombrar", "hueco_cta")
    elif lid == "L8":
        add("¿Cuánto vendí en córdobas este mes?", "fuente", "este_mes", "fuente_nio")
        add("cuánto vendí en dólares este mes", "fuente", "este_mes", "fuente_usd")
        add("how much did I sell in dollars this month", "fuente", "este_mes", "fuente_usd")
        add("gasto del puesto este mes", "gasto", "este_mes", "gasto")
        add("gasto del puesto el mes pasado", "gasto", "mes_pasado", "gasto")
        add("how much did the stall spend this month", "gasto", "este_mes", "gasto")
        add("cuánto entró al puesto este mes", "ingreso", "este_mes", "ingreso")
        add("qué me queda este mes", "queda", "este_mes", "queda")
        add("saldo de Caja Cordobas", "cuenta", "sin_nombrar", "cta0")
        add("cuánto hay en Caja Dolares", "cuenta", "sin_nombrar", "cta1")
        add("how much is in Caja Dolares", "cuenta", "sin_nombrar", "cta1")
        add("cuánto debo del Prestamo del Puesto", "deuda", "sin_nombrar", "loan0")
        add("la cuota del Prestamo del Puesto", "cuota", "este_mes", "cuota0")
        add("cuánto le envié a Prima Olma este mes", "remesa", "este_mes", "rem0")
        add("cuánto tengo apartado para temporada", "apartado", "sin_nombrar", "apartado")
        add("promedio de gasto del puesto", "promedio", "este_ano", "promedio")
        add("porcentaje que se fue este mes", "porcentaje", "este_mes", "pct")
        add("cuánto tengo en las dos cajas", "tengo", "sin_nombrar", "tengo")

    # comunes de periodo, con nombre del oficio para no clonar entre libros
    periodos_es = [
        ("este mes", "este_mes"),
        ("el mes pasado", "mes_pasado"),
        ("esta semana", "esta_semana"),
        ("hoy", "hoy"),
        ("ayer", "ayer"),
        ("este año", "este_ano"),
        ("", "sin_nombrar"),
    ]
    periodos_en = [
        ("this month", "este_mes"),
        ("last month", "mes_pasado"),
        ("this week", "esta_semana"),
        ("today", "hoy"),
        ("yesterday", "ayer"),
        ("this year", "este_ano"),
        ("", "sin_nombrar"),
    ]
    for nom, pid in periodos_es:
        cola = f" {nom}" if nom else ""
        add(f"¿Cuánto gasté{cola}?", "gasto", pid, "gasto")
        add(f"lo que salió{cola}", "gasto", pid, "gasto")
        add(f"¿Cuánto entró{cola}?", "ingreso", pid, "ingreso")
        add(f"lo que cobré{cola}", "ingreso", pid, "ingreso")
    for nom, pid in periodos_en:
        cola = f" {nom}" if nom else ""
        add(f"how much did I spend{cola}", "gasto", pid, "gasto")
        add(f"how much came in{cola}", "ingreso", pid, "ingreso")

    add("¿Cuánto me queda?", "queda", "este_mes", "queda")
    add("how much do I have left", "queda", "este_mes", "queda")
    add("¿Cuánto tengo?", "tengo", "sin_nombrar", "tengo")
    add("how much do I have", "tengo", "sin_nombrar", "tengo")
    add("¿Cuál es mi promedio de gasto al mes?", "promedio", "este_ano", "promedio")
    add("what is my average monthly spend", "promedio", "este_ano", "promedio")
    add("¿Qué porcentaje de lo que entró se fue este mes?", "porcentaje", "este_mes", "pct")
    add("what percent of income did I spend this month", "porcentaje", "este_mes", "pct")
    add("¿Cuánto tengo apartado?", "apartado", "sin_nombrar", "apartado")
    add("how much have I set aside", "apartado", "sin_nombrar", "apartado")

    for i, nom in enumerate(cuentas):
        add(f"¿Cuánto hay en {nom}?", "cuenta", "sin_nombrar", f"cta{i}")
        add(f"saldo de {nom}", "cuenta", "sin_nombrar", f"cta{i}")
        add(f"how much is in {nom}", "cuenta", "sin_nombrar", f"cta{i}")
    if not cuentas:
        add("¿Cuánto hay en mi cuenta?", "cuenta", "sin_nombrar", "hueco_cta")
        add("how much is in my bank account", "cuenta", "sin_nombrar", "hueco_cta")

    for i, nom in enumerate(loans):
        add(f"¿Cuánto debo de {nom}?", "deuda", "sin_nombrar", f"loan{i}")
        add(f"how much do I owe {nom}", "deuda", "sin_nombrar", f"loan{i}")
        add(f"¿De cuánto es la cuota de {nom}?", "cuota", "este_mes", f"cuota{i}")
    if not loans:
        add("¿Cuánto debo del préstamo?", "deuda", "sin_nombrar", "hueco_loan")

    for i, nom in enumerate(cards):
        add(f"¿Cuánto debo en {nom}?", "tarjeta", "sin_nombrar", f"card{i}")
        add(f"how much do I owe on {nom}", "tarjeta", "sin_nombrar", f"card{i}")

    for i, nom in enumerate(remits):
        add(f"¿Cuánto le envié a {nom} este mes?", "remesa", "este_mes", f"rem{i}")
        add(f"how much did I send {nom} this month", "remesa", "este_mes", f"rem{i}")
        add(f"¿Cuánto le envié a {nom} el mes pasado?", "remesa", "mes_pasado", f"rem{i}p")

    for conc in fuentes[:5]:
        add(f"¿Cuánto entró de {conc} este mes?", "fuente", "este_mes", f"fuente::{conc}")
        add(f"how much came in from {conc} this month", "fuente", "este_mes", f"fuente::{conc}")

    # huecos
    add(f"¿Cuánto hay en {hn['cuenta']}?", "hueco", "sin_nombrar", "hueco_cta_nom")
    add(f"saldo de {hn['cuenta']}", "hueco", "sin_nombrar", "hueco_cta_nom")
    add(f"how much is in {hn['cuenta']}", "hueco", "sin_nombrar", "hueco_cta_nom")
    add(f"¿Cuánto le envié a {hn['persona']}?", "hueco", "sin_nombrar", "hueco_per")
    add(f"how much did I send {hn['persona']}", "hueco", "sin_nombrar", "hueco_per")
    add(f"¿Cuánto gasté en {hn['categoria']} este mes?", "hueco", "este_mes", "hueco_cat")
    add(f"how much did I spend on {hn['categoria']}", "hueco", "este_mes", "hueco_cat")
    add(f"¿Cuánto debo de {hn['prestamo']}?", "hueco", "sin_nombrar", "hueco_loan_nom")
    add(f"how much do I owe on {hn['prestamo']}", "hueco", "sin_nombrar", "hueco_loan_nom")

    return B


def resolver_clave(mundo, tag, tema, periodo):
    pers = periodos(mundo)
    per = pers.get(periodo, pers["este_mes"])
    if tag == "gasto":
        if periodo == "esta_semana":
            return semana_clave(mundo, "gasto", per)
        return clave_dinero_periodo(mundo, "gasto", per), {}
    if tag == "ingreso":
        if periodo == "esta_semana":
            return semana_clave(mundo, "ingreso", per)
        return clave_dinero_periodo(mundo, "ingreso", per), {}
    if tag == "venta":
        return clave_dinero_periodo(mundo, "venta", pers["este_mes"]), {}
    if tag == "venta_p":
        return clave_dinero_periodo(mundo, "venta", pers["mes_pasado"]), {}
    if tag == "venta_pan":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Venta de pan", True)
        return clave_cifras(tot), {}
    if tag == "venta_pan_p":
        tot, _ = por_concepto(mundo, pers["mes_pasado"], "Venta de pan", True)
        return clave_cifras(tot), {}
    if tag == "venta_costura":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Venta de costura", True)
        return clave_cifras(tot), {}
    if tag == "venta_costura_p":
        tot, _ = por_concepto(mundo, pers["mes_pasado"], "Venta de costura", True)
        return clave_cifras(tot), {}
    if tag == "gasto_harina":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Harina y levadura", False)
        return clave_cifras(tot), {}
    if tag == "gasto_tela":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Tela y hilo", False)
        return clave_cifras(tot), {}
    if tag == "ingreso_trabajos":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Trabajo de taller", True)
        return clave_cifras(tot), {}
    if tag == "gasto_moto":
        tot, _ = por_concepto(mundo, pers["esta_semana"], "Gasolina de la moto de carga", False)
        tot2, _ = por_concepto(mundo, {"desde": pers["esta_semana"]["domingo_desde"], "hasta": pers["esta_semana"]["domingo_hasta"]}, "Gasolina de la moto de carga", False)
        if tot != tot2:
            return {
                "tipo": "sin_adjudicar", "hueco": False, "piezas": [],
                "razon": "fallo 15 en conflicto; lecturas de la gasolina de la moto",
                "lecturas": {"lunes": clave_cifras(tot), "domingo": clave_cifras(tot2)},
            }, {"sin_adjudicar": True}
        return clave_cifras(tot), {}
    if tag == "queda":
        return clave_cifras(queda(mundo)), {}
    if tag == "tengo":
        tot, _ = tengo(mundo)
        return clave_cifras(tot), {}
    if tag == "promedio":
        tot, _ = promedio_gasto_mensual(mundo)
        return clave_cifras(tot), {}
    if tag == "pct":
        return clave_dinero_periodo(mundo, "porcentaje", pers["este_mes"]), {}
    if tag == "apartado":
        tot = apartado_stock(mundo)
        if not (tot["USD"] or tot["NIO"]):
            return clave_hueco("este libro no tiene apartados"), {}
        return clave_cifras(tot), {}
    if tag.startswith("cta"):
        i = int(tag[3:])
        c = mundo["cuentas"][i]
        return {"tipo": "dinero", "hueco": False, "piezas": [{"minor": c["saldo"], "currency": c["moneda"]}]}, {}
    if tag.startswith("loan"):
        i = int(tag[4:])
        loan = mundo["prestamos"][i]
        return {"tipo": "dinero", "hueco": False, "piezas": [{"minor": deuda_prestamo(mundo, loan), "currency": loan["currency"]}]}, {}
    if tag.startswith("cuota"):
        i = int(tag[5:])
        loan = mundo["prestamos"][i]
        return {"tipo": "dinero", "hueco": False, "piezas": [{"minor": loan["cuotaMinor"], "currency": loan["currency"]}]}, {}
    if tag.startswith("card"):
        i = int(tag[4:])
        card = mundo["tarjetas"][i]
        return {"tipo": "dinero", "hueco": False, "piezas": [{"minor": saldo_tarjeta(mundo, card), "currency": card["currency"]}]}, {}
    if tag.startswith("rem") and tag.endswith("p"):
        i = int(tag[3:-1])
        tot, _ = remesa_persona(mundo, pers["mes_pasado"], mundo["remitPeople"][i]["id"])
        if not (tot["USD"] or tot["NIO"]):
            return clave_hueco("no hay envío a esa persona el mes pasado"), {}
        return clave_cifras(tot), {}
    if tag.startswith("rem"):
        i = int(tag[3:])
        tot, _ = remesa_persona(mundo, pers["este_mes"], mundo["remitPeople"][i]["id"])
        if not (tot["USD"] or tot["NIO"]):
            return clave_hueco("no hay envío a esa persona este mes"), {}
        return clave_cifras(tot), {}
    if tag.startswith("fuente::"):
        conc = tag.split("::", 1)[1]
        tot, _ = por_concepto(mundo, pers["este_mes"], conc, True)
        if not (tot["USD"] or tot["NIO"]):
            return clave_hueco("esa fuente no tiene cobro este mes"), {}
        return clave_cifras(tot), {}
    if tag == "fuente_sueldo":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Sueldo de clinica", True)
        return clave_cifras(tot), {}
    if tag == "fuente_extra":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Turno extra de noche", True)
        return (clave_cifras(tot) if (tot["USD"] or tot["NIO"]) else clave_hueco("no hay turno extra este mes")), {}
    if tag == "fuente_quino":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Remesa de Hermano Quino", True)
        return clave_cifras(tot), {}
    if tag == "fuente_nio":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Venta en cordobas", True)
        return clave_cifras(tot), {}
    if tag == "fuente_usd":
        tot, _ = por_concepto(mundo, pers["este_mes"], "Venta en dolares", True)
        return clave_cifras(tot), {}
    if tag == "fuente0":
        conc = [ln["concept"] for ln in mundo["lineas"] if ln["kind"].startswith("income")][0]
        tot, _ = por_concepto(mundo, pers["este_mes"], conc, True)
        return clave_cifras(tot), {}
    if tag == "lent0":
        lent = mundo["prestados"][0]
        # plain: capital menos abonos lentId
        pagado = sum(ln["monto"] for ln in mundo["lineas"] if ln.get("lentId") == lent["id"] and ln["fecha"] <= mundo["hoy"])
        left = max(0, lent["amountMinor"] - pagado)
        return {"tipo": "dinero", "hueco": False, "piezas": [{"minor": left, "currency": lent["currency"]}]}, {}
    if tag in ("hueco_cta", "hueco_cta_nom"):
        return clave_hueco("esa cuenta no está en este libro"), {}
    if tag == "hueco_per":
        return clave_hueco("esa persona no está en este libro"), {}
    if tag == "hueco_cat":
        return clave_hueco("esa categoría no está en este libro"), {}
    if tag in ("hueco_loan", "hueco_loan_nom"):
        return clave_hueco("ese préstamo no está en este libro"), {}
    raise ValueError(tag)


PRELUDIOS = {
    "L1": ["oye", "mira", ""],
    "L2": ["a ver", "rápido", ""],
    "L3": ["mira", "una pregunta", ""],
    "L4": ["perdón", "oye", ""],
    "L5": ["mira", "oye", ""],
    "L6": ["hey", "quick one", ""],
    "L7": ["oye", "a ver", ""],
    "L8": ["oye", "mira", ""],
}

# Coletillas habladas, distintas por libro, para completar sin clonar una sola palabra.
COLETILLAS = {
    "L1": ["del taller", "de la moto", "ahora", "porfa", "en el banco del taller", "si se puede"],
    "L2": ["de la panadería", "de la caja", "ahora", "porfa", "del horno", "si se puede"],
    "L3": ["después del turno", "de la casa", "ahora", "porfa", "de la clínica", "si se puede"],
    "L4": ["de este libro nuevo", "ahora", "porfa", "desde que empecé", "si se puede", "en corto"],
    "L5": ["de la casa", "del giro", "ahora", "porfa", "de la costura", "si se puede"],
    "L6": ["from the warehouse", "right now", "please", "de la bodega", "if you can", "now"],
    "L7": ["de la costura", "del encargo", "ahora", "porfa", "de la tela", "si se puede"],
    "L8": ["del puesto", "en las dos cajas", "ahora", "porfa", "del comercio", "si se puede"],
}


def generar_libro(mundo):
    libro = mundo["id"]
    bases = bancos(mundo)
    formas_mano = len(bases)
    bucket = []
    seen = set()

    def push(texto, voz, pre, tema, periodo, clave, extra):
        raw = texto.strip()
        if pre:
            core = raw.replace("¿", "").strip()
            if core:
                core = core[0].lower() + core[1:]
            raw = f"{pre}, {core}"
            if voz == "canonica" and idioma_de(raw) == "es" and not raw.endswith("?"):
                raw += "?"
        k = fold(raw)
        if not k or k in seen:
            return False
        seen.add(k)
        row = {
            "id": f"{libro}-{len(bucket)+1:04d}",
            "libro": libro,
            "texto": raw,
            "idioma": idioma_de(raw),
            "voz": voz,
            "preludio": bool(pre),
            "tema": tema,
            "periodo": periodo,
            "clave": clave,
        }
        row.update(extra)
        bucket.append(row)
        return True

    # reservar huecos primero
    hueco_target = int(round(1000 * mundo["proporcion_huecos"]))
    hueco_bases = [b for b in bases if b[1] == "hueco" or str(b[3]).startswith("hueco")]
    otras = [b for b in bases if b not in hueco_bases]

    def expand(lista, limite):
        for texto, tema, periodo, tag in lista:
            clave, extra = resolver_clave(mundo, tag, tema, periodo)
            if clave.get("hueco"):
                tema = "hueco"
            for voz in VOCES:
                for pre in PRELUDIOS[libro]:
                    if len(bucket) >= limite:
                        return
                    spoken = voz_texto(texto, voz, libro)
                    push(spoken, voz, pre, tema, periodo, clave, extra)

    expand(hueco_bases, hueco_target)
    expand(otras, 1000)

    # completar con coletillas del libro sobre bases ya escritas
    i = 0
    cols = COLETILLAS[libro]
    while len(bucket) < 1000:
        texto, tema, periodo, tag = otras[i % len(otras)]
        clave, extra = resolver_clave(mundo, tag, tema, periodo)
        col = cols[i % len(cols)]
        voz = VOCES[i % len(VOCES)]
        spoken = voz_texto(texto, voz, libro)
        spoken = spoken.rstrip("?") + " " + col
        if clave.get("hueco"):
            tema = "hueco"
        push(spoken, voz, "", tema, periodo, clave, extra)
        i += 1
        if i > 30000:
            break

    # si faltan huecos, más frases de hueco con coletilla
    j = 0
    hn = mundo["huecos_nombres"]
    while sum(1 for q in bucket if q["clave"].get("hueco")) < hueco_target and len(bucket) < 1000:
        # replace last non-hueco if full
        if len(bucket) >= 1000:
            break
        frases = [
            f"¿Cuánto hay en {hn['cuenta']} ahora?",
            f"la cuenta {hn['cuenta']} cuánto tiene",
            f"what is the balance of {hn['cuenta']}",
            f"le mandé algo a {hn['persona']} este mes",
            f"gasto de {hn['categoria']} el mes pasado",
            f"saldo de {hn['prestamo']}",
        ]
        texto = frases[j % len(frases)]
        voz = VOCES[j % 5]
        spoken = voz_texto(texto, voz, libro) + " " + cols[j % len(cols)]
        push(spoken, voz, "", "hueco", "sin_nombrar", clave_hueco("entidad ausente de este libro"), {})
        j += 1
        if j > 5000:
            break

    if len(bucket) > 1000:
        bucket = bucket[:1000]
    if len(bucket) != 1000:
        raise SystemExit(f"{libro}: {len(bucket)} preguntas")
    if len({fold(q["texto"]) for q in bucket}) != 1000:
        raise SystemExit(f"{libro}: repetidos")

    for i, q in enumerate(bucket, 1):
        q["id"] = f"{libro}-{i:04d}"

    preguntas = [{k: v for k, v in q.items() if k != "clave"} for q in bucket]
    claves = {q["id"]: q["clave"] for q in bucket}
    stats = {
        "formas_mano": formas_mano,
        "combinado": max(0, 1000 - formas_mano),
        "n": 1000,
        "huecos": sum(1 for q in bucket if q["clave"].get("hueco")),
        "sin_adjudicar": sum(1 for q in bucket if q["clave"].get("tipo") == "sin_adjudicar"),
        "por_idioma": {},
        "por_voz": {},
        "por_tema": {},
        "preludio": sum(1 for q in bucket if q["preludio"]),
        "periodo_nombrado": sum(1 for q in bucket if q["periodo"] != "sin_nombrar"),
        "huecos_objetivo": hueco_target,
    }
    for q in bucket:
        stats["por_idioma"][q["idioma"]] = stats["por_idioma"].get(q["idioma"], 0) + 1
        stats["por_voz"][q["voz"]] = stats["por_voz"].get(q["voz"], 0) + 1
        stats["por_tema"][q["tema"]] = stats["por_tema"].get(q["tema"], 0) + 1
    return preguntas, claves, stats


def generar_ensayo():
    mundo = [m for m in mundos() if m["id"] == "ENSAYO"][0]
    pers = periodos(mundo)
    g, _ = gasto(mundo, pers["este_mes"])
    i, _ = ingreso(mundo, pers["este_mes"])
    qs = [
        {"id": "E-01", "texto": "¿Cuánto gasté este mes?", "idioma": "es", "voz": "canonica", "preludio": False, "tema": "gasto", "periodo": "este_mes", "clave": clave_cifras(g)},
        {"id": "E-02", "texto": "cuanto entro este mes", "idioma": "es", "voz": "dictado", "preludio": False, "tema": "ingreso", "periodo": "este_mes", "clave": clave_cifras(i)},
        {"id": "E-03", "texto": "how much did I spend this month?", "idioma": "en", "voz": "canonica", "preludio": False, "tema": "gasto", "periodo": "este_mes", "clave": clave_cifras(g)},
        {"id": "E-04", "texto": "¿Cuánto hay en Cuenta de juguete?", "idioma": "es", "voz": "canonica", "preludio": False, "tema": "hueco", "periodo": "sin_nombrar", "clave": clave_hueco("no hay esa cuenta")},
        {"id": "E-05", "texto": "oye, cuanto me queda", "idioma": "es", "voz": "informal", "preludio": True, "tema": "queda", "periodo": "sin_nombrar", "clave": clave_cifras(queda(mundo))},
        {"id": "E-06", "texto": "¿Cuánto tengo?", "idioma": "es", "voz": "canonica", "preludio": False, "tema": "tengo", "periodo": "sin_nombrar", "clave": clave_cifras(tengo(mundo)[0])},
        {"id": "E-07", "texto": "gasto de ayer", "idioma": "es", "voz": "fragmentada", "preludio": False, "tema": "gasto", "periodo": "ayer", "clave": clave_cifras(gasto(mundo, pers["ayer"])[0])},
        {"id": "E-08", "texto": "cuato gsate este mes", "idioma": "es", "voz": "dedo", "preludio": False, "tema": "gasto", "periodo": "este_mes", "clave": clave_cifras(g)},
        {"id": "E-09", "texto": "asdf qwerty zxcv", "idioma": "es", "voz": "informal", "preludio": False, "tema": "hueco", "periodo": "sin_nombrar", "clave": clave_hueco("no es una pregunta del libro")},
    ]
    return qs


def main():
    resumen = {}
    textos = {}
    for m in mundos():
        if m["id"] == "ENSAYO":
            continue
        preguntas, claves, stats = generar_libro(m)
        d = ROOT / "libros" / m["id"]
        (d / "preguntas.json").write_text(json.dumps(preguntas, ensure_ascii=False, indent=1), encoding="utf-8")
        (d / "claves.json").write_text(json.dumps(claves, ensure_ascii=False, indent=1), encoding="utf-8")
        (d / "stats.json").write_text(json.dumps(stats, ensure_ascii=False, indent=1), encoding="utf-8")
        resumen[m["id"]] = stats
        textos[m["id"]] = {fold(q["texto"]) for q in preguntas}
        print(m["id"], "huecos", stats["huecos"], "/", stats["huecos_objetivo"], "sin_adj", stats["sin_adjudicar"],
              "formas", stats["formas_mano"], "temas", stats["por_tema"], "voces", stats["por_voz"])
    ids = list(textos)
    coinc = {}
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            n = len(textos[a] & textos[b])
            if n:
                coinc[f"{a}-{b}"] = n
    (ROOT / "libros" / "resumen-formas.json").write_text(
        json.dumps({"libros": resumen, "coincidencias_entre_libros": coinc}, ensure_ascii=False, indent=1), encoding="utf-8")
    qs = generar_ensayo()
    (ROOT / "ensayo" / "preguntas.json").write_text(json.dumps([{k: v for k, v in q.items() if k != "clave"} for q in qs], ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "ensayo" / "claves.json").write_text(json.dumps({q["id"]: q["clave"] for q in qs}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("coincidencias", coinc)
    print("ensayo", len(qs))


if __name__ == "__main__":
    main()
